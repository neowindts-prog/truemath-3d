{
const T = window.TM, $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const years = Object.keys(T.results).sort().reverse();
const item = r => `<b>${esc(r[1])} ${esc(r[0])}</b><span>${esc([r[2], r[3]].filter(Boolean).join(' ') || '2027학년도')}</span>`;

// 본문 실적
function showList(y) {
  document.querySelectorAll('.yrs2 button').forEach(b => b.classList.toggle('on', b.dataset.y === y));
  $('#resList').innerHTML = T.results[y].map(r => `<div>${item(r)}</div>`).join('');
}
$('.yrs2').innerHTML = years.map(y => `<button type="button" data-y="${y}">${y}학년도${y === '2027' ? ' (진행 중)' : ''}</button>`).join('');
$('.yrs2').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showList(b.dataset.y); });
showList('2027');

// 칼럼, FAQ, 교습비
// 학원 소식: 네이버 블로그 RSS로 자동 갱신되는 news.json (없으면 기본 문구)
const newsCard = i => `<a class="card" href="${esc(i.link)}" target="_blank" rel="noopener" style="text-decoration:none">${i.img ? `<img src="${esc(i.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<div class="bd"><p class="k">${esc([i.cat || '블로그', i.date].filter(Boolean).join(' · '))}</p><h3>${esc(i.t)}</h3><p class="small" style="margin:8px 0 0">${esc(i.desc)}</p></div></a>`;
if (!$('#newsList').querySelector('a')) $('#newsList').innerHTML = T.news.map(n => newsCard({ link: 'https://blog.naver.com/truemathplus', cat: n[0], t: n[1], desc: n[2] })).join('');
fetch('news.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
  const it = d?.items?.slice(0, 6); if (!it?.length) return;
  $('#newsList').innerHTML = it.map(newsCard).join('');
  if (T.spots?.news) T.spots.news.list = it.slice(0, 3).map(i => [i.date || '새 글', i.t]);
}).catch(() => {});
$('#faqList').innerHTML = T.faq.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');
$('#feeList').innerHTML = T.fee.map(([g, rows]) => `<h3>${g}</h3>` + rows.map(r => `<div><span>${g} ${esc(r[0])}</span><b>${esc(r[1])}원</b></div>`).join('')).join('');

// 실적 팝업
const M = $('#res');
function showModal(y) {
  M.querySelectorAll('.yrs button').forEach(b => b.classList.toggle('on', b.dataset.y === y));
  M.querySelector('.grid').innerHTML = T.results[y].map((r, i) => `<div class="it${r[4] ? ' star' : ''}" style="animation-delay:${i * 45}ms">${item(r)}</div>`).join('');
}
M.querySelector('.yrs').innerHTML = years.map(y => `<button type="button" data-y="${y}">${y}</button>`).join('');
M.querySelector('.yrs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showModal(b.dataset.y); });
const close = () => { M.classList.remove('on'); window.TMonClose?.(); };
M.querySelector('.x').addEventListener('click', close);
M.addEventListener('click', e => { if (e.target === M) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && M.classList.contains('on')) close(); });

// 꽃가루
const cv = $('#confetti'), cx = cv.getContext('2d');
let bits = [], raf = 0;
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#FFD66B', '#D7263D', '#ffffff', '#FFB3C0', '#7BD389'];
  bits = Array.from({length: 160}, () => ({x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[Math.random() * cols.length | 0]}));
  cancelAnimationFrame(raf);
  const step = () => {
    cx.clearRect(0, 0, cv.width, cv.height);
    bits.forEach(b => { b.vy += .35; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.a += b.va; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2); cx.restore(); });
    bits = bits.filter(b => b.y < cv.height + 20);
    if (bits.length) raf = requestAnimationFrame(step); else cx.clearRect(0, 0, cv.width, cv.height);
  };
  step();
}
window.TMresults = () => { showModal('2027'); M.classList.add('on'); M.querySelector('.x').focus(); confetti(); };

// 안내판(사이드 시트)
const S = $('#sheet');
window.TMsheet = key => {
  const d = T.spots[key]; if (!d) return;
  S.innerHTML = `<button class="x" type="button" aria-label="닫기">✕</button>${d.img2 ? `<div class="ph2"><img src="${d.img}" alt=""><img src="${d.img2}" alt=""></div>` : `<img class="ph" src="${d.img}" alt="">`}<div class="bd"><div class="k">${esc(d.k)}</div><h3 class="disp">${esc(d.t)}</h3><p>${esc(d.p)}</p><ol>${d.list.map(l => `<li><b>${esc(l[0])}</b>${esc(l[1])}</li>`).join('')}</ol>${d.cta ? `<a class="cta" href="${T.form}" target="_blank" rel="noopener">입학상담 신청서 작성</a>` : ''}${d.blog ? `<a class="cta" href="https://blog.naver.com/truemathplus" target="_blank" rel="noopener">블로그에서 보기</a>` : ''}</div>`;
  S.classList.add('on');
  S.querySelector('.x').addEventListener('click', () => S.classList.remove('on'));
};
window.TMsheetClose = () => S.classList.remove('on');
}

// 로고 → 홈(맨 위 + 3D 건물 밖)
document.getElementById('homeLogo')?.addEventListener('click', e => { e.preventDefault(); window.TMsheetClose?.(); window.scrollTo({ top: 0, behavior: 'smooth' }); window.TMhome?.(); });
