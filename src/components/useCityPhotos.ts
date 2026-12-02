import { useEffect, useRef, useState } from 'react'
import { fetchCityPhotos } from '../api/images'
import type { PhotoItem } from '../data/types'

export function useCityPhotos(cityName: string, enName: string, attractionNames: string[]) {
  const key = `${cityName}|${enName}`
  const [result, setResult] = useState<{ key: string; photos: PhotoItem[] }>({ key: '', photos: [] })
  const namesRef = useRef(attractionNames)
  useEffect(() => { namesRef.current = attractionNames }, [attractionNames])

  useEffect(() => {
    let alive = true
    void fetchCityPhotos(cityName, enName, namesRef.current, { max: 6 })
      .then((photos) => { if (alive) setResult({ key, photos }) })
      .catch(() => { if (alive) setResult({ key, photos: [] }) })
    return () => { alive = false }
  }, [key, cityName, enName])

  return { photos: result.key === key ? result.photos : [], loading: result.key !== key }
}
