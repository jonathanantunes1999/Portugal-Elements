/* Intro: logo grande -> zoom até o escudo ser a janela do site. Só na 1.ª visita da sessão.
   Ativada pelo script inline do <head> (classe html.intro). Sem JS / reduced-motion / âncora: não corre. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  var box = document.getElementById('intro');
  var NS = 'http://www.w3.org/2000/svg';
  var LOGO_W = 2552, LOGO_H = 652, DUR = 2600, HERO_WAIT = 2500;
  // silhueta cheia do escudo (coordenadas locais; o grupo desloca +1000,+5 para o espaço do logo)
  var SIL = "M198.7,26.4c1.4,0,2.8,0,4.3-.1c4.7,0,9.3,0,14,.1c3.2,0,6.5,0,9.7,0c6.8,0,13.6,0,20.4,0c8.7,0,17.4,0,26.1,0c6.7,0,13.4,0,20.1,0c3.2,0,6.4,0,9.7,0c4.4,0,8.9,0,13.4,.1c1.4,0,2.7,0,4.1-.1c3.2,.1,6.3,.3,9.5,.6c3.9,5.2,3.4,8,3.4,14.4c0,1.1,0,2.2,0,3.3c0,3.6,0,7.2,0,10.8c0,2.6,0,5.2,0,7.8c0,7,0,14.1,0,21.1c0,7.3,0,14.7,0,22.1c0,12.3,0,24.7,0,37c0,14.3,0,28.6,0,42.9c0,12.3,0,24.5,0,36.8c0,7.3,0,14.6,0,22c0,6.9,0,13.8,0,20.7c0,2.5,0,5,0,7.5c0,3.5,0,6.9,0,10.4c0,1.9,0,3.9,0,5.9c-.4,5.5-1.6,10.1-3.4,15.3c-.4,1.6-.7,3.3-1.1,4.9c-.9,4.1-.9,4.1-2.9,7.1c-.1,.7-.1,.7-.9,4.1c-1.1,5.1-2.8,9.3-5.1,13.9c-.7,.3-1.3,.7-2,1c-.2,1-.5,2-.7,3c-2.5,8-8.2,14.3-13.5,20.6C302,362,302,362,299,367c-5,5.9-10.1,11-16,16c-.9,.8-1.8,1.5-2.8,2.3c-4.3,3.6-8.4,6.8-13.2,9.7c-.9,.6-1.9,1.3-2.8,1.9c-3.6,2.4-7.3,4.2-11.2,6.1c-1.5,.8-2.9,1.7-4.4,2.6c-4.6,2.4-8.7,3.9-13.6,5.4c-1,.4-2.1,.8-3.2,1.2c-17.8,6.5-36,7.3-54.8,6.8c0,6.3,0,12.7,0,19c-6.6,.1-13.1,.1-19.7,.1c-1.9,0-3.7,.1-5.6,.1c-1.8,0-3.6,0-5.5,0c-1.6,0-3.3,0-5,0c-4.2-.2-4.2-.2-9.2-2.2c-1-.1-2-.2-3.1-.2c-5.8-1.2-10.6-4-15.9-6.8c-3.1-1.5-6.3-3.1-9.4-4.6C101,423,101,423,97,420c-1-.5-2-1.1-3.1-1.6C86.5,413.9,80.1,408.2,74,402c-.7-.7-1.5-1.4-2.2-2.2c-2-1.9-3.9-3.8-5.8-5.8c0-.7,0-1.3,0-2c-.7,0-1.3,0-2,0c-.3-.7-.3-.7-2-4c-.4-.4-.4-.4-2.3-2.2c-3.2-3.3-5.3-6.9-7.7-10.8c-.7-.8-1.4-1.7-2.1-2.6c-2.3-2.9-3.5-5.9-4.9-9.4c-.6-1.1-1.1-2.2-1.7-3.3C42,357,42,357,42,355c-.7,0-1.3,0-2,0c-.3-1.4-.5-2.7-.8-4.1c-1-4.2-2.2-7.1-4.2-10.9c-.7-2.3-1.4-4.7-2-7c-.3-.7-.7-1.3-1-2c-.3-4.1-.4-8.1-.6-12.2C31,314,31,314,30,309c-1.6-9.3-1.4-18.6-1.4-28c0-2.1-.1-4.2-.1-6.4c0-5.7-.1-11.5-.1-17.3c0-3.6-.1-7.2-.1-10.9c-.1-17-.2-34.1-.3-51.1c0-4.4,0-8.7,0-13c-.1-17.6-.2-35.3-.2-52.9c0-5.7-.1-11.4-.1-17.1c0-6.7,0-13.4,0-20.2c0-2.5,0-4.9,0-7.4c-.1-3.4-.1-6.8-.1-10.2c0-1,0-1,0-5.8C28,64,28,64,31,59c4.5-2.2,10.8-1.1,15.8-1.1c1.5,0,2.9,0,4.4,0c4.8,0,9.6,0,14.4,0c3.3,0,6.6,0,9.9,0c8.8,0,17.5,0,26.2,0c9,0,17.9,0,26.8,.1c17.5,0,35,0,52.5,0c0-1.8-.1-3.6-.1-5.5c-.1-2.4-.1-4.8-.1-7.2c-.1-1.2-.1-2.4-.2-3.6c0-1.2,0-2.3,0-3.5c0-1.1,0-2.2-.1-3.2c1.6-10.1,10-8.7,18.2-8.6Z";
  var SIL_OFF = [1000, 5], CX = 1180.5, CY = 237.5;
  var blocks = ['header', 'main', 'footer'];
  var raf = 0, done = false, ended = false, start = 0, skipAt = 0;
  var vw, vh, sc0, scEnd, fy, g, logo, api;

  function finish() {
    if (ended) return; ended = true;
    cancelAnimationFrame(raf);
    root.classList.remove('intro', 'intro-run');
    blocks.forEach(function (s) { var e = document.querySelector(s); if (e) e.removeAttribute('inert'); });
    if (box && box.parentNode) box.parentNode.removeChild(box);
    removeEventListener('resize', onResize);
  }
  function mark() { try { sessionStorage.setItem('pe-intro', '1'); } catch (e) {} }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  // maior escala a que o ecrã (centrado em (CX, CY+dy)) cabe dentro da silhueta
  var path2d, c2d;
  function fits(sc, dy) {
    var hw = vw / sc / 2, hh = vh / sc / 2, n = 24, x, y, i, t;
    var ox = CX - SIL_OFF[0], oy = CY + dy - SIL_OFF[1];
    for (i = 0; i <= n; i++) {
      t = i / n;
      x = ox - hw + 2 * hw * t;
      if (!c2d.isPointInPath(path2d, x, oy - hh) || !c2d.isPointInPath(path2d, x, oy + hh)) return false;
      y = oy - hh + 2 * hh * t;
      if (!c2d.isPointInPath(path2d, ox - hw, y) || !c2d.isPointInPath(path2d, ox + hw, y)) return false;
    }
    return true;
  }
  function solve() {
    c2d = document.createElement('canvas').getContext('2d');
    var best = 0, bestDy = 0, dy, lo, hi, k;
    path2d = new Path2D(SIL);
    for (dy = -80; dy <= 40; dy += 20) {
      lo = 0.05; hi = 40;
      for (k = 0; k < 30; k++) { var m = (lo + hi) / 2; if (fits(m, dy)) lo = m; else hi = m; }
      if (lo > best) { best = lo; bestDy = dy; }
    }
    scEnd = best / 1.05; fy = CY + bestDy;
  }

  function render(p) {
    p = clamp(p);
    var q = clamp((p - 0.3) / 0.7), e = ease(q);
    var sc = sc0 * Math.pow(scEnd / sc0, e) * (1 + 0.05 * clamp(p / 0.3));
    // ponto do logo que fica ancorado: do centro do logo (início) ao centro do ecrã no ponto fy (fim)
    var fxp = LOGO_W / 2 + (CX - LOGO_W / 2) * e, fyp = LOGO_H / 2 + (fy - LOGO_H / 2) * e;
    g.setAttribute('transform', 'translate(' + vw / 2 + ' ' + vh / 2 + ') scale(' + sc + ') translate(' + -fxp + ' ' + -fyp + ')');
    logo.style.opacity = String(clamp(p / 0.18) * (1 - clamp((q - 0.12) / 0.4)));
  }

  function build(svgText) {
    vw = innerWidth; vh = innerHeight;
    sc0 = Math.min(vw * 0.62 / LOGO_W, vh * 0.5 / LOGO_H);
    solve();
    var doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh);
    g = document.createElementNS(NS, 'g');
    var veilG = document.createElementNS(NS, 'g');
    veilG.setAttribute('transform', 'translate(' + SIL_OFF[0] + ' ' + SIL_OFF[1] + ')');
    var veil = document.createElementNS(NS, 'path');
    veil.setAttribute('class', 'intro-veil'); veil.setAttribute('fill', '#211C17'); veil.setAttribute('fill-rule', 'evenodd');
    var B = 400000 + CX;
    veil.setAttribute('d', 'M' + -B + ' ' + -B + 'H' + B + 'V' + B + 'H' + -B + 'Z' + SIL);
    veilG.appendChild(veil);
    logo = document.createElementNS(NS, 'g'); logo.setAttribute('class', 'intro-logo');
    Array.prototype.forEach.call(doc.querySelectorAll('path'), function (p) { logo.appendChild(document.importNode(p, true)); });
    g.appendChild(veilG); g.appendChild(logo); svg.appendChild(g);
    box.appendChild(svg); box.classList.add('ready');
    render(0);
  }

  function onResize() { if (!ended) { vw = innerWidth; vh = innerHeight; if (g) { g.parentNode.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh); sc0 = Math.min(vw * 0.62 / LOGO_W, vh * 0.5 / LOGO_H); solve(); } } }

  function skip() {
    if (ended || skipAt) return;
    skipAt = performance.now();
    box.style.transition = 'opacity .3s'; box.style.opacity = '0';
    setTimeout(finish, 320);
  }

  function loop(now) {
    if (ended || skipAt) return;
    if (!start) start = now;
    var p = (now - start) / DUR;
    render(p);
    if (p >= 1) { finish(); return; }
    raf = requestAnimationFrame(loop);
  }

  function run() {
    root.classList.add('intro-run');
    blocks.forEach(function (s) { var e = document.querySelector(s); if (e) e.setAttribute('inert', ''); });
    mark();
    addEventListener('resize', onResize);
    box.addEventListener('pointerdown', skip);
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') skip(); });
    fetch('assets/logos/portugal-elements.svg').then(function (r) { return r.text(); }).then(function (t) {
      build(t);
      api.ready = true;
      if (window.__PE_INTRO_PAUSE) return;
      var hero = document.querySelector('.hero__photo'), t0 = performance.now();
      (function wait() {
        if (ended) return;
        if ((!hero || hero.complete) || performance.now() - t0 > HERO_WAIT) raf = requestAnimationFrame(loop);
        else setTimeout(wait, 50);
      })();
    }).catch(function (e) { console.error(e); finish(); });
  }

  api = window.PEIntro = { ready: false, render: function (p) { render(p); }, skip: skip };
  run();
})();
