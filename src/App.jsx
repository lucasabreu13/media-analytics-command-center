import { useMemo, useState } from 'react'
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  Filter,
  LineChart as LineChartIcon,
  Megaphone,
  MousePointerClick,
  PieChart as PieChartIcon,
  RadioTower,
  Search,
  ShieldCheck,
  TrendingUp,
  WalletCards,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { campaigns, dailyPerformance, trackingEvents } from './data/mediaData.js'
import {
  abTestSummary,
  buildExecutiveSummary,
  calculateChannelMix,
  calculateKpis,
  enrichCampaigns,
  filterCampaigns,
  forecastRevenue,
  formatCurrency,
  formatNumber,
  formatPercent,
  validateTracking,
} from './lib/analytics.js'
import './App.css'

const channelColors = {
  'Google Ads': '#2463eb',
  'Meta Ads': '#0f9f6e',
  'TikTok Ads': '#c98513',
  Organic: '#0584a8',
}

const channels = ['all', 'Google Ads', 'Meta Ads', 'TikTok Ads', 'Organic']

function App() {
  const [selectedChannel, setSelectedChannel] = useState('all')
  const [selectedObjective, setSelectedObjective] = useState('all')
  const [generatedAt, setGeneratedAt] = useState(null)

  const filteredCampaigns = useMemo(
    () => filterCampaigns(campaigns, { channel: selectedChannel, objective: selectedObjective }),
    [selectedChannel, selectedObjective],
  )

  const enrichedCampaigns = useMemo(() => enrichCampaigns(filteredCampaigns), [filteredCampaigns])
  const kpis = useMemo(() => calculateKpis(filteredCampaigns), [filteredCampaigns])
  const channelMix = useMemo(() => calculateChannelMix(filteredCampaigns), [filteredCampaigns])
  const tracking = useMemo(() => validateTracking(trackingEvents), [])
  const abTest = useMemo(() => abTestSummary(), [])
  const forecast = useMemo(() => forecastRevenue(dailyPerformance), [])
  const summary = useMemo(
    () => buildExecutiveSummary(filteredCampaigns, tracking, abTest),
    [filteredCampaigns, tracking, abTest],
  )

  const objectives = ['all', ...new Set(campaigns.map((campaign) => campaign.objective))]

  function handleExport() {
    const rows = [
      ['campaign', 'channel', 'objective', 'spend', 'revenue', 'conversions', 'roi', 'cac', 'ctr', 'cpc'],
      ...enrichedCampaigns.map((campaign) => [
        campaign.name,
        campaign.channel,
        campaign.objective,
        campaign.spend,
        campaign.revenue,
        campaign.conversions,
        campaign.roi.toFixed(2),
        campaign.cac.toFixed(2),
        campaign.ctr.toFixed(2),
        campaign.cpc.toFixed(2),
      ]),
    ]

    const csv = rows.map((row) => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'media-analytics-report.csv'
    anchor.click()
    URL.revokeObjectURL(url)
    setGeneratedAt(new Date().toLocaleString('pt-BR'))
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegacao do dashboard">
        <div className="brand">
          <div className="brand-mark">
            <BarChart3 size={22} />
          </div>
          <div>
            <strong>Media Analytics</strong>
            <span>Command Center</span>
          </div>
        </div>

        <nav>
          <a className="nav-item active" href="#overview">
            <Activity size={18} /> Overview
          </a>
          <a className="nav-item" href="#campaigns">
            <Megaphone size={18} /> Campaigns
          </a>
          <a className="nav-item" href="#tracking">
            <RadioTower size={18} /> Tag Health
          </a>
          <a className="nav-item" href="#experiments">
            <ShieldCheck size={18} /> A/B Test
          </a>
        </nav>

        <div className="sidebar-note">
          <span>Stack demonstrada</span>
          <strong>React, SQL, tracking, automacao, estatistica e BI.</strong>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <h1>Media Analytics Command Center</h1>
            <p>Monitoramento de midia paga, organica, pixels, ROI, CAC e insights acionaveis.</p>
          </div>
          <div className="actions">
            <button className="ghost-button" type="button">
              <Search size={17} /> Auditar dados
            </button>
            <button className="primary-button" type="button" onClick={handleExport}>
              <Download size={17} /> Exportar CSV
            </button>
          </div>
        </header>

        <section className="filters" aria-label="Filtros de campanha">
          <div>
            <Filter size={17} />
            <span>Filtros</span>
          </div>
          <label>
            Canal
            <select value={selectedChannel} onChange={(event) => setSelectedChannel(event.target.value)}>
              {channels.map((channel) => (
                <option key={channel} value={channel}>
                  {channel === 'all' ? 'Todos os canais' : channel}
                </option>
              ))}
            </select>
          </label>
          <label>
            Objetivo
            <select value={selectedObjective} onChange={(event) => setSelectedObjective(event.target.value)}>
              {objectives.map((objective) => (
                <option key={objective} value={objective}>
                  {objective === 'all' ? 'Todos os objetivos' : objective}
                </option>
              ))}
            </select>
          </label>
          {generatedAt && <span className="report-status">Relatorio gerado em {generatedAt}</span>}
        </section>

        <section className="kpi-grid" id="overview">
          <KpiCard icon={<WalletCards />} label="Investimento" value={formatCurrency(kpis.spend)} detail="Midia paga + organica" />
          <KpiCard icon={<TrendingUp />} label="ROI" value={`${kpis.roi.toFixed(2)}x`} detail={`${formatCurrency(kpis.revenue)} em receita`} tone="green" />
          <KpiCard icon={<MousePointerClick />} label="CTR" value={formatPercent(kpis.ctr)} detail={`${formatNumber(kpis.clicks)} cliques`} tone="blue" />
          <KpiCard icon={<LineChartIcon />} label="CAC" value={formatCurrency(kpis.cac)} detail={`${formatNumber(kpis.conversions)} conversoes`} tone="amber" />
        </section>

        <section className="dashboard-grid">
          <Panel className="span-8" title="Performance por dia" subtitle="Receita, investimento e tendencia preditiva">
            <div className="chart">
              <ResponsiveContainer width="100%" height={292}>
                <AreaChart data={forecast}>
                  <CartesianGrid stroke="#e6edf5" vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Area type="monotone" dataKey="revenue" stroke="#2463eb" fill="#dbe7ff" strokeWidth={2} isAnimationActive={false} />
                  <Area type="monotone" dataKey="forecast" stroke="#0f9f6e" fill="#d9f7ed" strokeDasharray="5 5" strokeWidth={2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel className="span-4" title="Media mix" subtitle="Participacao por canal no investimento">
            <div className="donut-wrap">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={channelMix} dataKey="spendShare" nameKey="channel" innerRadius={62} outerRadius={90} paddingAngle={3} isAnimationActive={false}>
                    {channelMix.map((item) => (
                      <Cell key={item.channel} fill={channelColors[item.channel]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatPercent(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mix-list">
              {channelMix.map((item) => (
                <div key={item.channel}>
                  <span style={{ background: channelColors[item.channel] }} />
                  <strong>{item.channel}</strong>
                  <em>{formatPercent(item.spendShare)}</em>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="span-8" id="campaigns" title="Campanhas" subtitle="KPIs calculados por campanha">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Campanha</th>
                    <th>Canal</th>
                    <th>ROI</th>
                    <th>CAC</th>
                    <th>CTR</th>
                    <th>CPC</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enrichedCampaigns.map((campaign) => (
                    <tr key={campaign.id}>
                      <td>
                        <strong>{campaign.name}</strong>
                        <span>{campaign.objective}</span>
                      </td>
                      <td>{campaign.channel}</td>
                      <td>{campaign.roi.toFixed(2)}x</td>
                      <td>{formatCurrency(campaign.cac)}</td>
                      <td>{formatPercent(campaign.ctr)}</td>
                      <td>{formatCurrency(campaign.cpc)}</td>
                      <td><StatusPill status={campaign.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel className="span-4" id="tracking" title="Tag Health" subtitle="Validacao de pixels e eventos">
            <div className="health-score">
              <CheckCircle2 size={42} />
              <strong>{tracking.healthScore}%</strong>
              <span>{tracking.validEvents}/{tracking.totalEvents} eventos validos</span>
            </div>
            <div className="tracking-list">
              {tracking.platforms.map((platform) => (
                <div key={platform.name}>
                  <span>{platform.name}</span>
                  <strong className={platform.status}>{platform.statusLabel}</strong>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="span-6" id="experiments" title="A/B Test" subtitle="Teste estatistico para decisao de criativo">
            <div className="experiment-grid">
              <div>
                <span>Controle</span>
                <strong>{formatPercent(abTest.controlRate)}</strong>
                <em>{formatNumber(abTest.control.conversions)} conversoes</em>
              </div>
              <div>
                <span>Variante</span>
                <strong>{formatPercent(abTest.variantRate)}</strong>
                <em>{formatNumber(abTest.variant.conversions)} conversoes</em>
              </div>
              <div className="winner">
                <span>Resultado</span>
                <strong>{abTest.significant ? 'Significativo' : 'Monitorar'}</strong>
                <em>Lift de {formatPercent(abTest.lift)}</em>
              </div>
            </div>
          </Panel>

          <Panel className="span-6" title="Receita por canal" subtitle="Comparativo para otimizacao de verba">
            <ResponsiveContainer width="100%" height={226}>
              <BarChart data={channelMix}>
                <CartesianGrid stroke="#e6edf5" vertical={false} />
                <XAxis dataKey="channel" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  {channelMix.map((item) => (
                    <Cell key={item.channel} fill={channelColors[item.channel]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Panel>

          <Panel className="span-12 insights-panel" title="Insights" subtitle="Resumo executivo para marketing e midia">
            <div className="insight-grid">
              {summary.map((insight) => (
                <article key={insight.title}>
                  <span>{insight.area}</span>
                  <strong>{insight.title}</strong>
                  <p>{insight.description}</p>
                </article>
              ))}
            </div>
          </Panel>
        </section>
      </main>
    </div>
  )
}

function KpiCard({ icon, label, value, detail, tone = 'default' }) {
  return (
    <article className={`kpi-card ${tone}`}>
      <div className="kpi-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  )
}

function Panel({ title, subtitle, children, className = '', id }) {
  return (
    <section id={id} className={`panel ${className}`}>
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <PieChartIcon size={18} />
      </div>
      {children}
    </section>
  )
}

function StatusPill({ status }) {
  const labels = {
    scale: 'Escalar',
    optimize: 'Otimizar',
    watch: 'Monitorar',
  }

  return <span className={`status-pill ${status}`}>{labels[status]}</span>
}

export default App
