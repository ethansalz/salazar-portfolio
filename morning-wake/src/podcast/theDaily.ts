export const THE_DAILY_FEED_URL = 'https://feeds.simplecast.com/Sl5CSM3S'

export type DailyEpisode = {
  title: string
  audioUrl: string
  pubDate: string
}

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

export function parseLatestDailyEpisode(xml: string): DailyEpisode {
  const itemMatch = xml.match(/<item[\s\S]*?<\/item>/i)
  if (!itemMatch) {
    throw new Error('No episodes found in The Daily feed')
  }
  const item = itemMatch[0]

  const title =
    item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/i)?.[1] ??
    item.match(/<title>(.*?)<\/title>/i)?.[1]
  const enclosure =
    item.match(/<enclosure[^>]*url="([^"]+)"[^>]*>/i)?.[1] ??
    item.match(/<enclosure[^>]*url='([^']+)'[^>]*>/i)?.[1]
  const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/i)?.[1] ?? ''

  if (!title || !enclosure) {
    throw new Error('Latest Daily episode is missing title or audio')
  }

  return {
    title: decodeXml(title.trim()),
    audioUrl: decodeXml(enclosure.trim()),
    pubDate: pubDate.trim(),
  }
}

export async function fetchLatestDailyEpisode(
  fetchImpl: typeof fetch = fetch,
): Promise<DailyEpisode> {
  const response = await fetchImpl(THE_DAILY_FEED_URL, {
    headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
  })
  if (!response.ok) {
    throw new Error(`Feed request failed (${response.status})`)
  }
  const xml = await response.text()
  return parseLatestDailyEpisode(xml)
}
