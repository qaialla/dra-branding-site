# Dra. Branding — Site institucional

Site da **Dra. Branding**, agência de gestão de marcas pessoais, branding, marketing e automações com IA.
Projeto full stack: front-end cinematográfico em HTML, CSS e JavaScript (GSAP + Lenis), API em Python para receber contatos, auditoria automática de SEO e integração contínua com deploy no GitHub Pages.

**Site no ar:** https://qaialla.github.io/dra-branding-site/

## Stack

| Camada | Tecnologia | Destaques |
|---|---|---|
| Estrutura | HTML5 semântico | Landmarks, `aria-*`, link "pular para o conteúdo", dados estruturados Schema.org (JSON-LD), Open Graph |
| Estilo | CSS moderno, sem framework | `@layer`, design tokens com custom properties, tipografia fluida com `clamp()`, grid responsivo sem media queries (`auto-fit` + `minmax`), contadores CSS, `:user-invalid`, `prefers-reduced-motion` |
| Interação | JavaScript (ES Modules) | Menu mobile acessível, validação de formulário e envio com `fetch` |
| Movimento | GSAP, ScrollTrigger, SplitText, Lenis | Abertura com contador e cortina, títulos letra por letra, faixas de palavras que reagem à rolagem, seção fixa com rolagem horizontal, cartas empilhadas, cursor personalizado e botões magnéticos |
| Back-end | Python + FastAPI | Validação com Pydantic, gravação em SQLite com consultas parametrizadas, CORS restrito |
| Qualidade | pytest, `node:test`, GitHub Actions | Testes da API, da validação e auditoria de SEO rodando a cada push; deploy só acontece se tudo passar |

## Estrutura

```
├── index.html            # Página única, semântica e acessível
├── css/
│   ├── main.css          # Define a ordem das camadas (@layer) e importa as demais
│   ├── tokens.css        # Cores, fontes, espaçamentos (identidade azul-marinho e dourado)
│   ├── reset.css         # Reset moderno
│   ├── base.css          # Tipografia e estilos globais
│   ├── layout.css        # Container, seções e grades
│   ├── components.css    # Botões, cabeçalho, cards, formulário, portfólio
│   └── utilities.css     # Classes utilitárias (acessibilidade)
├── js/
│   ├── main.js           # Menu e formulário
│   ├── motion.js         # Camada cinematográfica (GSAP + Lenis)
│   ├── vendor/           # Bibliotecas incluídas no projeto, sem depender de CDN
│   ├── validation.js     # Regras de validação puras (testáveis)
│   ├── validation.test.js
│   └── config.js         # URL da API
├── api/
│   ├── app.py            # API FastAPI de leads
│   └── test_app.py
├── tools/
│   ├── seo_audit.py      # Auditoria de SEO/acessibilidade (biblioteca padrão)
│   └── test_seo_audit.py
└── .github/workflows/ci.yml  # Testes + deploy no GitHub Pages
```

## Decisões técnicas

- **Validação nos dois lados.** O navegador valida para dar retorno rápido; a API valida de novo, porque o servidor nunca deve confiar só no front-end. As regras são as mesmas em `js/validation.js` e no modelo `Lead` de `api/app.py`.
- **CSS em camadas.** Com `@layer`, a ordem de prioridade é declarada uma vez e os componentes não precisam de seletores cada vez mais específicos para sobrescrever estilos.
- **Animação é aprimoramento, não requisito.** Todo estado inicial escondido é aplicado pelo JavaScript. Se as bibliotecas não carregarem, ou se a pessoa ativou "reduzir movimento" no sistema, a página aparece completa e estática, e a seção horizontal vira uma grade.
- **Identidade visual aplicada.** Monograma DB redesenhado em SVG (traço fino, arco e estrela), que se desenha na abertura com `stroke-dashoffset`; ouro rosé amostrado da logo; seção "A mente por trás" com retrato em WebP e JPEG.
- **Cache controlado.** Arquivos versionados (`?v=4`) para que visitantes nunca vejam CSS de uma versão misturado com HTML de outra.
- **Paleta preto, branco e dourado.** Seções brancas e pretas se alternam; o cabeçalho usa `mix-blend-mode: difference` para continuar legível sobre as duas.
- **SEO como teste.** `tools/seo_audit.py` verifica título, descrição, `lang`, `h1` único, `alt` em imagens e `rel="noopener"`. No CI, um problema de SEO barra o deploy como qualquer bug.

## Como rodar

```bash
# Site
python -m http.server 5500        # abra http://localhost:5500

# API
pip install -r requirements.txt
uvicorn api.app:app --reload      # http://localhost:8000/docs

# Testes
pytest -q                         # API + auditoria
python tools/seo_audit.py index.html
npm test                          # validação em JavaScript
```

## Autora

**Qaialla Pereira** — Desenvolvedora Full Stack | Marketing & IA
[LinkedIn](https://www.linkedin.com/in/qaialla/)
