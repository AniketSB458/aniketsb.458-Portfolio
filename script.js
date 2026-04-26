/* ══════════════════════════════════════════════
   ANIKET S BANDGAR — PORTFOLIO SCRIPT
   Mobile-optimised: heavy animations disabled on touch devices
   ══════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── DEVICE DETECTION ──────────────────────── */
  const isMobile = window.matchMedia("(max-width: 768px)").matches
                || window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  /* ── LOADING SCREEN ─────────────────────────── */
  const loadingScreen = document.getElementById('loading-screen');
  const loadingBar    = document.getElementById('loading-bar');
  const loadingPct    = document.getElementById('loading-pct');
  const loadingCanvas = document.getElementById('loading-canvas');

  let loadProgress = 0;

  function initLoadingAnim() {
    const ctx = loadingCanvas.getContext('2d');
    loadingCanvas.width  = window.innerWidth;
    loadingCanvas.height = window.innerHeight;

    const cx = loadingCanvas.width / 2;
    const cy = loadingCanvas.height / 2;

    // Fewer stars on mobile
    const starCount = isMobile ? 150 : 600;
    const stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({ x: Math.random() * loadingCanvas.width - cx, y: Math.random() * loadingCanvas.height - cy, z: Math.random() * loadingCanvas.width, pz: 0 });
    }
    let speed = 4;
    let animId;

    function drawLoading() {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, 0, loadingCanvas.width, loadingCanvas.height);
      speed += 0.12;
      stars.forEach(s => {
        s.pz = s.z;
        s.z -= speed;
        if (s.z <= 0) { s.x = Math.random() * loadingCanvas.width - cx; s.y = Math.random() * loadingCanvas.height - cy; s.z = loadingCanvas.width; s.pz = s.z; }
        const sx = (s.x / s.z) * loadingCanvas.width + cx;
        const sy = (s.y / s.z) * loadingCanvas.height + cy;
        const px = (s.x / s.pz) * loadingCanvas.width + cx;
        const py = (s.y / s.pz) * loadingCanvas.height + cy;
        const size = Math.max(.5, (1 - s.z / loadingCanvas.width) * 3);
        const alpha = 1 - s.z / loadingCanvas.width;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
        ctx.lineWidth = size;
        ctx.moveTo(px, py); ctx.lineTo(sx, sy);
        ctx.stroke();
      });
      animId = requestAnimationFrame(drawLoading);
    }
    drawLoading();

    // Faster loading on mobile (1.5s vs 2.8s)
    const duration = isMobile ? 1500 : 2800;
    let pct = 0;
    const interval = setInterval(() => {
      pct += Math.random() * (isMobile ? 15 : 8) + 2;
      if (pct >= 100) { pct = 100; clearInterval(interval); }
      loadProgress = Math.min(pct, 100);
      loadingBar.style.width = loadProgress + '%';
      loadingPct.textContent = Math.round(loadProgress) + '% | ' + (loadProgress < 100 ? 'Calibrating trajectory...' : 'Systems ready.');
    }, 80);

    setTimeout(() => {
      cancelAnimationFrame(animId);
      clearInterval(interval);
      loadingBar.style.width = '100%';
      loadingPct.textContent = '100% | Systems ready.';
      setTimeout(() => {
        loadingScreen.classList.add('hide');
        setTimeout(() => loadingScreen.remove(), 800);
        initAll();
      }, 300);
    }, duration);
  }

  initLoadingAnim();

  /* ── MAIN INIT ──────────────────────────────── */
  function initAll() {
    if (!isMobile) initCursor();
    if (!isMobile) initClickRipple();
    initScrollProgress();
    initStarfield();
    if (!isMobile) initCosmicBackground();
    initPlanets();
    initNavbar();
    initTypingEffect();
    initOrbitalRings();
    initSkills();
    initFadeUp();
    initSoundToggle();
    initContactForm();
    initButtonRipples();
  }

  /* ── CUSTOM CURSOR (desktop only) ──────────── */
  function initCursor() {
    const dot = document.getElementById('cursor-dot');
    const oldCanvas = document.getElementById('cursor-canvas');
    if (oldCanvas) oldCanvas.remove();

    const canvas = document.createElement('canvas');
    canvas.id = 'cursor-canvas';
    Object.assign(canvas.style, { position:'fixed', top:0, left:0, width:'100vw', height:'100vh', pointerEvents:'none', zIndex:9999 });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let dx = mx, dy = my;
    const trail = [], sparks = [];

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      for (let i = 0; i < 3; i++) {
        sparks.push({ x:dx, y:dy, vx:(Math.random()-.5)*4, vy:(Math.random()-.5)*4, life:1, decay:Math.random()*.03+.02, size:Math.random()*2+1, color:Math.random()>.5?'0,212,255':'139,92,246' });
      }
    });

    function animate() {
      dx += (mx - dx) * 0.25; dy += (my - dy) * 0.25;
      dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      trail.unshift({ x:dx, y:dy });
      if (trail.length > 12) trail.pop();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (trail.length > 2) {
        ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i++) { ctx.lineTo(trail[i].x + (Math.random()-.5)*6, trail[i].y + (Math.random()-.5)*6); }
        const grad = ctx.createLinearGradient(trail[0].x, trail[0].y, trail[trail.length-1].x, trail[trail.length-1].y);
        grad.addColorStop(0,'rgba(0,212,255,0.9)'); grad.addColorStop(.5,'rgba(139,92,246,0.7)'); grad.addColorStop(1,'rgba(0,212,255,0)');
        ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.shadowBlur = 15; ctx.shadowColor = 'rgba(0,212,255,0.8)'; ctx.stroke();
      }
      for (let i = sparks.length-1; i >= 0; i--) {
        const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vx *= .85; s.vy *= .85; s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i,1); continue; }
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size*s.life, 0, Math.PI*2);
        ctx.fillStyle = `rgba(${s.color},${s.life})`; ctx.shadowBlur = 10; ctx.shadowColor = `rgba(${s.color},0.9)`; ctx.fill();
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(animate);
    }
    animate();
  }

  /* ── CLICK RIPPLE (desktop only) ───────────── */
  function initClickRipple() {
    window.addEventListener('click', e => {
      const r = document.createElement('div');
      r.className = 'click-ripple';
      r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 600);
    });
  }

  /* ── SCROLL PROGRESS ────────────────────────── */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
      const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  /* ── STARFIELD ──────────────────────────────── */
  function initStarfield() {
    const canvas = document.getElementById('starfield');
    const ctx = canvas.getContext('2d');
    let W, H, stars = [];

    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Fewer stars on mobile for performance
    const density = isMobile ? 6000 : 1800;
    const N = Math.floor(W * H / density);
    for (let i = 0; i < N; i++) {
      stars.push({ x:Math.random()*W, y:Math.random()*H, z:Math.random()*3+.5, size:Math.random()*1.6+.2, baseSpeed:Math.random()*.3+.05, alpha:Math.random(), targetAlpha:Math.random(), color:Math.random()>.85?'rgba(139,92,246,':Math.random()>.7?'rgba(0,212,255,':'rgba(255,255,255,' });
    }

    let mouseX = W/2, mouseY = H/2, tMX = W/2, tMY = H/2;
    let scrollSpeed = 0, lastSY = window.scrollY;

    if (!isMobile) {
      window.addEventListener('mousemove', e => { tMX = e.clientX; tMY = e.clientY; }, { passive: true });
    }
    window.addEventListener('scroll', () => { scrollSpeed = Math.min(Math.abs(window.scrollY - lastSY)*.15, 4); lastSY = window.scrollY; }, { passive: true });

    // On mobile, use throttled rAF (draw every 2 frames)
    let frameCount = 0;
    function drawStars() {
      frameCount++;
      if (isMobile && frameCount % 2 !== 0) { requestAnimationFrame(drawStars); return; }

      ctx.clearRect(0, 0, W, H);
      scrollSpeed *= .88;
      if (!isMobile) {
        mouseX += (tMX - mouseX) * .04;
        mouseY += (tMY - mouseY) * .04;
      }
      const ox = isMobile ? 0 : (mouseX - W/2) * .04;
      const oy = isMobile ? 0 : (mouseY - H/2) * .04;

      stars.forEach(s => {
        s.alpha += (s.targetAlpha - s.alpha) * .04;
        if (Math.abs(s.alpha - s.targetAlpha) < .04) s.targetAlpha = Math.random()*.8+.2;
        const speed = s.baseSpeed * s.z + scrollSpeed * s.z * .6;
        s.y -= speed;
        if (s.y < -2) { s.y = H + 2; s.x = Math.random() * W; }
        const px = s.x - ox * s.z, py = s.y - oy * s.z;

        // Skip trail effect on mobile
        if (!isMobile && scrollSpeed > .5) {
          const tl = scrollSpeed * s.z * 3;
          const g = ctx.createLinearGradient(px, py+tl, px, py);
          g.addColorStop(0, s.color+'0)'); g.addColorStop(1, s.color+(s.alpha*.7)+')');
          ctx.beginPath(); ctx.strokeStyle = g; ctx.lineWidth = s.size*.6;
          ctx.moveTo(px, py+tl); ctx.lineTo(px, py); ctx.stroke();
        }

        // No glow shadow on mobile
        if (!isMobile) { ctx.shadowBlur = s.size > 1 ? 8 : 0; ctx.shadowColor = s.color+'.8)'; }
        ctx.beginPath();
        ctx.fillStyle = s.color + s.alpha + ')';
        ctx.arc(px, py, s.size, 0, Math.PI * 2);
        ctx.fill();
        if (!isMobile) ctx.shadowBlur = 0;
      });
      requestAnimationFrame(drawStars);
    }
    drawStars();
  }

  /* ── COSMIC BACKGROUND (desktop only) ──────── */
  function initCosmicBackground() {
    const canvas = document.getElementById('cosmic-bg');
    const ctx = canvas.getContext('2d');

    function resize() { canvas.width = window.innerWidth; canvas.height = document.body.scrollHeight || window.innerHeight; }
    resize();
    window.addEventListener('resize', () => setTimeout(resize, 200), { passive: true });

    const COLORS = ['rgba(0,212,255,','rgba(139,92,246,','rgba(80,180,255,','rgba(200,150,255,'];
    const nebulae = [
      { x:.15,y:.2,r:.25,c:'rgba(0,212,255,' },{ x:.85,y:.45,r:.28,c:'rgba(139,92,246,' },
      { x:.5,y:.72,r:.22,c:'rgba(0,212,255,' },{ x:.2,y:.88,r:.2,c:'rgba(139,92,246,' },
      { x:.75,y:.1,r:.18,c:'rgba(80,120,255,' }
    ];
    const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 15000));
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, r:Math.random()*1.8+.4, vx:(Math.random()-.5)*.15, vy:(Math.random()-.5)*.15, alpha:0, targetAlpha:Math.random()*.5+.1, color:COLORS[Math.floor(Math.random()*COLORS.length)], pulse:0, pulseSpeed:Math.random()*.02+.005 });
    }

    function drawCosmic() {
      if (canvas.height !== (document.body.scrollHeight || window.innerHeight)) resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      nebulae.forEach(n => {
        const gx = n.x*canvas.width, gy = n.y*canvas.height;
        const gr = n.r * Math.min(canvas.width, 800);
        const g = ctx.createRadialGradient(gx,gy,0,gx,gy,gr);
        g.addColorStop(0,n.c+'0.04)'); g.addColorStop(.5,n.c+'0.02)'); g.addColorStop(1,n.c+'0)');
        ctx.fillStyle = g; ctx.fillRect(0,0,canvas.width,canvas.height);
      });
      motes.forEach(m => {
        m.pulse += m.pulseSpeed;
        const pf = .5 + .5*Math.sin(m.pulse);
        m.alpha += (m.targetAlpha*pf - m.alpha)*.03;
        if (Math.abs(m.alpha - m.targetAlpha*pf) < .02) m.targetAlpha = Math.random()*.5+.1;
        m.x += m.vx; m.y += m.vy;
        if (m.x < 0) m.x = canvas.width; if (m.x > canvas.width) m.x = 0;
        if (m.y < 0) m.y = canvas.height; if (m.y > canvas.height) m.y = 0;
        ctx.save();
        ctx.shadowBlur = m.r*8; ctx.shadowColor = m.color+'0.8)';
        ctx.beginPath(); ctx.arc(m.x,m.y,m.r,0,Math.PI*2);
        ctx.fillStyle = m.color+m.alpha+')'; ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(drawCosmic);
    }
    drawCosmic();
  }

  /* ── PLANETS ────────────────────────────────── */
  function initPlanets() {
    const PLANETS = [
      { name:'saturn', size:100, x:10, y:25, par:.12, spinDur:30, floatDur:22, floatDel:0, la:45, lit:'#f5e4b0', mid:'#c8a96e', dark:'#6b4a18', glow:'rgba(245,228,176,0.22)', atm:'rgba(240,210,120,0.12)', bands:[{c:'rgba(180,140,70,0.5)',t:28,h:7},{c:'rgba(100,70,20,0.6)',t:38,h:5},{c:'rgba(210,170,90,0.4)',t:47,h:8},{c:'rgba(90,60,15,0.55)',t:59,h:5}], ring:{w:2.7,c:'rgba(205,170,100,0.75)',c2:'rgba(150,110,50,0.5)',tx:-20,tz:0}, orbit:{x:[0,8,14,5],y:[0,-12,-20,-8],dur:50,del:0} },
      { name:'jupiter', size:100, x:86, y:52, par:.08, spinDur:12, floatDur:28, floatDel:-8, la:40, lit:'#f0c880', mid:'#c07840', dark:'#5a2e10', glow:'rgba(240,190,120,0.18)', atm:'rgba(220,140,60,0.1)', bands:[{c:'rgba(80,40,15,0.65)',t:20,h:9},{c:'rgba(200,140,60,0.5)',t:32,h:7},{c:'rgba(60,30,10,0.7)',t:42,h:10},{c:'rgba(230,170,80,0.45)',t:55,h:6}], orbit:{x:[0,-10,-18,-6],y:[0,12,22,8],dur:65,del:-15} },
      { name:'earth', size:110, x:75, y:22, par:.18, spinDur:20, floatDur:18, floatDel:-3, la:50, lit:'#6dd5fa', mid:'#1565c0', dark:'#0a1f6e', glow:'rgba(79,195,247,0.28)', atm:'rgba(100,200,255,0.15)', earth:true, moon:{size:35,dist:1.45,dur:7}, orbit:{x:[0,-8,-15,-5],y:[0,-10,-18,-6],dur:45,del:-8} },
      { name:'mars', size:100, x:9, y:58, par:.22, spinDur:24, floatDur:16, floatDel:-6, la:55, lit:'#f08060', mid:'#c03020', dark:'#5a1008', glow:'rgba(220,80,60,0.25)', atm:'rgba(240,100,60,0.1)', bands:[{c:'rgba(200,60,30,0.3)',t:35,h:8},{c:'rgba(240,150,80,0.25)',t:55,h:6}], spots:[{cx:38,cy:42,r:6,c:'rgba(0,0,0,0.2)'},{cx:62,cy:60,r:4,c:'rgba(0,0,0,0.15)'}], orbit:{x:[0,8,14,5],y:[0,10,-8,-12],dur:40,del:-5} },
      { name:'neptune', size:82, x:30, y:82, par:.1, spinDur:16, floatDur:24, floatDel:-4, la:60, lit:'#80d8ff', mid:'#0277bd', dark:'#002171', glow:'rgba(2,119,189,0.3)', atm:'rgba(50,150,255,0.15)', bands:[{c:'rgba(255,255,255,0.18)',t:40,h:5},{c:'rgba(0,80,180,0.4)',t:55,h:7}], orbit:{x:[0,6,12,4],y:[0,-12,-8,6],dur:60,del:-30} },
      { name:'uranus', size:90, x:60, y:83, par:.16, spinDur:18, floatDur:26, floatDel:-9, la:30, lit:'#c8fff4', mid:'#4db6ac', dark:'#004d40', glow:'rgba(77,182,172,0.28)', atm:'rgba(100,220,210,0.12)', ring:{w:2.0,c:'rgba(128,220,210,0.6)',c2:'rgba(80,160,150,0.4)',tx:80,tz:15}, orbit:{x:[0,-6,-12,-4],y:[0,12,5,-10],dur:70,del:-10} },
      { name:'mercury', size:70, x:30, y:6, par:.25, spinDur:58, floatDur:14, floatDel:-7, la:50, lit:'#d0d0c8', mid:'#808080', dark:'#303030', glow:'rgba(180,180,170,0.2)', spots:[{cx:35,cy:38,r:7,c:'rgba(0,0,0,0.25)'},{cx:60,cy:58,r:5,c:'rgba(0,0,0,0.2)'}], orbit:{x:[0,10,16,6],y:[0,8,18,10],dur:35,del:-3} },
    ];

    // On mobile: show all planets at a slightly reduced size
    const planetsToShow = PLANETS;
    const mobileSizeMultiplier = isMobile ? 0.65 : 1;

    const container = document.getElementById('planets');
    const styleEl = document.createElement('style');
    let css = '';

    function lightPos(la) { const r = (la-90)*Math.PI/180; return { lx:50+30*Math.cos(r), ly:50+30*Math.sin(r) }; }

    planetsToShow.forEach((pl, pi) => {
      const s = Math.round(pl.size * mobileSizeMultiplier);
      const { lx, ly } = lightPos(pl.la);
      const o = pl.orbit;

      css += `@keyframes orbit-${pl.name}{0%{transform:translate(${o.x[0]}px,${o.y[0]}px)}25%{transform:translate(${o.x[1]}px,${o.y[1]}px)}50%{transform:translate(${o.x[2]}px,${o.y[2]}px)}75%{transform:translate(${o.x[3]}px,${o.y[3]}px)}100%{transform:translate(${o.x[0]}px,${o.y[0]}px)}}`;
      css += `@keyframes pf-${pl.name}{0%,100%{transform:translateY(0)}33%{transform:translateY(-16px)}66%{transform:translateY(9px)}}`;
      if (pl.moon && !isMobile) css += `@keyframes moon-${pl.name}{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`;

      const wrap = document.createElement('div');
      wrap.className = 'planet-wrapper';
      wrap.dataset.pi = pi;
      wrap.style.cssText = `left:${pl.x}%;top:${pl.y}%;`;

      const drift = document.createElement('div');
      drift.style.cssText = `animation:orbit-${pl.name} ${o.dur}s ease-in-out ${o.del}s infinite;will-change:transform`;

      const glow = document.createElement('div');
      glow.className = 'planet-glow';
      glow.style.cssText = `background:radial-gradient(ellipse,${pl.glow} 0%,transparent 68%);animation:pf-${pl.name} ${pl.floatDur}s ease-in-out ${pl.floatDel}s infinite`;
      drift.appendChild(glow);

      if (pl.ring && pl.ring.tx < 50) {
        const rw = s*pl.ring.w, rh = s*.5;
        const br = document.createElement('div');
        br.style.cssText = `position:absolute;top:50%;left:50%;width:${rw}px;height:${rh}px;margin-left:${-rw/2}px;margin-top:${-rh/2}px;z-index:0;transform:rotateX(${pl.ring.tx}deg) rotateZ(${pl.ring.tz}deg);border-radius:50%;background:radial-gradient(ellipse,transparent 42%,${pl.ring.c} 50%,${pl.ring.c2} 62%,${pl.ring.c} 70%,transparent 82%);clip-path:ellipse(50% 100% at 50% 100%)`;
        drift.appendChild(br);
      }

      const sphere = document.createElement('div');
      const spinAnim = isMobile ? '' : `animation:pf-${pl.name} ${pl.floatDur}s ease-in-out ${pl.floatDel}s infinite;`;
      sphere.style.cssText = `position:relative;width:${s}px;height:${s}px;border-radius:50%;overflow:hidden;z-index:1;${spinAnim}background:radial-gradient(ellipse 60% 55% at ${lx}% ${ly}%,${pl.lit} 0%,${pl.mid} 45%,${pl.dark} 100%);box-shadow:0 0 ${s*.35}px ${pl.glow},inset ${s*.06}px ${s*.04}px ${s*.12}px rgba(255,255,255,.12),inset -${s*.18}px -${s*.12}px ${s*.25}px rgba(0,0,0,.75)`;

      // Skip surface spin texture on mobile
      if (!isMobile) {
        const surf = document.createElement('div');
        surf.style.cssText = `position:absolute;inset:0;width:200%;background:repeating-linear-gradient(-8deg,transparent 0px,transparent 12px,rgba(255,255,255,.04) 12px,rgba(255,255,255,.04) 13px,transparent 13px,transparent 26px);background-size:${s*2}px 100%;animation:spin-surface ${pl.spinDur}s linear infinite;will-change:transform`;
        sphere.appendChild(surf);
      }

      (pl.bands||[]).forEach(b => {
        const bd = document.createElement('div');
        bd.style.cssText = `position:absolute;left:0;right:0;top:${b.t}%;height:${b.h}%;background:${b.c}`;
        sphere.appendChild(bd);
      });

      if (pl.earth && !isMobile) {
        const cont = document.createElement('div');
        cont.style.cssText = `position:absolute;inset:0;width:200%;animation:spin-surface ${pl.spinDur}s linear infinite`;
        [['12%','28%','16%','20%'],['30%','44%','14%','12%'],['60%','22%','12%','16%'],['72%','52%','10%','10%']].forEach(c => {
          const blob = document.createElement('div');
          blob.style.cssText = `position:absolute;left:${c[0]};top:${c[1]};width:${c[2]};height:${c[3]};border-radius:45%;background:rgba(56,142,60,.75);filter:blur(2px)`;
          cont.appendChild(blob);
        });
        sphere.appendChild(cont);
      }

      (pl.spots||[]).forEach(sp => {
        const dot = document.createElement('div');
        dot.style.cssText = `position:absolute;left:${sp.cx-sp.r}%;top:${sp.cy-sp.r}%;width:${sp.r*2}%;height:${sp.r*2}%;border-radius:50%;background:${sp.c};filter:blur(1.5px)`;
        sphere.appendChild(dot);
      });

      const term = document.createElement('div');
      term.style.cssText = `position:absolute;inset:0;background:radial-gradient(ellipse 75% 75% at ${100-lx}% ${100-ly}%,rgba(0,0,0,.82) 0%,rgba(0,0,0,.45) 45%,transparent 70%)`;
      sphere.appendChild(term);

      const spec = document.createElement('div');
      spec.style.cssText = `position:absolute;inset:0;background:radial-gradient(ellipse 28% 22% at ${lx+5}% ${ly-5}%,rgba(255,255,255,.42) 0%,rgba(255,255,255,.08) 50%,transparent 100%)`;
      sphere.appendChild(spec);

      if (pl.atm) {
        const atm = document.createElement('div');
        atm.style.cssText = `position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 ${s*.18}px ${pl.atm}`;
        sphere.appendChild(atm);
      }

      drift.appendChild(sphere);

      if (pl.ring && pl.ring.tx < 50) {
        const rw = s*pl.ring.w, rh = s*.5;
        const fr = document.createElement('div');
        fr.style.cssText = `position:absolute;top:50%;left:50%;width:${rw}px;height:${rh}px;margin-left:${-rw/2}px;margin-top:${-rh/2}px;z-index:2;transform:rotateX(${pl.ring.tx}deg) rotateZ(${pl.ring.tz}deg);border-radius:50%;background:radial-gradient(ellipse,transparent 42%,${pl.ring.c} 50%,${pl.ring.c2} 62%,${pl.ring.c} 70%,transparent 82%);clip-path:ellipse(50% 100% at 50% 0%)`;
        drift.appendChild(fr);
      }

      if (pl.ring && pl.ring.tx >= 50) {
        const rw = s*pl.ring.w, rh = s*.38;
        const ur = document.createElement('div');
        ur.style.cssText = `position:absolute;top:50%;left:50%;width:${rw}px;height:${rh}px;margin-left:${-rw/2}px;margin-top:${-rh/2}px;z-index:2;transform:rotateX(${pl.ring.tx}deg) rotateZ(${pl.ring.tz}deg);border-radius:50%;border:${s*.05}px solid ${pl.ring.c};box-shadow:0 0 ${s*.08}px ${pl.ring.c}`;
        drift.appendChild(ur);
      }

      // Moon — visible on all devices (lighter on mobile)
if (pl.moon) {
  const md = s * (isMobile ? 1.2 : pl.moon.dist);

  const orb = document.createElement('div');
  orb.style.cssText = `
    position:absolute;
    top:50%;
    left:50%;
    width:${md * 2}px;
    height:${md * 2}px;
    margin-left:${-md}px;
    margin-top:${-md}px;
    z-index:3;
    border-radius:50%;
    ${!isMobile ? `animation:moon-${pl.name} ${pl.moon.dur}s linear infinite;` : ''}
  `;

  const moonEl = document.createElement('div');
  moonEl.style.cssText = `
    position:absolute;
    top:0;
    left:50%;
    margin-left:${-pl.moon.size / 2}px;
    width:${isMobile ? pl.moon.size * 0.6 : pl.moon.size}px;
    height:${isMobile ? pl.moon.size * 0.6 : pl.moon.size}px;
    border-radius:50%;
    background:radial-gradient(ellipse at 40% 38%, #d8d8d0, #909090 50%, #404040);
    box-shadow:inset -3px -2px 6px rgba(0,0,0,.6);
  `;

  orb.appendChild(moonEl);
  drift.appendChild(orb);
}

      wrap.appendChild(drift);
      container.appendChild(wrap);
    });

    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // Parallax on scroll — simplified for mobile
    const wrappers = container.querySelectorAll('.planet-wrapper');
    const parallaxVals = [.12, .08, .18, .22, .10, .16, .25];
    if (!isMobile) {
      (function tickP() {
        const sy = window.scrollY;
        wrappers.forEach((el, i) => { el.style.transform = `translateY(${-sy*(parallaxVals[i]||.1)}px)`; });
        requestAnimationFrame(tickP);
      })();
    } else {
      // Passive scroll listener instead of rAF on mobile
      window.addEventListener('scroll', () => {
        const sy = window.scrollY;
        wrappers.forEach((el, i) => { el.style.transform = `translateY(${-sy*(parallaxVals[i]||.1)*0.5}px)`; });
      }, { passive: true });
    }
  }

  /* ── NAVBAR ─────────────────────────────────── */
  function initNavbar() {
    const nav = document.getElementById('navbar');
    const hamburger = document.getElementById('nav-hamburger');
    const navLinks = document.getElementById('nav-links');

    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
      updateActiveLink();
    }, { passive: true });

    hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));

    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const id = a.getAttribute('data-section');
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        navLinks.classList.remove('open');
      });
    });

    document.getElementById('nav-logo').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top:0, behavior:'smooth' }); });
  }

  function updateActiveLink() {
    const sections = ['about','skills','projects','experience','education','contact'];
    let cur = '';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 140) cur = id;
    });
    document.querySelectorAll('.nav-links a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-section') === cur);
    });
  }

  /* ── TYPING EFFECT ──────────────────────────── */
  function initTypingEffect() {
    const text = 'ANIKET S BANDGAR';
    const el = document.getElementById('typed-text');
    let i = 0;
    setTimeout(function type() {
      if (i <= text.length) { el.textContent = text.slice(0,i); i++; setTimeout(type, 70); }
    }, 800);
  }

  /* ── ORBITAL RINGS ──────────────────────────── */
  function initOrbitalRings() {
    const rings = [
      { w:260, border:'rgba(0,212,255,0.35)', dur:'8s', del:'0s', anim:0 },
      { w:380, border:'rgba(139,92,246,0.3)', dur:'14s', del:'-4s', anim:1 },
      { w:480, border:'rgba(0,212,255,0.2)',  dur:'20s', del:'-7s', anim:2 },
      { w:580, border:'rgba(139,92,246,0.15)',dur:'28s', del:'-12s',anim:3 },
      { w:700, border:'rgba(0,212,255,0.1)',  dur:'38s', del:'-18s',anim:4 },
    ];
    // Fewer rings on mobile
    const ringsToShow = isMobile ? rings.slice(0, 2) : rings;
    const container = document.querySelector('.orbital-rings');
    ringsToShow.forEach(r => {
      const el = document.createElement('div');
      el.className = 'orbital-ring';
      el.style.cssText = `width:${r.w}px;height:${r.w}px;border-color:${r.border};box-shadow:0 0 8px ${r.border};animation:ring-spin-${r.anim} ${r.dur} linear ${r.del} infinite`;
      const dot = document.createElement('div');
      dot.className = 'ring-dot';
      dot.style.cssText = `background:${r.border.replace(/[\d.]+\)$/, '1)')};box-shadow:0 0 10px ${r.border}`;
      el.appendChild(dot);
      container.appendChild(el);
    });
  }

  /* ── SKILLS ─────────────────────────────────── */
  function initSkills() {
    const SKILLS = [
      { icon:'📱', name:'Mobile App Development', pct:80, c:'0,212,255' },
      { icon:'🎨', name:'Web Development', pct:85, c:'139,92,246' },
      { icon:'🤖', name:'AI/ML Concepts', pct:70, c:'255,255,255' },
      { icon:'֎', name:'Generative AI', pct:90, c:'139,92,246' },
      { icon:'☕', name:'Java', pct:85, c:'0,212,255' },
      { icon:'🐍', name:'Python', pct:85, c:'255,255,255' },
      { icon:'⛁', name:'SQL-Queries', pct:80, c:'0,212,255' },
      { icon:'🤝', name:'Teamwork', pct:95, c:'139,92,246' },
      { icon:'🧠', name:'Critical Thinking', pct:88, c:'0,212,255' },
      { icon:'🌐', name:'Learned Languages: JS,HTML,CSS,C,C++,PHP', pct:70, c:'0,212,255' },
    ];
    const grid = document.getElementById('skills-grid');
    SKILLS.forEach((s, i) => {
      const card = document.createElement('div');
      card.className = 'glass-card skill-card fade-up';
      card.style.transitionDelay = (i * 0.08) + 's';
      card.innerHTML = `<div class="skill-icon">${s.icon}</div><div class="skill-name">${s.name}</div><div class="skill-bar-bg"><div class="skill-bar" data-pct="${s.pct}" style="background:linear-gradient(90deg,rgba(${s.c},.8),rgba(${s.c},.4))"></div></div>`;
      grid.appendChild(card);
    });
  }

  /* ── FADE-UP + SKILL BAR ANIMATION ─────────── */
  function initFadeUp() {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('visible');
        e.target.querySelectorAll('.skill-bar').forEach(bar => { bar.style.width = bar.dataset.pct + '%'; });
      });
    }, { threshold: .12 });
    document.querySelectorAll('.fade-up, .skill-card, .proj-card, .exp-card, .edu-item').forEach(el => obs.observe(el));
  }

  /* ── SOUND TOGGLE ───────────────────────────── */
  function initSoundToggle() {
    const btn = document.getElementById('sound-toggle');
    const onIcon  = document.getElementById('sound-on-icon');
    const offIcon = document.getElementById('sound-off-icon');
    let on = false, ctx = null, master = null, nodes = [];

    function start() {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(.08, ctx.currentTime+2);
      master.connect(ctx.destination);
      [40,60,80,120,160,200].forEach(freq => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(Math.random()*.3+.1, ctx.currentTime);
        osc.connect(g); g.connect(master); osc.start();
        nodes.push({ osc, g });
      });
    }

    function stop() {
      if (master) { master.gain.linearRampToValueAtTime(0, ctx.currentTime+1); }
      setTimeout(() => {
        nodes.forEach(n => { try { n.osc.stop(); } catch{} });
        try { ctx.close(); } catch{}
        ctx = null; master = null; nodes = [];
      }, 1100);
    }

    btn.addEventListener('click', () => {
      on = !on;
      btn.classList.toggle('on', on);
      onIcon.style.display  = on ? 'block' : 'none';
      offIcon.style.display = on ? 'none'  : 'block';
      if (on) start(); else stop();
    });
  }

  /* ── CONTACT FORM ───────────────────────────── */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const btn  = document.getElementById('submit-btn');
    const success = document.getElementById('form-success');
    form.addEventListener('submit', e => {
      e.preventDefault();
      btn.textContent = 'Transmitting...'; btn.disabled = true;
      setTimeout(() => {
        btn.textContent = 'Transmit Message'; btn.disabled = false;
        form.reset();
        success.style.display = 'block';
        setTimeout(() => { success.style.display = 'none'; }, 4000);
      }, 1500);
    });
  }

  /* ── BUTTON RIPPLES ─────────────────────────── */
  function initButtonRipples() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', e => {
        const r = document.createElement('span');
        r.className = 'btn-ripple';
        const rect = btn.getBoundingClientRect();
        r.style.left = (e.clientX - rect.left - 60) + 'px';
        r.style.top  = (e.clientY - rect.top  - 60) + 'px';
        btn.appendChild(r);
        setTimeout(() => r.remove(), 600);
      });
    });
  }

})();
