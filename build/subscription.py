import pathlib, re, shutil
root = pathlib.Path('site')
for page in root.rglob('*.html'):
    s = page.read_text(encoding='utf-8')
    if 'data-el-global-header="1"' not in s: continue
    href = '../' * len(page.relative_to(root).parts[:-1]) + 'subscription/'
    link = '<a data-el-subscription href="'+href+'" style="position:static;display:inline-block;width:auto;height:auto;border:0;border-radius:22px;padding:9px 10px;color:inherit;text-decoration:none;font:inherit">Подписка</a>'
    base = href.removesuffix('subscription/')
    lesson = re.fullmatch(r'lesson-(\d+)', page.parent.name)
    room = base + 'tutors/' + ('?lesson=' + lesson[1] if lesson else '')
    link = '<a href="' + room + '">Репетиторы</a>' + link
    if page == root/'index.html':
        s = s.replace('<section class="catalog"', '<a href="tutors/" style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;margin:18px 0;border-radius:20px;color:#fffbeb;background:#153e34;text-decoration:none"><span><strong style="font:600 23px Georgia">Репетиторы</strong><br><span style="font:14px system-ui;color:#dbeada">Видеоурок и чат один на один</span></span><span style="font-size:26px;color:#ffdb8e">→</span></a><section class="catalog"', 1)
    s, count = re.subn(r'(<header data-el-global-header="1"[^>]*>.*?)(</nav>)',lambda m:m.group(1)+link+m.group(2),s,count=1,flags=re.S)
    assert count == 1, page
    s = s.replace('studio/design.css?v=practice3', 'studio/design.css?v=tutors1')
    page.write_text(s,encoding='utf-8')
dest = root/'subscription'
dest.mkdir(exist_ok=True)
(dest/'index.html').write_text('''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Подписка — English Logic</title><style>*{box-sizing:border-box}body{margin:0;background:#f9faf7;color:#243b34;font:16px system-ui}header{padding:16px;border-bottom:1px solid #dce2d8}header strong{font: bold 22px Georgia,serif}nav{display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;font-size:13px}nav a{color:inherit;text-decoration:none}nav [aria-current]{border-bottom:1px solid #536b4e}main{max-width:440px;margin:32px auto;padding:0 20px}h1{font-size:26px;margin:0 0 8px}p{color:#64765d;font-size:14px}fieldset{border:0;padding:0;margin:24px 0}label{display:flex;align-items:center;gap:12px;padding:16px 12px;border-radius:8px;cursor:pointer}label:has(input:checked){background:#e3e9df}label strong{margin-left:auto}input{accent-color:#536b4e}button{width:100%;border:0;border-radius:8px;padding:15px;background:#536b4e;color:white;font:inherit;cursor:pointer}</style></head><body><header><strong>English Logic</strong><nav><a href="../">Уроки</a><a href="../#practice">Практика</a><a href="../#progress">Прогресс</a><a href="../#library">Библиотека</a><a href="./" aria-current="page">Подписка</a></nav></header><main><h1>Подписка</h1><p>Полный доступ ко всем урокам</p><fieldset aria-label="Тариф"><label>1 месяц<strong>299 ₽</strong><input type="radio" name="plan" value="1"></label><label>3 месяца<strong>699 ₽</strong><input type="radio" name="plan" value="3" checked></label><label>1 год<strong>1 990 ₽</strong><input type="radio" name="plan" value="12"></label></fieldset><button type="button" id="continue">Продолжить</button><p id="status" role="status" hidden>Оплата пока недоступна.</p></main><script>document.getElementById('continue').addEventListener('click',()=>{document.getElementById('status').hidden=false})</script></body></html>''',encoding='utf-8')

subscription = root / 'subscription/index.html'
subscription.write_text(subscription.read_text().replace('</head>', '''
<link rel="stylesheet" href="../studio/theme.css?v=phone2">
<link rel="stylesheet" href="../studio/design.css?v=night2">
<script src="../studio/app.js?v=night2" data-role="subscription" data-lesson="0"></script>
<script defer src="../studio/design.js"></script><link rel="stylesheet" href="../studio/night.css?v=3"></head>'''))


shutil.copytree(pathlib.Path(__file__).parent/'tutors',root/'tutors',dirs_exist_ok=True)

# All public screens share the same header, including the standalone home page.
for page in root.rglob('*.html'):
    source = page.read_text(encoding="utf-8")
    if 'http-equiv="refresh"' in source or ('studio/design.js' not in source and page != root/'tutors/index.html'):
        continue
    base = '../' * len(page.relative_to(root).parts[:-1])
    tags = (f'<link rel="stylesheet" href="{base}studio/drawer.css?v=night2">'
            f'<script defer src="{base}studio/drawer.js?v=1"></script>')
    if 'studio/night.css' not in source:
        tags += f'<link rel="stylesheet" href="{base}studio/night.css?v=3">'
    page.write_text(source.replace('</head>', tags + '</head>', 1), encoding="utf-8")

from standalone import install_app
install_app(root)
