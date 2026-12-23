/* ============================================================
   PARA SHIRLY · main.js
   Comportamiento propio: música, el hilo de oro (movimiento
   firma), fuegos artificiales, cuenta regresiva, videos.
   El motor scroll-craft no se edita: vive en assets/vendor/.
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     1. MOTOR scroll-craft (actos, cues, scrub, pan, count…)
     ---------------------------------------------------------- */
  if (window.ScrollCraft) {
    ScrollCraft.mount(document.body);
  }

  /* ----------------------------------------------------------
     2. PORTADA · gesto inicial + música
     ---------------------------------------------------------- */
  var gate = document.getElementById('gate');
  var gateBtn = document.getElementById('gateBtn');
  var audio = document.getElementById('audio');
  var player = document.getElementById('player');
  var playerToggle = document.getElementById('playerToggle');
  var playerProgress = document.getElementById('playerProgress');
  var chrome = document.getElementById('chrome');

  document.body.style.overflow = 'hidden';

  // Modo vista previa (?preview): para verificación automatizada, sin música
  if (new URLSearchParams(window.location.search).has('preview')) {
    gate.classList.add('is-hidden');
    document.body.style.overflow = '';
    player.classList.add('is-visible');
    chrome.classList.add('is-visible');
  }

  function fadeVolume(el, from, to, ms) {
    var start = performance.now();
    el.volume = Math.max(0, Math.min(1, from));
    (function step(now) {
      var t = Math.min(1, (now - start) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * t));
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  function openGift() {
    audio.volume = 0;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
    fadeVolume(audio, 0, 0.75, 1600);

    if (!reduce) {
      gate.style.transition = 'opacity 1.1s cubic-bezier(.19,1,.22,1)';
      gate.style.opacity = '0';
      setTimeout(function () { gate.classList.add('is-hidden'); }, 1150);
    } else {
      gate.classList.add('is-hidden');
    }
    document.body.style.overflow = '';
    player.classList.add('is-visible');
    chrome.classList.add('is-visible');
  }
  if (gateBtn) gateBtn.addEventListener('click', openGift);

  /* ----------------------------------------------------------
     3. REPRODUCTOR · vinilo, progreso, ducking con videos
     ---------------------------------------------------------- */
  if (playerToggle) {
    playerToggle.addEventListener('click', function () {
      if (audio.paused) { audio.play().catch(function () {}); } else { audio.pause(); }
    });
    audio.addEventListener('play', function () { player.classList.add('is-playing'); });
    audio.addEventListener('pause', function () { player.classList.remove('is-playing'); });
    audio.addEventListener('timeupdate', function () {
      if (audio.duration) playerProgress.style.width = (audio.currentTime / audio.duration) * 100 + '%';
    });
  }

  /* ----------------------------------------------------------
     4. VIDEOS CON BOTÓN (reels del rail y video completo)
     ---------------------------------------------------------- */
  document.querySelectorAll('[data-reel]').forEach(function (card) {
    var video = card.querySelector('video');
    var btn = card.querySelector('.reel__play');
    if (!video || !btn) return;

    function stopOthers() {
      document.querySelectorAll('video').forEach(function (v) {
        if (v !== video && !v.paused && !v.hasAttribute('data-sc-scrub')) v.pause();
      });
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (video.paused) {
        stopOthers();
        video.play().catch(function () {});
        btn.classList.add('is-hidden');
        if (!audio.paused) fadeVolume(audio, audio.volume, 0.12, 600);
      } else {
        video.pause();
        btn.classList.remove('is-hidden');
      }
    });
    video.addEventListener('click', function () {
      if (!video.paused) { video.pause(); btn.classList.remove('is-hidden'); }
    });
    video.addEventListener('play', function () { btn.classList.add('is-hidden'); });
    video.addEventListener('pause', function () {
      if (!video.ended) btn.classList.remove('is-hidden');
    });
    video.addEventListener('ended', function () {
      btn.classList.remove('is-hidden');
      if (!audio.paused) fadeVolume(audio, audio.volume, 0.75, 900);
    });
  });

  /* ----------------------------------------------------------
     5. EL HILO DE ORO (movimiento firma)
     Un hilo que se dibuja con el scroll, anuda los momentos
     de la historia y se ata en un corazón al final.
     ---------------------------------------------------------- */
  var threadPath = document.getElementById('threadPath');
  var threadKnots = document.getElementById('threadKnots');
  var threadHeart = document.getElementById('threadHeart');
  var acts = Array.prototype.slice.call(document.querySelectorAll('[data-sc-act]'));

  if (threadPath && threadKnots && acts.length) {
    var pathLen = threadPath.getTotalLength();
    threadPath.style.strokeDasharray = pathLen;
    threadPath.style.strokeDashoffset = pathLen;

    var knots = [];
    function buildKnots() {
      threadKnots.innerHTML = '';
      knots = [];
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      acts.forEach(function (act) {
        var frac = Math.min(1, Math.max(0, act.offsetTop / maxScroll));
        var pt = threadPath.getPointAtLength(Math.max(0.02, Math.min(0.98, frac)) * pathLen);
        var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'thread__knot');
        c.setAttribute('cx', pt.x);
        c.setAttribute('cy', pt.y);
        c.setAttribute('r', 3.6);
        threadKnots.appendChild(c);
        knots.push({ el: c, frac: frac });
      });
    }
    buildKnots();
    window.addEventListener('resize', buildKnots);

    var ticking = false;
    function drawThread() {
      ticking = false;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      threadPath.style.strokeDashoffset = pathLen * (1 - progress);
      knots.forEach(function (k) {
        if (progress >= k.frac - 0.004) k.el.classList.add('is-lit');
      });
      if (threadHeart) {
        if (progress > 0.955) threadHeart.classList.add('is-lit');
        else threadHeart.classList.remove('is-lit');
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(drawThread); }
    }, { passive: true });
    drawThread();
  }

  /* ----------------------------------------------------------
     6. CUENTA REGRESIVA · 23 de diciembre (cifra real)
     ---------------------------------------------------------- */
  var cdLabel = document.getElementById('cdLabel');
  var cdGrid = document.querySelector('.countdown__grid');
  var cd = {
    d: document.getElementById('cdDays'),
    h: document.getElementById('cdHours'),
    m: document.getElementById('cdMinutes'),
    s: document.getElementById('cdSeconds')
  };
  function pad(n) { return String(n).padStart(2, '0'); }
  function tickCountdown() {
    if (!cd.d) return;
    var now = new Date();
    var target = new Date(now.getFullYear(), 11, 23, 0, 0, 0);
    if (now >= target) {
      if (cdLabel) cdLabel.textContent = '¡Hoy es tu día! 🎉';
      if (cdGrid) cdGrid.style.display = 'none';
      return;
    }
    var diff = target - now;
    cd.d.textContent = pad(Math.floor(diff / 86400000));
    cd.h.textContent = pad(Math.floor(diff / 3600000) % 24);
    cd.m.textContent = pad(Math.floor(diff / 60000) % 60);
    cd.s.textContent = pad(Math.floor(diff / 1000) % 60);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ----------------------------------------------------------
     7. FUEGOS ARTIFICIALES + CONFETI (cierre)
     ---------------------------------------------------------- */
  function fireworks(canvas) {
    if (!canvas || reduce) return null;
    var ctx = canvas.getContext('2d');
    var w, h, sparks = [], confetti = [], running = false, raf, timers = [];
    var DPR = window.devicePixelRatio || 1;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      w = canvas.width = rect.width * DPR;
      h = canvas.height = rect.height * DPR;
    }
    function burst(x, y) {
      for (var i = 0; i < 46; i++) {
        var ang = (Math.PI * 2 * i) / 46 + Math.random() * 0.2;
        var speed = (Math.random() * 3.4 + 1.2) * DPR;
        sparks.push({
          x: x, y: y,
          vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
          life: 1, decay: Math.random() * 0.012 + 0.008,
          hue: [42, 36, 48, 30][Math.floor(Math.random() * 4)]
        });
      }
    }
    function makeConfetti() {
      confetti = [];
      for (var i = 0; i < 64; i++) {
        confetti.push({
          x: Math.random() * w, y: -Math.random() * h,
          w: (Math.random() * 7 + 3) * DPR, h: (Math.random() * 4 + 2) * DPR,
          vy: (Math.random() * 1.5 + 0.5) * DPR, vx: (Math.random() - 0.5) * 1.1 * DPR,
          rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.12,
          color: ['#d4af6a', '#f2d89b', '#a97c3f', '#f4ead6'][Math.floor(Math.random() * 4)],
          sway: Math.random() * Math.PI * 2
        });
      }
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      confetti.forEach(function (c) {
        c.sway += 0.02;
        c.x += c.vx + Math.sin(c.sway) * 0.6 * DPR;
        c.y += c.vy;
        c.rot += c.vr;
        if (c.y > h + 30) { c.y = -20; c.x = Math.random() * w; }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.75;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      });
      sparks = sparks.filter(function (s) { return s.life > 0; });
      sparks.forEach(function (s) {
        s.x += s.vx; s.y += s.vy;
        s.vy += 0.028 * DPR;
        s.vx *= 0.985; s.vy *= 0.985;
        s.life -= s.decay;
        ctx.globalAlpha = Math.max(0, s.life);
        var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 6 * DPR);
        g.addColorStop(0, 'hsla(' + s.hue + ', 80%, 72%, ' + Math.max(0, s.life) + ')');
        g.addColorStop(1, 'hsla(40, 80%, 60%, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 6 * DPR, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(frame);
    }
    return {
      start: function () {
        if (running) return;
        running = true;
        resize(); makeConfetti(); frame();
        burst(w * 0.28, h * 0.3);
        burst(w * 0.72, h * 0.24);
        timers.push(setTimeout(function () { running && burst(w * 0.5, h * 0.36); }, 1200));
        timers.push(setTimeout(function () { running && burst(w * 0.32, h * 0.22); }, 2600));
        timers.push(setTimeout(function () { running && burst(w * 0.7, h * 0.32); }, 4100));
      },
      stop: function () {
        running = false;
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
      }
    };
  }

  var fx = fireworks(document.getElementById('fireworks'));
  var closeSection = document.getElementById('close');
  if (fx && closeSection && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) fx.start(); else fx.stop();
      });
    }, { threshold: 0.18 });
    io.observe(closeSection);
  }

  /* ----------------------------------------------------------
     8. PARTÍCULAS DORADAS (portada)
     ---------------------------------------------------------- */
  var gateCanvas = document.getElementById('gateParticles');
  if (gateCanvas && !reduce) {
    var gctx = gateCanvas.getContext('2d');
    var gw, gh, parts = [], gDPR = window.devicePixelRatio || 1;
    function gResize() {
      var r = gateCanvas.getBoundingClientRect();
      gw = gateCanvas.width = r.width * gDPR;
      gh = gateCanvas.height = r.height * gDPR;
    }
    function gMake() {
      parts = [];
      for (var i = 0; i < 58; i++) {
        parts.push({
          x: Math.random() * gw, y: Math.random() * gh,
          r: (Math.random() * 2.1 + 0.5) * gDPR,
          vy: -(Math.random() * 0.32 + 0.08) * gDPR,
          vx: (Math.random() - 0.5) * 0.22 * gDPR,
          a: Math.random() * 0.55 + 0.12,
          tw: Math.random() * Math.PI * 2
        });
      }
    }
    function gFrame() {
      gctx.clearRect(0, 0, gw, gh);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.tw += 0.016;
        if (p.y < -12) { p.y = gh + 12; p.x = Math.random() * gw; }
        var alpha = p.a * (0.62 + 0.38 * Math.sin(p.tw));
        var g = gctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
        g.addColorStop(0, 'rgba(242, 216, 155, ' + alpha + ')');
        g.addColorStop(1, 'rgba(242, 216, 155, 0)');
        gctx.fillStyle = g;
        gctx.beginPath();
        gctx.arc(p.x, p.y, p.r * 4.2, 0, Math.PI * 2);
        gctx.fill();
      });
      requestAnimationFrame(gFrame);
    }
    gResize(); gMake(); gFrame();
    window.addEventListener('resize', function () { gResize(); gMake(); });
  }

  /* ----------------------------------------------------------
     9. VOLVER A VERLO
     ---------------------------------------------------------- */
  var replayBtn = document.getElementById('replayBtn');
  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();
