"""Generate a stable home-screen entry from the same home template as the website."""
import json
import re


def install_app(root):
    manifest = {
        "id": "./", "scope": "./", "start_url": "./app.html",
        "name": "English Logic", "short_name": "English Logic", "lang": "ru",
        "icons": [{"src": f"./studio/cat-{size}.png", "sizes": f"{size}x{size}", "type": "image/png"}
                  for size in (192, 512)],
        "display": "standalone", "theme_color": "#133c33", "background_color": "#f5f4eb"
    }
    (root / "manifest.webmanifest").write_text(json.dumps(manifest), encoding="utf-8")
    page = root / "index.html"
    source = page.read_text(encoding="utf-8")
    source = re.sub(r'<title>[^<]*</title>', '<title>English Logic</title>', source, count=1, flags=re.I)
    meta = '''<link rel="manifest" href="./manifest.webmanifest?v=cat4">
<link rel="apple-touch-icon" sizes="180x180" href="./studio/cat-180.png">
<link rel="icon" type="image/png" sizes="32x32" href="./studio/cat-32.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="English Logic">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#133c33">
'''
    # The viewport declaration stays first. Use a fresh URL for the shared layout code.
    source = source.replace('<link rel="stylesheet"',meta+'<link rel="stylesheet"',1)
    source = source.replace("studio/app.js?v=phone2","studio/app.js?v=standalone1")
    source = source.replace('src="studio/design.js"', 'src="studio/design.js?v=standalone1"')
    # Existing home-screen icons can still point at the root or at a versioned query.
    redirect = '''<script>
(() => {
 const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
 const phone = /iPhone|iPod/i.test(navigator.userAgent) || Math.min(screen.width,screen.height)<=540 ||
    (innerWidth<=1100 && innerHeight>innerWidth*1.5);
 if (window.top===window && installed && phone) {
   const entry = new URL('./app.html', location.href);
   entry.search = location.search;
   entry.hash = location.hash;
   location.replace(entry.href);
 }
})();
</script>'''
    page.write_text(source.replace(meta, meta+redirect,1), encoding="utf-8")

    # Inline the small style bundle so the icon never pairs stale desktop CSS with new markup.
    def styles(match):
        css = (root / match[1]).read_text(encoding="utf-8")
        # Use the compact rules in portrait, including a wide viewport without a coarse pointer.
        css = re.sub(r'@media [^{]*\(pointer:coarse\)[^{]*\(orientation:portrait\)[^{]*\{',
                     lambda m: m[0][:-1] + ', (orientation:portrait) and (max-width:1100px) {', css)
        return '<style>' + css + '</style>'

    app = re.sub(r'<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">',styles,source)
    app = app.replace('<html lang="ru">','<html lang="ru" data-el-launch="app">',1)
    assert 'data-el-launch="app"' in app and 'data-el-subscription' in app
    assert 'rel="stylesheet"' not in app
    (root / 'app.html').write_text(app,encoding="utf-8")
