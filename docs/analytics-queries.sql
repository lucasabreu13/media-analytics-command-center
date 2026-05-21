-- Media Analytics Command Center
-- Exemplos de SQL para consolidar dados de campanhas, eventos e conversoes.

with campaign_daily as (
  select
    date,
    platform,
    campaign_id,
    campaign_name,
    objective,
    sum(spend) as spend,
    sum(impressions) as impressions,
    sum(clicks) as clicks,
    sum(conversions) as conversions,
    sum(revenue) as revenue
  from paid_media.fact_campaign_performance
  where date between current_date - interval '30 days' and current_date
  group by 1, 2, 3, 4, 5
)
select
  platform,
  campaign_name,
  objective,
  spend,
  revenue,
  revenue / nullif(spend, 0) as roi,
  clicks / nullif(impressions, 0) as ctr,
  spend / nullif(clicks, 0) as cpc,
  spend / nullif(conversions, 0) as cac
from campaign_daily
order by roi desc;

-- Validacao de tags/pixels por plataforma.
select
  platform,
  event_name,
  count(*) as events_received,
  count(*) filter (where value is null and event_name in ('purchase', 'conversion')) as missing_value_events,
  max(received_at) as last_seen_at
from analytics.raw_tracking_events
where received_at >= now() - interval '24 hours'
group by 1, 2
order by missing_value_events desc, last_seen_at desc;

-- Atribuicao simples last-click por pedido.
with touchpoints as (
  select
    user_id,
    session_id,
    platform,
    campaign_id,
    event_time,
    row_number() over (partition by user_id order by event_time desc) as touch_order
  from analytics.marketing_touchpoints
  where event_time >= now() - interval '30 days'
)
select
  t.platform,
  t.campaign_id,
  count(distinct o.order_id) as attributed_orders,
  sum(o.revenue) as attributed_revenue
from commerce.orders o
join touchpoints t
  on t.user_id = o.user_id
 and t.event_time <= o.created_at
 and t.touch_order = 1
group by 1, 2
order by attributed_revenue desc;

-- Leitura de experimento A/B.
select
  experiment_name,
  variant,
  count(distinct session_id) as sessions,
  count(distinct case when converted then session_id end) as conversions,
  count(distinct case when converted then session_id end)::decimal
    / nullif(count(distinct session_id), 0) as conversion_rate
from experimentation.fact_ab_tests
where experiment_name = 'creative_checkout_may'
group by 1, 2
order by variant;
