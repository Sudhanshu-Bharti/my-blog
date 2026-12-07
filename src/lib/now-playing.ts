// Apple Music plays, read from ListenBrainz (public listening history) and looked up on iTunes for the cover and link.
// Neither needs a key, so there is no secret to leak from a static site.

/** Public ListenBrainz username. While empty, "now playing" is left off the page. */
export const LISTENBRAINZ_USER: string = ""

export type Track = { title: string; artist: string; live: boolean }
export type Cover = { image: string; url: string }

/** The newest listen in a ListenBrainz response, or null. */
export const firstTrack = (body: any, live: boolean): Track | null => {
  const m = body?.payload?.listens?.[0]?.track_metadata
  return m?.track_name && m.artist_name ? { title: m.track_name, artist: m.artist_name, live } : null
}

const json = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} from ${url}`)
  return res.json()
}

/** What is playing now, else the last thing played. */
export const getTrack = async (): Promise<Track | null> => {
  const base = `https://api.listenbrainz.org/1/user/${encodeURIComponent(LISTENBRAINZ_USER)}`
  return firstTrack(await json(`${base}/playing-now`), true) ?? firstTrack(await json(`${base}/listens?count=1`), false)
}

export const getCover = async ({ title, artist }: Track): Promise<Cover | null> => {
  const { results } = await json(`https://itunes.apple.com/search?entity=song&limit=1&term=${encodeURIComponent(`${artist} ${title}`)}`)
  return results[0] ? { image: results[0].artworkUrl100, url: results[0].trackViewUrl } : null
}
