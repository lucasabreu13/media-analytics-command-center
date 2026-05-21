import { campaigns, experiment } from '../data/mediaData.js'

export function filterCampaigns(items, filters) {
  return items.filter((campaign) => {
    const channelMatch = filters.channel === 'all' || campaign.channel === filters.channel
    const objectiveMatch = filters.objective === 'all' || campaign.objective === filters.objective
    return channelMatch && objectiveMatch
  })
}

export function calculateKpis(items) {
  const totals = items.reduce(
    (acc, campaign) => ({
      spend: acc.spend + campaign.spend,
      impressions: acc.impressions + campaign.impressions,
      clicks: acc.clicks + campaign.clicks,
      conversions: acc.conversions + campaign.conversions,
      revenue: acc.revenue + campaign.revenue,
    }),
    { spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0 },
  )

  return {
    ...totals,
    roi: safeDivide(totals.revenue, totals.spend),
    ctr: safeDivide(totals.clicks, totals.impressions),
    cpc: safeDivide(totals.spend, totals.clicks),
    cac: safeDivide(totals.spend, totals.conversions),
  }
}

export function enrichCampaigns(items) {
  return items.map((campaign) => ({
    ...campaign,
    roi: safeDivide(campaign.revenue, campaign.spend),
    ctr: safeDivide(campaign.clicks, campaign.impressions),
    cpc: safeDivide(campaign.spend, campaign.clicks),
    cac: safeDivide(campaign.spend, campaign.conversions),
  }))
}

export function calculateChannelMix(items = campaigns) {
  const totalSpend = items.reduce((sum, campaign) => sum + campaign.spend, 0)
  const byChannel = new Map()

  for (const campaign of items) {
    const current = byChannel.get(campaign.channel) ?? {
      channel: campaign.channel,
      spend: 0,
      revenue: 0,
      conversions: 0,
      spendShare: 0,
    }

    current.spend += campaign.spend
    current.revenue += campaign.revenue
    current.conversions += campaign.conversions
    byChannel.set(campaign.channel, current)
  }

  return [...byChannel.values()].map((item) => ({
    ...item,
    spendShare: safeDivide(item.spend, totalSpend),
    roi: safeDivide(item.revenue, item.spend),
  }))
}

export function validateTracking(events) {
  const validEvents = events.filter((event) => event.status === 'ok').length
  const platforms = events.map((event) => ({
    name: event.platform,
    status: event.status,
    statusLabel: event.status === 'ok' ? 'OK' : event.status === 'warning' ? 'Revisar' : 'Critico',
  }))

  return {
    totalEvents: events.length,
    validEvents,
    healthScore: Math.round(safeDivide(validEvents, events.length) * 100),
    platforms,
  }
}

export function abTestSummary(test = experiment) {
  const controlRate = safeDivide(test.control.conversions, test.control.sessions)
  const variantRate = safeDivide(test.variant.conversions, test.variant.sessions)
  const pooledRate = safeDivide(
    test.control.conversions + test.variant.conversions,
    test.control.sessions + test.variant.sessions,
  )
  const standardError = Math.sqrt(
    pooledRate * (1 - pooledRate) * (1 / test.control.sessions + 1 / test.variant.sessions),
  )
  const zScore = safeDivide(variantRate - controlRate, standardError)

  return {
    ...test,
    controlRate,
    variantRate,
    lift: safeDivide(variantRate - controlRate, controlRate),
    zScore,
    significant: Math.abs(zScore) >= 1.96,
  }
}

export function forecastRevenue(series) {
  const slope = calculateSlope(series.map((item, index) => ({ x: index + 1, y: item.revenue })))
  const last = series[series.length - 1]
  return series.map((item, index) => ({
    ...item,
    forecast: index === series.length - 1 ? item.revenue : undefined,
    projectedRevenue: item.revenue,
  })).concat([
    { date: '13/05', spend: Math.round(last.spend * 1.02), revenue: undefined, forecast: Math.round(last.revenue + slope) },
    { date: '14/05', spend: Math.round(last.spend * 1.03), revenue: undefined, forecast: Math.round(last.revenue + slope * 2) },
    { date: '15/05', spend: Math.round(last.spend * 1.04), revenue: undefined, forecast: Math.round(last.revenue + slope * 3) },
  ])
}

export function buildExecutiveSummary(items, tracking, abTest) {
  const kpis = calculateKpis(items)
  const topChannel = calculateChannelMix(items).sort((left, right) => right.roi - left.roi)[0]
  const weakestCampaign = enrichCampaigns(items).sort((left, right) => left.roi - right.roi)[0]

  return [
    {
      area: 'Otimizacao de midia',
      title: `${topChannel.channel} lidera em ROI`,
      description: `O canal entrega ${topChannel.roi.toFixed(2)}x de retorno. Recomendacao: realocar verba de campanhas abaixo de 2.5x para este canal com controle diario de CAC.`,
    },
    {
      area: 'Tracking e dados',
      title: `Tag Health em ${tracking.healthScore}%`,
      description: 'Existe alerta no TikTok Pixel por evento sem valor. Recomendacao: corrigir payload de receita antes de usar o dado em atribuicao.',
    },
    {
      area: 'Experimentacao',
      title: `Variante B com lift de ${formatPercent(abTest.lift)}`,
      description: `Resultado ${abTest.significant ? 'estatisticamente significativo' : 'ainda em monitoramento'}. Recomendacao: escalar criativo vencedor e manter teste de audiencia.`,
    },
    {
      area: 'Eficiencia',
      title: `${weakestCampaign.name} precisa de ajuste`,
      description: `Campanha com menor ROI (${weakestCampaign.roi.toFixed(2)}x). Recomendacao: revisar segmentacao, landing page e criativos com CTR ${formatPercent(weakestCampaign.ctr)}.`,
    },
    {
      area: 'Negocio',
      title: `CAC consolidado em ${formatCurrency(kpis.cac)}`,
      description: 'CAC dentro de patamar saudavel para aquisicao, com oportunidade de reduzir custo via retencao e remarketing de alta intencao.',
    },
    {
      area: 'Automacao',
      title: 'Relatorio exportavel e scriptado',
      description: 'O projeto inclui export CSV no navegador e script Node para gerar resumo JSON/CSV, simulando rotina de automacao de relatorios.',
    },
  ]
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR').format(value)
}

export function formatPercent(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)
}

function calculateSlope(points) {
  const n = points.length
  const sumX = points.reduce((sum, point) => sum + point.x, 0)
  const sumY = points.reduce((sum, point) => sum + point.y, 0)
  const sumXY = points.reduce((sum, point) => sum + point.x * point.y, 0)
  const sumXX = points.reduce((sum, point) => sum + point.x * point.x, 0)
  return safeDivide(n * sumXY - sumX * sumY, n * sumXX - sumX * sumX)
}

function safeDivide(numerator, denominator) {
  return denominator === 0 ? 0 : numerator / denominator
}
