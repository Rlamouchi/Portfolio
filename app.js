{
const $ = id => document.getElementById(id);
const fr = (x, d = 0) => x.toLocaleString('fr-FR', {minimumFractionDigits: d, maximumFractionDigits: d});

/* ---------- Weibull ---------- */
const gamma = z => { // Lanczos
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
  const t = z + g + 0.5; return Math.sqrt(2 * Math.PI) * t ** (z + 0.5) * Math.exp(-t) * x;
};
const pres = [['RP', 2.0, 180000], ['RPL', 2.4, 140000], ['RAR', 1.8, 120000], ['EPL', 2.8, 170000], ['EPA', 2.2, 160000], ['LUB', 1.0, 90000], ['RGE', 1.6, 110000], ['BOB', 3.0, 180000]];
const names = {RP: 'Roulement principal', RPL: 'Roulements planétaires', RAR: 'Roulements arbre rapide', EPL: 'Étage planétaire', EPA: 'Étage parallèle', LUB: 'Lubrification', RGE: 'Roulements génératrice', BOB: 'Bobinage'};
$('wpres').innerHTML = pres.map(p => `<button type="button" data-p="${p[0]}" title="${names[p[0]]}">${p[0]}</button>`).join('');
$('wpres').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = pres.find(x => x[0] === b.dataset.p); $('wb').value = p[1]; $('we').value = p[2]; wcalc(); });
const s = $('wsvg');
let W = {};
const wcalc = () => {
  const b = +$('wb').value, h = +$('we').value;
  const mtbf = h * gamma(1 + 1 / b), b10 = h * (-Math.log(0.9)) ** (1 / b), r1 = Math.exp(-((8760 / h) ** b)), r5 = Math.exp(-((43800 / h) ** b));
  $('wbv').textContent = fr(b, 2); $('wev').textContent = fr(h) + ' h';
  $('wout').innerHTML = [[fr(mtbf / 1000, 0) + ' kh', 'MTBF = η Γ(1+1/β)'], [fr(b10 / 8760, 1) + ' ans', 'Durée B10'], [fr(r1, 3), 'R(1 an)'], [fr(r5, 3), 'R(5 ans)']].map(o => `<div><b>${o[0]}</b><span>${o[1]}</span></div>`).join('');
  $('wtxt').textContent = b < 0.95 ? 'β < 1 : taux de défaillance décroissant, défaillances de jeunesse. Le remplacement préventif est contre-productif.'
    : b <= 1.05 ? 'β ≈ 1 : taux constant, pannes aléatoires. L\'âge n\'apporte aucune information : corrective ou inspections (cas de la lubrification).'
    : 'β > 1 : taux croissant, usure. Une maintenance préventive par âge ou conditionnelle devient pertinente.';
  W = {b, h, b10}; draw();
};
const draw = () => {
  const w = s.clientWidth, H = s.clientHeight; if (!w) return;
  const {b, h, b10} = W, small = w < 520;
  const tmax = h * (-Math.log(0.002)) ** (1 / b);
  const m = {l: small ? 34 : 44, r: small ? 34 : 54, t: 14, b: 36};
  const iw = w - m.l - m.r, ih = H - m.t - m.b, N = 160;
  const lam = t => (b / h) * (t / h) ** (b - 1);
  const pts = [];
  for (let i = 0; i <= N; i++) { const t = Math.max(tmax * i / N, tmax / 2000); pts.push([t, Math.exp(-((t / h) ** b)), lam(t)]); }
  const lmax = b >= 1 ? lam(tmax) : lam(tmax * 0.03);
  const X = t => m.l + t / tmax * iw, Y = r => m.t + (1 - r) * ih, YL = l => m.t + (1 - Math.min(l / lmax, 1)) * ih;
  const yrs = tmax / 8760, step = yrs > 30 ? 10 : yrs > 12 ? 5 : yrs > 5 ? 2 : 1;
  let g = '';
  for (let r = 0; r <= 1.001; r += 0.25) g += `<line x1="${m.l}" x2="${m.l + iw}" y1="${Y(r)}" y2="${Y(r)}" stroke="var(--line)"/><text x="${m.l - 6}" y="${Y(r) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${fr(r, 2)}</text>`;
  for (let y = 0; y <= yrs; y += step) g += `<text x="${X(y * 8760)}" y="${H - 14}" text-anchor="middle" font-size="12" fill="var(--mute)">${y}</text>`;
  g += `<text x="${m.l + iw}" y="${H - 1}" text-anchor="end" font-size="12" fill="var(--mute)">années</text>`;
  if (!small) g += `<text x="${m.l + iw + 8}" y="${m.t + 10}" font-size="12" fill="#949398">λ(t)</text><text x="${m.l + iw + 8}" y="${m.t + ih}" font-size="12" fill="var(--mute)">0</text>`;
  g += `<line x1="${X(b10)}" x2="${X(b10)}" y1="${m.t}" y2="${m.t + ih}" stroke="var(--mute)" stroke-dasharray="3 4"/><text x="${X(b10) + 5}" y="${m.t + ih - 8}" font-size="12" fill="var(--mute)">B10</text>`;
  g += `<path d="M${pts.map(p => X(p[0]).toFixed(1) + ' ' + YL(p[2]).toFixed(1)).join('L')}" fill="none" stroke="#949398" stroke-width="2.2" stroke-dasharray="7 4"/>`;
  g += `<path d="M${pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--link)" stroke-width="3"/>`;
  g += `<text x="${m.l + 8}" y="${m.t + 14}" font-size="13" font-weight="600" fill="var(--link)">R(t)</text>`;
  s.innerHTML = g;
};
const wro = new ResizeObserver(draw); wro.observe(s);
['wb', 'we'].forEach(id => $(id).addEventListener('input', wcalc));
wcalc();

/* ---------- AMDEC ---------- */
const acalc = () => {
  const c = +$('af').value * +$('ag').value * +$('an').value;
  const [l, col, a] = c >= 20 ? ['Interdite', '#c2185b', 'Remise en cause de la conception ou, à défaut, surveillance conditionnelle renforcée.']
    : c >= 16 ? ['Élevée', '#e07b00', 'Maintenance préventive conditionnelle.']
    : c > 12 ? ['Moyenne', '#b08900', 'Maintenance préventive systématique à surveiller.']
    : ['Négligeable', '#1e9e6a', 'Maintenance corrective.'];
  $('ac').textContent = c; $('al').textContent = l; $('al').style.background = col;
  $('am').style.width = (c / 80 * 100) + '%'; $('aa').textContent = `Action recommandée : ${a} Seuils du cours (CNOMO) : 12, 16 et 20 sur 80.`;
};
['af', 'ag', 'an'].forEach(id => $(id).addEventListener('change', acalc)); acalc();

/* ---------- TRS ---------- */
const tcalc = () => {
  const d = +$('td').value, p = +$('tp').value, q = +$('tq').value, t = d * p * q / 10000;
  $('tdv').textContent = d + ' %'; $('tpv').textContent = p + ' %'; $('tqv').textContent = q + ' %';
  $('tr').textContent = fr(t, 1) + ' %'; $('tm').style.width = t + '%';
  const low = [['disponibilité', d], ['performance', p], ['qualité', q]].sort((a, b) => a[1] - b[1])[0];
  $('tt').textContent = `${t >= 85 ? 'Niveau souvent cité comme référence « classe mondiale » (85 %).' : 'En dessous de la référence de 85 % souvent citée.'} Le facteur le plus pénalisant est la ${low[0]}.`;
};
['td', 'tp', 'tq'].forEach(id => $(id).addEventListener('input', tcalc)); tcalc();

/* ---------- Quiz ---------- */
const qs = [
  ['Un paramètre de forme de Weibull β = 2,8 indique :', ['Des défaillances de jeunesse', 'Des pannes aléatoires', 'Un phénomène d\'usure', 'Un composant parfaitement fiable'], 2, 'β > 1 : le taux de défaillance croît avec l\'âge, signature de l\'usure (fatigue de contact, engrenages).'],
  ['La disponibilité s\'écrit :', ['MTTR / (MTBF + MTTR)', 'MTBF / (MTBF + MTTR)', 'MTBF × MTTR', '1 / MTBF'], 1, 'A = MTBF / (MTBF + MTTR). En offshore, le MTTR inclut le délai logistique, qui domine.'],
  ['Pourquoi le MTBF « naïf » (temps cumulé / nombre de pannes) est-il biaisé dans le projet ?', ['Il suppose un taux constant alors que β > 1 et que les données sont censurées', 'Il ignore le coût des pièces', 'Il utilise la loi log-normale', 'Il est toujours trop faible'], 0, 'Avec 85 % de censure et de l\'usure, il surestime la durée de vie du roulement principal d\'un facteur proche de trois.'],
  ['Dans l\'AMDEC, la criticité vaut :', ['F + G + N', 'F × G × N', 'G / F', 'F × G'], 1, 'C = F × G × N, de 1 à 80 avec les grilles du cours. C ≥ 20 : criticité interdite.'],
  ['Selon la NF EN 13306, la maintenance prévisionnelle est :', ['Une maintenance corrective différée', 'Une maintenance systématique à date fixe', 'Une maintenance conditionnelle exécutée selon des prévisions extrapolées de la dégradation', 'Un synonyme de TPM'], 2, 'Elle s\'appuie sur l\'évolution de paramètres significatifs de la dégradation pour anticiper la défaillance.'],
  ['Quelle caractéristique fait ressortir un défaut de bague extérieure de roulement ?', ['Un pic du spectre d\'enveloppe à la BPFO', 'Une baisse de température', 'Un kurtosis négatif', 'Une fréquence du réseau à 50 Hz'], 0, 'Les impacts périodiques excitent une résonance ; la démodulation (enveloppe) révèle la fréquence BPFO et ses harmoniques.'],
  ['Le TRS est le produit de :', ['Coût × délai × qualité', 'Disponibilité × performance × qualité', 'MTBF × MTTR × λ', 'Fiabilité × sécurité × coût'], 1, 'TRS = D × P × Q ; les six grandes pertes TPM se répartissent entre ces trois facteurs.'],
  ['Sur les données NASA C-MAPSS FD001, quel capteur la forêt aléatoire utilise-t-elle le plus pour prédire la RUL du turboréacteur ?', ['La température T50 en sortie de turbine', 'La pression statique Ps30 en sortie du compresseur haute pression', 'La vitesse de la soufflante', 'Le débit de carburant'], 1, 'Ps30 (capteur s11) porte 57,4 % de l\'importance : il est mesuré à la sortie du composant qui s\'use.'],
  ['Sur PRONOSTIA, quelle conclusion a modifié la décision de maintenance du projet ?', ['La RUL était prédite à la minute près', 'Environ 4 roulements sur 7 n\'obtenaient pas d\'alerte utile, ce qui rend la préventive par âge moins chère que la prédictive', 'Le spectre d\'enveloppe était indispensable', 'Aucune panne ne se développe rapidement'], 1, 'Avec 57 % d\'alertes inutilisables, le coût prédictif passe à 273,7 k€/an contre 260,8 k€/an en préventive par âge.']
];
let qi = 0, score = 0, done = false;
const qdraw = () => {
  if (qi >= qs.length) { $('qzb').innerHTML = `<p class="q">Score : ${score} / ${qs.length}</p><p class="muted">${score === qs.length ? 'Parfait.' : score >= 7 ? 'Très bien, revoyez les questions manquées.' : 'Relisez les sections 1, 4 et le projet, puis réessayez.'}</p><button class="btn p" id="qr" type="button">Recommencer</button>`; $('qr').addEventListener('click', () => { qi = 0; score = 0; qdraw(); }); return; }
  const q = qs[qi]; done = false;
  $('qzb').innerHTML = `<span class="small muted">Question ${qi + 1} sur ${qs.length}</span><p class="q">${q[0]}</p><div class="opts">${q[1].map((o, i) => `<button type="button" data-i="${i}">${o}</button>`).join('')}</div><p class="ex" id="qex" aria-live="polite"></p><div class="bar"><span class="small muted">Score : ${score}</span><button class="btn l" id="qn" type="button" disabled>Question suivante</button></div>`;
  $('qn').addEventListener('click', () => { qi++; qdraw(); });
};
$('qzb').addEventListener('click', e => {
  const b = e.target.closest('.opts button'); if (!b || done) return; done = true;
  const q = qs[qi], i = +b.dataset.i;
  if (i === q[2]) score++;
  [...b.parentNode.children].forEach((x, k) => { if (k === q[2]) x.classList.add('ok'); else if (k === i) x.classList.add('ko'); });
  $('qex').textContent = (i === q[2] ? 'Correct. ' : 'Pas tout à fait. ') + q[3];
  $('qn').disabled = false;
});
qdraw();

/* ---------- Documents ---------- */
const ic = '<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M3 1h17l8 8v24a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="#dff3f2" stroke="#018076"/><path d="M20 1v8h8" fill="none" stroke="#018076"/><text x="15" y="27" text-anchor="middle" font-size="8" font-weight="700" fill="#004146" font-family="sans-serif">PDF</text></svg>';
const dl = (id, arr) => { $(id).innerHTML = arr.map(d => `<a class="doc" href="${d[0]}">${ic}<div><b>${d[1]}</b><span>${d[2]}</span></div></a>`).join(''); };
dl('dsdf', [
  ['docs/cours/Chap0_proba_stat.pdf', 'Chapitre 0 – Probabilités et statistiques', 'Rappels'],
  ['docs/cours/Chap1_Intro.pdf', 'Chapitre 1 – Introduction', 'Sûreté de fonctionnement'],
  ['docs/cours/Chap2-FMDS.pdf', 'Chapitre 2 – FMDS', 'Fiabilité, maintenabilité, disponibilité, sécurité'],
  ['docs/cours/Chap3_Analyse_previsionnelle.pdf', 'Chapitre 3 – Analyse prévisionnelle', 'Principe de l\'analyse prévisionnelle de la SdF'],
  ['docs/cours/Chap4_MDS.pdf', 'Chapitre 4 – Diagramme de succès (MDS)', 'Diagrammes de fiabilité (RBD)'],
  ['docs/cours/Chap5_MAC.pdf', 'Chapitre 5 – Arbre des causes (MAC)', 'Arbre de défaillances (FTA)'],
  ['docs/cours/Chap6_AMDEC.pdf', 'Chapitre 6 – AMDEC', 'Modes de défaillance et criticité'],
  ['docs/cours/Chap7-MEE.pdf', 'Chapitre 7 – Espace des états (MEE)', 'Graphes de Markov, systèmes réparables'],
  ['docs/cours/Chap8_Donnees_sdf.pdf', 'Chapitre 8 – Données SdF', 'Sources de données, REX et méthodes d\'estimation']
]);
dl('dmnt', [
  ['docs/maintenance/Chap1_Concepts_de_base.pdf', 'Chapitre 1 – Concepts de base', 'Maintenance selon NF EN 13306'],
  ['docs/maintenance/Chap2_Maintenance_4.0.pdf', 'Chapitre 2 – Maintenance 4.0', 'Industrie 4.0 et GMAO'],
  ['docs/maintenance/Chap3_Lean_Maintenance.pdf', 'Chapitre 3 – Lean maintenance', 'De la TPM à la RCM'],
  ['docs/maintenance/Chap4_Maintenance_Predictive.pdf', 'Chapitre 4 – Maintenance prédictive', 'Pronostic et RUL'],
  ['docs/maintenance/Chap5_Capabilite_Machine.pdf', 'Chapitre 5 – Capabilité machine', 'Cp, Cpk']
]);
dl('dtd', [['docs/cours/TD1-SdF.pdf', 'TD 1', 'Sûreté de fonctionnement'], ['docs/cours/TD2_SdF.pdf', 'TD 2', 'Sûreté de fonctionnement'], ['docs/cours/TD3-SdF.pdf', 'TD 3', 'Sûreté de fonctionnement']]);

}
