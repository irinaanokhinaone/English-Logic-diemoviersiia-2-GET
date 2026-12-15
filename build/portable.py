"""Pack the generated site for private review without a server or a Pages deploy."""
import base64, json, mimetypes, re, sys
from pathlib import Path
root = Path("site")
files = {}
for path in root.rglob('*'):
    if not path.is_file() or '-v42' in path.parts[1]:
        continue
    name = '/' + path.relative_to(root).as_posix()
    if path.suffix in ('.html', '.css', '.js'):
        text = path.read_text()
        text = text.replace("new URL('../',tag.src || location.href)", "new URL('/',document.baseURI)")
        text = text.replace("tag.src?new URL('../',tag.src):new URL(document.baseURI)", "new URL('/',document.baseURI)")
        text = text.replace("location.pathname.split('/lesson-')[0]", "new URL(document.baseURI).pathname.split('/lesson-')[0]")
        text = text.replace('new URLSearchParams(location.search)', 'new URLSearchParams(new URL(document.baseURI).search)')
        text = text.replace('location.reload()', 'parent.render()')
        text = text.replace("history.replaceState(null,'','#'+next.id)", "parent.anchor('#'+next.id)")
        text = text.replace("history.replaceState(null,'',index<0?", "parent.anchor(index<0?")
        files[name] = ['',text]
    else:
        files[name] = [mimetypes.guess_type(name)[0] or 'application/octet-stream',base64.b64encode(path.read_bytes()).decode()]
shell = Path(__file__).with_name('portable.html').read_text()
Path(sys.argv[1]).write_text(shell.replace('/*ARCHIVE*/',json.dumps(files,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')))
