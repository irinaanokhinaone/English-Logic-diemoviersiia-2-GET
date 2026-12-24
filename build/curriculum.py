"""Fail closed on unreviewed English before generating the public site."""
from html.parser import HTMLParser
import ast
import hashlib
import json
import re
from pathlib import Path

LEVEL = {"toy": 15}
LEGACY = {
    "ball":"ccf9e951c9585608dd1307bb71cbcf274226aa763c4ac24e2403e0ab396b32a5",
    "light":"0d7ad5e48a0c800f55f1be4ae394b1809e2747b2677cb74f4fd5c3a6639e9c55",
    "boat":"3ee4c99cdd2b61147de677958221cf92cc6fa24c0623248d1eac1f389ae2863a",
}
def norm(s):
    s = s.lower().replace("’", "'").replace("‘", "'")
    return " ".join(re.findall(r"[a-z]+(?:'[a-z]+)*", s))


def read_books(root):
    source = (root/"books/books.js").read_text(encoding="utf8")
    raw = re.search(r"const books\s*=\s*(\{.*?\});", source, re.S)[1]
    return json.loads(re.sub(r'([,{]\s*)(\w+):(?=\s*[\[{"\d])', r'\1"\2":', raw))


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()


def array(root, path, key):
    js = (root/path).read_text(encoding="utf8")
    return ast.literal_eval(re.search(r"const "+key+r"\s*=\s*(\[.*?\n\])", js, re.S)[1])


def syllabus(root, limit):
    phrases = set()
    for row in array(root,"build/studio/workshop.js","scenes")[:limit]:
        for question, answer, _ in row:
            phrases.update([norm(question), norm(answer)])
    for _, task, answer, *_ in array(root,"build/studio/app.js","deck")[:3*limit]:
        phrases.add(norm(task.replace("_",answer)))
    vocab = array(root,"build/studio/workshop.js","lexicon")[:limit]
    if limit >= 14:
        source = (root/"lesson-14/index.html").read_text(encoding="utf8")
        for line in re.findall(r"[АБВК]\|([^|\n\x60]+)",source):
            phrases.update(norm(x) for x in re.split(r"[!?.…]",line))
    if limit >= 15:
        js = (root/"lesson-15/data.js").read_text(encoding="utf8")
        vocab += ast.literal_eval(re.search(r"const dict=(\[.*?\])\s*const rules",js,re.S)[1])
    for row in vocab:
        for item in row.split("|"):
            phrases.add(norm(re.split("[а-яА-ЯёЁ]",item)[0]))
    phrases.discard("")
    return phrases


# Only reviewed sentence frames, independently constrained by vocabulary.
FRAMES = {
    3: [r"(?:i am|you are|we are|they are|he is|she is) (?:happy|tired|ready|here|at home|hungry)",
        r"yes (?:i am|she is|he is|they are|we are)"],
    4: [r"no (?:i am|she is|he is|they are|we are) not"],
    5: [r"are (?:you|they|we) (?:happy|ready|hungry|at home)"],
    6: [r"(?:who|what) is (?:that|this)", r"is that (?:you|brad|leo)"],
    9: [r"do you want to (?:play|help|eat)"],
    11: [r"(?:i|we|you) can (?:see|help) (?:her|him|me|us)", r"can you (?:help|see) (?:her|him|me|us)", r"yes (?:we|you|i|he|she) can"],
    12: [r"are (?:you|we|they) (?:sleeping|eating)"],
    14: [r"(?:do you want|i want|we want) to go (?:with|to) (?:me|her|him|us|you)",
         r"one two", r"only (?:one|two|five)"],
    16: [r"(?:brad|angelina|i|the cat|she) was (?:near the sea|happy|hungry|here|tired)",
         r"(?:we|you|they|brad and angelina) were (?:together|near the sea|ready|here)"],
    15: [r"not now",r"yes please",r"me too",r"and my (?:friends|cat) too"],
}


def validate(line, where, limit, phrases):
    value = norm(line)
    words = set(" ".join(phrases).split())
    missing = sorted(set(value.split()) - words)
    if not value or re.search(r"[^a-zA-Z\s.,?!…'‘’“”\"-]",line):
        reason = "проверьте текст"
    elif missing:
        reason = "нет в уроках: " + ", ".join(missing)
    elif value in phrases or any(re.fullmatch(pattern,value) for level,group in FRAMES.items()
                                 if level <= limit for pattern in group):
        return
    else:
        reason = "не проверено сочетание или грамматика"
    raise ValueError(f"{where} (уроки 1–{limit}): {line!r} — {reason}")


class VisibleEnglish(HTMLParser):
    hidden = False

    def __init__(self):
        super().__init__()
        self.lines = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script","style"):
            self.hidden = True
        for key, value in attrs:
            if key in ("alt","placeholder","aria-label") and value:
                self.handle_data(value)

    def handle_endtag(self, tag):
        if tag in ("script","style"):
            self.hidden = False

    def handle_data(self, text):
        if not self.hidden:
            for part in re.findall(r"[a-zA-Z][a-zA-Z ?!.,…'’\-]*",text):
                if part.strip() != "English Logic":
                    self.lines.append(part.strip())


def check_lesson(folder, number, learned):
    # The lesson reads the very same data, not a separate transcript.
    page = (folder/"index.html").read_text(encoding="utf8")
    match = re.search(r'<script type="application/json" id="english">(.*?)</script>',page,re.S)
    if not match:
        raise ValueError(f"{folder}: отсутствует блок english с материалом урока")
    data = json.loads(match[1])
    items = data["lines"]
    if not isinstance(items,list) or not items or "getElementById('english')" not in page:
        raise ValueError(f"{folder}: подключите реплики из блока english")
    for term, translation in data.get("introduce",{}).items():
        if not re.fullmatch(r"[a-zA-Z'’ -]+",term) or not re.search("[А-Яа-яЁё]",translation):
            raise ValueError(f"{folder}: проверьте новую лексику {term}")
        if f"<dt>{term}</dt><dd>{translation}</dd>" not in page[:match.start()]:
            raise ValueError(f"{folder}: сначала объясните {term}")
        learned.add(norm(term))
    for i, line in enumerate(items,1):
        validate(line,f"{folder}, фраза {i}",number,learned)
    for file in folder.rglob("*.html"):
        scanner = VisibleEnglish()
        scanner.feed(file.read_text(encoding="utf8"))
        for line in scanner.lines:
            validate(line,str(file),number,learned)
    learned.update(map(norm,items))


def check_course(root):
    lessons = sorted(int(p.name[7:]) for p in root.glob("lesson-*")
                     if p.is_dir() and re.fullmatch(r"lesson-[1-9]\d*",p.name))
    levels = {15:syllabus(root,15)}
    for number in (i for i in lessons if i > 15):
        if number-1 not in levels:
            raise ValueError(f"Отсутствует урок {number-1}")
        levels[number] = levels[number-1].copy()
        check_lesson(root/f"lesson-{number}",number,levels[number])
    books = read_books(root)
    links = set(re.findall(r"read\.html\?book=([\w-]+)",(root/"books/index.html").read_text()))
    if (links | set(LEVEL) | set(LEGACY)) - books.keys():
        raise ValueError("Неполный список сказок")
    for key, book in books.items():
        if digest(book) == LEGACY.get(key):
            continue
        limit = LEVEL.get(key)
        if limit not in levels or limit not in lessons:
            raise ValueError(f"{key}: укажите действующий последний урок в LEVEL")
        def verify(line, location):
            validate(line,f"{key}, {location}",limit,levels[limit])
        verify(book["title"],"название")
        if not book["parts"]:
            raise ValueError(f"{key}: нет страниц")
        for i, page in enumerate(book["parts"],1):
            if not page["text"] or not set(page) <= {"art","text","scenes","alt"}:
                raise ValueError(f"{key}, стр. {i}: проверьте формат")
            for chunk in page["text"] + page.get("scenes",[]):
                for line in chunk.split("\n"):
                    verify(line,f"стр. {i}")
            if re.search("[a-zA-Z]",page.get("alt","")):
                verify(page["alt"],f"описание {i}")
        print(f"Проверено: {key}, {len(book['parts'])} стр., уроки 1–{limit}")


if __name__ == "__main__":
    check_course(Path("."))
