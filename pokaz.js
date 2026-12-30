// Только для версии на просмотр (GitHub Pages): сервера нет, поэтому заявки никуда не уходят, а подбор моделей посчитан заранее.
(() => {
  const B = '/draft-vozrozhdenie-krasnoyarsk';
  const nastoyashchiy = window.fetch.bind(window);
  const TEKST = 'Это версия для просмотра, заявки с неё не отправляются. На рабочем сайте здесь появится «Заявка принята».';
  let podbor;
  window.fetch = async (u, o) => {
    if ((o?.method ?? 'GET').toUpperCase() === 'POST')
      return new Response(JSON.stringify({ ok: false, oshibki: { obshchaya: TEKST } }), { headers: { 'Content-Type': 'application/json' } });
    const a = new URL(String(u?.url ?? u), location.href);
    if (a.pathname === `${B}/api/podbor.php`) {
      podbor ??= await (await nastoyashchiy(`${B}/podbor.json`)).json();
      const g = (k) => a.searchParams.get(`k_${k}`) ?? '';
      const k = [g('komu'), g('kamen'), a.searchParams.getAll('k_eshche[]').sort().join(''), g('budzhet')].join('.');
      return new Response(podbor.html[podbor.klyuchi[k]] ?? '', { status: k in podbor.klyuchi ? 200 : 404 });
    }
    return nastoyashchiy(u, o);
  };
  // «Заказать» в карточке: на контактах показываем, что выбрал человек. На рабочем сайте это делает сервер
  const polozhit = (x) => {
    try { sessionStorage.setItem('pokaz-pril', JSON.stringify(x)); } catch {}
  };
  const t = (e) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
  document.addEventListener('submit', (e) => {
    const f = e.target.closest?.('[data-tovar]');
    if (!f) return;
    const stroki = [...f.querySelectorAll('input[type=radio]:checked')].map((i) => {
      const gr = i.closest('fieldset')?.querySelector('legend');
      return [t(gr), t(i.closest('label'))].filter(Boolean).join(': ');
    });
    polozhit({ z: 'Вы выбрали', n: t(f.querySelector('h1')), s: t(f.querySelector('[data-cena]')), l: stroki, a: location.pathname + location.search });
  });
  addEventListener('DOMContentLoaded', () => {
    const f = document.querySelector('#zayavka');
    if (!f || location.pathname !== `${B}/kontakty/` || !/[?&]tovar=/.test(location.search) || f.querySelector('.pril')) return;
    let x;
    try { x = JSON.parse(sessionStorage.getItem('pokaz-pril')); } catch {}
    if (!x?.n) return;
    const el = (n, c, s) => Object.assign(document.createElement(n), c ? { className: c } : {}, s ? { textContent: s } : {});
    const d = el('div', 'pril'), p = el('p');
    p.append(el('b', '', x.n), x.s ? `, ${x.s[0].toLowerCase()}${x.s.slice(1)}` : '');
    d.append(el('p', 'pril-z', x.z), p);
    if (x.l.length) {
      const de = el('details'), ul = el('ul');
      x.l.forEach((s) => ul.append(el('li', '', s)));
      de.append(el('summary', '', 'Что в заявке'), ul);
      d.append(de);
    }
    d.append(Object.assign(el('a', 'link', 'Изменить выбор'), { href: x.a }));
    f.prepend(d);
  });
})();
