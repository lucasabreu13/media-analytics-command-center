# Media Analytics Command Center

Dashboard em React para demonstrar um fluxo completo de Media Analytics: leitura de performance de campanhas, KPIs, validacao de tags/pixels, teste A/B, tendencia preditiva, SQL e automacao de relatorios.

![Dashboard do projeto](docs/dashboard-screenshot.png)

## Stack

- React + Vite
- Recharts para visualizacao
- Vitest para testes
- JavaScript modular
- GitHub Actions

## O que o projeto cobre

- Analise de Google Ads, Meta Ads, TikTok Ads e Organic.
- KPIs de midia: ROI, CAC, CTR, CPC, investimento, receita e conversoes.
- Painel de Tag Health para validar eventos de GA4, GTM, Meta Pixel, TikTok Pixel e Google Ads.
- A/B test com z-score e lift de conversao.
- Tendencia preditiva simples de receita.
- Export CSV no navegador.
- Automacao via `npm run report`.
- Consultas SQL em `docs/analytics-queries.sql`.

## Como rodar

```bash
npm install
npm run dev
```

## Validacao

```bash
npm run lint
npm test
npm run build
npm run report
```

## Estrutura

```text
src/data/mediaData.js       dados simulados de campanhas, eventos e experimento
src/lib/analytics.js        calculos de KPI, atribuicao, tag health e A/B test
scripts/generate-report.mjs automacao de relatorio JSON/CSV
docs/analytics-queries.sql  consultas SQL para cenarios reais de analytics
docs/skill-map.md           mapa entre a vaga e o projeto
public/tracking-demo.js     exemplo de dataLayer e pixels
```
