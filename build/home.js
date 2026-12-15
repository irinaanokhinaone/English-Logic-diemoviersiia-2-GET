(() => {
  const header = document.querySelector('[data-el-global-header]');
  const wheel = document.querySelector('.wheel');
  const cards = [...wheel.querySelectorAll('article')];
  const filters = [...document.querySelectorAll('.filters button')];
  const open = document.querySelector('#open');
  const prefix = 'english-logic.home.v1.';
  const memory = new Map();
  function read(key) {
    try { return localStorage.getItem(prefix + key) ?? memory.get(key); }
    catch { return memory.get(key); }
  }
  function save(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(prefix + key, value); } catch {}
  }
  let favorites = false;
  function show() {
    filters.forEach((button, i) => button.setAttribute('aria-pressed', String(Boolean(i) === favorites)));
    const query=document.querySelector('#findLesson')?.value.trim().toLowerCase()||'';
    for (const card of cards) {
      const saved = read('star.' + card.dataset.number) === '1';
      card.querySelector('button').setAttribute('aria-pressed', String(saved));
      card.hidden = (favorites && !saved) || (query && (/^\d+$/.test(query) ? card.dataset.number!==query : !card.innerText.toLowerCase().includes(query)&&!card.textContent.toLowerCase().includes(query)));
    }
    wheel.querySelector('p').textContent=query?'Нет таких уроков. Попробуй другую тему.':'Нажми на закладку рядом с уроком, чтобы добавить его в избранное.';
    wheel.querySelector('p').hidden = cards.some(card => !card.hidden);
  }
  document.addEventListener('el:filter',show);
  function refresh() {
    const last = read('last');
    const current = cards.find(card => card.dataset.number === last) || cards[0];
    cards.forEach(card => card.classList.toggle('current', card === current));
    open.href = current.querySelector('a').href;
    open.querySelector('span').textContent = last ? 'Продолжить' : 'Начать';
    document.querySelector('#where').textContent = current.querySelector('small').textContent;
    document.querySelector('h2').textContent = current.querySelector('strong').textContent;
    show();
  }
  filters.forEach((button, i) => button.onclick = () => {
    favorites = Boolean(i);
    show();
    wheel.scrollTop = 0;
  });
  for (const card of cards) {
    const button = card.querySelector('button');
    button.onclick = () => {
      const key = 'star.' + card.dataset.number;
      save(key, read(key) === '1' ? '0' : '1');
      show();
      if (card.hidden) filters[1].focus({preventScroll:true});
    };
  }
  header.querySelector('strong').textContent = 'English Logic';
  header.querySelector('nav button').onclick = () => {
    document.querySelector('#findLesson').value='';
    filters[0].click();
    wheel.focus({preventScroll:true});
    document.querySelector('.catalog').scrollIntoView();
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    const match = link?.pathname.match(/\/lesson-(\d+)\//);
    if (match) save('last', match[1]);
  }, true);
  addEventListener('pageshow', refresh);
  addEventListener('storage', refresh);
  refresh();
})();
