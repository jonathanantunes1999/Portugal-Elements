# Hub Portugal Elements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page estática, bilingue PT/EN, que serve de hub das marcas Portugal Elements, publicada em GitHub Pages.

**Architecture:** Um `index.html` com CSS e JS próprios, sem build. Base visual copiada de `jonathanantunes1999/tabua-d-aco` (tokens de cor, tipografia, i18n por `data-i18n`). Verificação com um script Playwright que serve a pasta com `python3 -m http.server`.

**Tech Stack:** HTML5, CSS (variáveis), JS vanilla, Google Fonts (Outfit, Figtree, Space Mono), Playwright (já instalado).

**Spec:** `docs/superpowers/specs/2026-12-08-hub-portugal-elements-design.md`

## Global Constraints

- Sem frameworks, sem build, sem backend.
- Fundo principal espresso `#211C17`; dourado `#E7A81E`; creme `#F6F1E7` só na secção de contactos.
- Fontes: Outfit (display), Figtree (texto), Space Mono (detalhes).
- Mobile-first; sem scroll horizontal em 375px.
- Todo o texto visível tem `data-i18n` com chaves em PT e EN; PT é o idioma por omissão; escolha guardada em `localStorage['lang']`.
- Hierarquia: 2 destaques (Casa dos Ruis, Loja) > Tábua d'Aço > 3 secundárias (Chef Thomas Egger, Green Chefs, Z-Cork).
- Marcas sem site apontam para `#contactos`. Tábua d'Aço aponta para `https://www.restaurantetabuadaco.com/`.
- Contactos (confirmados na página antiga): `tabuadaco@gmail.com`, M. `+351 912 507 828`, T. `+351 254 781 711`, `Tabuaço - DOURO - Portugal`.
- Logótipos reais ainda não fornecidos: usar placeholders em `assets/logos/<slug>.svg` (wordmark simples), um ficheiro por marca, fáceis de substituir sem tocar no HTML.
- Links de redes sociais ainda não fornecidos: constantes `#` marcadas com `data-todo="social"`.
- Commits pequenos, um por tarefa. Push só para `claude/relaxed-lovelace-ur6gby`.

## Review Focus

- JS desligado: a página PT continua legível e os links funcionam.
- Idioma guardado inválido em `localStorage` (ex. `"fr"`): cai para PT sem erro.
- Ecrã de 320px e zoom de texto a 200%: sem texto cortado nem scroll horizontal.
- Logótipo em falta (404): o cartão mantém o nome da marca visível via `alt`/texto.
- Utilizador com `prefers-reduced-motion`: sem animações.

---

### Task 1: Esqueleto, tokens e i18n

**Files:**
- Create: `index.html`, `assets/style.css`, `assets/i18n.js`, `assets/app.js`, `tests/check.js`

**Interfaces:**
- Produces: `window.I18N.apply(code: 'pt'|'en'): void` (traduz todos os `[data-i18n]` e `[data-i18n-ph]`, ignora códigos desconhecidos); botões `#lang button[data-lang]`; variáveis CSS `--espresso --cream --gold --olive --ink --display --sans --mono --wrap --pad`; helper de teste `tests/check.js` exporta `withPage(width, fn)` que arranca o servidor e abre a página.

- [ ] **Step 1: Escrever `tests/check.js` com o teste `lang_toggle`**: abre `/`, afirma `document.documentElement.lang === 'pt'`, clica `button[data-lang="en"]`, afirma que `h1` mudou de texto e `lang === 'en'`; recarrega e afirma que EN persiste; define `localStorage.lang='fr'`, recarrega e afirma PT; afirma zero erros na consola.
- [ ] **Step 2: Correr `node tests/check.js`** — esperado: FAIL (página não existe).
- [ ] **Step 3: Criar o esqueleto**: `index.html` com `<h1 data-i18n="hero_h1">`, seletor `#lang`, meta viewport, fontes e `<noscript>` sem dependências; `style.css` com os tokens copiados de `tabua-d-aco/assets/style.css:1-30` (só os usados) e reset; `i18n.js` com dicionários `pt`/`en` e `apply`; `app.js` liga o seletor, guarda em `localStorage` dentro de `try/catch` e define `html[lang]`.
- [ ] **Step 4: Correr `node tests/check.js`** — esperado: PASS.
- [ ] **Step 5: Commit** `git add . && git commit -m "feat: skeleton, tokens and i18n"`.

### Task 2: Hero e destaques

**Files:**
- Modify: `index.html`, `assets/style.css`, `assets/i18n.js`
- Create: `assets/logos/portugal-elements.svg`, `assets/logos/casa-dos-ruis.svg`, `assets/logos/loja.svg`

**Interfaces:**
- Consumes: tokens e `I18N` da Task 1.
- Produces: componente `.card` (`.card--feature`, `.card--main`, `.card--mini`) com estrutura `<a class="card" href><img class="card__logo" alt><h3 data-i18n><p data-i18n><span class="badge" data-i18n>Em breve</span></a>`; secção `<section id="destaques">`.

- [ ] **Step 1: Teste `featured`**: existem exatamente 2 `.card--feature` em `#destaques`, cada um com `.badge`, e ambos com `href="#contactos"`; clicar num deles faz scroll até `#contactos`.
- [ ] **Step 2: Correr o teste** — esperado: FAIL.
- [ ] **Step 3: Implementar** hero (logótipo + frase curta PT/EN) e a secção `#destaques` com Casa dos Ruis ("Boutique wine tourism, site em construção") e Loja ("Azeites e vinho verde, encomendas online em breve"). Entrada com fade-up por IntersectionObserver, desligada em `prefers-reduced-motion`.
- [ ] **Step 4: Correr o teste** — esperado: PASS.
- [ ] **Step 5: Commit** `feat: hero and featured cards`.

### Task 3: Tábua d'Aço e "Também no grupo"

**Files:**
- Modify: `index.html`, `assets/style.css`, `assets/i18n.js`
- Create: `assets/logos/tabua-daco.svg`, `assets/logos/chef-thomas-egger.svg`, `assets/logos/green-chefs.svg`, `assets/logos/z-cork.svg`

**Interfaces:**
- Consumes: `.card` da Task 2.

- [ ] **Step 1: Teste `brands`**: 1 `.card--main` com `href="https://www.restaurantetabuadaco.com/"`; 3 `.card--mini` em `#grupo`; todos os `img.card__logo` têm `alt` não vazio; com os `src` bloqueados (rota a abortar), o nome de cada marca continua visível.
- [ ] **Step 2: Correr o teste** — esperado: FAIL.
- [ ] **Step 3: Implementar** a secção do restaurante (cartão médio, link externo com `rel="noopener"`) e `#grupo` com título "Também no grupo / Also in the group". O nome da marca é texto real dentro do cartão, não só imagem.
- [ ] **Step 4: Correr o teste** — esperado: PASS.
- [ ] **Step 5: Commit** `feat: restaurant card and group row`.

### Task 4: Contactos e rodapé

**Files:**
- Modify: `index.html`, `assets/style.css`, `assets/i18n.js`

**Interfaces:**
- Produces: `<section id="contactos">` em creme; links `mailto:`, `tel:+351912507828`, `tel:+351254781711`; lista `.social` com exatamente 3 links (Facebook, Instagram, Instagram), cada um com `aria-label` distinto e `data-todo="social"`.

- [ ] **Step 1: Teste `contacts`**: os 4 contactos existem com os valores das Global Constraints; `.social a` tem 3 elementos, sem `href` duplicado quando os `data-todo` forem resolvidos (por agora, afirma só os 3 `aria-label` distintos); contraste texto/fundo da secção ≥ 4.5:1.
- [ ] **Step 2: Correr o teste** — esperado: FAIL.
- [ ] **Step 3: Implementar** a secção e o rodapé (© Portugal Elements®, seletor de idioma duplicado não, só um no cabeçalho).
- [ ] **Step 4: Correr o teste** — esperado: PASS.
- [ ] **Step 5: Commit** `feat: contacts and footer`.

### Task 5: Responsivo, SEO e Pages

**Files:**
- Modify: `index.html`, `assets/style.css`
- Create: `robots.txt`, `sitemap.xml`, `assets/favicon.png`, `assets/og-image.jpg`, `.nojekyll`

- [ ] **Step 1: Teste `responsive`**: para larguras 320, 375, 768, 1280, `scrollWidth <= innerWidth`; screenshots guardados em `/tmp/claude-0/s/867459197567/scratchpad/shots/`; `title`, `meta[name=description]`, `link[rel=canonical]` com `https://www.portugalelements.com/`, JSON-LD `Organization` válido (parse JSON) e `og:image` presentes.
- [ ] **Step 2: Correr o teste** — esperado: FAIL.
- [ ] **Step 3: Implementar** meta tags, JSON-LD, `robots.txt`, `sitemap.xml`, favicon e og-image; ajustar breakpoints até o teste passar. **Não criar `CNAME` nesta tarefa:** só depois de confirmado quem controla o DNS.
- [ ] **Step 4: Correr `node tests/check.js` completo** — esperado: todos PASS; rever os screenshots a 375 e 1280.
- [ ] **Step 5: Commit** `feat: responsive polish and seo`; push.

---

## Auto-revisão

- Cobertura do design: hero, destaques, Tábua, grupo, contactos, redes, PT/EN, SEO, Pages, tudo coberto; CNAME deliberadamente adiado (DNS em aberto).
- Em aberto, não bloqueia: logótipos reais, links de redes, email final. Estão isolados em `assets/logos/` e `data-todo="social"`.
- Nota de deploy: o Pages publica a partir de uma branch. Este trabalho está em `claude/relaxed-lovelace-ur6gby`; para ir ao ar é preciso fazer merge para `main` (ou apontar o Pages a esta branch temporariamente).
