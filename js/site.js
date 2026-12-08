/* Salgado & Basílio — interações
   Leve por princípio: um único ciclo rAF para efeitos ligados ao scroll,
   ativado apenas quando as secções estão visíveis. Só transform/opacity
   (e um clip-path num único elemento). */
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- ano no rodapé ---------- */
  const y = $('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- header: fundo sólido + esconder ao descer ---------- */
  const header = $('[data-header]');
  const waFloat = $('[data-wa-float]');
  let lastY = scrollY;
  const onHeader = () => {
    const sy = scrollY;
    header.classList.toggle('is-solid', sy > 24);
    const goingDown = sy > lastY + 4;
    const goingUp = sy < lastY - 4;
    if (sy > innerHeight * 0.9 && goingDown) header.classList.add('is-hidden');
    else if (goingUp || sy < innerHeight * 0.9) header.classList.remove('is-hidden');
    if (waFloat) waFloat.classList.toggle('is-on', sy > innerHeight * 0.85);
    lastY = sy;
  };

  /* ---------- menu móvel ---------- */
  const menuBtn = $('[data-menu-btn]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    doc.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.menu-btn-label').textContent = open ? 'Fechar' : 'Menu';
    if (open) {
      menu.hidden = false;
      $('a', menu).focus({ preventScroll: true });
    } else {
      setTimeout(() => { if (!doc.classList.contains('menu-open')) menu.hidden = true; }, 700);
    }
  };
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => setMenu(!doc.classList.contains('menu-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && doc.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
      if (e.key === 'Tab' && doc.classList.contains('menu-open')) {
        const f = [menuBtn, ...$$('a', menu)];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
  }

  /* ---------- link ativo na navegação ---------- */
  const navLinks = $$('.nav a');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const here = ['/', '/index.html'].includes(location.pathname);
    const map = new Map(navLinks.map((a) => {
      const h = a.getAttribute('href'); const i = h.indexOf('#');
      return [i >= 0 && (i === 0 || here) ? h.slice(i + 1) : '', a];
    }).filter(([id]) => id));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) map.forEach((a, id) => a.classList.toggle('is-current', id === en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- páginas internas: índice lateral acompanha a leitura ---------- */
  const tocLinks = $$('.pg-toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const tio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const cur = byId.get(en.target.id);
        tocLinks.forEach((a) => a.classList.toggle('is-current', a === cur));
        // telemóvel: o separador ativo fica visível na faixa horizontal
        const strip = cur && cur.closest('ol');
        if (strip && strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: cur.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) tio.observe(el); });
  }

  /* =========================================================
     MOVIMENTO — GSAP + ScrollTrigger
     Sem scroll-jacking: a primeira dobra usa position: sticky nativo e o
     GSAP só "lê" a posição do scroll (scrub). Camadas com velocidades
     diferentes criam profundidade: estátua (primeiro plano, mais rápida),
     palavra e círculo (plano médio), linhas de fundo (quase fixas).
     ========================================================= */
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = doc.classList.contains('motion') && !reduce && gsap && ST;

  // o scroll só agenda; o trabalho corre uma vez por frame, dentro do rAF
  let headerRaf = 0;
  addEventListener('scroll', () => { if (!headerRaf) headerRaf = requestAnimationFrame(() => { headerRaf = 0; onHeader(); }); }, { passive: true });
  onHeader();

  if (!motion) {
    doc.classList.remove('motion');
  } else {
    gsap.registerPlugin(ST);
    gsap.defaults({ overwrite: 'auto' });

    /* divide um elemento em palavras com máscara, preservando <em> */
    const splitWords = (el) => {
      const out = [];
      const walk = (node, wrapEm) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const parts = n.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.append(' '); return; }
              const wd = document.createElement('span'); wd.className = 'wd';
              const inner = document.createElement('span');
              if (wrapEm) { const em = wrapEm.cloneNode(false); em.textContent = part; inner.append(em); }
              else inner.textContent = part;
              wd.append(inner); frag.append(wd); out.push(inner);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName === 'EM') {
            const frag = document.createDocumentFragment();
            const tmp = document.createElement('span'); tmp.textContent = n.textContent;
            walk(tmp, n); frag.append(...tmp.childNodes); n.replaceWith(frag);
          }
        });
      };
      walk(el, null);
      return out;
    };

    /* ---------- 1. Abertura cinematográfica ---------- */
    const hero = $('[data-hero]');
    const pin = hero && $('.hero-pin', hero);
    const pic = $('[data-hero-statue]');
    const statueImg = pic && $('img', pic);
    const canvas = $('[data-hero-canvas]');
    const base = $('[data-statue-base]');
    const dial = $('[data-statue-dial]');
    const chapters = $$('.chapter');
    const head = hero && $('.hero-head', hero);
    const word = $('[data-hero-word]');
    const WORD_REST = 0.55;   // opacidade da palavra de fundo antes do scroll (só computador)
    const arc = $('[data-hero-arc]');
    const glow = $('.hero-glow');
    const grid = $('.hero-grid');
    const aside = $('[data-hero-aside]');
    const sealSvg = $('[data-seal]');
    const desk = matchMedia('(min-width: 900px)').matches;
    if (hero) {   // a cena da estátua só existe na página inicial
    gsap.set([word, arc, glow], { xPercent: -50, x: 0 });

    /* Sequência filmada do giro: 189 quadros, sempre no mesmo sentido — da
       frente (0°) às costas (quadro 144, 180°) e um pouco além (~230°).
       São os 190 fotogramas do vídeo original: os pares (temis-seq/<set>/000–094)
       e os ímpares (h000–h093), gerados com o movimento real do vídeo (fluxo
       ótico) a partir dos recortes vizinhos. Antes só havia os pares: cada passo
       do giro saltava ~2,4° e a fusão de dois quadros tão distantes desenhava a
       estátua "dupla" (o tremido/FPS baixo que se via).
       A volta completa, sempre para a frente:
       · 0–230°: os quadros reais, ao ritmo do scroll (a maior parte do giro);
       · 230–360°: não há quadros filmados, por isso usam-se os de 130°→0°
         espelhados (a vista espelhada de θ equivale a 360° − θ), no fecho
         (capítulos IV–V) que a deixa de frente na mensagem final.
       Os quadros carregam aos poucos:
       primeiro alguns espaçados, depois os intermédios; enquanto um quadro não
       chega, mostra-se o carregado mais próximo. */
    const SEQ_N = 189, SEQ_AR = 276 / 720;
    const SEQ_DEG = 230;   // ângulo real do último quadro (para o mostrador da base)
    /* pegada do pedestal em cada quadro [esquerda, direita, fundo] (frações do
       quadro), medida no recorte: a sombra de contacto segue a forma da base */
    const FOOT = [[0.146, 0.902, 0.9845], [0.136, 0.892, 0.9861], [0.127, 0.887, 0.9861], [0.119, 0.887, 0.9886], [0.11, 0.89, 0.9902], [0.104, 0.89, 0.991], [0.098, 0.894, 0.9919], [0.089, 0.902, 0.9935], [0.085, 0.904, 0.9927], [0.079, 0.902, 0.9943], [0.074, 0.898, 0.9943], [0.068, 0.902, 0.9967], [0.066, 0.904, 0.9967], [0.062, 0.904, 0.9967], [0.059, 0.904, 0.9967], [0.057, 0.904, 0.9967], [0.057, 0.904, 0.9967], [0.059, 0.9, 0.9967], [0.059, 0.9, 0.9967], [0.059, 0.896, 0.9967], [0.066, 0.896, 0.9967], [0.07, 0.894, 0.9967], [0.083, 0.892, 0.9967], [0.091, 0.89, 0.9967], [0.11, 0.892, 0.9967], [0.123, 0.885, 0.9967], [0.136, 0.883, 0.9967], [0.157, 0.881, 0.9967], [0.161, 0.879, 0.9967], [0.153, 0.877, 0.9967], [0.174, 0.875, 0.9967], [0.166, 0.87, 0.9967], [0.18, 0.866, 0.9967], [0.17, 0.864, 0.9967], [0.174, 0.86, 0.9967], [0.185, 0.858, 0.9967], [0.187, 0.854, 0.9967], [0.187, 0.851, 0.9967], [0.185, 0.847, 0.9967], [0.187, 0.845, 0.9967], [0.178, 0.843, 0.9967], [0.161, 0.839, 0.9967], [0.155, 0.839, 0.9967], [0.142, 0.837, 0.9886], [0.13, 0.834, 0.9878], [0.119, 0.834, 0.9878], [0.106, 0.839, 0.9902], [0.098, 0.837, 0.9853], [0.085, 0.837, 0.9902], [0.076, 0.837, 0.9853], [0.068, 0.841, 0.9853], [0.059, 0.843, 0.9853], [0.053, 0.845, 0.9853], [0.047, 0.847, 0.9853], [0.042, 0.847, 0.9853], [0.038, 0.849, 0.9853], [0.034, 0.851, 0.9853], [0.03, 0.851, 0.9853], [0.028, 0.854, 0.9853], [0.025, 0.854, 0.9845], [0.021, 0.854, 0.9902], [0.021, 0.856, 0.9837], [0.021, 0.856, 0.9837], [0.021, 0.856, 0.9837], [0.023, 0.856, 0.9829], [0.023, 0.854, 0.9845], [0.025, 0.856, 0.9829], [0.03, 0.854, 0.9902], [0.032, 0.854, 0.9853], [0.036, 0.854, 0.9813], [0.04, 0.854, 0.9804], [0.047, 0.851, 0.9829], [0.053, 0.856, 0.9804], [0.059, 0.851, 0.9796], [0.062, 0.849, 0.9853], [0.074, 0.847, 0.9788], [0.081, 0.847, 0.9788], [0.087, 0.845, 0.978], [0.091, 0.843, 0.9772], [0.093, 0.841, 0.9772], [0.096, 0.841, 0.9764], [0.096, 0.839, 0.9764], [0.096, 0.839, 0.9756], [0.096, 0.837, 0.9756], [0.096, 0.834, 0.9756], [0.096, 0.839, 0.9756], [0.096, 0.839, 0.9764], [0.093, 0.845, 0.9821], [0.096, 0.845, 0.9756], [0.096, 0.845, 0.9756], [0.093, 0.854, 0.9756], [0.096, 0.851, 0.9764], [0.096, 0.856, 0.9764], [0.096, 0.862, 0.9764], [0.098, 0.864, 0.9764]]
      .map((_, i, a) => [0, 1, 2].map((k) => {            // média de 5 quadros: sombra sem tremer
        let s = 0, n = 0;
        for (let j = Math.max(0, i - 2); j <= Math.min(a.length - 1, i + 2); j++) { s += a[j][k]; n++; }
        return s / n;
      }))
      // medida nos pares; os ímpares ficam a meio caminho
      .flatMap((f, i, a) => (i < a.length - 1 ? [f, f.map((v, k) => (v + a[i + 1][k]) / 2)] : [f]));
    const conn = navigator.connection || {};
    const slow = conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '') || (navigator.deviceMemory || 8) <= 2;
    const frames = new Array(SEQ_N);
    const ctx2d = canvas && canvas.getContext('2d');

    /* estado da cena: ângulo, altura da estátua (fração do ecrã), base e centro */
    const scene = { ang: 0, F: 0.4, bottom: 0, cx: 0, rise: 0 };
    let ready = false, raf = 0, cw = 1, ch = 1;
    const anchor = () => {
      const pr = pin.getBoundingClientRect(), r = pic.getBoundingClientRect();
      return { F: r.height / pr.height, bottom: r.bottom - pr.top, cx: r.left + r.width / 2 - pr.left };
    };
    /* posição contínua na sequência (ex.: 41,37) e os dois quadros carregados
       que a rodeiam: o giro funde-os em vez de saltar de imagem em imagem */
    let retarget = () => {};
    const canvasDpr = Math.min(devicePixelRatio || 1, desk ? 2 : 1.5);   // telemóvel: 1,5x chega para o mármore e alivia a GPU
    const U_REAL = 0.65;       // fração do giro feita com os quadros reais (o resto é o fecho, nos capítulos IV–V)
    const FLIP_IN = 0.22;      // fração do fecho em que os reais se fundem com os espelhados
    // ângulo real -> quadro (medido: 90° no quadro 80, 180° no 144)
    const frameAt = (deg) => (deg <= 90 ? deg / 90 * 80 : 80 + (deg - 90) / 90 * 64);
    const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    /* pose da estátua para o progresso do giro (scene.ang, 0–360):
       quadro real, quadro espelhado e quanto do espelhado se vê (0–1) */
    const pose = (ang) => {
      const u = Math.min(1, Math.max(0, ang / 360));
      if (u <= U_REAL) return { real: u / U_REAL * (SEQ_N - 1), mirror: 0, mix: 0, deg: u / U_REAL * SEQ_DEG };
      const v = (u - U_REAL) / (1 - U_REAL);
      const deg = SEQ_DEG + (360 - SEQ_DEG) * v;                  // 230° -> 360°
      return { real: SEQ_N - 1, mirror: frameAt(360 - deg), mix: smooth(v / FLIP_IN), deg };
    };
    // a janela de descodificação segue o alvo do scroll (aimAt), não o desenho
    const span = (p) => {
      let lo = Math.floor(p), hi = Math.ceil(p);
      while (lo >= 0 && !frames[lo]) lo--;
      while (hi < SEQ_N && !frames[hi]) hi++;
      if (lo < 0 && hi >= SEQ_N) return null;
      if (lo < 0) lo = hi; if (hi >= SEQ_N) hi = lo;
      return { lo, hi, t: hi === lo ? 0 : (p - lo) / (hi - lo) };
    };
    /* sombra no chão, pré-desenhada uma única vez numa imagem pequena (sem
       gradientes por frame): ambiente larga e suave + contacto junto à aresta
       de baixo da base. Tom quente e leve, para assentar no fundo claro. */
    const SH_W = 400, SH_H = 90, SH_OX = 200, SH_OY = 40;   // origem = centro da aresta da base
    const shadowSprite = (() => {
      const c = document.createElement('canvas'); c.width = SH_W; c.height = SH_H;
      const g2 = c.getContext('2d');
      const blob = (x, y, rx, ry, alpha) => {
        g2.save(); g2.translate(x, y); g2.scale(1, ry / rx);
        const g = g2.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(0,0,0,${alpha})`);
        g.addColorStop(0.5, `rgba(0,0,0,${alpha * 0.42})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        g2.fillStyle = g; g2.fillRect(-rx, -rx, rx * 2, rx * 2); g2.restore();
      };
      blob(SH_OX + 8, SH_OY + 4, 175, 30, 0.2);    // ambiente (metade da base = 100 px)
      blob(SH_OX + 3, SH_OY - 1, 110, 13, 0.42);   // contacto
      return c;
    })();
    let last = '';
    // centro da base (fração do quadro) — eixo do espelho, para a base não saltar
    const footAt = (sp) => {
      const A = FOOT[sp.lo], B = FOOT[sp.hi], t = sp.t;
      return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
    };
    // desenha a estátua (quadro atual fundido com o seguinte), normal ou espelhada no seu eixo
    const drawStatue = (sp, x, top, w, h, alpha, flip) => {
      if (alpha <= 0.002) return;
      ctx2d.save();
      if (flip) { const f = footAt(sp); ctx2d.translate(2 * (x + (f[0] + f[1]) * w / 2), 0); ctx2d.scale(-1, 1); }
      ctx2d.globalAlpha = alpha;
      ctx2d.drawImage(frames[sp.lo], x, top, w, h);
      if (sp.hi !== sp.lo && sp.t > 0.04) {
        ctx2d.globalAlpha = alpha * sp.t;
        ctx2d.drawImage(frames[sp.hi], x, top, w, h);
      }
      ctx2d.restore();
    };
    let clip = null;   // zona desenhada no frame anterior (só essa é limpa)
    const draw = () => {
      const k = scene.rise;
      const F = scene.F * (0.62 + 0.38 * k);
      const bottom = scene.bottom + (1 - k) * 0.55 * scene.F * ch;
      const h = F * ch, w = h * SEQ_AR;
      const ps = pose(scene.ang);
      const spR = ps.mix < 1 ? span(ps.real) : null;
      const spM = ps.mix > 0 ? span(ps.mirror) : null;
      const sp = spM && ps.mix >= 0.5 ? spM : spR || spM;      // o que domina (para a sombra)
      // nada mudou desde o último frame (scrub parado): não redesenha
      const key = sp ? `${ps.real.toFixed(2)},${ps.mirror.toFixed(2)},${ps.mix.toFixed(3)},${sp.lo},${sp.hi},${k.toFixed(3)},${scene.cx.toFixed(1)},${bottom.toFixed(1)},${h.toFixed(1)},${cw},${ch}` : '';
      if (key !== last) {
        last = key;
        placeBox();
        const s = canvas.width / box.w;
        ctx2d.setTransform(s, 0, 0, s, -box.x * s, -box.y * s);
        // limpar só o retângulo do frame anterior (o canvas cobre o ecrã inteiro,
        // mas a estátua ocupa uma fração: menos píxeis por frame, sobretudo a 2x)
        if (clip) ctx2d.clearRect(clip[0], clip[1], clip[2], clip[3]); else ctx2d.clearRect(box.x, box.y, box.w, box.h);
        clip = null;
        if (sp) {
          const x = scene.cx - w / 2, top = bottom - h;
          // sombra: pegada interpolada entre os dois quadros (o espelho mantém-na no sítio)
          const [L, R, By] = footAt(sp);
          const half = (R - L) * w / 2, sc = half / 100;
          const sx = x + (L + R) * w / 2 - SH_OX * sc, sy = top + By * h - SH_OY * sc;
          ctx2d.globalAlpha = k;
          ctx2d.drawImage(shadowSprite, sx, sy, SH_W * sc, SH_H * sc);
          ctx2d.globalAlpha = 1;
          // na fusão cada versão fica opaca até meio, para a estátua não ficar translúcida
          if (spR) drawStatue(spR, x, top, w, h, Math.min(1, 2 * (1 - ps.mix)), false);
          if (spM) drawStatue(spM, x, top, w, h, Math.min(1, 2 * ps.mix), true);
          // retângulo ocupado: estátua (também a espelhada, à volta do eixo) + sombra
          const ax = x + (L + R) * w / 2, x0 = Math.min(x, 2 * ax - x - w, sx), x1 = Math.max(x + w, 2 * ax - x, sx + SH_W * sc);
          clip = [Math.floor(x0) - 2, Math.floor(top) - 2, Math.ceil(x1 - x0) + 4, Math.ceil(Math.max(bottom, sy + SH_H * sc) - top) + 4];
        }
      }
      // base dourada: só transform e opacity (composição na GPU)
      base.style.transform = `translate3d(${scene.cx.toFixed(1)}px, ${bottom.toFixed(1)}px, 0) scale(${(w / 100).toFixed(4)})`;
      base.style.opacity = k;
      dial.style.transform = `rotate(${pose(scene.ang).deg.toFixed(2)}deg)`;   // acompanha o giro real
    };
    /* o desenho corre no MESMO tick em que o GSAP atualiza o giro (listener do
       ticker, depois das animações), e não num rAF pedido a partir dele — esse
       só corria no frame seguinte: a estátua ia um frame atrás do resto e,
       quando os dois ciclos se desencontravam, a cadência ficava irregular. */
    let dirty = false;
    const paint = () => { if (ready) dirty = true; };
    gsap.ticker.add(() => { if (dirty) { dirty = false; draw(); } });
    /* o canvas deixou de cobrir a dobra inteira: tem só o tamanho da zona onde a
       estátua, o espelho e a sombra podem aparecer (calculada para a maior
       estátua possível) e acompanha o centro da cena. O desenho é o mesmo, em
       coordenadas da dobra; são menos píxeis a compor em cada frame (no
       computador, a 2x, cerca de um terço). */
    const box = { x: 0, y: 0, w: 1, h: 1 };
    let cwPrev = 0, chPrev = 0, boxKey = '';
    const placeBox = () => {
      const x = Math.round(Math.min(cw - box.w, Math.max(0, scene.cx - box.w / 2)));
      if (x === box.x && boxKey) return;
      box.x = x; boxKey = 'p';
      canvas.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
      last = ''; clip = null;
    };
    const sizeCanvas = () => {
      const nw = Math.max(1, pin.clientWidth), nh = Math.max(1, pin.clientHeight);
      if (nw === cwPrev && nh === chPrev) return;    // sem mudança real: não realoca o canvas
      cwPrev = cw = nw; chPrev = ch = nh;
      // maior estátua possível: a da cena em scroll (computador 0,8 da altura; telemóvel até 0,64) ou a de repouso
      const a = anchor(), fF = desk ? 0.8 : 0.64, fB = desk ? 0.95 : 0.955;
      const maxF = Math.max(a.F, fF);
      const topFrac = Math.max(0, Math.min(fB - fF, (a.bottom - a.F * ch) / ch) - 0.04);
      const wMax = maxF * ch * SEQ_AR;
      box.w = Math.min(cw, Math.ceil(1.9 * wMax + 24));
      box.y = Math.floor(ch * topFrac); box.h = ch - box.y;
      canvas.style.cssText = `inset:auto;left:0;top:0;width:${box.w}px;height:${box.h}px`;
      canvas.width = Math.round(box.w * canvasDpr); canvas.height = Math.round(box.h * canvasDpr);
      ctx2d.imageSmoothingEnabled = true;
      ctx2d.imageSmoothingQuality = 'medium';
      boxKey = ''; placeBox();
      if (ready) draw();
    };

    /* subida da estátua: curta e sem a cauda arrastada do expo.out (antes 2,3–2,8 s,
       quase metade dela a mexer poucos píxeis — parecia lenta e presa) */
    const RISE_AT = 0.05, RISE = desk ? 1.7 : 1.35;
    const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    intro
      .to('.hero-grid i', { scaleY: 1, duration: 1.8, stagger: 0.09, ease: 'power2.inOut' }, 0)
      .to(glow, { opacity: 1, duration: 2.4, ease: 'power1.out' }, 0.1)
      .fromTo(statueImg, { y: 0, yPercent: 55, scale: 0.62 }, { yPercent: 0, scale: 1, duration: RISE, ease: 'power4.out' }, RISE_AT)
      .to(scene, { rise: 1, duration: RISE, ease: 'power4.out', onUpdate: paint }, RISE_AT)
      // só depois da subida: preparar as secções de baixo e trazer o resto dos quadros
      .add(() => { startLater(); if (!slow) loadRest(); }, RISE_AT + RISE)
      .to('.hero-arc circle', { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut' }, 0.35)
      .fromTo('.header-in', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1.3 }, 0.55)
      .fromTo('.hero-eyebrow', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1 }, 0.6)
      .fromTo('.hero-title .wd > span', { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.075, ease: 'expo.out' }, 0.7)
      .fromTo('.hero-sub', { y: 14 }, { y: 0, duration: 1.4 }, 0.6)
      .fromTo('.hero-ctas', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2 }, 1.35)
      .fromTo(aside ? $$('[data-intro]', aside) : [], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.12 }, 1.6);
    // computador: a palavra "Direito" já aparece, ténue, atrás da estátua — preenche as laterais da dobra
    // (fica no mesmo estado em que o giro a recebe: sem salto quando o scroll começa)
    if (desk && word) intro.fromTo(word, { opacity: 0, yPercent: 16, scale: 0.92, x: () => innerWidth * 0.06 },
      { opacity: WORD_REST, yPercent: 16, scale: 0.92, x: () => innerWidth * 0.06, duration: 2.4, ease: 'power1.out' }, 0.5);

    /* ---------- abertura com o monograma (1.ª visita da sessão) ----------
       Cobre o carregamento dos quadros-chave do giro. A barra mostra progresso
       real (quadros recebidos); sai assim que estiverem prontos — mínimo 1,1 s
       para se ler a marca, máximo 2,6 s para nunca prender quem tem rede lenta. */
    let preTick = () => {};
    const pre = $('[data-preloader]');
    const fontsOk = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 700))]);
    if (pre && getComputedStyle(pre).display !== 'none' && performance.now() < 3300) {
      try { sessionStorage.setItem('sb-pre', '1'); } catch (e) { /* modo privado */ }
      pre.style.animation = 'none';
      doc.classList.add('pre-lock');
      const bar = $('[data-pre-bar]', pre);
      const t0 = performance.now();
      let out = false, frac = 0;
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.pre-mark img', { yPercent: 105 }, { yPercent: 0, duration: 1.1 }, 0)
        .fromTo('.pre-name > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.15)
        .fromTo(['.pre-bar', '.pre-sub'], { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.1 }, 0.35);
      const leave = () => {
        if (out) return; out = true;
        gsap.timeline({ onComplete: () => { pre.remove(); doc.classList.remove('pre-lock'); } })
          .to(bar, { scaleX: 1, duration: 0.25, ease: 'power2.out', overwrite: true })
          .to('.pre-in', { y: -26, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, '+=0.03')
          .to(pre, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.2')
          .add(() => intro.play(), '-=0.7');   // a estátua já sobe enquanto a cortina abre
      };
      preTick = (f, done) => {   // done = 1.º quadro pronto; os quadros-chave continuam a chegar por trás
        if (f > frac) { frac = f; gsap.to(bar, { scaleX: f, duration: 0.5, ease: 'power2.out', overwrite: true }); }
        if (done) fontsOk.then(() => setTimeout(leave, Math.max(0, 900 - (performance.now() - t0))));
      };
      setTimeout(leave, 1900);
      // última rede de segurança: a página nunca fica presa atrás da abertura
      setTimeout(() => { if (pre.isConnected) { pre.remove(); doc.classList.remove('pre-lock'); intro.play(); } }, 6000);
    } else {
      if (pre) pre.remove();
      fontsOk.then(() => intro.play());
    }

    /* carregamento progressivo dos quadros; sem canvas, fica a imagem fixa.
       Os ficheiros chegam como blobs (comprimidos, ~25–40 KB) e são
       descodificados fora da thread principal, já no tamanho do ecrã
       (ImageBitmap), por isso o desenho nunca descodifica a meio do scroll.
       Antes guardava-se só ±14 quadros à volta da posição *atual*: num scroll
       normal a descodificação ficava para trás e o giro saltava para o quadro
       carregado mais próximo (13–25% dos frames, medido). Agora:
       · a janela descodificada é dimensionada por um orçamento de memória
         (no telemóvel cabe quase a sequência inteira) e segue o ponto para
         onde o scroll VAI (alvo do ScrollTrigger), não o atual, que vem atrasado;
       · o resto da sequência descarrega por proximidade a esse alvo;
       · em rede lenta / poupança de dados / pouca memória mantém-se o modo
         leve: só os quadros pares e janela curta. */
    let loadRest = () => {};
    let aimAt = () => {};
    if (ctx2d) {
      sizeCanvas();
      const needH = () => Math.ceil(ch * canvasDpr * (desk ? 0.82 : 0.66));
      const set = slow || needH() <= 760 ? 'm' : 'd';
      const SRC_H = set === 'm' ? 720 : 1040;
      const src = (i) => (i % 2 === 0
        ? `assets/img/temis-seq/${set}/${String(i / 2).padStart(3, '0')}.webp?v=6`
        : `assets/img/temis-seq/${set}/h${String((i - 1) / 2).padStart(3, '0')}.webp?v=1`);
      const blobs = new Array(SEQ_N), bmH = new Array(SEQ_N).fill(0);
      const canBitmap = typeof createImageBitmap === 'function';
      const decoding = new Set();
      let center = 0, target = Math.min(SRC_H, needH());
      const usable = (i) => !slow || i % 2 === 0;               // modo leve: só os pares
      const isKey = (i) => i % 16 === 0 || i === SEQ_N - 1;
      // raio da janela descodificada a partir de um orçamento de memória
      // telemóvel: 189 quadros de 720 px ≈ 150 MB; computador: 1040 px ≈ 315 MB
      const BUDGET = (slow ? 40 : desk ? 340 : 160) * 1048576;
      let radius = 14;
      const sizeRadius = () => {
        const fit = Math.floor(BUDGET / (target * Math.round(target * SEQ_AR) * 4));
        radius = fit >= SEQ_N ? SEQ_N : Math.max(14, Math.floor(fit / 2));   // cabe tudo: nada é descartado
      };
      sizeRadius();
      const wanted = (i) => isKey(i) || Math.abs(i - center) <= radius;
      let keyGot = 0, keySet = null;
      const report = () => { if (keySet) preTick((keyGot / keySet.size) * 0.9 + (ready ? 0.1 : 0), ready); };
      const onFrame = (i) => {
        if (i === 0 && !ready) {
          ready = true; last = '';
          if (!scene.cx) Object.assign(scene, anchor());
          requestAnimationFrame(() => hero.classList.add('has-seq'));
          report();
        }
        paint();
      };
      const decodeQueue = () => {
        const t = Math.min(SRC_H, needH());
        if (Math.abs(t - target) > target * 0.15) { target = t; sizeRadius(); }   // só muda de tamanho se valer a pena
        for (let i = 0; i < SEQ_N; i++) {
          if (frames[i] && !wanted(i) && frames[i].close) { frames[i].close(); frames[i] = undefined; bmH[i] = 0; }
        }
        const cand = [];
        for (let i = 0; i < SEQ_N; i++) if (blobs[i] && !decoding.has(i) && wanted(i) && bmH[i] !== target) cand.push(i);
        cand.sort((x, y) => Math.abs(x - center) - Math.abs(y - center));
        while (decoding.size < 4 && cand.length) {
          const i = cand.shift(), hh = target;
          decoding.add(i);
          createImageBitmap(blobs[i], { resizeHeight: hh, resizeWidth: Math.round(hh * SEQ_AR), resizeQuality: 'high' })
            .catch(() => createImageBitmap(blobs[i]))
            .then((b) => {
              decoding.delete(i);
              if (!wanted(i)) b.close();
              else { if (frames[i] && frames[i].close) frames[i].close(); frames[i] = b; bmH[i] = hh; onFrame(i); }
              decodeQueue();
            }, () => { decoding.delete(i); });
        }
      };
      retarget = (p) => { const c = Math.round(p); if (c !== center) { center = c; if (canBitmap) decodeQueue(); } };
      // alvo do scroll (progresso do ScrollTrigger, sem o atraso do scrub) -> quadro
      aimAt = (ang) => { const ps = pose(ang); retarget(ps.mix > 0.5 ? ps.mirror : ps.real); };
      const gotBlob = (i, blob) => {
        blobs[i] = blob;
        if (keySet && keySet.has(i)) { keyGot++; report(); }
        if (canBitmap) { decodeQueue(); return; }
        const im = new Image();                         // browsers antigos: imagem normal
        im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { frames[i] = im; onFrame(i); });
        im.src = URL.createObjectURL(blob);
      };
      /* 1.ª fase: o 1.º quadro, o último e os quadros-chave (um a cada 16, ~13
         imagens) — o giro já funciona com eles. 2.ª fase (logo após a entrada,
         ou ao primeiro toque/scroll): o resto, sempre o mais próximo do alvo. */
      const keys = [0, SEQ_N - 1];
      for (let i = 16; i < SEQ_N - 1; i += 16) keys.push(i);
      keySet = new Set(keys);
      const requested = new Uint8Array(SEQ_N);
      let phase2 = false, active = 0, kNext = 0;
      const nextIndex = () => {
        if (kNext < keys.length) return keys[kNext++];
        if (!phase2) return -1;
        let best = -1, bd = 1e9;
        for (let i = 0; i < SEQ_N; i++) {
          if (requested[i] || !usable(i)) continue;
          const d = Math.abs(i - center) + (i < center ? 0.5 : 0);   // à frente primeiro
          if (d < bd) { bd = d; best = i; }
        }
        return best;
      };
      const pump = () => {
        const i = nextIndex();
        if (i < 0) return;
        requested[i] = 1; active++;
        const done = () => { active--; pump(); };
        fetch(src(i)).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
          .then((b) => { gotBlob(i, b); done(); }, done);
      };
      const more = () => {
        if (phase2) return;
        phase2 = true;
        ['scroll', 'touchstart', 'wheel', 'keydown'].forEach((e) => removeEventListener(e, more));
        for (let c = active; c < 6; c++) pump();
      };
      ['scroll', 'touchstart', 'wheel', 'keydown'].forEach((e) => addEventListener(e, more, { passive: true }));
      loadRest = more;
      for (let c = 0; c < 4; c++) pump();       // 4 pedidos em paralelo
      new ResizeObserver(sizeCanvas).observe(pin);
    } else preTick(1, true);

    /* ---------- 2. Cena do hero: Têmis gira 360° com o scroll ----------
       Volta completa e gradual, repartida por cinco capítulos sobre o
       escritório; termina de frente no último (o convite ao contacto). */
    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, (ctx) => {
      const d = ctx.conditions.desk;
      const H = () => pin.clientHeight;
      // telemóvel: texto em cima, estátua por baixo dele; computador: estátua ao centro
      const textBottom = () => {
        if (d) return 0;
        const top = $('[data-chapters]').getBoundingClientRect().top - pin.getBoundingClientRect().top;
        return top + Math.max(...chapters.map((c) => c.offsetHeight));
      };
      const frame = () => {
        const h = H();
        if (d) return { F: 0.8, bottom: h * 0.95, cx: pin.clientWidth / 2 };
        const bottom = h * 0.955;
        const F = Math.min(0.64, Math.max(0.4, (bottom - textBottom() - 18) / h));
        return { F, bottom, cx: pin.clientWidth / 2 };
      };
      Object.assign(scene, anchor());
      paint();

      const S0 = 0.07, SEG = (0.97 - S0) / chapters.length;   // 5 capítulos
      const tl = gsap.timeline({
        defaults: { ease: 'none', overwrite: false },
        onUpdate: paint,
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: d ? 0.8 : 0.5, invalidateOnRefresh: true, onUpdate: (s) => { if (s.progress > 0) loadRest(); aimAt(Math.min(1, Math.max(0, (s.progress - S0) / (0.97 - S0))) * 360); } }
      });
      tl
        .to(head, { y: () => -innerHeight * 0.15, autoAlpha: 0, duration: 0.05, ease: 'power1.in' }, 0)
        .to(aside, { autoAlpha: 0, duration: 0.04 }, 0)
        .fromTo(scene, { F: () => anchor().F, bottom: () => anchor().bottom, cx: () => anchor().cx },
          { F: () => frame().F, bottom: () => frame().bottom, cx: () => frame().cx, duration: 0.1, ease: 'power1.inOut', immediateRender: false }, 0)
        // a volta: linear em relação ao scroll — gradual do início ao fim
        .fromTo(scene, { ang: 0 }, { ang: 360, duration: 0.97 - S0, ease: 'none', immediateRender: false }, S0)
        .fromTo(word, { opacity: d ? WORD_REST : 0, yPercent: 16, scale: 0.92 }, { opacity: d ? 1 : 0.7, yPercent: 0, scale: 1, duration: 0.08, ease: 'power2.out', immediateRender: !d }, 0.04)
        .fromTo(word, { x: () => innerWidth * 0.06 }, { x: () => -innerWidth * 0.06, duration: 0.93 }, 0.04)
        .to(arc, { scale: 1.45, opacity: 0, duration: 0.12 }, 0)
        .to(glow, { scale: 1.3, duration: 0.5, ease: 'sine.inOut' }, 0.05)
        .to(glow, { scale: 1.1, duration: 0.45, ease: 'sine.inOut' }, 0.55)
        .to(grid, { y: () => -innerHeight * 0.04, duration: 1 }, 0)
        .to(sealSvg, { rotation: 200, duration: 1 }, 0);

      /* capítulos: cada parte tem o seu próprio gesto e nenhuma atravessa outra.
         Número desce de cima, linha dourada desenha-se, título sobe por trás de
         uma máscara, texto aparece por baixo. À saída tudo sobe e o título é
         recolhido pela máscara; só depois entra o capítulo seguinte. */
      const CLIP_LOW = 'inset(100% 0% 0% 0%)', CLIP_ALL = 'inset(0% 0% 0% 0%)', CLIP_TOP = 'inset(0% 0% 100% 0%)';
      chapters.forEach((ch, i) => {
        const s = S0 + i * SEG;
        const num = $('.chapter-num', ch), line = $('.chapter-line', ch), title = $('.chapter-title', ch);
        const rest = [$('.chapter-text', ch), $('.chapter-cta', ch)].filter(Boolean);
        tl.set(ch, { autoAlpha: 1 }, s + 0.004)
          .set(num, { autoAlpha: 0, y: -10 }, s + 0.004)
          .set(line, { scaleX: 0 }, s + 0.004)
          .set(title, { clipPath: CLIP_LOW, y: 22 }, s + 0.004)
          .set(rest, { autoAlpha: 0, y: 12 }, s + 0.004)
          .fromTo(num, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: SEG * 0.2, ease: 'power2.out', immediateRender: false }, s + 0.005)
          .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: SEG * 0.28, ease: 'power2.inOut', immediateRender: false }, s + SEG * 0.04)
          .fromTo(title, { clipPath: CLIP_LOW, y: 22 }, { clipPath: CLIP_ALL, y: 0, duration: SEG * 0.3, ease: 'power3.out', immediateRender: false }, s + SEG * 0.07)
          .fromTo(rest, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: SEG * 0.24, stagger: SEG * 0.06, ease: 'power2.out', immediateRender: false }, s + SEG * 0.17);
        if (i < chapters.length - 1) {
          tl.to(rest, { autoAlpha: 0, y: -10, duration: SEG * 0.15, ease: 'power1.in' }, s + SEG * 0.72)
            .to(title, { clipPath: CLIP_TOP, y: -16, duration: SEG * 0.19, ease: 'power2.in' }, s + SEG * 0.74)
            .to(line, { scaleX: 0, duration: SEG * 0.15, ease: 'power1.in' }, s + SEG * 0.77)
            .to(num, { autoAlpha: 0, y: -8, duration: SEG * 0.13, ease: 'power1.in' }, s + SEG * 0.8)
            .set(ch, { autoAlpha: 0 }, s + SEG * 0.99);
        }
      });
      return () => { scene.ang = 0; Object.assign(scene, anchor()); paint(); };
    });
    }

    /* As secções abaixo da dobra são preparadas em fatias (uma por tarefa) depois
       da abertura: assim o arranque não bloqueia o processador num telemóvel modesto. */
    const later = [];
    let laterOn = false;
    const startLater = () => { if (laterOn) return; laterOn = true; setTimeout(() => idle(runLater), 0); };
    const step = (fn) => later.push(fn);

    /* ---------- 3. Manifesto revelado palavra a palavra ---------- */
    step(() => {
    const manifesto = $('[data-words]');
    if (manifesto) {
      const text = manifesto.textContent.trim().replace(/\s+/g, ' ');
      manifesto.textContent = '';
      const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text;
      manifesto.append(sr);
      text.split(' ').forEach((w) => {
        const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = w;
        manifesto.append(s, ' ');
      });
      gsap.to($$('.w', manifesto), {
        opacity: 1, ease: 'none', stagger: 0.1, duration: 0.3,
        scrollTrigger: { trigger: manifesto, start: 'top 82%', end: 'bottom 45%', scrub: 0.5 }
      });
      gsap.fromTo(manifesto, { y: 40 }, { y: -20, ease: 'none', scrollTrigger: { trigger: manifesto, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    });

    /* ---------- 4. Títulos que sobem palavra a palavra ---------- */
    $$('.h2, .contact-title').forEach((el) => step(() => {
      const words = splitWords(el);
      gsap.set(el, { opacity: 1 });
      // mesmo ritmo do site da clínica: 1 s por palavra, 60 ms entre palavras
      gsap.fromTo(words, { yPercent: 112 }, {
        yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    }));

    /* ---------- 5. Imagens: revelação progressiva + parallax ---------- */
    const reveal = (box, delay = 0) => {
      const img = $('img', box);
      const st = { trigger: box, start: 'top 86%', once: true };
      gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', delay, scrollTrigger: st });
      gsap.fromTo(img, { scale: 1.32 }, { scale: 1.12, duration: 2, ease: 'expo.out', delay, scrollTrigger: st });
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
    };
    $$('.about-media, .insider-media').forEach((fig) => step(() => {
      gsap.set(fig, { opacity: 1 });
      reveal($('.img-reveal, picture', fig));
      gsap.fromTo($('figcaption', fig), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1, delay: 0.6, scrollTrigger: { trigger: fig, start: 'top 80%', once: true } });
      // moldura/canto decorativo com movimento mais lento
      gsap.fromTo(fig, { '--deco': '28px' }, { '--deco': '-28px', ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    }));
    $$('.person').forEach((person, i) => step(() => {
      gsap.set(person, { opacity: 1 });
      const dl = desk ? i * 0.14 : 0;
      reveal($('.person-img', person), dl);
      gsap.fromTo($('figcaption', person), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, delay: dl + 0.45, ease: 'power3.out', scrollTrigger: { trigger: person, start: 'top 82%', once: true } });
    }));

    /* ---------- 6. Áreas: painel de cartões, entrada em sequência ---------- */
    step(() => {
      const cards = $$('.bnf');
      gsap.set(cards, { opacity: 0, y: 36 });
      ST.batch(cards, {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' })
      });
      // ecrãs táteis (sem hover): o cartão que atravessa o centro do ecrã fica em destaque
      if (!matchMedia('(hover: hover)').matches) {
        cards.forEach((card) => ST.create({
          trigger: card, start: 'top 60%', end: 'bottom 60%',
          onToggle: (self) => card.classList.toggle('is-on', self.isActive)
        }));
      }
    });

    /* ---------- 6b. Assinatura: numerais, balança e rodapé ---------- */
    step(() => {
      // numerais das secções: plano de fundo mais lento que o conteúdo
      const drift = desk ? 50 : 14;   // no telemóvel o numeral fica junto ao cabeçalho, sem tocar no título
      $$('[data-sec-index]').forEach((n) => gsap.fromTo(n, { y: drift }, {
        y: -drift, ease: 'none',
        scrollTrigger: { trigger: n.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      }));
      // divisor: as linhas abrem a partir do centro e o monograma sobe entre elas
      $$('[data-divider]').forEach((dv) => {
        const lines = $$('.divider-line', dv);
        gsap.set(lines, { scaleX: 0 });
        gsap.timeline({ scrollTrigger: { trigger: dv, start: 'top 88%', once: true } })
          .to(lines, { scaleX: 1, duration: 1.5, ease: 'expo.inOut' }, 0)
          .fromTo($('.divider-mark', dv), { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 1.1, ease: 'expo.out' }, 0.35);
      });
      // assinatura do rodapé: letra a letra, a subir
      const mark = $('[data-footer-mark]');
      if (mark) {
        const chars = [];
        [...mark.childNodes].forEach((node) => {
          if (node.nodeType !== 1) return;
          const txt = node.textContent; node.textContent = '';
          [...txt].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; node.append(s); chars.push(s); });
        });
        gsap.fromTo(chars, { yPercent: 105 }, {
          yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.035,
          scrollTrigger: { trigger: mark, start: 'top 98%', once: true }
        });
      }
    });

    /* ---------- 7. Restantes elementos: entrada sequencial ---------- */
    step(() => {
    const handled = (el) => el.matches('.h2, .about-media, .insider-media, .person, .area') || (desk && !!el.closest('[data-steps-track]'));
    const rest = $$('.rv').filter((el) => !handled(el));
    if (rest.length) gsap.set(rest, { y: 28 });
    /* mesmo ritmo do site da clínica: opacidade em 0,9 s e subida de 28 px em 1,1 s,
       ambas em expo.out, 80 ms entre elementos que entram juntos.
       Num salto (menu/âncora) entram muitos de uma vez: o escalonamento total fica limitado a 0,6 s */
    const show = (els) => {
      const stagger = Math.min(0.08, 0.6 / els.length);
      gsap.to(els, { opacity: 1, duration: 0.9, ease: 'expo.out', stagger });
      gsap.to(els, { y: 0, duration: 1.1, ease: 'expo.out', stagger });
    };
    // onLeave/onEnterBack: um salto rápido que passa por cima do gatilho também revela (nada fica invisível)
    if (rest.length) ST.batch(rest, { start: 'top 88%', once: true, onEnter: show, onLeave: show, onEnterBack: show });
    // rede de segurança: quando o scroll para, o que já está no ecrã e continua oculto aparece
    if (rest.length) ST.addEventListener('scrollEnd', () => {
      const late = rest.filter((el) => +getComputedStyle(el).opacity < 0.05 && el.getBoundingClientRect().top < innerHeight && !gsap.isTweening(el));
      if (late.length) show(late);
    });

    /* decorativos lentos no contacto */
    const contact = $('.contact');
    if (contact) gsap.fromTo(contact, { '--deco': '80px' }, { '--deco': '-80px', ease: 'none', scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ---------- 8. Transições suaves de fundo entre secções ---------- */
    step(() => {
    const bgs = [['.hero', '#0D1A2D'], ['.intro', '#0D1A2D'], ['.areas', '#0A1626'], ['.values', '#0D1A2D'], ['.office', '#0D1A2D'], ['.team', '#0A1626'], ['.process', '#0D1A2D'], ['.knowledge', '#0A1626']];
    bgs.forEach(([sel, color]) => {
      const sec = $(sel);
      if (!sec) return;
      ST.create({
        trigger: sec, start: 'top 55%', end: 'bottom 55%',
        onToggle: (self) => { if (self.isActive) gsap.to(document.body, { backgroundColor: color, duration: 0.9, ease: 'power2.out' }); }
      });
    });
    });


    /* ---------- 10. Método: computador corre na horizontal, telemóvel desenha a linha ---------- */
    step(() => {
      const box = $('[data-steps]'), track = $('[data-steps-track]'), bar = $('[data-steps-bar]');
      if (!box || !track || !bar) return;
      const mmSteps = gsap.matchMedia();
      mmSteps.add('(min-width: 900px)', () => {
        const travel = () => Math.max(0, track.scrollWidth - box.clientWidth);
        // os quatro cartões entram juntos quando a secção chega, antes de a faixa começar a correr
        const cards = [...track.children];
        gsap.fromTo(cards, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
        gsap.timeline({
          scrollTrigger: { trigger: box.closest('section') || box, start: 'bottom bottom', end: () => '+=' + Math.max(travel(), innerHeight * 0.6), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 }
        })
          .to(track, { x: () => -travel(), ease: 'none' }, 0)
          .fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
      });
      mmSteps.add('(max-width: 899px)', () => {
        gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: track, start: 'top 70%', end: 'bottom 70%', scrub: 0.4 } });
      });
    });


    /* corre uma fatia por tarefa (em tempo ocioso quando possível) e, no fim,
       recalcula as posições uma única vez depois do load */
    const idle = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 400 }) : (fn) => setTimeout(fn, 16);
    let loaded = document.readyState === 'complete', setupDone = false;
    const settle = () => { if (loaded && setupDone) ST.refresh(); };
    const runLater = () => {
      const fn = later.shift();
      if (!fn) { setupDone = true; settle(); return; }
      fn(); idle(runLater);
    };
    // na página inicial espera pela subida da estátua: no Safari/iPhone (sem
    // requestIdleCallback) estas fatias corriam todas a meio da animação e davam solavancos
    if (!hero) startLater();
    setTimeout(startLater, 5000);   // rede de segurança
    if (!loaded) addEventListener('load', () => { loaded = true; settle(); }, { once: true });
  }

  /* ---------- assinatura do rodapé: ocupa exatamente a largura útil ---------- */
  const fMark = $('[data-footer-mark]');
  if (fMark) {
    const fit = () => {
      fMark.style.fontSize = '';
      const w = fMark.clientWidth, sw = fMark.scrollWidth;
      if (w && sw) fMark.style.fontSize = `${(parseFloat(getComputedStyle(fMark).fontSize) * w / sw * 0.985).toFixed(1)}px`;
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
    let fw = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== fw) { fw = innerWidth; fit(); } }, { passive: true });
  }

  /* ---------- rato/trackpad: cursor e botões magnéticos ----------
     Só com ponteiro fino e sem movimento reduzido. O anel segue o rato com
     interpolação dentro do rAF e o ciclo para quando o anel assenta. */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cur = document.createElement('div');
    cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span class="cursor-ring"></span>';
    document.body.append(cur);
    let mx = -100, my = -100, cx = -100, cy = -100, loop = 0;
    const tick = () => {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      if (Math.abs(mx - cx) < 0.1 && Math.abs(my - cy) < 0.1) { cx = mx; cy = my; loop = 0; }
      else loop = requestAnimationFrame(tick);
      cur.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    };
    const LINK = 'a, button, label, select, summary, [role="button"]';
    const TEXT = 'input:not([type="radio"]):not([type="checkbox"]), textarea';
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!cur.classList.contains('is-on')) { cx = mx; cy = my; cur.classList.add('is-on'); }
      if (!loop) loop = requestAnimationFrame(tick);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      cur.classList.toggle('is-link', !!(t && t.closest(LINK)));
      cur.classList.toggle('is-text', !!(t && t.closest(TEXT)));
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    addEventListener('pointerdown', () => cur.classList.add('is-down'), { passive: true });
    addEventListener('pointerup', () => cur.classList.remove('is-down'), { passive: true });

    // botões magnéticos: usam a propriedade "translate", independente dos transforms do GSAP
    $$('.btn:not(.chapter-cta), .wa-float').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22, y = (e.clientY - (r.top + r.height / 2)) * 0.32;
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- transição entre páginas: a cortina sobe e a página seguinte abre-se ----------
     Só links internos para outra página (âncoras na mesma página seguem o scroll normal). */
  if (!reduce) {
    const leave = (href) => {
      try { sessionStorage.setItem('sb-pt', '1'); } catch (e) { /* modo privado */ }
      doc.classList.add('pt-out');
      setTimeout(() => { location.href = href; }, 560);
      setTimeout(() => doc.classList.remove('pt-out'), 4000);   // rede de segurança se a navegação falhar
    };
    document.addEventListener('click', (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      if (/\.(pdf|jpe?g|png|webp|zip|xml|txt)$/i.test(u.pathname)) return;
      e.preventDefault();
      leave(u.href);
    });
    addEventListener('pageshow', (e) => { if (e.persisted) doc.classList.remove('pt-out', 'pt-in'); });
  }
  // a cortina de chegada termina sozinha (CSS); a classe sai para a próxima saída poder animar
  if (doc.classList.contains('pt-in')) setTimeout(() => doc.classList.remove('pt-in'), 1100);

  /* ---------- equipe: contador no carrossel móvel ---------- */
  const people = $('[data-people]');
  const count = $('[data-people-count]');
  if (people && count) {
    const items = $$('.person', people);
    let raf = 0;
    people.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const w = items[0].getBoundingClientRect().width;
        const i = Math.min(items.length, Math.round(people.scrollLeft / (w || 1)) + 1);
        count.textContent = `${i} / ${items.length}`;
      });
    }, { passive: true });
  }

  /* ---------- questionário guiado → WhatsApp ---------- */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const WA_INSS = '5582988315792';
    const WA_ADM = '5582988479139';
    const steps = $$('.quiz-step', quiz);
    const next = $('[data-quiz-next]', quiz);
    const nextLabel = $('span', next);
    const back = $('[data-quiz-back]', quiz);
    const nav = $('[data-quiz-nav]', quiz);
    const bar = $('[data-quiz-bar]', quiz);
    const counter = $('[data-quiz-count]', quiz);
    const result = $('[data-quiz-result]', quiz);
    const restart = $('[data-quiz-restart]', quiz);
    const names = ['perfil', 'objetivo', 'prazo'];
    let current = 0;

    const value = (name) => $(`input[name="${name}"]:checked`, quiz);
    const label = (name) => value(name)?.nextElementSibling.lastChild.textContent.trim() ?? '';

    const DOCS = {
      base: ['Documento de identidade com foto e CPF', 'Comprovante de residência atualizado'],
      cnis: 'Extrato do CNIS (disponível no app ou site Meu INSS)',
      carteira: 'Carteiras de trabalho e carnês de contribuição',
      ppp: 'PPP ou laudos, se trabalhou exposto a agentes nocivos',
      medicos: 'Laudos, exames e receitas médicas recentes',
      negativa: 'Carta de indeferimento ou cessação do INSS',
      carta: 'Carta de concessão do benefício',
      cadunico: 'Comprovante de inscrição no CadÚnico',
      renda: 'Documentos e renda das pessoas que moram com você',
      obito: 'Certidão de óbito e documentos do falecido',
      vinculo: 'Comprovantes de vínculo (certidão de casamento, união estável ou nascimento)',
      servidor: ['Contracheques recentes', 'Termo de posse e documentos funcionais', 'Ato ou portaria de progressão, se houver']
    };

    const build = () => {
      const p = value('perfil').value, o = value('objetivo').value, z = value('prazo').value;
      let title, desc, docs, num = WA_INSS;

      if (p === 'servidor') {
        title = 'Direitos do servidor público';
        desc = 'Seu caso é de Direito Administrativo: progressões, gratificações, adicionais e outros direitos da carreira.';
        docs = [...DOCS.base, ...DOCS.servidor];
        num = WA_ADM;
      } else if (p === 'assistencial') {
        title = o === 'negado' ? 'BPC/LOAS — recurso ou ação' : 'Benefício assistencial (BPC/LOAS)';
        desc = 'O BPC/LOAS é para pessoas idosas ou com deficiência de baixa renda. A análise considera a renda e quem mora com você.';
        docs = [...DOCS.base, DOCS.cadunico, DOCS.renda, DOCS.medicos];
        if (o === 'negado') docs.push(DOCS.negativa);
      } else if (p === 'familia') {
        title = 'Pensão por morte ou salário-maternidade';
        desc = 'A equipe verifica a qualidade de segurado e os documentos que comprovam a dependência ou o nascimento.';
        docs = [...DOCS.base, DOCS.obito, DOCS.vinculo, DOCS.cnis];
        if (o === 'negado') docs.push(DOCS.negativa);
      } else if (z === 'pericia' || z === 'sem-renda') {
        title = o === 'negado' ? 'Benefício por incapacidade — recurso ou ação' : 'Benefício por incapacidade';
        desc = 'Auxílio temporário ou aposentadoria por incapacidade permanente. Os documentos médicos costumam ser decisivos.';
        docs = [...DOCS.base, DOCS.cnis, DOCS.medicos];
        if (o === 'negado') docs.push(DOCS.negativa);
      } else if (o === 'revisar') {
        title = 'Revisão de benefício';
        desc = 'Conferimos se o cálculo e as regras aplicadas pelo INSS ao seu benefício estão corretos.';
        docs = [...DOCS.base, DOCS.carta, DOCS.cnis, DOCS.carteira];
      } else if (o === 'planejar') {
        title = 'Planejamento previdenciário';
        desc = 'Identificamos a regra mais vantajosa, os períodos a comprovar e o melhor momento para pedir a aposentadoria.';
        docs = [...DOCS.base, DOCS.cnis, DOCS.carteira, DOCS.ppp];
      } else if (o === 'negado') {
        title = 'Recurso ou ação contra o INSS';
        desc = 'Analisamos o motivo da negativa ou da demora e o melhor caminho: recurso administrativo ou ação judicial.';
        docs = [...DOCS.base, DOCS.negativa, DOCS.cnis, DOCS.carteira];
      } else {
        title = 'Aposentadoria';
        desc = 'Avaliamos as regras disponíveis para você — por idade, por tempo de contribuição ou especial.';
        docs = [...DOCS.base, DOCS.cnis, DOCS.carteira, DOCS.ppp];
      }

      if (z === 'pericia') desc += ' Como há perícia ou prazo marcado, informe a data na mensagem.';
      if (z === 'sem-renda') desc += ' Mencione na mensagem que está sem renda.';

      const msg = [
        'Olá! Fiz o questionário no site da Salgado & Basílio.',
        `• Situação: ${label('perfil')}`,
        `• Objetivo: ${label('objetivo')}`,
        `• Urgência: ${label('prazo')}`,
        `Caminho indicado: ${title}.`,
        'Gostaria de agendar um atendimento.'
      ].join('\n');

      $('[data-result-title]', result).textContent = title;
      $('[data-result-text]', result).textContent = desc;
      $('[data-result-docs]', result).replaceChildren(...docs.map((d) => {
        const li = document.createElement('li'); li.textContent = d; return li;
      }));
      $('[data-result-cta]', result).href = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    };

    const show = (i, focus) => {
      current = i;
      const done = i >= steps.length;
      steps.forEach((s, k) => { s.hidden = k !== i; });
      result.hidden = !done;
      nav.hidden = done;
      restart.hidden = !done;
      back.hidden = i === 0 || done;
      bar.style.transform = `scaleX(${done ? 1 : (i + 1) / steps.length})`;
      counter.textContent = done ? 'Resultado' : `Pergunta ${i + 1} de ${steps.length}`;
      if (done) build();
      else {
        next.disabled = !value(names[i]);
        nextLabel.textContent = i === steps.length - 1 ? 'Ver resultado' : 'Continuar';
      }
      if (!focus) return;
      const panel = done ? result : steps[i];
      if (window.gsap && doc.classList.contains('motion')) {
        gsap.fromTo(panel, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', clearProps: 'transform' });
      }
      // no celular, manter o topo do questionário visível ao mudar de passo
      const top = quiz.getBoundingClientRect().top;
      if (top < 0) scrollTo({ top: scrollY + top - 90, behavior: reduce ? 'auto' : 'smooth' });
      (done ? result : $('input', steps[i])).focus({ preventScroll: true });
    };

    quiz.addEventListener('change', (e) => {
      if (e.target.name === names[current]) next.disabled = false;
    });
    next.addEventListener('click', () => { if (value(names[current])) show(current + 1, true); });
    back.addEventListener('click', () => show(current - 1, true));
    restart.addEventListener('click', () => { quiz.reset(); show(0, true); });
    quiz.addEventListener('submit', (e) => e.preventDefault());
    show(0, false);
  }

  /* ---------- formulário → WhatsApp ---------- */
  const form = $('[data-contact-form]');
  if (form) {
    const nome = $('#cf-nome', form);
    const area = $('#cf-area', form);
    const msg = $('#cf-msg', form);
    const setError = (el, on) => {
      el.setAttribute('aria-invalid', String(on));
      document.getElementById(`${el.id}-err`).hidden = !on;
    };
    [nome, area].forEach((el) => el.addEventListener('input', () => { if (el.value.trim()) setError(el, false); }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const okNome = !!nome.value.trim();
      const okArea = !!area.value;
      setError(nome, !okNome);
      setError(area, !okArea);
      if (!okNome || !okArea) { (okNome ? area : nome).focus(); return; }

      const opt = area.selectedOptions[0];
      const num = opt.dataset.num || '5582988315792';
      const lines = [
        `Olá! Meu nome é ${nome.value.trim()}.`,
        `Assunto: ${area.value}.`
      ];
      if (msg.value.trim()) lines.push(msg.value.trim());
      lines.push('Mensagem enviada pelo site.');
      const url = `https://wa.me/${num}?text=${encodeURIComponent(lines.join('\n'))}`;
      const win = window.open(url, '_blank', 'noopener');
      if (!win) location.href = url;
    });
  }
})();
