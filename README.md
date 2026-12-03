# Lume Capital

Dashboard front-end demonstrativo para uma plataforma premium de organização patrimonial. O projeto usa HTML semântico, CSS responsivo e JavaScript puro, com interações executadas localmente no navegador.

> Os valores, instituições e posições exibidos são fictícios. A aplicação não se conecta a bancos ou corretoras e não oferece recomendação de investimento.

## Recursos

- Alternância entre períodos do gráfico patrimonial.
- Pesquisa instantânea de ativos por nome, código ou classe.
- Ocultação visual de valores para privacidade ao compartilhar a tela.
- Formulário modal para adicionar uma posição demonstrativa e atualizar o total da carteira.
- Exportação local das posições em CSV compatível com planilhas.
- Navegação responsiva com menu lateral móvel e atalhos de teclado (`Ctrl/⌘ + K`).
- Mensagens de retorno, estados vazios, acessibilidade por teclado e suporte a preferência por movimento reduzido.

## Executar

Não há dependências ou etapa de compilação. Abra `index.html` no navegador ou use um servidor estático local. Por exemplo:

```bash
python -m http.server 8000
```

Depois, acesse `http://localhost:8000`.

## Estrutura

```text
index.html   marcação e estrutura da aplicação
styles.css   identidade visual, gráficos e layout responsivo
app.js       interações e dados demonstrativos
```

## Tecnologias

- HTML5
- CSS3 (Grid, Flexbox, custom properties, SVG e media queries)
- JavaScript moderno (DOM, eventos, `dialog`, `Blob`, `Intl.NumberFormat`)

O gráfico é construído em SVG e os valores de exemplo ficam no próprio front-end. O projeto não usa framework, banco de dados ou serviço externo; somente as fontes tipográficas podem ser carregadas do Google Fonts, com fontes de sistema como alternativa.
