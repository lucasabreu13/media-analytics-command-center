import { mkdir, writeFile } from 'node:fs/promises'
import { campaigns, trackingEvents } from '../src/data/mediaData.js'
import {
  abTestSummary,
  buildExecutiveSummary,
  calculateChannelMix,
  calculateKpis,
  enrichCampaigns,
  validateTracking,
} from '../src/lib/analytics.js'

const outputDir = new URL('../dist-report/', import.meta.url)
await mkdir(outputDir, { recursive: true })

const tracking = validateTracking(trackingEvents)
const abTest = abTestSummary()
const report = {
  generatedAt: new Date().toISOString(),
  kpis: calculateKpis(campaigns),
  channelMix: calculateChannelMix(campaigns),
  tracking,
  abTest,
  insights: buildExecutiveSummary(campaigns, tracking, abTest),
}

const campaignRows = [
  ['campaign', 'channel', 'objective', 'spend', 'revenue', 'conversions', 'roi', 'cac', 'ctr', 'cpc'],
  ...enrichCampaigns(campaigns).map((campaign) => [
    campaign.name,
    campaign.channel,
    campaign.objective,
    campaign.spend,
    campaign.revenue,
    campaign.conversions,
    campaign.roi.toFixed(2),
    campaign.cac.toFixed(2),
    campaign.ctr.toFixed(4),
    campaign.cpc.toFixed(2),
  ]),
]

await writeFile(new URL('media-summary.json', outputDir), JSON.stringify(report, null, 2), 'utf8')
await writeFile(new URL('campaign-performance.csv', outputDir), campaignRows.map((row) => row.join(',')).join('\n'), 'utf8')

console.log('Relatorios gerados em dist-report/')
