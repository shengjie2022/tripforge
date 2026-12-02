import { useEffect, useState } from 'react'
import { fetchWeather, type WeatherInfo } from '../api/weather'
import type { DailyWeather } from '../data/types'

/** Return weather only when it matches the currently selected trip. */
export function useWeather(
  lat: number | undefined,
  lng: number | undefined,
  month: number,
  startDate: string | undefined,
  days: number
): { info: WeatherInfo | null; daily: DailyWeather[]; loading: boolean } {
  const key = `${lat ?? ''},${lng ?? ''},${month},${startDate ?? ''},${days}`
  const [state, setState] = useState<{ key: string; info: WeatherInfo | null; daily: DailyWeather[] }>({
    key: '', info: null, daily: [],
  })
  const hasCoordinates = lat !== undefined && lng !== undefined && Number.isFinite(lat) && Number.isFinite(lng)

  useEffect(() => {
    if (!hasCoordinates || lat === undefined || lng === undefined) return
    let alive = true
    void fetchWeather([lat, lng], month, startDate, days)
      .then((result) => {
        if (alive) setState({ key, info: result, daily: result?.daily ?? [] })
      })
      .catch(() => {
        if (alive) setState({ key, info: null, daily: [] })
      })
    return () => { alive = false }
  }, [lat, lng, month, startDate, days, key, hasCoordinates])

  const current = hasCoordinates && state.key === key
  return { info: current ? state.info : null, daily: current ? state.daily : [], loading: hasCoordinates && !current }
}
