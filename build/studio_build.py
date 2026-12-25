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
        if rel.parts[0]=='lesson-16':
            # Keep the actual lesson 16 controller, with the same shared iOS/answer layer.
            if page.name == 'index.html':
                base = '../' * (len(rel.parts)-1)
                finish = (f'<link rel="stylesheet" href="{base}studio/course16.css?v=clean1">'
                          f'<script defer src="{base}studio/course16.js?v=4"></script>')
                s = s.replace('app.js?v=3', 'app.js?v=night2')
                s = s.replace('<script src="keyboard.js"></script>', '<script>function bindAnswer(field){return function(){}}</script>')
                finish += f'<link rel="stylesheet" href="{base}studio/night.css?v=4">'
                s = s.replace('</head>',finish+'</head>',1)
                page.write_text(s,encoding='utf8')
            continue
        if rel.as_posix() in {'studio/conversation.html', 'studio/conversation-preview.html'}: continue  # Independent conversation UI
        base = '../' * (len(rel.parts)-1)
        match = re.match(r'lesson-(\d+)',rel.parts[0])
        lesson = match[1] if match else '0'
        role = 'home' if len(rel.parts)==1 else ('lesson' if match else rel.parts[0])
        # Bridge the private lesson controllers to the shared slide selector.
        if role == 'lesson' and page.name == 'index.html' and 7 <= int(lesson) <= 13:
            file, anchor, bridge = {
                '7': ('scene.js','function nextPanel(', """
                    const jlIds=['rule-one','rule-two','game','practice','ride','kitchen'];
                    window.elSlides=()=>[jlIds.indexOf(currentPanel.id),6,k=>{
                        if(transitioning)return;
                        stopSpeech();
                        if(k<2)by('rules').hidden=false;
                        if(k<3)nextPanel(jlIds[k],['rule-title-one','rule-title-two','scene-title'][k]);
                        else nextPanel(jlIds[k],jlIds[k]+'-title');
                    }];
                """),
                '8': ('scene.js','function show(next,old,focus)', """
                    window.elSlides=()=>{
                        const pages=['scene','question','interview','reading','petshop','negatives','dinner'].map(by);
                        const at=pages.findIndex(x=>!x.hidden);
                        return [at,pages.length,k=>{if(!busy&&k!==at){stopSpeech();show(pages[k],pages[at])}}];
                    };
                """),
                '9': ('scene.js','async function visit(id)', 'window.elSlides=()=>[slides.indexOf(active),slides.length,k=>visit(slides[k].id)];'),
                '10': ('album.js','async function go(to,','window.elSlides=()=>[index+1,number+2,k=>go(k-1),number+1];'),
                '11': ('garden.js','function move(j)', 'window.elSlides=()=>[i,tasks.length+1,k=>move(k),done];'),
                '12': ('match.js','async function move(n)', """
                    window.elSlides=()=>[sceneAt(pos),scenes.length,k=>move(k===9?25:tasks.findIndex(t=>t[0]===k)),sceneAt(done)];
                """),
                '13': ('story.js','function show(n)', """
                    let jlPage=0;
                    window.elSlides=()=>[jlPage,17,k=>k===0?show(-1):k<4?learn(k-1):show(k-4),4+answers.size];
                """)
            }[lesson]
            script=page.with_name(file)
            code=script.read_text(encoding='utf8')
            assert anchor in code, script
            code=code.replace(anchor,bridge+'\n'+anchor,1)
            if lesson=='13':
                for fn, position in [('show(n)','n<0?0:n+4'),('learn(page)','page+1'),('spell()','16'),('results()','16')]:
                    code=code.replace('function '+fn+'{','function '+fn+'{jlPage='+position+';',1)
            if lesson=='7':
                anchor = 'function voice(id,sentence,done){\n  stopSpeech();'
                assert anchor in code, script
                code = code.replace(anchor,anchor+"\n  if(id==='basket'&&window.EL_WORD_VOICE?.play(sentence,null,()=>done?.()))return;",1)
            if lesson=='13':
                anchor = 'function playWord(i){\n stop();'
                assert anchor in code, script
                code = code.replace(anchor,anchor+'\n if(window.EL_WORD_VOICE?.play(items[i][0]))return;',1)
            script.write_text(code,encoding='utf8')
            s=s.replace(file+'?v=',file+'?v=wordvoice1-slides6-')
        if lesson=='6':
            s=s.replace('Слайд 1 из 6 · ', '').replace('Слайд 6 из 6 · ', '')
            s=s.replace('add("p","Слайд "+(idx+2)+" из 6","small");','')
            # Revisiting a screen must not increment the lesson total twice.
            s=s.replace('let idx=-1,done=0', 'const credited=new Set();let idx=-1,done=0')
            s=s.replace('idx=-1;done=0;', 'idx=-1;done=0;credited.clear();')
            for tail, token in [('group.hidden=true','cursor'), ('next.disabled=solved.size','key')]:
                s=s.replace('done++;progress.value=done;'+tail,
                            'credited.add(idx+":"+ '+token+');done=credited.size;progress.value=done;'+tail)
        tags = (f'<link rel="stylesheet" href="{base}studio/theme.css?v=clean1">'
                f'<script src="{base}studio/app.js?v=night2" data-role="{role}" data-lesson="{lesson}"></script>')
        s, count = re.subn(r'<meta charset="utf-8"\s*/?>',lambda m:m[0]+tags,s,count=1,flags=re.I)
        if not count:
            s = re.sub(r'<head\b[^>]*>',lambda m:m[0]+tags,s,count=1,flags=re.I)
        finish = f'<link rel="stylesheet" href="{base}studio/design.css?v=night2"><script defer src="{base}studio/design.js?v=motion1"></script>'
        if role in ('home','lesson') and int(lesson) <= 15:
            finish += (f'<link rel="stylesheet" href="{base}studio/journey.css?v=accent3">'
                       f'<script defer src="{base}studio/journey.js?v=18"></script>')
        if role == 'lesson' and 1 <= int(lesson) <= 15:
            finish = f'<link rel="stylesheet" href="{base}studio/wheel.css?v=night2">' + finish
            if int(lesson) <= 10:
                finish += f'<script defer src="{base}words/catalog.js?v=wheel1"></script>'
            finish += f'<script defer src="{base}studio/wheel.js?v=wordvoice1" data-lesson="{lesson}"></script>'
        if lesson == '1':
            # Keep exercises distinct from legacy slide-number labels even with cached CSS.
            if 'id="lessonWork"' in s:
                assert s.count('data-step="') == 7
                s = s.replace('class="step active" data-step=', 'class="fishing-task active" data-step=')
                s = s.replace('class="step" data-step=', 'class="fishing-task" data-step=')
                s = s.replace("querySelectorAll('.step')", "querySelectorAll('#lessonWork [data-step]')")
                assert s.count('class="fishing-task') == 7 and "querySelectorAll('#lessonWork [data-step]')" in s
                finish += """<style>
#lessonWork .fishing-task{display:none!important}
#lessonWork.show .fishing-task.active{display:block!important}
main:has(#lessonWork.show) .lesson-head .lesson-title{display:none!important}
</style><script>
document.addEventListener('DOMContentLoaded',()=>{
 const slide=Number(new URLSearchParams(location.search).get('slide'));
 if(Number.isInteger(slide)&&slide>=2&&slide<=8){
  document.getElementById('start').click();
  current=slide-2;
  render();
 }
});
</script>"""
            # Also protect the cover when returning to the introduction from browser history.
            finish += '<style>body:has(#overview:not(.hidden):not([hidden])) .jlHead .jlArt{display:none!important}</style>'
        if lesson == '1' and page.name == 'index.html':
            finish += (f'<link rel="stylesheet" href="{base}studio/lesson-pilot.css?v=1">'
                       f'<script defer src="{base}studio/lesson-pilot.js?v=night2"></script>')
        if role == 'home':
            finish = finish.replace('?v=night2', '?v=night2-home')
            if page.name == 'index.html':
                finish += f'<link rel="stylesheet" href="{base}studio/vanilla.css?v=1">'
                finish += (f'<link rel="stylesheet" href="{base}studio/conversation-entry.css?v=1">'
                           f'<script defer src="{base}studio/conversation-entry.js?v=1"></script>')
                s = s.replace('name="theme-color" content="#133c33"', 'name="theme-color" content="#fff8e9"')
        if role == 'lesson' and 1 <= int(lesson) <= 15:
            finish += (f'<script src="{base}studio/word-voice.js?v=1"></script>'
                       f'<link rel="stylesheet" href="{base}studio/course16.css?v=clean1">'
                       f'<script defer src="{base}studio/course16.js?v=4"></script>')
        finish += f'<link rel="stylesheet" href="{base}studio/night.css?v=4">'
        s = s.replace('</head>',finish+'</head>',1) if '</head>' in s else s + finish
        assert 'studio/app.js' in s, rel
        # Respect the safe area of phones with a cutout and allow pinch zoom.
        viewport = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
        s = re.sub(r'<meta name="viewport"[^>]*>', '', s, flags=re.I)
        s = s.replace(tags, viewport + tags, 1).replace('href="home.css"', 'href="home.css?v=phone2"')
        # Legacy lessons ship their own phone breakpoints inside the archived HTML.
        if lesson in ('1', '2', '3'):
            # Retire the older button-label based fade; journey tracks actual slides.
            s = s.replace("target.animate([{opacity:.25},{opacity:1}],{duration:350,easing:'ease-in-out'});", "")
            narrow = (', (pointer:coarse) and (orientation:portrait) and (max-width:1100px) and (max-aspect-ratio:2/3)'
                      ', (pointer:coarse) and (orientation:portrait) and (max-device-width:540px)')
            s = re.sub(r'@media\(max-width:(?:520|740|850)px\)', lambda m: m[0] + narrow, s)
        page.write_text(s,encoding='utf8')

    # Fail the build rather than publish a lesson that silently drops the common dark palette.
    for number in range(1,17):
        page = root / f'lesson-{number}' / 'index.html'
        assert 'studio/night.css?v=4' in page.read_text(encoding='utf8'), page
