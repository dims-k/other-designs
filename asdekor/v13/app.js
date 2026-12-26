const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Смена декорации: старые щиты уходят вверх, новые опускаются на пол.
let turn = 0;
async function setScene(id) {
  if (root.dataset.scene === id) return;
  const mine = ++turn;
  const next = $(`.set[data-set="${id}"]`);
  const old = $$('.set').filter((s) => !s.hidden);
  $$('.tab').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.go === id)));
  $$('img', next).forEach((i) => { i.loading = 'eager'; });
  root.dataset.scene = id;
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--wall').trim();
  const move = (set, frames, opts) => $$('.flat', set).map((f, k) => f.animate(frames, { delay: k * 55, fill: 'both', ...opts }));
  if (!calm.matches) {
    const out = old.flatMap((s) => move(s, [{ transform: 'none' }, { transform: 'translateY(-110svh)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.9,.4)' }));
    await Promise.all(out.map((a) => a.finished.catch(() => {})));
    out.forEach((a) => a.cancel());
    if (mine !== turn) return;
  }
  $$('.set').forEach((s) => { s.hidden = s !== next; });
  $('.boards').scrollLeft = 0;
  if (!calm.matches) {
    move(next, [{ transform: 'translateY(-110svh)' }, { transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.16,1,.3,1)' })
      .forEach((a) => a.finished.then(() => a.cancel(), () => {}));
  }
}
$$('.tab').forEach((t) => t.addEventListener('click', () => {
  setScene(t.dataset.go);
  t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
}));

const rail = $('.rail');
$$('[data-dir]').forEach((b) => b.addEventListener('click', () =>
  rail.scrollBy({ left: b.dataset.dir * rail.clientWidth * 0.7, behavior: calm.matches ? 'auto' : 'smooth' })));
const edges = () => {
  $('[data-dir="-1"]').disabled = rail.scrollLeft < 8;
  $('[data-dir="1"]').disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
};
rail.addEventListener('scroll', edges, { passive: true });
addEventListener('resize', edges);
edges();

// Сообщение собирается здесь и никуда не отправляется без самого человека.
const form = $('#form');
const need = { Шары: 'Нужны шары', Фотозона: 'Нужна фотозона', Свадьба: 'Нужно свадебное оформление', Открытие: 'Нужно оформить входную зону на открытие' };
function message() {
  const f = new FormData(form);
  const [y, m, d] = String(f.get('date') || '').split('-');
  const place = f.get('place').trim();
  const idea = f.get('idea').trim();
  let t = `Здравствуйте! ${need[f.get('what')]}`;
  if (d) t += ` на ${d}.${m}.${y}`;
  t += '.';
  if (place) t += ` Место: ${place}.`;
  if (idea) t += ` ${idea}`;
  return t;
}
function refresh() {
  const text = message();
  $('#msg').textContent = text;
  const q = encodeURIComponent(text);
  $('#send-tg').href = `https://t.me/ASdeKor?text=${q}`;
  $('#send-wa').href = `https://wa.me/79235088823?text=${q}`;
}
form.addEventListener('input', refresh);
form.addEventListener('submit', (e) => { e.preventDefault(); $('#send-tg').click(); });
const now = new Date();
form.date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
refresh();
$('#send-vk').addEventListener('click', async () => {
  const status = $('#status');
  window.open('https://vk.ru/asdekoryurga', '_blank', 'noopener');
  try {
    await navigator.clipboard.writeText(message());
    status.textContent = 'Текст скопирован. Вставьте его в сообщение группе.';
  } catch {
    status.textContent = 'Скопировать не вышло. Выделите текст сообщения выше и скопируйте вручную.';
  }
});
$$('[data-pick]').forEach((a) => a.addEventListener('click', () => { form.what.value = a.dataset.pick; refresh(); }));

const view = $('#view');
$$('.zoom').forEach((b) => b.addEventListener('click', () => {
  const pic = $('img', view);
  pic.src = b.dataset.full;
  pic.alt = b.dataset.alt;
  $('p', view).textContent = b.dataset.alt;
  view.showModal();
}));
$('#close').addEventListener('click', () => view.close());
view.addEventListener('click', (e) => { if (e.target === view) view.close(); });
$('#want').addEventListener('click', () => {
  const alt = $('p', view).textContent;
  view.close();
  form.idea.value = `Хочу похожее на вашу работу: ${alt}.`;
  form.what.value = /фотозона|щит|арка|рама|декорац/i.test(alt) ? 'Фотозона' : /стол|церемон|подиум|колонн|свеч/i.test(alt) ? 'Свадьба' : 'Шары';
  refresh();
  $('#order').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  form.idea.focus({ preventScroll: true });
});
