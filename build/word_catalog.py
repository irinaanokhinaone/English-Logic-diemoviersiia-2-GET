"""Generate the course glossary from published content, rather than a fixed lesson list."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

TOKEN = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)?")
STR = re.compile(r'''"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`''', re.S)
ARRAY = re.compile(r'\b(?:const|let|var)\s+(?:words|vocab(?:ulary)?|glossary|groups|builds|transforms|supplemental|lesson|dialogue|finalReading|lessonData)\s*=\s*(?=[\[{])')
EXCLUDE = set('english logic a0 brad leo rachel angelina nox pip cheburashka gena fyodor matroskin sharik prostokvashino get https http url html css webp png jpg mp3 svg javascript const return document class context observation discovery practice production transfer reflection recognition translation understand own language build chapters'.split())

class Lesson(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = []
        self.js = False
        self.data = []
        self.explicit = {}

    def handle_starttag(self, tag, attrs):
        if tag in {'script', 'style', 'svg', 'header', 'nav', 'title'}:
            self.skip.append(tag)
        attrs = dict(attrs)
        if attrs.get('data-word'):
            self.explicit[attrs['data-word'].casefold()] = attrs.get('data-ru', '')
            self.data.append(attrs['data-word'])
        if attrs.get('data-answer') and attrs['data-answer'] not in {'bad','good'}:
            self.data.append(attrs['data-answer'])

    def handle_endtag(self, tag):
        if self.skip and self.skip[-1] == tag:
            self.skip.pop()

    def handle_data(self, data):
        if not self.skip:
            self.data.append(data)
        elif self.skip == ['script']:
            self.data.extend(literals(data))
            for match in re.finditer(r'\b(?:const|let|var)\s+(?:words|vocab(?:ulary)?|glossary)\s*=\s*(?=\[)', data):
                block = data[match.end():].split(';', 1)[0]
                for pair in re.finditer(r"""\[\s*["']([A-Za-z][A-Za-z '’-]*?)["']\s*,\s*["']([^"'\n]+)["']""", block):
                    if re.search(r'[А-Яа-яЁё]', pair[2]):
                        self.explicit[pair[1].casefold()] = pair[2]

def literals(js):
    starts = [m.end() for m in ARRAY.finditer(js)]
    starts.extend(m.end() for m in re.finditer(r'\bgroups\[\d+\]\s*(?:=\s*|\.push\(\s*)(?=\[)', js))
    for start in starts:
        stack = []
        for token in re.finditer(STR.pattern + r'|[\[\]{}]', js[start:], re.S):
            s = token.group()
            if s in ('[', '{'):
                stack.append(s)
            elif s in (']', '}'):
                if not stack:
                    break
                stack.pop()
                if not stack:
                    break
            else:
                value = s[1:-1]
                if re.fullmatch(r"[A-Za-z][A-Za-z0-9 ,.!?'’/–-]*", value) and not re.search(r'\.(?:webp|png|jpg|mp3|svg|html)$', value, re.I):
                    yield value

def english(text):
    return [w.group().replace('’', "'").casefold() for w in TOKEN.finditer(text)]

def build_catalog(site):
    site = Path(site)
    base = Path(__file__).resolve().parents[1]
    gloss = json.loads((base/'words/glossary.json').read_text(encoding='utf-8'))
    output = {'lessons': [], 'books': []}
    seen = set()

    def rows(parts, glosses, phrases=True):
        result = {}
        for part in parts:
            raw = english(part)
            phrase_set = [(key, key.split()) for key in glosses if phrases and ' ' in key]
            for i, word in enumerate(raw):
                if word not in EXCLUDE:
                    result.setdefault(word, glosses.get(word, ''))
                for phrase, tokens in phrase_set:
                    if raw[i:i+len(tokens)] == tokens:
                        result.setdefault(phrase, glosses[phrase])
        return result

    for folder in sorted((p for p in site.glob('lesson-*') if re.fullmatch(r'lesson-\d+', p.name)), key=lambda p:int(p.name[7:])):
        number = int(folder.name[7:])
        parser = Lesson()
        for page in sorted(folder.rglob('*.html')):
            if '__MACOSX' not in page.parts:
                parser.feed(page.read_text(encoding='utf-8'))
        # Core expressions split across markup or rendered by legacy JavaScript.
        extras = {1:['I am', 'you are', 'what is your name'], 2:['he is','she is','it is'],
                  3:['we are','they are'], 4:['at work','at school','in','on','to be','am not','is not','are not'],
                  5:['at home','am I right'], 6:['left','right','near the lake','bike ride']}
        parser.data.extend(extras.get(number, []))
        if number == 16:
            js = (folder/'data.js').read_text(encoding='utf8')
            vocabulary = js.split('const vocabulary="',1)[1].split('"',1)[0]
            parser.explicit.update(item.split(':',1) for item in vocabulary.split('|'))
        merged = {**gloss, **parser.explicit}
        entries = rows(parser.data, merged)
        for word, meaning in parser.explicit.items():
            entries[word] = meaning
        cards = [[term, meaning, term not in seen] for term, meaning in entries.items()]
        seen.update(entries)
        output['lessons'].append({'title':f'Урок {number}', 'href':f'../{folder.name}/', 'status':'', 'cards':cards})

    # Read the same text arrays as the reader uses; edits or new stories need no second copy.
    reader = (site/'books/books.js').read_text(encoding='utf-8')
    stories = list(re.finditer(r'([\w-]+):\s*\{\s*title:\s*("(?:\\.|[^"\\])*"),\s*min:\s*(\d+),\s*parts:\s*\[', reader))
    for i, match in enumerate(stories):
        stop = stories[i+1].start() if i+1 < len(stories) else reader.find('const level', match.end())
        section = reader[match.end():stop if stop >= 0 else None]
        lines = [text for arr in re.findall(r'\btext:\s*(\[(?:"(?:\\.|[^"\\])*"|[^"\]])*\])', section) for text in json.loads(arr)]
        if lines:
            title = json.loads(match[2])
            entries = rows([title, *lines], gloss)
            output['books'].append({'title':title, 'href':f'../books/read.html?book={match[1]}','status':'Вся сказка','cards':[[w,t,True] for w,t in entries.items()]})

    # External titles are not hosted by the course. These are preparation lists, not full-text glossaries.
    for title, href, vocabulary in [
        ('The Tale of Peter Rabbit','https://www.gutenberg.org/files/14838/14838-h/14838-h.htm','rabbit garden jacket gate field wood berries basket bread milk father mother vegetables lettuce beans cucumber parsley gooseberry watering can mouse cat pond wheelbarrow footprints safe sleep tea'),
        ("Alice’s Adventures in Wonderland",'https://www.gutenberg.org/cache/epub/28885/pg28885-images.html','sister river bored rabbit pocket watch rabbit hole fall hall door key table bottle drink cake eat grow shrink garden tears curious waistcoat wonderland dream adventure'),
    ]:
        requested = vocabulary.split()
        entries = {w:gloss[w] for w in requested if w in gloss}
        for phrase in ('watering can', 'rabbit hole'):
            if phrase in vocabulary and phrase in gloss:
                entries[phrase] = gloss[phrase]
        output['books'].append({'title':title,'href':href,'status':'Слова для начала чтения','cards':[[w,t,True] for w,t in entries.items()]})
    (site/'words/catalog.js').write_text('window.englishLogicWords='+json.dumps(output,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
