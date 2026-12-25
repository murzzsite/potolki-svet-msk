const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/2TSWE52K6W';

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* конструктор */
  const builder = $('#builder'), room = $('#room'), area = $('#area');
  const HINTS = {
    mat: 'Мат выглядит спокойно, как обычный ровный потолок, без отражений.',
    satin: 'Сатин даёт мягкий отсвет и тоже смотрится спокойно.',
    gloss: 'Глянец визуально поднимает потолок, но в нём видны светильники и экран телевизора.'
  };
  const names = sel => $$(sel, builder).filter(i => i.checked).map(i => i.dataset.name);
  let summary = '';
  const render = () => {
    const on = new Set($$('input[name="light"], input[name="node"]', builder).filter(i => i.checked).map(i => i.value));
    $$('[data-l]', room).forEach(g => g.classList.toggle('on', on.has(g.dataset.l)));
    const finish = $('input[name="finish"]:checked', builder).value;
    room.dataset.finish = finish;
    room.dataset.warm = $('input[name="warm"]:checked', builder).value;
    $('#finishHint').textContent = HINTS[finish];
    $('#areaOut').textContent = area.value + ' м²';
    const light = names('input[name="light"]'), nodes = names('input[name="node"]');
    summary = `Потолок около ${area.value} м². Полотно ${names('input[name="finish"]')[0]}. `
      + `Освещение: ${light.length ? light.join(', ') : 'пока не выбран'}, ${names('input[name="warm"]')[0]}.`
      + (nodes.length ? ` Узлы: ${nodes.join(', ')}.` : '');
    $('#summary').textContent = summary;
    $('#toWa').href = 'https://wa.me/79232291137?text=' + encodeURIComponent('Здравствуйте! Нужен расчёт. ' + summary);
  };
  builder.addEventListener('input', render);
  builder.addEventListener('submit', e => e.preventDefault());
  $('#toForm').addEventListener('click', () => { $('#msg').value = summary; });
  render();

  /* слои: разъезжаются по скроллу */
  const sec = $('#layers'), box = $('#stack');
  const items = $$('.layers__list li'), plates = $$('.ly', box);
  let active = -1, ticking = false;
  const draw = () => {
    ticking = false;
    if (!sec.classList.contains('is-pinned')) return;
    const r = sec.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    const i = Math.min(3, Math.floor(p * 4));
    // слегка поворачиваем сборку вместе со скроллом
    box.style.transform = `rotateX(${62 - p * 8}deg) rotateZ(${-44 + p * 26}deg)`;
    box.classList.toggle('lit', i === 3);
    if (i !== active) {
      active = i;
      items.forEach((li, n) => li.classList.toggle('on', n === i));
      plates.forEach((pl, n) => pl.classList.toggle('on', n === i || (i === 3 && n === 2)));
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  const mode = () => {
    const pin = !reduce && innerHeight >= 600;
    sec.classList.toggle('is-pinned', pin);
    if (!pin) { box.classList.add('lit'); box.style.transform = ''; }
    active = -1;
    req();
  };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', mode);
  mode();

  /* чек-лист */
  const boxes = $$('.check__list input');
  $('#ckT').textContent = boxes.length;
  boxes.forEach(b => b.addEventListener('change', () => {
    const n = boxes.filter(x => x.checked).length;
    $('#ckN').textContent = n;
    $('#bulb').style.setProperty('--k', n / boxes.length);
  }));

  /* форма */
  const form = $('#leadForm'), note = $('#formNote');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;
    if (!data.name.trim() || data.phone.replace(/\D/g, '').length < 10) { note.textContent = 'Укажите имя и телефон, не меньше 10 цифр.'; return; }
    if (!form.consent.checked) { note.textContent = 'Отметьте согласие на обработку данных.'; return; }
    delete data.consent;
    btn.disabled = true;
    btn.textContent = 'Отправляем…';
    note.textContent = '';
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.reset();
      note.textContent = 'Заявка отправлена. Мы свяжемся с вами.';
    } catch (err) {
      note.textContent = 'Заявка не отправилась. Позвоните: 8 923 229-11-37';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Отправить заявку на расчёт';
    }
  });
})();
