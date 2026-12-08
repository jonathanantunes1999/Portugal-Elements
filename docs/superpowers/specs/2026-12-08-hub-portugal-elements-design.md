# Hub Portugal Elements — design

## Intenção
Substituir a landing antiga de portugalelements.com por uma página-mãe moderna que funcione como hub do grupo de marcas da família de Tabuaço (Douro). Cada marca é um cartão clicável. Dá destaque a dois projetos em curso: Casa dos Ruis (site a criar) e a loja online de azeite e vinho verde (landing própria, a criar).

## Objetivos
- Mobile-first, responsiva, bilingue PT/EN (reaproveita o mecanismo de i18n da Tábua d'Aço).
- Mesma família visual da Tábua d'Aço: Outfit/Figtree/Space Mono, espresso + dourado + azeitona, animações subtis.
- Contactos e redes sociais limpos, sem duplicados.
- Fácil de manter: HTML/CSS/JS puro, sem build.

## Não-objetivos
- A loja online e o pagamento (MB WAY/Multibanco/cartão via Eupago, Ifthenpay ou Easypay) NÃO fazem parte deste hub. É um projeto à parte, com backend para webhooks. Aqui só há um cartão em destaque "em breve".
- Sem CMS, sem backend, sem frameworks.

## Anti-objetivos
- Uma parede de 6 logótipos iguais, sem hierarquia.
- Logótipos brancos ilegíveis sobre fundo claro.

## Restrições
- Hosting: GitHub Pages (decidido). Só estático; domínio próprio via ficheiro CNAME e DNS.
- Logótipos atuais são brancos sobre transparente, logo o fundo principal é escuro.
- Só se pode fazer push para o repo Portugal-Elements.

## Abordagens consideradas
1. **HTML/CSS/JS puro, copiando a base da Tábua d'Aço** (escolhida, decisão minha). Zero build, deploy direto em Pages, consistente com o resto do portfolio. Trade-off: sem componentes reutilizáveis (irrelevante numa página).
2. Gerador estático (Eleventy/Astro). Útil se o hub crescer para várias páginas. Overkill para uma página e acrescenta build ao deploy.
3. Monorepo com todos os sites do grupo. Só compensa com CSS partilhado real; hoje não é o caso.

## Estrutura da página (proposta minha)
1. Hero: logótipo Portugal Elements, frase curta, fundo espresso.
2. Em destaque (2 cartões grandes): Casa dos Ruis; Loja de azeites e vinho verde. Selo "Em breve" e botão de registo de interesse (âncora para contactos por agora).
3. Restaurante Tábua d'Aço: cartão médio, liga ao site existente.
4. "Também no grupo": Chef Thomas Egger, Green Chefs, Z-Cork, em cartões pequenos.
5. Contactos (secção clara, creme): email, telemóvel, telefone, morada, mapa opcional.
6. Rodapé: redes sociais, seletor PT/EN.

## Estrutura de ficheiros
Repo independente `Portugal-Elements`: `index.html`, `assets/style.css`, `assets/app.js`, `assets/i18n.js`, `assets/logos/`, `CNAME`, `robots.txt`, `sitemap.xml`.

## Decisões minhas (a confirmar)
- Fundo espresso `#211C17` com dourado, secção de contactos em creme.
- Hierarquia: 2 destaques > Tábua d'Aço > 3 secundárias.
- Links das marcas sem site: âncora para contactos até haver destino.

## Em aberto (preciso de ti)
- Ficheiros originais dos logótipos (SVG ou PNG grande).
- Email a mostrar (tabuadaco@gmail.com ou o geral@ da Tábua d'Aço).
- Links certos de Facebook e dos dois Instagram.
- Quem controla o DNS de portugalelements.com (necessário para apontar para GitHub Pages).

## Deixado ao construtor
Animações exatas, microcopy PT/EN, SEO (meta, JSON-LD, og-image), acessibilidade, otimização de imagens.
