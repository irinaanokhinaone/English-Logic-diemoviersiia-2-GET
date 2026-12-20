"""Install Ginger after the regular course UI so its player stays independent."""
import json
from pathlib import Path
import shutil
import zipfile

def install(root):
    build = Path(__file__).parent
    dest = root / 'ginger'
    shutil.copytree(build / 'ginger', dest)
    with zipfile.ZipFile(build / 'ginger-media.zip') as audio:
        audio.extractall(dest)
    with zipfile.ZipFile(build / 'ginger-cues.zip') as audio:
        audio.extractall(dest)
    cue_file = dest / 'feedback.txt'
    feedback = {}
    for block in cue_file.read_text(encoding='utf8').strip().split('#')[1:]:
        number, *phrases = block.splitlines()
        feedback[number] = [row.split('|') for row in phrases]
    cue_file.unlink()
    course = {}
    source = dest / 'dialogues.txt'
    for block in source.read_text(encoding='utf8').strip().split('#')[1:]:
        rows = block.strip().splitlines()
        key, topic, retry, translation = rows[0].split('|')
        turns, lines = [], [[retry, translation]]
        for row in rows[1:]:
            fields = row.split('|')
            assert len(fields) in (5, 8)
            turn = dict(q=len(lines), answers=[], replies=[])
            lines.append(fields[:2])
            for i in range(2, len(fields), 3):
                turn['answers'].append(fields[i].split('/'))
                turn['replies'].append(len(lines))
                lines.append(fields[i+1:i+3])
            turns.append(turn)
        sync = dest / key / 'mouth.json'
        speech = json.loads(sync.read_text())
        sync.unlink()
        assert len(lines) == len(speech) and all(speech)
        assert all((dest / key / f'{i}.mp3').is_file() for i in range(len(lines)))
        cue_sync = dest / key / 'cues.json'
        frames = json.loads(cue_sync.read_text())
        cue_sync.unlink()
        assert len(frames) == len(feedback[key]) and all(frames)
        cues = {}
        for name, phrase, ru in feedback[key]:
            assert name not in cues
            cues[name] = len(lines)
            clip = dest / key / f'cue-{name}.mp3'
            clip.rename(dest / key / f'{len(lines)}.mp3')
            lines.append([phrase,ru])
        speech.extend(frames)
        assert all(str(i+1) in cues for i in range(len(turns))) and 'win' in cues
        course[key] = dict(cues=cues,id=int(key), topic=topic, turns=turns, lines=lines, speech=speech)
    source.unlink()
    assert sorted(map(int,course)) == list(range(8,14))
    (dest / 'course.js').write_text('const course='+json.dumps(course, ensure_ascii=False, separators=(',',':')),encoding='utf8')
    def replace(number, file, marker, value):
        page = root / f'lesson-{number}' / file
        data = page.read_text(encoding='utf8')
        assert marker in data, (page,marker)
        page.write_text(data.replace(marker,value,1),encoding='utf8')
    for num in course:
        tag = f'<script src="../ginger/launch.js?v=emotion1" data-lesson="{num}"></script>'
        replace(num,'index.html','</head>',tag+'</head>')
    for number, selector in [(8,'dinner-result'), (9,'el9-reward'), (11,'finish')]:
        code = f'<script>document.getElementById("{selector}").append(window.elGingerLink())</script>'
        replace(number,'index.html','</body>',code+'</body>')
    replace(10,'album.js','result.append(nextLesson,items);','result.append(window.elGingerLink(),nextLesson,items);')
    replace(12,'match.js','if(pos===25){','if(pos===25){t.append(window.elGingerLink());')
    replace(13,'story.js',"stage('Результаты','Урок 13');","stage('Результаты','Урок 13');panel.append(window.elGingerLink());")
    for number, file, marker, stop in [
        (8,'scene.js','function stopSpeech()', 'stopSpeech'),
        (9,'scene.js',"window.addEventListener('pagehide',reset)", 'reset'),
        (10,'album.js','function stopVoice()', 'stopVoice'),
        (11,'garden.js','function stop()', 'stop'),
        (12,'match.js','function stop()', 'stop'),
        (13,'story.js','function stop()', 'stop')]:
        replace(number,file,marker,f"document.addEventListener('ginger:open',{stop});\n"+marker)
        replace(number,'index.html',file+'?v=',file+'?v=ginger1-')
