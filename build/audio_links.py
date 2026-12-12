import pathlib,shutil
for p in pathlib.Path('site').rglob('*'):
    if p.is_file() and p.suffix in ('.html','.js'):
        s=p.read_text(encoding='utf-8')
        t=s.replace("new Audio(root+'/audio/'+", "new Audio('https://cdn.jsdelivr.net/gh/irinaanokhinaone/English-Logic-diemoviersiia-2-GET@audio-assets/audio/'+")
        if s!=t: p.write_text(t,encoding='utf-8')
if pathlib.Path('site/audio').exists(): shutil.rmtree('site/audio')
