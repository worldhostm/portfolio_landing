/* 조성민 포트폴리오 — 인터랙션 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Top bar ---------- */
  const topbar = $('.topbar');
  const onScrollBar = () => topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  onScrollBar();
  window.addEventListener('scroll', onScrollBar, { passive: true });

  const menuToggle = $('#menuToggle');
  const topnav = $('#topnav');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const open = topnav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    $$('a', topnav).forEach(a => a.addEventListener('click', () => {
      topnav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // 현재 섹션 표시
  const navLinks = $$('.topnav a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- Stars (canvas) ---------- */
  function drawStars(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(r.width * r.height / 9000);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * r.width, y: Math.random() * r.height * 0.75,
        r: Math.random() * 1.1 + 0.3, a: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 0.8
      }));
      render(0);
    };
    let last = 0;
    function render(t) {
      const r = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      for (const st of stars) {
        const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(st.a + t / 1000 * st.s);
        ctx.globalAlpha = tw * (1 - st.y / (r.height * 0.9));
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      if (t - last > 90) { render(t); last = t; }
      requestAnimationFrame(loop);
    }
    resize();
    window.addEventListener('resize', resize);
    if (!reduced) requestAnimationFrame(loop);
  }
  drawStars($('#stars'));
  drawStars($('#stars2'));

  /* ---------- Hero highlight story tabs ---------- */
  const stories = [
    { k: '01 · 안정화', t: '2년 지연 SCM 리뉴얼을 4개월 만에 안정화' },
    { k: '02 · 품질', t: 'LLM 리포트 오류를 입력/LLM으로 나눠 차단' },
    { k: '03 · 보안', t: '인증 쿠키 HttpOnly 전환으로 보안 지적 8건 해소' },
    { k: '04 · 성능', t: '벤치마크 랭킹을 쿼리부터 차트까지 단독 구현, 900ms → 10ms' },
    { k: '05 · 서비스', t: '하나원큐 앱 실서비스 · AI 검색 MVP 2주 만에 약 3만 명 방문' },
    { k: '06 · 사이드', t: '로봇 3D 탐색 서비스 RoboLens를 기획서부터 뷰어·API·CI까지 혼자 구축 중' },
  ];
  const storyTabs = $$('.story-tab');
  const storyKicker = $('#storyKicker');
  const storyText = $('#storyText');
  const STORY_MS = 3600;
  document.documentElement.style.setProperty('--story-ms', STORY_MS + 'ms');
  let storyI = 0, storyTimer = null, storyPaused = false;
  function showStory(i, { restart = true } = {}) {
    storyI = (i + stories.length) % stories.length;
    storyTabs.forEach((b, j) => {
      const on = j === storyI;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      if (on) { // restart progress bar animation
        const bar = b.querySelector('.tab-bar');
        bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      }
    });
    storyKicker.textContent = stories[storyI].k;
    storyText.textContent = stories[storyI].t;
    storyText.style.animation = 'none'; void storyText.offsetWidth; storyText.style.animation = '';
    if (restart) scheduleStory();
  }
  function scheduleStory() {
    clearTimeout(storyTimer);
    if (reduced || storyPaused) return;
    storyTimer = setTimeout(() => showStory(storyI + 1), STORY_MS);
  }
  storyTabs.forEach(b => b.addEventListener('click', () => showStory(+b.dataset.i)));
  const heroWindow = $('#heroWindow');
  heroWindow.addEventListener('mouseenter', () => { storyPaused = true; clearTimeout(storyTimer); storyTabs[storyI].classList.add('is-paused'); });
  heroWindow.addEventListener('mouseleave', () => { storyPaused = false; storyTabs.forEach(b => b.classList.remove('is-paused')); showStory(storyI + 1); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(storyTimer); else scheduleStory(); });
  scheduleStory();

  /* ---------- Marquee: 리스트 복제해 끊김 없이 ---------- */
  const track = $('#marqueeTrack');
  if (track) {
    const list = track.firstElementChild;
    list.innerHTML += list.innerHTML; // 2배 → translateX(-50%)로 루프
    list.querySelectorAll('li').forEach((li, i) => { if (i >= list.children.length / 2) li.setAttribute('aria-hidden', 'true'); });
  }

  /* ---------- Rail train: 스크롤 진행도에 따라 이동, 역 색으로 변신 ---------- */
  const journey = $('#journey');
  const train = $('#train');
  const stations = $$('.station', journey);
  const colorOf = { blue: '#5b8def', purple: '#a667e4', green: '#3aaa84', orange: '#e0702a', teal: '#2bb5a0' };
  let ticking = false;
  function moveTrain() {
    ticking = false;
    const rect = journey.getBoundingClientRect();
    const vh = window.innerHeight;
    const anchor = vh * 0.45; // 화면 45% 지점이 열차 위치
    let y = anchor - rect.top;
    y = Math.max(24, Math.min(rect.height - 24 - 44, y));
    train.style.transform = `translate(-50%, ${y}px)`;
    // 현재 역
    let cur = stations[0];
    for (const s of stations) { if (s.getBoundingClientRect().top - anchor <= 0) cur = s; }
    const c = colorOf[cur.dataset.station] || colorOf.blue;
    if (train.dataset.c !== c) { train.style.setProperty('--train-color', c); train.dataset.c = c; }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(moveTrain); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  moveTrain();

  /* ---------- Reveal: 로드 시 화면 밖에 있는 블록만 등장 애니메이션 ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const vh = window.innerHeight;
    reveals.forEach(el => { if (el.getBoundingClientRect().top > vh) el.classList.add('pending'); });
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        if (e.target.classList.contains('pending')) { e.target.classList.remove('pending'); e.target.classList.add('shown'); }
        ro.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => ro.observe(el));
  }

  /* ---------- Projects tabs ---------- */
  const projTabs = $$('.proj-tab');
  const projPanels = $$('.proj');
  function showProj(id, focus = false) {
    projTabs.forEach(b => { const on = b.dataset.target === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    projPanels.forEach(p => { p.hidden = p.id !== id; if (p.id === id) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; } });
    const tab = projTabs.find(b => b.dataset.target === id);
    if (tab && tab.scrollIntoView && window.innerWidth <= 1000) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    if (focus) $('#' + id).focus({ preventScroll: true });
  }
  projTabs.forEach(b => b.addEventListener('click', () => showProj(b.dataset.target)));
  // 키보드: 좌우 화살표
  $('.proj-list').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const i = projTabs.findIndex(b => b.classList.contains('is-active'));
    const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
    const n = projTabs[(i + d + projTabs.length) % projTabs.length];
    n.focus(); showProj(n.dataset.target);
  });
  $$('[data-proj]').forEach(a => a.addEventListener('click', () => showProj(a.dataset.proj)));
  projPanels.forEach(p => p.setAttribute('tabindex', '-1'));

  /* ---------- Split-flap board ---------- */
  const board = $('#board');
  if (board) {
    const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,→.%';
    const rows = $$('.board-row', board);
    const maxLabel = Math.max(...rows.map(r => r.dataset.label.length));
    const maxValue = Math.max(...rows.map(r => r.dataset.value.length));
    rows.forEach(r => {
      const label = r.dataset.label.padEnd(maxLabel, ' ');
      const value = r.dataset.value.padStart(maxValue, ' ');
      r.innerHTML = '';
      [label, value].forEach(str => {
        const g = document.createElement('div'); g.className = 'flap-group';
        for (const ch of str) {
          const f = document.createElement('span'); f.className = 'flap' + (ch === ' ' ? ' space' : '');
          f.dataset.target = ch; f.textContent = reduced ? ch : ' ';
          g.appendChild(f);
        }
        r.appendChild(g);
      });
      r.setAttribute('aria-label', r.dataset.label + ' ' + r.dataset.value);
    });
    const flaps = $$('.flap', board);
    let played = reduced;
    function playBoard() {
      if (played) return; played = true;
      flaps.forEach((f, idx) => {
        const target = f.dataset.target;
        if (target === ' ') { f.textContent = ' '; return; }
        const start = Math.floor(idx / 3) * 25 + Math.random() * 200;
        let steps = 6 + Math.floor(Math.random() * 10);
        let pos = Math.floor(Math.random() * CH.length);
        setTimeout(function tick() {
          f.classList.remove('is-flipping'); void f.offsetWidth; f.classList.add('is-flipping');
          if (steps-- <= 0) { f.textContent = target; return; }
          pos = (pos + 1) % CH.length; f.textContent = CH[pos];
          setTimeout(tick, 55);
        }, start);
      });
    }
    if ('IntersectionObserver' in window) {
      const bo = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { playBoard(); bo.disconnect(); } }, { threshold: .35 });
      bo.observe(board);
    } else playBoard();
  }

  /* ---------- Terminal tabs + copy ---------- */
  const cta = $('#ctaTerminal');
  if (cta) {
    $$('.term-tab', cta).forEach(b => b.addEventListener('click', () => {
      $$('.term-tab', cta).forEach(x => x.classList.toggle('is-active', x === b));
      $$('[data-term-panel]', cta).forEach(p => { p.hidden = p.dataset.termPanel !== b.dataset.term; });
    }));
  }
  $$('.copy-btn').forEach(b => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.textContent = '복사됨'; b.classList.add('is-done');
      setTimeout(() => { b.textContent = '복사'; b.classList.remove('is-done'); }, 1600);
    } catch { b.textContent = '복사 실패'; setTimeout(() => { b.textContent = '복사'; }, 1600); }
  }));

  /* ---------- 미확정 링크 ---------- */
  $$('a[data-pending]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); a.title = '링크 확인 중'; }));
})();
