import zipfile, pathlib, re, base64
import json, html
from curriculum import check_course
check_course(pathlib.Path('.'))
sources = sorted((p for p in pathlib.Path('.').iterdir() if p.is_dir() and re.fullmatch(r'lesson-[1-9]\d*', p.name) and int(p.name.split('-')[1]) > 3), key=lambda p:int(p.name.split('-')[1]))
numbers = [1,2,3] + [int(p.name.split('-')[1]) for p in sources]
assert 4 in numbers, 'Lesson 4 missing'
for p in sources:
    assert (p/'index.html').is_file(), p
labels = {1:'I AM / YOU ARE',2:'HE IS / SHE IS / IT IS',3:'WE ARE / THEY ARE',4:'TO BE + NOT',5:'ВОПРОСЫ С TO BE',6:'WHERE / WHAT / WHO / WHY',7:'КОГДА НЕ НУЖНЫ AM / IS / ARE',8:'ВОПРОСЫ С DO / DOES',9:'DON’T / DOESN’T',10:'ФОТОАЛЬБОМ · ПОВТОРЕНИЕ',11:'CAN / CAN’T',12:'PRESENT CONTINUOUS',13:'PRESENT SIMPLE ИЛИ PRESENT CONTINUOUS?',14:'PAST SIMPLE',15:'PAST SIMPLE · DIDN’T',16:'WAS / WERE'}
catalog = [(n,labels.get(n,'')) for n in numbers]
shared_script = pathlib.Path('lesson-audio.js').read_text(encoding='utf-8')
old = "['I AM / YOU ARE','HE IS / SHE IS / IT IS','WE ARE / THEY ARE'].forEach((label,i)=>"
new = json.dumps(catalog,ensure_ascii=False)+".forEach(([number,label])=>"
shared_script = shared_script.replace("if(el.closest('.el-audio')", "if(el.closest('#elPanel,.elBar,.el-audio')")
assert shared_script.count(old)==1
shared_script = shared_script.replace(old,new).replace("root+'lesson-'+(i+1)+'/'","root+'lesson-'+number+'/'").replace("'Урок '+(i+1)+' — '+label","'Урок '+number+(label?' — '+label:'')")
archives = ['English-Logic-Lesson-01-Fishermen-UPDATED.zip','English-Logic-Lesson-02-Slides-v5.zip','English-Logic-Lesson-03-Preview-v21.zip']
for i, archive in enumerate(archives, 1):
    dest = pathlib.Path('site') / f'lesson-{i}-v42'
    with zipfile.ZipFile(archive) as z:
        z.extractall(dest)
    pages = sorted(p for p in dest.rglob('*.html') if '__MACOSX' not in p.parts)
    entry = next((p for p in pages if p.name == 'index.html'), None)
    if entry is None:
        assert len(pages) == 1, pages
        entry = pages[0]
    if entry != dest / 'index.html':
        rel = entry.relative_to(dest).as_posix() + '?v=40'
        (dest / 'index.html').write_text(f'<meta http-equiv="refresh" content="0;url={rel}"><a href="{rel}">Open lesson</a>', encoding='utf-8')
    for p in pages:
        s = p.read_text(encoding='utf-8')
        if i == 2:
            s = re.sub(r'(<button\b[^>]*>\s*Проверить ответы\s*</button>)', r'<span hidden style="display:none!important">\1</span>', s, flags=re.I)
        s = s.replace('Неверно. Ответ зафиксирован.', 'Неверно.')
        link = '../' * len(p.relative_to(pathlib.Path('site')).parts[:-1])
        nav = f'<nav aria-label="Переход между уроками" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:16px;font:15px system-ui">'
        if i > 1:
            nav += f'<a style="padding:10px 14px;border:1px solid #a6ad91;border-radius:12px;background:#e8e8d9;color:#35412c;text-decoration:none" href="{link}lesson-{i-1}/">← Урок {i-1}</a>'
        nav += f'<a style="padding:10px 14px;border:1px solid #a6ad91;border-radius:12px;background:#f4f1e7;color:#35412c;text-decoration:none" href="{link}">Все уроки</a>'
        if i < max(numbers):
            nav += f'<a style="padding:10px 14px;border:1px solid #a6ad91;border-radius:12px;background:#46543b;color:white;text-decoration:none" href="{link}lesson-{i+1}/">Урок {i+1} →</a>'
        nav += '</nav>'
        s = re.sub(r'</body\s*>', lambda m: nav+'<script>'+shared_script+'</script>'+m.group(), s, count=1, flags=re.I)
        fade = '''<script id="el-slide-fade">(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let pending=false;document.addEventListener('click',e=>{const b=e.target.closest('button,a,[role="button"]');if(!b||b.closest('header,nav,.el-audio')||b.disabled)return;const t=b.textContent.trim();if(!(/^(?:[←→\\s]*Назад|Далее|Следующий|Предыдущий|[1-7])(?:[←→\\s]*| слайд)$/i.test(t)||/^(next|prev|back)$/i.test(b.id)))return;if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;const main=document.querySelector('main')||document.querySelector('#lessonWork')||document.querySelector('.lesson-content');const target=main||document.body;target.animate([{opacity:.25},{opacity:1}],{duration:350,easing:'ease-in-out'});});},true);})();</script>'''
        s = re.sub(r'</body\s*>', lambda m: fade+m.group(), s, count=1, flags=re.I)
        p.write_text(s, encoding='utf-8')
import shutil
for i in range(1,4):
    shutil.copytree(f'site/lesson-{i}-v42', f'site/lesson-{i}')
pathlib.Path('site/lesson-audio.js').write_text(shared_script,encoding='utf-8')
marker = '(()=>{function install(){const tab='
assert shared_script.count(marker)==1
navigation_only = shared_script[shared_script.index(marker):]
for source in sources:
    dest = pathlib.Path('site') / source.name
    shutil.copytree(source,dest)
    if source.name == 'lesson-16':
        for name in ('9.webp','10.png'):
            shutil.copyfile('lesson-15/'+name, dest/name)
        continue
    if source.name == 'lesson-15':
        with zipfile.ZipFile('build/island15-media.zip') as media:
            assert set(media.namelist()) == ({f'photos/{i}.webp' for i in range(1,11)} | {f'voice/{i}.mp3' for i in range(302)})
            media.extractall(dest)
    for page in dest.rglob('*.html'):
        content = page.read_text(encoding='utf-8')
        fragment = '<script>'+navigation_only+'</script>'
        match = re.search(r'</body\s*>|</html\s*>',content,re.I)
        content = content[:match.start()]+fragment+content[match.start():] if match else content+fragment
        page.write_text(content,encoding='utf-8')
shutil.copyfile('5030729F-36C1-4375-9A17-FD3776902C98.png', 'site/menu-cover.png')
# Home uses the same catalog and lesson URLs as the dropdown menu.
assets = pathlib.Path('build')
cards = ''.join(
    f'<article data-number="{n}"><a href="lesson-{n}/">'
    f'<span class="number">{n:02}</span><span><small>Урок {n}</small>'
    f'<strong>{html.escape(label or f"Урок {n}")}</strong></span></a>'
    f'<button type="button" aria-label="Урок {n} в избранном" aria-pressed="false">'
    '<svg width="20" height="22" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M6 3H18Q19 3 19 5V21L12 16L5 21V5Q5 3 6 3Z"/></svg></button></article>'
    for n, label in catalog
)
home = (assets/'home.html').read_text(encoding='utf-8').replace('<!-- cards -->', cards)
pathlib.Path('site/index.html').write_text(home, encoding='utf-8')
for asset in ('home.css', 'home.js'):
    shutil.copyfile(assets/asset, pathlib.Path('site')/asset)

def shared_header(s, root_link):
    # Replace only a recognizable existing top header, never lesson content.
    header = '<header data-el-global-header="1" style="position:relative;z-index:50;background:#f7f0e6;color:#243b34;padding:12px 12px 9px;border-bottom:1px solid #ded8cb;box-sizing:border-box;font:14px system-ui"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px"><strong style="font:bold 22px Georgia,serif">▤ English Logic</strong><span style="font-size:12px;white-space:nowrap">🔥 0 дней　⭐ 0　👤</span></div><nav style="display:flex;gap:4px;flex-wrap:wrap">' + ''.join('<button type="button" style="border:0;border-radius:22px;padding:9px 10px;background:'+('#e4e6cc' if i==0 else 'transparent')+';color:#243b34;font:inherit;cursor:pointer">'+n+'</button>' for i,n in enumerate(['Уроки','Практика','Прогресс','Библиотека']))+'<a href="'+html.escape(root_link)+'books/" style="position:static;left:auto;top:auto;width:auto;height:auto;display:inline-flex;align-items:center;padding:9px 10px;color:inherit;text-decoration:none">Книги</a><a href="'+html.escape(root_link)+'words/" style="position:static;left:auto;top:auto;width:auto;height:auto;display:inline-flex;align-items:center;padding:9px 10px;color:inherit;text-decoration:none">Слова</a></nav></header>'
    pattern = r'<header\b[^>]*>.*?</header\s*>'
    m = re.search(pattern,s,re.I|re.S)
    if m and 'English Logic' in m.group() and not re.search(r'<(?:main|section)\b',m.group(),re.I):
        return s[:m.start()]+header+s[m.end():]
    if re.search(r'<body\b[^>]*>',s,re.I):
        return re.sub(r'<body\b[^>]*>',lambda m:m.group()+header,s,count=1,flags=re.I)
    return s.replace('<main>',header+'<main>',1)
for page in pathlib.Path('site').rglob('*.html'):
    if page.parent.name == 'lesson-16': continue  # Own mobile header and slide menu
    source=page.read_text(encoding='utf-8')
    if '<script' in source and '<meta http-equiv="refresh"' not in source:
        root_link='../' * len(page.relative_to(pathlib.Path('site')).parts[:-1])
        # Explicit head boundary for the shared menu and deferred UI scripts.
        if page.parent.name in ('lesson-4','lesson-6') and '</head>' not in source:
            source=source.replace('<html lang="ru">','<html lang="ru"><head>',1)
            source=re.sub(r'</style>(?=<(?:main|header)>)','</style></head><body>',source,count=1)
            if '</body>' not in source:
                source=source.replace('</html>','</body></html>',1)
        updated=shared_header(source,root_link)
        first=page.relative_to(pathlib.Path('site')).parts[0]
        lesson_match=re.fullmatch(r'lesson-(\d+)(?:-v\d+)?',first)
        if lesson_match:
            books_tag=f'<script src="{root_link}books/books-progress.js" data-lesson="{lesson_match.group(1)}"></script>'
            updated+=books_tag
            updated += ("<script>try{localStorage.setItem('english-logic.home.v1.last','"
                        + lesson_match.group(1) + "')}catch{}</script>")
        if page == pathlib.Path('site/index.html'):
            updated=re.sub(r'<header data-el-global-header="1".*?</header>', lambda m: m.group().replace('background:#f7f0e6','background:#333c29').replace('color:#243b34','color:#f7f0e6').replace('border-bottom:1px solid #ded8cb','border:0;box-shadow:none').replace('background:#e4e6cc','background:#65794a'), updated, count=1, flags=re.S)
            # Homepage uses a separate navigation-only variant of the shared script.
            shared=pathlib.Path('site/lesson-audio.js').read_text(encoding='utf-8')
            marker='(()=>{function install(){const tab='
            assert shared.count(marker)==1, 'Lesson menu initializer not found'
            homepage=shared.replace(marker,'(()=>{function install(){return;const tab=',1)
            pathlib.Path('site/home-navigation.js').write_text(homepage,encoding='utf-8')
            updated=updated.replace('<script src="lesson-audio.js"></script>', '<script src="home-navigation.js?v=2"></script>')
            shutil.copyfile('playful.mp3','site/playful.mp3')
            updated += "<script id=\"home-music-control\">(()=>{const a=new Audio('playful.mp3');a.loop=true;a.volume=.2;a.preload='auto';const b=document.createElement('button');b.type='button';b.textContent='♫';b.setAttribute('aria-label','Включить музыку');b.style.cssText='border:0;background:transparent;color:inherit;font-size:19px;cursor:pointer;padding:0 4px';document.querySelector('header span').appendChild(b);let wanted=true;function sync(){b.setAttribute('aria-pressed',String(!a.paused));b.setAttribute('aria-label',a.paused?'Включить музыку':'Выключить музыку');b.style.opacity=a.paused?'.55':'1'}async function start(){if(!wanted)return;try{await a.play()}catch(e){}sync()}b.addEventListener('click',()=>{wanted=a.paused;if(wanted)start();else a.pause();sync()});function unlock(e){if(!wanted||!a.paused||e.target.closest('a[href],button[aria-label*=музыку]'))return;start()}document.addEventListener('click',unlock);document.addEventListener('touchend',unlock,{passive:true});document.addEventListener('keydown',unlock);a.autoplay=true;start();document.addEventListener('click',e=>{if(e.target.closest('a[href]')){wanted=false;a.pause()}},true);function stopMusic(){wanted=false;a.pause();a.currentTime=0;sync()}document.addEventListener('click',e=>{const el=e.target.closest('a,button,[role=button]');if(el&&(el.matches('a[href*=lesson-]')||/^Урок\\s*\\d/i.test(el.textContent.trim())))stopMusic()},true);document.addEventListener('el:practice',stopMusic);addEventListener('pagehide',stopMusic);document.addEventListener('visibilitychange',()=>{if(document.hidden)a.pause()});a.addEventListener('pause',sync);a.addEventListener('play',sync);sync()})();</script>"
        page.write_text(updated,encoding='utf-8')

shutil.copytree('books', 'site/books')

shutil.copytree("words", "site/words", ignore=shutil.ignore_patterns("glossary.json"))
from word_catalog import build_catalog
build_catalog("site")

from studio_build import install
install(pathlib.Path("site"))

# Bundle the five garden frames in the lesson so changing slides never waits on the network.
garden = pathlib.Path('site/lesson-11/index.html')
if garden.exists():
    def inline_frame(match):
        data = (garden.parent / match[1]).read_bytes()
        return 'src="data:image/webp;base64,' + base64.b64encode(data).decode('ascii') + '"'
    page = re.sub(r'src="(scene-\d+\.webp)"', inline_frame, garden.read_text(encoding="utf-8"))
    garden.write_text(page, encoding="utf-8")

from ginger_build import install as install_ginger
install_ginger(pathlib.Path("site"))
