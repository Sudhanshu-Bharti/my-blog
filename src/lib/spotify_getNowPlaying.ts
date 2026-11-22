import { getAccessToken } from "./spotify_getToken"
import { NOW_PLAYING_ENDPOINT } from "./utils"

export const getNowPlaying = async () => {
  try {
    const tokenResult = await getAccessToken()
    const access_token = tokenResult?.access_token

    if (!access_token) {
      return "Currently Not Playing"
    }

    const response = await fetch(NOW_PLAYING_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    })

    if (response.status === 204 || response.status > 400) {
      return "Currently Not Playing"
    }

    const song = await response.json()
    if (!song || !song.item) {
      return "Currently Not Playing"
    }

    const albumImageUrl = song.item.album?.images?.[0]?.url || ""
    const artist =
      song.item.artists?.map((artist: { name: string }) => artist.name).join(", ") || ""
    const isPlaying = song.is_playing ?? false
    const songUrl = song.item.external_urls?.spotify || ""
    const title = song.item.name || ""
    const timePlayed = song.progress_ms
    const timeTotal = song.item.duration_ms
    const artistUrl = song.item.album?.artists?.[0]?.external_urls?.spotify || ""

    return {
      albumImageUrl,
      artist,
      isPlaying,
      songUrl,
      title,
      timePlayed,
      timeTotal,
      artistUrl,
    }
  } catch {
    return "Currently Not Playing"
  }
}
