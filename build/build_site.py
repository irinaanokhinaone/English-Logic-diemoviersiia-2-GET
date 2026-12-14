import zipfile, pathlib, re
import json, html
sources = sorted((p for p in pathlib.Path('.').iterdir() if p.is_dir() and re.fullmatch(r'lesson-[1-9]\d*', p.name) and int(p.name.split('-')[1]) > 3), key=lambda p:int(p.name.split('-')[1]))
numbers = [1,2,3] + [int(p.name.split('-')[1]) for p in sources]
assert 4 in numbers, 'Lesson 4 missing'
for p in sources:
    assert (p/'index.html').is_file(), p
labels = {1:'I AM / YOU ARE',2:'HE IS / SHE IS / IT IS',3:'WE ARE / THEY ARE',4:'TO BE + NOT',5:'ВОПРОСЫ С TO BE',6:'WHERE / WHAT / WHO / WHY',7:'КОГДА НЕ НУЖНЫ AM / IS / ARE',8:'ВОПРОСЫ С DO / DOES',9:'DON’T / DOESN’T',10:'ФОТОАЛЬБОМ · ПОВТОРЕНИЕ'}
catalog = [(n,labels.get(n,'')) for n in numbers]
shared_script = pathlib.Path('lesson-audio.js').read_text(encoding='utf-8')
old = "['I AM / YOU ARE','HE IS / SHE IS / IT IS','WE ARE / THEY ARE'].forEach((label,i)=>"
new = json.dumps(catalog,ensure_ascii=False)+".forEach(([number,label])=>"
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
    for page in dest.rglob('*.html'):
        content = page.read_text(encoding='utf-8')
        fragment = '<script>'+navigation_only+'</script>'
        match = re.search(r'</body\s*>|</html\s*>',content,re.I)
        content = content[:match.start()]+fragment+content[match.start():] if match else content+fragment
        page.write_text(content,encoding='utf-8')
shutil.copyfile('5030729F-36C1-4375-9A17-FD3776902C98.png', 'site/menu-cover.png')
from PIL import Image, ImageDraw, ImageFilter
cover = Image.open('site/menu-cover.png').convert('RGB')
w,h = cover.size
# Reuse the original leaf texture below the printed cards, preserving the outer foliage.
texture = cover.crop((0,int(h*.95),w,h)).resize((w,int(h*.405)),Image.Resampling.BICUBIC)
layer = cover.copy()
layer.paste(texture,(0,int(h*.595)))
mask = Image.new('L',(w,h))
draw = ImageDraw.Draw(mask)
draw.rectangle((int(w*.055),int(h*.595),int(w*.945),int(h*.965)),fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(max(2,int(w*.009))))
Image.composite(layer,cover,mask).save('site/menu-clean.jpg',quality=95)
pathlib.Path('site/index.html').write_text('''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>English Logic</title><style>*{box-sizing:border-box}body{margin:0;background:#333c29;font-family:system-ui;color:#302b24}main{position:relative;width:min(100%,660px);margin:auto;background:#777b53} .cover{position:relative;aspect-ratio:3/4;background:url(menu-cover.png) center/100% 100% no-repeat}a{position:absolute;left:7%;width:86%;height:10%;border-radius:24px;display:block;text-decoration:none;color:transparent}a:focus-visible{outline:3px solid white;outline-offset:3px}a:nth-of-type(1){top:61.2%}a:nth-of-type(2){top:72.2%}a:nth-of-type(3){top:83.3%}</style><main><div class="cover" role="group" aria-label="English Logic — Английский с нуля A0"><a href="lesson-1/" aria-label="Урок 1 — I AM / YOU ARE">Урок 1</a><a href="lesson-2/" aria-label="Урок 2 — HE IS / SHE IS / IT IS">Урок 2</a><a href="lesson-3/" aria-label="Урок 3 — WE ARE / THEY ARE">Урок 3</a></div></main></html>''', encoding='utf-8')
root=pathlib.Path('site/index.html')
cards = ''.join(f'<a class="wheel-card" href="lesson-{n}/"><span><em>Урок {n}</em><strong>{html.escape(labels.get(n,""))}</strong></span><b aria-hidden="true">›</b></a>' for n in numbers)
wheel_css = """<style>
main{container-type:inline-size;overflow:hidden;isolation:isolate;background:#333c29}
.cover{position:relative;aspect-ratio:3/4;background:url(menu-clean.jpg) center/100% 100% no-repeat;margin-bottom:22.75cqw;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 85%,rgba(0,0,0,.85) 89%,rgba(0,0,0,.49) 93%,rgba(0,0,0,.14) 96%,transparent 98%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 85%,rgba(0,0,0,.85) 89%,rgba(0,0,0,.49) 93%,rgba(0,0,0,.14) 96%,transparent 98%,transparent 100%)}
.cover::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#333c29 0%,transparent 5%,transparent 95%,#333c29 100%),linear-gradient(180deg,#333c29 0%,transparent 4%,transparent 80%,#333c29 100%)}
.cover>a{display:none}
.wheel-window{position:absolute;z-index:2;top:79.33cqw;bottom:1%;left:0;right:0;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,.24) 3%,rgba(0,0,0,.8) 8%,#000 13%,#000 85%,rgba(0,0,0,.76) 91%,rgba(0,0,0,.21) 97%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0%,rgba(0,0,0,.24) 3%,rgba(0,0,0,.8) 8%,#000 13%,#000 85%,rgba(0,0,0,.76) 91%,rgba(0,0,0,.21) 97%,transparent 100%)}
.wheel{--row:13.2cqw;position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y mandatory;scroll-padding-block:5.7cqw 6.4cqw;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:5.7cqw 8.2% 6.4cqw}
.wheel-window::before,.wheel-window::after{content:"";position:absolute;z-index:1;left:0;right:0;pointer-events:none;-webkit-backdrop-filter:blur(clamp(2px,.55cqw,5px));backdrop-filter:blur(clamp(2px,.55cqw,5px))}
.wheel-window::before{top:0;height:6.5cqw;-webkit-mask-image:linear-gradient(#000,transparent);mask-image:linear-gradient(#000,transparent)}
.wheel-window::after{bottom:0;height:7.8cqw;-webkit-mask-image:linear-gradient(transparent,#000);mask-image:linear-gradient(transparent,#000)}
.wheel::-webkit-scrollbar{display:none}
.wheel-card{position:relative!important;left:auto!important;top:auto!important;width:100%!important;height:var(--row)!important;display:flex;align-items:center;justify-content:space-between;gap:8px;color:#29281f!important;background:linear-gradient(145deg,rgba(239,225,199,.96),rgba(224,205,172,.93));border:0;border-radius:3cqw;padding:1.15cqw 4cqw;scroll-snap-align:start;margin:0 0 1.4cqw;box-shadow:none}
.wheel-card em{display:block;color:#465637;font-style:normal;font-weight:500;font-size:3.1cqw;line-height:1.15}
.wheel-card strong{display:block;font-size:4.2cqw;line-height:1.15;margin-top:3px}
.wheel-card b{flex:none;border:0;width:5.7cqw;height:6.3cqw;display:grid;place-items:center;color:#4c4736;font-size:5.6cqw;line-height:1}
.wheel-card:focus-visible{outline:2px solid #fff4e2;outline-offset:-3px}
.wheel-hint{display:none}
</style>"""
wheel = '<div class="wheel-window"><div class="wheel" role="region" aria-label="Выбор урока" tabindex="0">'+cards+'</div></div><div class="wheel-hint">Прокрути, чтобы выбрать урок</div>'
root.write_text(root.read_text(encoding='utf-8').replace('</style>', '</style>'+wheel_css,1).replace('</main>',wheel+'</main>')+'<script src="lesson-audio.js"></script>',encoding='utf-8')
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
    source=page.read_text(encoding='utf-8')
    if '<script' in source and '<meta http-equiv="refresh"' not in source:
        root_link='../' * len(page.relative_to(pathlib.Path('site')).parts[:-1])
        updated=shared_header(source,root_link)
        first=page.relative_to(pathlib.Path('site')).parts[0]
        lesson_match=re.fullmatch(r'lesson-(\d+)(?:-v\d+)?',first)
        if lesson_match:
            books_tag=f'<script src="{root_link}books/books-progress.js" data-lesson="{lesson_match.group(1)}"></script>'
            updated+=books_tag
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
            updated += "<script id=\"home-music-control\">(()=>{const a=new Audio('playful.mp3');a.loop=true;a.volume=.2;a.preload='auto';const b=document.createElement('button');b.type='button';b.textContent='♫';b.setAttribute('aria-label','Включить музыку');b.style.cssText='border:0;background:transparent;color:inherit;font-size:19px;cursor:pointer;padding:0 4px';document.querySelector('header span').appendChild(b);let wanted=true;function sync(){b.setAttribute('aria-pressed',String(!a.paused));b.setAttribute('aria-label',a.paused?'Включить музыку':'Выключить музыку');b.style.opacity=a.paused?'.55':'1'}async function start(){if(!wanted)return;try{await a.play()}catch(e){}sync()}b.addEventListener('click',()=>{wanted=a.paused;if(wanted)start();else a.pause();sync()});function unlock(e){if(!wanted||!a.paused||e.target.closest('a[href],button[aria-label*=музыку]'))return;start()}document.addEventListener('click',unlock);document.addEventListener('touchend',unlock,{passive:true});document.addEventListener('keydown',unlock);a.autoplay=true;start();document.addEventListener('click',e=>{if(e.target.closest('a[href]')){wanted=false;a.pause()}},true);function stopMusic(){wanted=false;a.pause();a.currentTime=0;sync()}document.addEventListener('click',e=>{const el=e.target.closest('a,button,[role=button]');if(el&&(el.matches('a[href*=lesson-]')||/^Урок\\s*\\d/i.test(el.textContent.trim())))stopMusic()},true);addEventListener('pagehide',stopMusic);document.addEventListener('visibilitychange',()=>{if(document.hidden)a.pause()});a.addEventListener('pause',sync);a.addEventListener('play',sync);sync()})();</script>"
        page.write_text(updated,encoding='utf-8')

shutil.copytree('books', 'site/books')

shutil.copytree("words", "site/words", ignore=shutil.ignore_patterns("glossary.json"))
from word_catalog import build_catalog
build_catalog("site")
