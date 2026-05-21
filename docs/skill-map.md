# Como este projeto conversa com a vaga

Este projeto foi montado para demonstrar, em um unico repositorio, as principais responsabilidades de uma vaga de Media Analytics.

## Pontos da vaga cobertos

- Analise de campanhas: dashboard com Google Ads, Meta Ads, TikTok Ads e Organic.
- KPIs: ROI, CAC, CTR, CPC, investimento, receita e conversoes.
- Dashboards e relatorios: interface React com filtros e export CSV.
- Tags e pixels: `public/tracking-demo.js` simula camada de dados, GA4, Meta Pixel e TikTok Pixel.
- Validacao de dados: painel Tag Health e funcao `validateTracking`.
- SQL: consultas em `docs/analytics-queries.sql` para performance, tag health, atribuicao e A/B test.
- Estatistica: `abTestSummary` aplica z-score para comparar conversao entre controle e variante.
- Analise preditiva: `forecastRevenue` calcula tendencia simples de receita.
- Automacao: `npm run report` gera JSON e CSV em `dist-report/`.
- Comunicacao executiva: painel de Insights com recomendacoes para marketing e midia.

## Como apresentar

O repositorio pode ser explicado como um prototipo de central de analytics para clientes de midia, feito para transformar dados de plataformas em recomendacoes de negocio.
