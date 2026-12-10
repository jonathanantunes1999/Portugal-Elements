// Testes do hub. Corre com: node tests/check.js
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const assert = require('assert');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = 8731;
const URL = `http://127.0.0.1:${PORT}/`;
const TABUA_URL = 'https://jonathanantunes1999.github.io/Tabua-d-aco-antigo/index.html';

function startServer() {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  return new Promise(r => setTimeout(() => r(srv), 600));
}

// Abre a página numa viewport de `width` px e passa (page, consoleErrors) a fn.
async function withPage(width, fn, opts = {}) {
  const browser = await chromium.launch();
  const { intro, ...ctxOpts } = opts;
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, ...ctxOpts });
  if (!intro) await ctx.addInitScript(() => { try { sessionStorage.setItem('pe-intro', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  try { await page.goto(URL); await fn(page, errors); }
  finally { await browser.close(); }
}

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('lang_toggle', async () => {
  await withPage(1280, async (page, errors) => {
    assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'pt');
    const ptH1 = await page.textContent('.hero__tag');
    await page.click('#langBtn');
    await page.click('button[data-lang="en"]');
    assert.notStrictEqual(await page.textContent('.hero__tag'), ptH1);
    assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'en');
    await page.reload();
    assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'en');
    await page.evaluate(() => localStorage.setItem('lang', 'xx'));
    await page.reload();
    assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'pt');
    assert.strictEqual(await page.textContent('.hero__tag'), ptH1);
    assert.deepStrictEqual(errors, []);
  });
});

test('restaurant_card', async () => {
  await withPage(1280, async (page, errors) => {
    const cards = page.locator(`#marcas a.brand[href="${TABUA_URL}"]`);
    assert.strictEqual(await cards.count(), 1);
    assert.strictEqual(await cards.first().getAttribute('href'), TABUA_URL);
    assert.match(await cards.first().getAttribute('rel'), /noopener/);
    const alt = await cards.first().locator('img.brand__img').getAttribute('alt');
    assert.ok(alt && alt.trim().length > 0);
    assert.match(await cards.first().textContent(), /Tábua d'Aço/);
    assert.deepStrictEqual(errors, []);
  });
  // com as imagens bloqueadas o nome continua visível
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route(/\.(png|webp|jpg|svg)$/, r => r.abort());
  await page.goto(URL);
  assert.ok(await page.locator(`#marcas a.brand[href="${TABUA_URL}"] .brand__name`).isVisible());
  await browser.close();
});

test('casa_dos_ruis_card', async () => {
  await withPage(1280, async (page, errors) => {
    const card = page.locator('#marcas a.brand[href="https://www.casadosruis.com/"]');
    assert.strictEqual(await card.count(), 1);
    assert.match(await card.getAttribute('rel'), /noopener/);
    assert.ok((await card.locator('img.brand__img').getAttribute('alt')).trim().length > 0);
    assert.match(await card.textContent(), /Casa dos Ruis/);
    assert.deepStrictEqual(errors, []);
    // Casa dos Ruis vem antes da Tábua d'Aço
    const order = await page.evaluate(() => document.querySelector('#marcas a[href*="casadosruis"]').compareDocumentPosition(document.querySelector('#marcas a[href*="Tabua-d-aco"]')));
    assert.ok(order & 4 /* DOCUMENT_POSITION_FOLLOWING */);
  });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route(/\.(png|webp|jpg|svg)$/, r => r.abort());
  await page.goto(URL);
  assert.ok(await page.locator('#marcas a.brand .brand__name').first().isVisible());
  await browser.close();
});

test('brands_uniform', async () => {
  for (const width of [1280, 768, 390]) {
    await withPage(width, async (page) => {
      const boxes = await page.$$eval('#marcas .brand', els => els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
      assert.ok(boxes.length >= 2, `esperava >=2 cartões em #marcas a ${width}px`);
      boxes.forEach(b => assert.deepStrictEqual(b, boxes[0], `cartões com tamanhos diferentes a ${width}px: ${JSON.stringify(boxes)}`));
      // mesma estrutura em todos
      const shapes = await page.$$eval('#marcas .brand', els => els.map(e => [...e.querySelectorAll('.card__logo,.card__kicker,.brand__name,.card__text,.card__cta')].map(x => x.className).join('|')));
      shapes.forEach(sh => assert.strictEqual(sh, shapes[0]));
    });
  }
});

test('hero', async () => {
  await withPage(1280, async (page, errors) => {
    assert.strictEqual(await page.locator('h1').count(), 1);
    assert.strictEqual(await page.locator('h1 img').getAttribute('alt'), 'Portugal Elements');
    await page.waitForLoadState('load');
    assert.ok(await page.$eval('.hero__photo', i => i.complete && i.naturalWidth > 1000), 'foto do hero não carregou');
    assert.deepStrictEqual(errors, []);
  });
  for (const w of [320, 390, 1280]) {
    await withPage(w, async (page) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `scroll horizontal a ${w}px`);
    });
  }
});

test('languages', async () => {
  await withPage(1280, async (page, errors) => {
    const codes = await page.$$eval('#lang .lang__menu button', bs => bs.map(b => b.dataset.lang));
    assert.deepStrictEqual(codes, ['pt', 'en', 'de', 'es', 'fr']);
    const keys = await page.$$eval('[data-i18n]', els => els.map(e => e.dataset.i18n));
    assert.ok(keys.length >= 6);
    const pt = await page.$$eval('[data-i18n]', els => els.map(e => e.innerHTML));
    const seenTags = new Set();
    for (const code of ['en', 'de', 'es', 'fr']) {
      await page.click('#langBtn');
      await page.click(`#lang button[data-lang="${code}"]`);
      assert.strictEqual(await page.evaluate(() => document.documentElement.lang), code);
      assert.strictEqual((await page.textContent('#langLabel')).trim(), code.toUpperCase());
      assert.ok(await page.locator('#langFlag svg').count() === 1, 'bandeira no botão');
      const txt = await page.$$eval('[data-i18n]', els => els.map(e => e.innerHTML));
      // 'Restaurante' escreve-se igual em PT e ES: única igualdade legítima
      const SAME_OK = { es: ['rest_kicker'] };
      txt.forEach((t, i) => { assert.ok(t.trim().length > 0, `${code}: ${keys[i]} vazio`); if (!(SAME_OK[code] || []).includes(keys[i])) assert.notStrictEqual(t, pt[i], `${code}: ${keys[i]} sem tradução`); });
      seenTags.add(await page.textContent('.hero__tag'));
      await page.reload();
      assert.strictEqual(await page.evaluate(() => document.documentElement.lang), code, `${code} não persiste`);
    }
    assert.strictEqual(seenTags.size, 4);
    assert.deepStrictEqual(errors, []);
  });
});

test('footer_credit', async () => {
  await withPage(1280, async (page, errors) => {
    const link = page.locator('footer a[href="https://blankstudios.pt/"]');
    assert.strictEqual(await link.count(), 1);
    assert.match((await link.locator('xpath=..').textContent()).replace(/\s+/g, ' ').trim(), /Design by Blank Studios/);
    assert.match(await link.getAttribute('rel'), /noopener/);
    // é a última coisa da página
    const last = await page.evaluate(() => document.body.querySelector('footer').nextElementSibling);
    assert.ok(last === null || ['SCRIPT', 'NOSCRIPT'].includes(await page.evaluate(() => document.body.querySelector('footer').nextElementSibling.tagName)));
    // mantém-se igual em todas as línguas
    for (const code of ['en', 'de', 'es', 'fr']) {
      await page.click('#langBtn'); await page.click(`#lang button[data-lang="${code}"]`);
      assert.match((await page.locator('footer').textContent()).replace(/\s+/g, ' '), /Design by Blank Studios/);
    }
    assert.deepStrictEqual(errors, []);
  });
  for (const w of [320, 1280]) await withPage(w, async (page) => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `scroll horizontal a ${w}px`);
  });
});

test('favicon_no_background', async () => {
  const fs = require('fs');
  const svg = fs.readFileSync(path.join(ROOT, 'assets/favicon.svg'), 'utf8');
  assert.ok(!/<rect/.test(svg), 'favicon.svg não pode ter retângulo de fundo');
  assert.ok(/prefers-color-scheme:\s*dark/.test(svg), 'favicon.svg tem de adaptar-se ao tema');
  await withPage(1280, async (page) => {
    assert.strictEqual(await page.locator('link[rel="icon"][href="assets/favicon.svg"]').count(), 1);
    for (const f of ['assets/favicon.png', 'assets/apple-touch-icon.png']) {
      const r = await page.evaluate(async (src) => {
        const img = new Image(); img.src = src; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const a = (px, py) => x.getImageData(px, py, 1, 1).data[3];
        let opaque = 0; const d = x.getImageData(0, 0, c.width, c.height).data;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 200) opaque++;
        return { corner: a(0, 0), corner2: a(c.width - 1, c.height - 1), opaque, total: c.width * c.height };
      }, '/' + f);
      if (f.includes('apple')) { assert.strictEqual(r.corner, 255, 'apple-touch tem de ter fundo opaco'); continue; }
      assert.strictEqual(r.corner, 0, f + ': canto tem de ser transparente');
      assert.strictEqual(r.corner2, 0);
      assert.ok(r.opaque / r.total > 0.08 && r.opaque / r.total < 0.6, f + ': escudo ausente ou fundo cheio ' + r.opaque / r.total);
    }
  });
});

test('contacts', async () => {
  await withPage(1280, async (page, errors) => {
    const sec = page.locator('#contactos');
    assert.strictEqual(await sec.count(), 1);
    const mail = sec.locator('a[href^="mailto:"]');
    assert.strictEqual(await mail.count(), 1);
    assert.strictEqual(await mail.getAttribute('href'), 'mailto:tabuadaco@gmail.com');
    assert.match(await sec.textContent(), /Tabuaço/);
    // sem telefones: ficam nos sites de cada marca
    assert.strictEqual(await sec.locator('a[href^="tel:"]').count(), 0);
    // nenhum link morto na página
    const dead = await page.$$eval('a[href="#"], a[href=""]', as => as.filter(a => !a.closest('[hidden]')).length);
    assert.strictEqual(dead, 0, 'links mortos visíveis');
    // fica antes do rodapé
    assert.ok(await page.evaluate(() => document.querySelector('#contactos').compareDocumentPosition(document.querySelector('footer')) & 4));
    // contraste do texto principal (cream com espresso) ≥ 4.5:1
    const ratio = await page.evaluate(() => {
      const lum = c => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
      const el = document.querySelector('#contactos .contact__lead');
      const fg = lum(getComputedStyle(el).color), bg = lum(getComputedStyle(document.querySelector('#contactos')).backgroundColor);
      const [a, b] = fg > bg ? [fg, bg] : [bg, fg]; return (a + .05) / (b + .05);
    });
    assert.ok(ratio >= 4.5, 'contraste ' + ratio.toFixed(2));
    // faixa escura: nada de salto para branco/creme
    const bgLum = await page.evaluate(() => {
      const [r, g, b] = getComputedStyle(document.querySelector('#contactos')).backgroundColor.match(/\d+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
      return .2126 * r + .7152 * g + .0722 * b;
    });
    assert.ok(bgLum < 0.05, 'faixa de contactos demasiado clara: ' + bgLum.toFixed(3));
    assert.deepStrictEqual(errors, []);
  });
  for (const w of [320, 390, 1280]) await withPage(w, async (page) => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `scroll horizontal a ${w}px`);
  });
});

test('shop_soon', async () => {
  await withPage(1280, async (page, errors) => {
    const rows = page.locator('#marcas .brand');
    const soon = page.locator('#marcas .brand--soon');
    assert.strictEqual(await soon.count(), 1);
    // não é um link (ainda não há destino) e fica depois das marcas já no ar
    assert.strictEqual(await soon.evaluate(e => e.tagName), 'DIV');
    assert.strictEqual(await soon.locator('a').count(), 0);
    assert.strictEqual(await soon.getAttribute('href'), null);
    assert.strictEqual(await rows.last().evaluate(e => e.classList.contains('brand--soon')), true);
    assert.match(await soon.textContent(), /Em breve/);
    assert.match(await soon.textContent(), /[Aa]zeite/);
    assert.match(await soon.textContent(), /[Vv]inho verde/);
    // sem nome inventado nem promessas de pagamento/gateway
    assert.doesNotMatch(await soon.textContent(), /MB WAY|Multibanco|Shopify|Eupago|Ifthenpay|Easypay/i);
    // não parece clicável
    assert.notStrictEqual(await soon.evaluate(e => getComputedStyle(e).cursor), 'pointer');
    // numeração contínua
    assert.deepStrictEqual(await page.$$eval('#marcas .brand__n', ns => ns.map(n => n.textContent)), ['01', '02', '03']);
    assert.deepStrictEqual(errors, []);
  });
  // "Em breve" traduzido em todas as línguas
  await withPage(1280, async (page) => {
    const seen = new Set();
    for (const code of ['pt', 'en', 'de', 'es', 'fr']) {
      await page.click('#langBtn'); await page.click(`#lang button[data-lang="${code}"]`);
      seen.add((await page.textContent('#marcas .brand--soon .brand__go')).trim());
    }
    assert.strictEqual(seen.size, 5);
  });
});

test('lang_lowkey', async () => {
  await withPage(1280, async (page) => {
    const st = await page.$eval('#langBtn', e => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { bw: c.borderTopWidth, bg: c.backgroundColor, h: r.height, w: r.width, shadow: c.textShadow }; });
    assert.strictEqual(st.bw, '0px', 'sem contorno');
    assert.strictEqual(st.bg, 'rgba(0, 0, 0, 0)', 'sem fundo');
    assert.ok(st.h >= 40 && st.w >= 44, `área de toque pequena ${st.w}x${st.h}`);
    assert.notStrictEqual(st.shadow, 'none', 'precisa de sombra no texto para ler sobre a foto');
    // continua visível com o teclado
    await page.focus('#langBtn'); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
    const outline = await page.$eval('#langBtn', e => getComputedStyle(e).outlineStyle);
    assert.notStrictEqual(outline, 'none', 'foco do teclado invisível');
  });
});

test('lang_menu_dark', async () => {
  await withPage(1280, async (page) => {
    await page.click('#langBtn');
    assert.ok(await page.locator('#lang .lang__menu').isVisible());
    const r = await page.evaluate(() => {
      const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
      const menu = document.querySelector('#lang .lang__menu');
      const item = menu.querySelector('button:not([aria-current="true"])');
      const bg = lum(getComputedStyle(menu).backgroundColor), fg = lum(getComputedStyle(item).color);
      const [a, b] = fg > bg ? [fg, bg] : [bg, fg];
      return { bg, ratio: (a + .05) / (b + .05) };
    });
    assert.ok(r.bg < 0.05, 'menu demasiado claro: ' + r.bg.toFixed(3));
    assert.ok(r.ratio >= 4.5, 'contraste do menu ' + r.ratio.toFixed(2));
  });
});

// ---------- auditoria ----------
test('no_truncation', async () => {
  for (const w of [320, 390, 768, 900, 1000, 1100, 1280]) {
    await withPage(w, async (page) => {
      for (const code of ['pt', 'en', 'de', 'es', 'fr']) {
        await page.evaluate(c => localStorage.setItem('lang', c), code); await page.reload();
        const cut = await page.$$eval('.brand__text,.brand__kicker,.brand__name', els => els.filter(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 30)));
        assert.deepStrictEqual(cut, [], `texto cortado a ${w}px em ${code}`);
        const hs = await page.$$eval('#marcas .brand', els => els.map(e => Math.round(e.getBoundingClientRect().height)));
        assert.strictEqual(new Set(hs).size, 1, `alturas diferentes a ${w}px em ${code}: ${hs}`);
      }
    });
  }
});

test('head_seo', async () => {
  await withPage(1280, async (page) => {
    const h = await page.evaluate(() => ({
      desc: document.querySelector('meta[name=description]')?.content || '',
      canon: document.querySelector('link[rel=canonical]')?.href || '',
      og: Object.fromEntries([...document.querySelectorAll('meta[property^="og:"]')].map(m => [m.getAttribute('property'), m.content])),
      tw: document.querySelector('meta[name="twitter:card"]')?.content || '',
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(x => x.textContent),
    }));
    assert.ok(h.desc.length >= 50 && h.desc.length <= 170, 'description ' + h.desc.length);
    assert.strictEqual(h.canon, 'https://www.portugalelements.com/');
    for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:locale']) assert.ok(h.og[k], 'falta ' + k);
    assert.match(h.og['og:image'], /^https:\/\/www\.portugalelements\.com\/assets\/og-image\.jpg/);
    assert.strictEqual(h.tw, 'summary_large_image');
    assert.strictEqual(h.ld.length, 1);
    const ld = JSON.parse(h.ld[0]);
    assert.strictEqual(ld['@type'], 'Organization');
    assert.strictEqual(ld.url, 'https://www.portugalelements.com/');
    const subs = ld.subOrganization || [];
    assert.deepStrictEqual(subs.map(x => x['@type']).sort(), ['LodgingBusiness', 'Restaurant']);
    subs.forEach(x => assert.ok(/^https:\/\//.test(x.url)));
    // ficheiros de apoio
    for (const f of ['robots.txt', 'sitemap.xml', '404.html', 'assets/og-image.jpg']) {
      const r = await page.request.get(URL + f); assert.strictEqual(r.status(), 200, f);
    }
    assert.match(await (await page.request.get(URL + 'sitemap.xml')).text(), /https:\/\/www\.portugalelements\.com\//);
    assert.match(await (await page.request.get(URL + 'robots.txt')).text(), /Sitemap: https:\/\/www\.portugalelements\.com\/sitemap\.xml/);
    const og = await page.evaluate(async () => { const i = new Image(); i.src = '/assets/og-image.jpg'; await i.decode(); return [i.width, i.height]; });
    assert.deepStrictEqual(og, [1200, 630]);
  });
});

test('lang_menu_a11y', async () => {
  await withPage(1280, async (page) => {
    assert.strictEqual(await page.locator('[role="menu"],[role="menuitem"]').count(), 0, 'roles de menu exigem setas; usar botões simples');
    assert.strictEqual(await page.locator('#lang .lang__menu button[lang]').count(), 5, 'cada opção declara a sua língua');
    await page.focus('#langBtn'); await page.keyboard.press('Enter');
    assert.strictEqual(await page.getAttribute('#langBtn', 'aria-expanded'), 'true');
    await page.keyboard.press('Tab');
    assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.lang), 'pt', 'Tab deve entrar no menu');
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.getAttribute('#langBtn', 'aria-expanded'), 'false', 'Escape fecha');
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'langBtn', 'foco volta ao botão');
    // escolher com o teclado fecha e devolve o foco
    await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    assert.strictEqual(await page.evaluate(() => document.documentElement.lang), 'en');
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'langBtn');
    assert.strictEqual(await page.getAttribute('#langBtn', 'aria-expanded'), 'false');
    // sair do menu com Tab fecha-o
    await page.keyboard.press('Enter');
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    assert.strictEqual(await page.getAttribute('#langBtn', 'aria-expanded'), 'false', 'menu ficou aberto depois de sair com Tab');
  });
});

test('alt_translated', async () => {
  await withPage(1280, async (page) => {
    const seen = new Set();
    for (const code of ['pt', 'en', 'de', 'es', 'fr']) {
      await page.click('#langBtn'); await page.click(`#lang button[data-lang="${code}"]`);
      seen.add(await page.$eval('.hero__photo', i => i.alt));
    }
    assert.strictEqual(seen.size, 5);
  });
});

test('reduced_motion', async () => {
  await withPage(1280, async (page) => {
    assert.strictEqual(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    assert.deepStrictEqual(await page.$$eval('.brand', r => r.map(x => getComputedStyle(x).opacity)), ['1', '1', '1']);
  }, { reducedMotion: 'reduce' });
});

test('no_third_party_requests', async () => {
  const browser = await chromium.launch(); const page = await browser.newPage();
  const hosts = new Set(); page.on('request', r => hosts.add(new globalThis.URL(r.url()).hostname));
  await page.goto(URL); await page.waitForTimeout(1200);
  assert.deepStrictEqual([...hosts], ['127.0.0.1'], 'pedidos a terceiros: ' + [...hosts]);
  const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')); });
  assert.ok(fonts.includes('Figtree') && fonts.includes('Newsreader'), 'fontes locais não carregaram: ' + fonts);
  await browser.close();
});

// contraste real de texto sobre a foto (píxeis do ecrã, com opacidade)
async function photoContrast(page, sel, fg, opacity, p) {
  const box = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const h = await page.addStyleTag({ content: '.hero__tag,.hero__tag *,#langBtn,#langBtn *{color:transparent!important;text-shadow:none!important}#langFlag,.hero__logo img{visibility:hidden}' });
  const buf = await page.screenshot({ clip: { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.max(4, box.width), height: Math.max(4, box.height) } });
  await h.evaluate(e => e.remove());
  return await page.evaluate(async ({ b64, fg, opacity, p }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const L = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
    const rs = [];
    for (let i = 0; i < d.length; i += 4) {
      const e = [0, 1, 2].map(k => fg[k] * opacity + d[i + k] * (1 - opacity));
      const a = L(...e), b = L(d[i], d[i + 1], d[i + 2]);
      rs.push((Math.max(a, b) + .05) / (Math.min(a, b) + .05));
    }
    rs.sort((a, b) => a - b); return rs[Math.floor(rs.length * p)];
  }, { b64: buf.toString('base64'), fg, opacity, p });
}
test('hero_text_contrast', async () => {
  for (const w of [1440, 1280, 1024, 768, 390]) {
    await withPage(w, async (page) => {
      await page.waitForTimeout(600);
      const op = parseFloat(await page.$eval('#langBtn', e => getComputedStyle(e).opacity));
      const lang = await photoContrast(page, '#langBtn', [246, 241, 231], op, 0.05);
      assert.ok(lang >= 4.5, `botão de língua ${lang.toFixed(2)}:1 a ${w}px`);
      const tag = await photoContrast(page, '.hero__tag', [246, 241, 231], 1, 0.05);
      assert.ok(tag >= 4.5, `frase do hero ${tag.toFixed(2)}:1 a ${w}px`);
    });
  }
});

// ---------- intro (logo -> zoom no escudo -> site) ----------
async function freshPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return { ctx, page, errors };
}

test('intro_first_visit', async () => {
  const browser = await chromium.launch();
  const { page, errors } = await freshPage(browser);
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: 'commit' });
  await page.waitForSelector('#intro', { state: 'attached' });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('intro')), 'html.intro em falta');
  assert.strictEqual(await page.$eval('#intro', e => getComputedStyle(e).display), 'block');
  assert.strictEqual(await page.getAttribute('#intro', 'aria-hidden'), 'true');
  await page.waitForSelector('#intro svg path', { timeout: 3000 });
  assert.ok(await page.$$eval('#intro svg .intro-logo path', p => p.length) >= 20, 'logo não foi desenhado');
  assert.strictEqual(await page.$eval('#intro svg .intro-veil', e => e.getAttribute('fill-rule')), 'evenodd');
  assert.ok(await page.$eval('main', e => e.hasAttribute('inert')), 'conteúdo deve ficar inerte durante a intro');
  await page.waitForFunction(() => !document.getElementById('intro'), null, { timeout: 7000 });
  const dur = Date.now() - t0;
  assert.ok(dur >= 1600 && dur <= 4200, `duração da intro ${dur}ms`);
  const after = await page.evaluate(() => ({ cls: document.documentElement.className, inert: document.querySelector('main').hasAttribute('inert') || document.querySelector('footer').hasAttribute('inert') || document.querySelector('.header').hasAttribute('inert'), ov: getComputedStyle(document.documentElement).overflow, s: sessionStorage.getItem('pe-intro') }));
  assert.ok(!/intro/.test(after.cls), 'classes da intro ficaram: ' + after.cls);
  assert.strictEqual(after.inert, false); assert.notStrictEqual(after.ov, 'hidden'); assert.strictEqual(after.s, '1');
  await page.click('#langBtn'); // a página responde
  assert.deepStrictEqual(errors, []);
  await browser.close();
});

test('intro_once_per_session', async () => {
  const browser = await chromium.launch();
  const { ctx, page } = await freshPage(browser);
  await page.goto(URL); await page.waitForFunction(() => !document.getElementById('intro'), null, { timeout: 7000 });
  await page.reload();
  assert.strictEqual(await page.evaluate(() => document.documentElement.classList.contains('intro')), false, 'repetiu na mesma sessão');
  assert.ok(await page.evaluate(() => { const o = document.getElementById('intro'); return !o || getComputedStyle(o).display === 'none'; }));
  const p2 = await ctx.newPage(); await p2.goto(URL);   // mesma sessão do browser, outro separador: sessionStorage é por separador
  await ctx.close();
  const b = await freshPage(browser); await b.page.goto(URL, { waitUntil: 'commit' });
  await b.page.waitForSelector('#intro', { state: 'attached' });
  assert.ok(await b.page.evaluate(() => document.documentElement.classList.contains('intro')), 'nova sessão deve voltar a mostrar');
  await browser.close();
});

test('intro_skipped_cases', async () => {
  const browser = await chromium.launch();
  let f = await freshPage(browser, { reducedMotion: 'reduce' }); await f.page.goto(URL);
  assert.strictEqual(await f.page.evaluate(() => document.documentElement.classList.contains('intro')), false, 'reduced-motion deve saltar');
  assert.ok(await f.page.$eval('#intro', e => getComputedStyle(e).display === 'none'));
  f = await freshPage(browser); await f.page.goto(URL + '#contactos');
  assert.strictEqual(await f.page.evaluate(() => document.documentElement.classList.contains('intro')), false, 'link com âncora deve saltar');
  f = await freshPage(browser, { javaScriptEnabled: false }); await f.page.goto(URL);
  assert.ok(await f.page.$eval('#intro', e => getComputedStyle(e).display === 'none'), 'sem JS não pode haver camada');
  assert.ok(await f.page.locator('h1').isVisible());
  await browser.close();
});

test('intro_click_skips', async () => {
  const browser = await chromium.launch();
  const { page } = await freshPage(browser);
  await page.goto(URL); await page.waitForSelector('#intro svg path', { timeout: 3000 });
  const t0 = Date.now(); await page.mouse.click(200, 200);
  await page.waitForFunction(() => !document.getElementById('intro'), null, { timeout: 3000 });
  assert.ok(Date.now() - t0 < 900, 'saltar demorou ' + (Date.now() - t0));
  await browser.close();
});

test('intro_covers_viewport', async () => {
  const browser = await chromium.launch();
  for (const [w, h] of [[1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844], [320, 568], [844, 390]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(() => { window.__PE_INTRO_PAUSE = true; });
    const page = await ctx.newPage(); await page.goto(URL);
    await page.waitForFunction(() => window.PEIntro && window.PEIntro.ready, null, { timeout: 4000 });
    await page.evaluate(() => document.querySelector('#intro .intro-veil').style.setProperty('fill', '#ff00ff'));
    const count = async () => {
      const buf = await page.screenshot();
      return await page.evaluate(async (b64) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; let m = 0, n = 0;
        for (let i = 0; i < d.length; i += 4 * 3) { n++; if (d[i] > 200 && d[i + 1] < 70 && d[i + 2] > 200) m++; }
        return m / n;
      }, buf.toString('base64'));
    };
    await page.evaluate(() => window.PEIntro.render(0));
    const start = await count();
    assert.ok(start > 0.3 && start < 0.999, `${w}x${h}: no início a camada deve ter janela (${start.toFixed(3)})`);
    await page.evaluate(() => window.PEIntro.render(1));
    const end = await count();
    assert.strictEqual(end, 0, `${w}x${h}: no fim ainda há camada a tapar o ecrã (${(end * 100).toFixed(2)}%)`);
    await ctx.close();
  }
  await browser.close();
});

module.exports = { withPage, test };

if (require.main === module) {
  (async () => {
    const srv = await startServer();
    let failed = 0;
    for (const [name, fn] of tests) {
      try { await fn(); console.log('PASS', name); }
      catch (e) { failed++; console.log('FAIL', name, '\n  ', String(e.message).split('\n')[0]); }
    }
    srv.kill();
    process.exit(failed ? 1 : 0);
  })();
}
