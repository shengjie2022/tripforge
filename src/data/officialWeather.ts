import type { City } from './types'

interface ForecastLink {
  url: string
  source: string
}

// 中国天气网的城市预报页；该网站由中国气象局公共气象服务中心运营。
const CHINA_CITY_CODES: Record<string, string> = {
  beijing: '101010100',
  changsha: '101250101',
  chengdu: '101270101',
  chongqing: '101040100',
  dali: '101290201',
  hangzhou: '101210101',
  lijiang: '101291401',
  qingdao: '101120201',
  xiamen: '101230201',
  xian: '101110101',
}

const OVERSEAS_FORECASTS: Record<string, ForecastLink> = {
  bali: {
    url: 'https://www.bmkg.go.id/cuaca/prakiraan-cuaca/51',
    source: '印尼气象局 · 巴厘岛',
  },
  bangkok: {
    url: 'https://www.weather.com.cn/weather1d/106010100.shtml',
    source: '中国天气网 · 曼谷',
  },
  kyoto: {
    url: 'https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=260000',
    source: '日本气象厅 · 京都府',
  },
  paris: {
    url: 'https://www.weather.com.cn/weather1d/202010100.shtml',
    source: '中国天气网 · 巴黎',
  },
  seoul: {
    url: 'https://www.weather.com.cn/weather1d/102010100.shtml',
    source: '中国天气网 · 首尔',
  },
  singapore: {
    url: 'https://www.weather.com.cn/weather1d/104010100.shtml',
    source: '中国天气网 · 新加坡',
  },
}

export function officialForecastLink(city: City): ForecastLink | null {
  if (city.countryCode === 'CN') {
    const code = CHINA_CITY_CODES[city.id]
    return code
      ? {
          url: `https://www.weather.com.cn/weather1d/${code}.shtml`,
          source: `中国天气网 · ${city.name}`,
        }
      : {
          url: 'https://www.weather.com.cn/forecast/index1.shtml',
          source: '中国天气网 · 查找城市',
        }
  }
  return OVERSEAS_FORECASTS[city.id] ?? null
}
