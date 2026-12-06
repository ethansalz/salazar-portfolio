import { describe, expect, it } from 'vitest'
import { parseLatestDailyEpisode } from './theDaily'

const FIXTURE = `<?xml version="1.0"?>
<rss><channel>
  <item>
    <title><![CDATA[The Daily: Morning Test]]></title>
    <pubDate>Sun, 6 Dec 2026 11:00:00 +0000</pubDate>
    <enclosure length="100" type="audio/mpeg" url="https://example.com/daily.mp3?x=1&amp;y=2"/>
  </item>
  <item>
    <title>Older Episode</title>
    <enclosure url="https://example.com/old.mp3" type="audio/mpeg" length="1"/>
  </item>
</channel></rss>`

describe('parseLatestDailyEpisode', () => {
  it('reads the first item title and enclosure URL', () => {
    const episode = parseLatestDailyEpisode(FIXTURE)
    expect(episode.title).toBe('The Daily: Morning Test')
    expect(episode.audioUrl).toBe('https://example.com/daily.mp3?x=1&y=2')
    expect(episode.pubDate).toContain('2026')
  })

  it('throws when feed has no items', () => {
    expect(() => parseLatestDailyEpisode('<rss><channel></channel></rss>')).toThrow(
      /No episodes/,
    )
  })
})
