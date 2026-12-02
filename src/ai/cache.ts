/**
 * AI 生成的城市素材包缓存
 *
 * 同一座城市生成一次就够了，没必要每次都烧 token。
 * 缓存在浏览器 localStorage里，30 天后过期（票价/开放时间会变）。
 */

import type { CityPack } from '../data/types'

const PREFIX = 'tripforge.ai.pack.v2.'
const OLD_PREFIX = 'tripforge.ai.pack.v1.'
const TTL_DAYS = 30

interface CacheEntry {
  savedAt: number
  pack: CityPack
}

/** localStorage 可以被旧版本或用户手动修改；进入行程引擎前校验必需字段。 */
function validPack(value: unknown, cityName: string): value is CityPack {
  if (!value || typeof value !== 'object') return false
  const pack = value as Partial<CityPack>
  if (!pack.city || pack.city.name !== cityName || pack.city.id !== `ai:${cityName}`) return false
  if (pack.city.countryCode !== 'CN' || pack.city.overseas !== false) return false
  if (!Array.isArray(pack.city.coordinates) || pack.city.coordinates.length !== 2 ||
    !pack.city.coordinates.every(Number.isFinite)) return false
  if (!Array.isArray(pack.city.highlights) || !Array.isArray(pack.city.bestMonths) || !Array.isArray(pack.city.tags)) return false
  if (!Array.isArray(pack.attractions) || !Array.isArray(pack.hotels) || !Array.isArray(pack.transit) || !Array.isArray(pack.foods)) return false
  if (!pack.transit.length) return false
  return pack.attractions.every((a) => a && typeof a.id === 'string' && typeof a.name === 'string' && Array.isArray(a.tags) && Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.hours) && Number.isFinite(a.ticket))
    && pack.hotels.every((h) => h && typeof h.name === 'string' && Array.isArray(h.tags) && Array.isArray(h.near) && Number.isFinite(h.price) && Number.isFinite(h.x) && Number.isFinite(h.y))
    && pack.transit.every((t) => t && typeof t.mode === 'string' && Number.isFinite(t.baseCost) && Number.isFinite(t.speedKmh))
    && pack.foods.every((f) => f && typeof f.name === 'string')
}

function key(cityName: string): string {
  return PREFIX + cityName.trim()
}

export function loadCachedPack(cityName: string): CityPack | null {
  try {
    // v1 由模型自报国家，无法证明国内地点；加载时清除，重新生成会先地理编码。
    localStorage.removeItem(OLD_PREFIX + cityName.trim())
    const raw = localStorage.getItem(key(cityName))
    if (!raw) return null
    const entry = JSON.parse(raw) as CacheEntry
    if (!validPack(entry?.pack, cityName)) {
      localStorage.removeItem(key(cityName))
      return null
    }
    const ageDays = (Date.now() - (entry.savedAt || 0)) / 86400000
    if (ageDays > TTL_DAYS) {
      localStorage.removeItem(key(cityName))
      return null
    }
    return entry.pack
  } catch {
    return null
  }
}

export function saveCachedPack(cityName: string, pack: CityPack) {
  try {
    const entry: CacheEntry = { savedAt: Date.now(), pack }
    localStorage.setItem(key(cityName), JSON.stringify(entry))
  } catch {
    /* 配额不足等场景静默降级 */
  }
}

export function clearCachedPack(cityName: string) {
  try {
    localStorage.removeItem(key(cityName))
    localStorage.removeItem(OLD_PREFIX + cityName.trim())
  } catch {
    /* ignore */
  }
}

/** 列出所有缓存过的城市名 */
export function listCachedCities(): string[] {
  const out: string[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length))
    }
  } catch {
    /* ignore */
  }
  return out
}
