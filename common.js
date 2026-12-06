/* Partagé par toutes les pages : équipe, galerie de figures, navigation.
   Photo : img/<prenom-nom>.jpg   CV : cv/<prenom-nom>.pdf  (ex. img/sinda-ben-othmen.jpg, cv/sinda-ben-othmen.pdf)
   LinkedIn : li: '...'   GitHub : gh: '...'   Profil court : bio: '...'   f: true = Élève ingénieure */
const TEAM = [
  {n: 'Rayen Lamouchi', bio: 'Systèmes embarqués et robotique : STM32 sous FreeRTOS, bus CAN, Linux embarqué, ROS 2 et IA embarquée.',
   li: 'https://linkedin.com/in/lamouchi-rayen-24225a400'},
  {n: 'Sinda Ben Othmen', f: true, bio: 'IA embarquée, logiciel et systèmes embarqués : STM32, Raspberry Pi, ROS, Edge Impulse et vision par ordinateur.',
   li: 'https://www.linkedin.com/in/sinda-ben-othmane/'},
  {n: 'Lilia Lazhari', f: true, bio: 'Systèmes embarqués, IoT et IA : STM32, ESP32, bus CAN, NVIDIA Jetson Nano et vision par ordinateur.',
   li: 'https://www.linkedin.com/in/lilia-lazhari/'},
  {n: 'Mohamed Anes Chelbi', bio: 'Automatisme, systèmes embarqués et IoT : automates et TIA Portal, STM32, ESP32, MQTT et Node-RED.',
   li: 'https://www.linkedin.com/in/chelbi-mohamed-anes-340200375'},
  {n: 'Nourhene Ghodhbene', f: true, bio: 'Systèmes embarqués temps réel et IoT : STM32, QNX Neutrino, ESP32, MQTT et IA embarquée (NanoEdge AI).',
   li: 'https://www.linkedin.com/in/nourhene-ghodhbene-0994aa222'}
];
{
const $ = id => document.getElementById(id);
const slug = n => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '-');
const ini = n => n.split(' ').filter(w => w.length > 2).map(w => w[0]).slice(0, 2).join('').toUpperCase();

/* ---------- Équipe : <div class="team" data-team="all"> ou data-team="rayen-lamouchi,lilia-lazhari" ---------- */
document.querySelectorAll('[data-team]').forEach((box, b) => {
  const want = box.dataset.team === 'all' ? null : box.dataset.team.split(',');
  const list = TEAM.filter(m => !want || want.includes(slug(m.n)));
  box.innerHTML = list.map((m, i) => `<div class="mem">
    <img class="ph" src="img/${slug(m.n)}.jpg" alt="Photo de ${m.n}" width="120" height="120" data-n="${m.n}">
    <h3>${m.n}</h3><p class="role">Élève ingénieur${m.f ? 'e' : ''} · GE3 AII</p>
    <p class="bio">${m.bio || 'Profil à compléter.'}</p>
    <div class="act"><span class="soon" id="cv${b}-${i}">CV bientôt disponible</span>
    ${m.li ? `<a class="btn l" href="${m.li}">LinkedIn</a>` : ''}${m.gh ? `<a class="btn l" href="${m.gh}">GitHub</a>` : ''}</div></div>`).join('');
  box.querySelectorAll('img.ph').forEach(im => {
    const swap = () => { const d = document.createElement('div'); d.className = 'ph ini'; d.setAttribute('aria-hidden', 'true'); d.textContent = ini(im.dataset.n); im.replaceWith(d); };
    if (im.complete && !im.naturalWidth) swap(); else im.addEventListener('error', swap);
  });
  list.forEach((m, i) => {
    const url = `cv/${slug(m.n)}.pdf`;
    fetch(url, {method: 'HEAD'}).then(r => { if (r.ok) { const a = document.createElement('a'); a.className = 'btn p'; a.href = url; a.textContent = 'Voir le CV'; $(`cv${b}-${i}`).replaceWith(a); } }).catch(() => {});
  });
});

/* ---------- Galerie : window.FIGS = [[fichier, catégorie, 'Fig. x', légende], ...] ---------- */
if (window.FIGS) {
  const figs = window.FIGS, dir = window.FIGDIR || 'img/';
  const cats = ['Toutes', ...new Set(figs.map(f => f[1]))];
  let cat = 'Toutes';
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.id = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Figure agrandie');
  lb.innerHTML = '<button id="lbx" type="button" aria-label="Fermer">×</button><img id="lbi" alt=""><p id="lbc"></p>';
  document.body.appendChild(lb);
  const draw = () => {
    if ($('filt')) $('filt').innerHTML = cats.map(c => `<button type="button" aria-pressed="${c === cat}" data-c="${c}">${c}</button>`).join('');
    if ($('gal')) $('gal').innerHTML = figs.filter(f => cat === 'Toutes' || f[1] === cat).map(f =>
      `<figure class="fig2" tabindex="0" data-f="${f[0]}"><img src="${dir}${f[0]}.jpg" alt="${f[2]} – ${f[3]}" loading="lazy"><figcaption><b>${f[2]}</b> · ${f[3]}</figcaption></figure>`).join('');
  };
  draw();
  if ($('filt')) $('filt').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; draw(); } });
  const open = id => { const f = figs.find(x => x[0] === id); $('lbi').src = `${dir}${id}.jpg`; $('lbi').alt = f[3]; $('lbc').textContent = `${f[2]} · ${f[3]}`; lb.classList.add('on'); $('lbx').focus(); };
  const close = () => lb.classList.remove('on');
  document.addEventListener('click', e => { const f = e.target.closest('.fig2[data-f]'); if (f) open(f.dataset.f); });
  document.addEventListener('keydown', e => { const f = e.target.closest('[data-f]'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(f.dataset.f); } });
  $('lbx').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* ---------- Lien actif dans le menu et le sous-menu ---------- */
document.querySelectorAll('.nav, .subnav .wrap').forEach(group => {
  const links = [...group.querySelectorAll('a[href^="#"]')];
  if (!links.length) return;
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => {
      const on = a.getAttribute('href') === '#' + en.target.id;
      a.classList.toggle('on', on);
      if (on && (a.offsetLeft < group.scrollLeft || a.offsetLeft + a.offsetWidth > group.scrollLeft + group.clientWidth)) group.scrollLeft = a.offsetLeft - 16;
    });
  }), {rootMargin: '-45% 0px -50% 0px'});
  links.forEach(a => { const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) io.observe(t); });
});
}

/* ---------- Tableaux empilés sur mobile : étiquette de colonne pour chaque cellule ---------- */
document.querySelectorAll('table.stack').forEach(t => {
  const h = [...(t.tHead ? t.tHead.rows[0].cells : [])].map(c => c.textContent);
  t.querySelectorAll('tbody tr').forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = h[i] || ''; }));
});
