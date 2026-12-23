"""Install the optional study tools in generated files only."""
from pathlib import Path
import re
import shutil
import json
import zipfile

def install(root):
    shutil.copytree(Path(__file__).parent / 'studio', root / 'studio')

    with zipfile.ZipFile(Path(__file__).with_name("match.zip")) as clips:
        clips.extractall(root / "lesson-12" / "audio")

    studio = root / "studio"
    app = studio / "app.js"
    workshop = studio / "workshop.js"
    # Standalone Flite SLT clips for practice only. Keep lesson audio separate.
    with zipfile.ZipFile(Path(__file__).with_name("practice-voice.zip")) as clips:
        names = [name for name in clips.namelist() if Path(name).suffix == ".mp3"]
        clips.extractall(studio / "voice", names)
    with zipfile.ZipFile(Path(__file__).with_name("voice-11.zip")) as clips:
        extra = [name for name in clips.namelist() if name.endswith('.mp3')]
        assert not set(names).intersection(extra)
        clips.extractall(studio / "voice", extra)
        names.extend(extra)
    app.write_text(app.read_text()
                   .replace("// Insert workshop", workshop.read_text())
                   .replace("/* voice manifest */", json.dumps(names)))
    workshop.unlink()

    def hook(path, marker, expression, condition=''):
        p = root / path
        source = p.read_text(encoding='utf8')
        assert marker in source, (path, marker)
        code = ("if(" + condition + ") " if condition else "") + "window.elTrack?.(" + expression + ");"
        p.write_text(source.replace(marker, code + marker), encoding='utf8')

    for p in root.glob('lesson-*/*.html'):
        if 'results.set(t,ok)' in p.read_text():
            hook(p.relative_to(root), 'results.set(t,ok)', 'ok')
    p = 'lesson-4/index.html'
    for test in ["w===groups[s][i][3]", "a.join(' ')===builds[i][2]", "p===2"]:
        hook(p, 'if('+test+')', test)
    for result, marker in [('true','solved.add(k)'),('false','errors.add(k)')]:
        hook('lesson-5/index.html',marker,result)
    p = 'lesson-6/index.html'
    hook(p, 'wrongAnswers.add(', 'false')
    hook(p, 'done++;progress.value=done','true')
    p = 'lesson-7/scene.js'
    hook(p, 'if(option!==t.right)', 'option===t.right')
    hook(p, 'if(!picked.every((v,n)=>v===prompt.order[n]))', 'picked.every((v,n)=>v===prompt.order[n])')
    p = 'lesson-8/scene.js'
    hook(p, 'feedback.dataset.ok=String(ok)', 'ok')
    hook(p, 'if(i!==correct)', 'i===correct')
    hook(p, 'status.dataset.ok=String(correct)', 'correct')
    hook('lesson-9/scene.js','if(ok)document.dispatchEvent','false','!ok && value')
    hook('lesson-9/messenger.js','feedback.textContent=raw?', 'false','raw')
    hook('lesson-9/ending.js',"roadNote.dataset.ok='false'",'false','roadInput.value.trim()')
    hook('lesson-9/ending.js','note.textContent=input.value.trim()?', 'false','input.value.trim()')
    hook('lesson-10/album.js','showAnswer(correct);','correct')
    words = root/'words/words.js'
    words.write_text(words.read_text().replace('if(canSpeak){',
        'if(ru)window.elSaveButton?.(li,term.textContent,ru);if(canSpeak){'))
    for page in root.rglob('*.html'):
        s = page.read_text(encoding='utf8')
        if 'http-equiv="refresh"' in s: continue
        rel = page.relative_to(root)
        base = '../' * (len(rel.parts)-1)
        match = re.match(r'lesson-(\d+)',rel.parts[0])
        lesson = match[1] if match else '0'
        role = 'home' if len(rel.parts)==1 else ('lesson' if match else rel.parts[0])
        tags = (f'<link rel="stylesheet" href="{base}studio/theme.css?v=phone2">'
                f'<script src="{base}studio/app.js?v=frames3" data-role="{role}" data-lesson="{lesson}"></script>')
        s, count = re.subn(r'<meta charset="utf-8"\s*/?>',lambda m:m[0]+tags,s,count=1,flags=re.I)
        if not count:
            s = re.sub(r'<head\b[^>]*>',lambda m:m[0]+tags,s,count=1,flags=re.I)
        finish = f'<link rel="stylesheet" href="{base}studio/design.css?v=menu4"><script defer src="{base}studio/design.js?v=menu4"></script>'
        if role in ('home','lesson') and int(lesson) <= 15:
            finish += (f'<link rel="stylesheet" href="{base}studio/journey.css?v=1">'
                       f'<script defer src="{base}studio/journey.js?v=5"></script>')
        if lesson == '1':
            # Also protect the cover when returning to the introduction from browser history.
            finish += '<style>body:has(#overview:not(.hidden):not([hidden])) .jlHead .jlArt{display:none!important}</style>'
        if role == 'home':
            finish = finish.replace('?v=menu4', '?v=scroll5')
        s = s.replace('</head>',finish+'</head>',1) if '</head>' in s else s + finish
        assert 'studio/app.js' in s, rel
        # Respect the safe area of phones with a cutout and allow pinch zoom.
        viewport = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
        s = re.sub(r'<meta name="viewport"[^>]*>', '', s, flags=re.I)
        s = s.replace(tags, viewport + tags, 1).replace('href="home.css"', 'href="home.css?v=phone2"')
        # Legacy lessons ship their own phone breakpoints inside the archived HTML.
        if lesson in ('1', '2', '3'):
            narrow = (', (pointer:coarse) and (orientation:portrait) and (max-width:1100px) and (max-aspect-ratio:2/3)'
                      ', (pointer:coarse) and (orientation:portrait) and (max-device-width:540px)')
            s = re.sub(r'@media\(max-width:(?:520|740|850)px\)', lambda m: m[0] + narrow, s)
        page.write_text(s,encoding='utf8')
