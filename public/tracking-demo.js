window.dataLayer = window.dataLayer || []

export function trackMediaEvent(eventName, payload = {}) {
  const event = {
    event: eventName,
    timestamp: new Date().toISOString(),
    page_location: window.location.href,
    ...payload,
  }

  window.dataLayer.push(event)

  if (window.gtag) {
    window.gtag('event', eventName, payload)
  }

  if (window.fbq && eventName === 'purchase') {
    window.fbq('track', 'Purchase', payload)
  }

  if (window.ttq && eventName === 'purchase') {
    window.ttq.track('CompletePayment', payload)
  }

  return event
}
