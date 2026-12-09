// Testes do hub. Corre com: node tests/check.js
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const assert = require('assert');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = 8731;
const URL = `http://127.0.0.1:${PORT}/`;

function startServer() {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  return new Promise(r => setTimeout(() => r(srv), 600));
}

// Abre a página numa viewport de `width` px e passa (page, consoleErrors) a fn.
async function withPage(width, fn, opts = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, ...opts });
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
    const cards = page.locator('#marcas a.brand[href="https://www.restaurantetabuadaco.com/"]');
    assert.strictEqual(await cards.count(), 1);
    assert.strictEqual(await cards.first().getAttribute('href'), 'https://www.restaurantetabuadaco.com/');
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
  assert.ok(await page.locator('#marcas a.brand[href="https://www.restaurantetabuadaco.com/"] .brand__name').isVisible());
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
    const order = await page.evaluate(() => document.querySelector('#marcas a[href*="casadosruis"]').compareDocumentPosition(document.querySelector('#marcas a[href*="restaurantetabuadaco"]')));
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
