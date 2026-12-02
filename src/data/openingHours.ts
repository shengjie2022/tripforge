import type { Attraction } from './types'

export type OpeningHours = NonNullable<Attraction['openingHours']>

/** 只转换没有季节、场馆和节假日歧义的文本；其余留作人工核实。 */
export function parseOpeningHours(value: string): OpeningHours | undefined {
  const primary = /^(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})(?:（([^）]*)）)?$/.exec(value.trim())
  const note = primary?.[3]
  const safeNote = !note || note.split(/[，,]/).every((part) =>
    /^周[一二三四五六日天](?:闭馆|闭园|休馆|休园)$/.test(part.trim()) ||
    /^(?:约\s*)?\d{1,2}:\d{2}\s*停止(?:入场|入馆|入园|检票|售票)$/.test(part.trim()) ||
    /^(?:法定)?节假日(?:除外|照常开放)$/.test(part.trim())
  )
  const match = safeNote ? primary : null
  const weekdaySchedule = /^周([一二三四五六日天])(?:至周([一二三四五六日天])|([一二三四五六日天]))\s+(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/.exec(value.trim())
  const closure = /(?:^|（|，|,)\s*周([一二三四五六日天])(?:闭馆|闭园|休馆|休园)/.exec(value)
  if (!match && !weekdaySchedule && !closure) return undefined
  const valid = (clock: string) => {
    const [h, m] = clock.split(':').map(Number)
    return h >= 0 && h <= 24 && m >= 0 && m < 60 && (h < 24 || m === 0)
  }
  const open = match?.[1] ?? weekdaySchedule?.[4]
  const close = match?.[2] ?? weekdaySchedule?.[5]
  if (open && close && (!valid(open) || !valid(close) || open === close || open === '24:00')) return undefined
  const dayNumber = (name: string) => ['日天', '一', '二', '三', '四', '五', '六']
    .findIndex((names) => names.includes(name))
  const startDay = weekdaySchedule ? dayNumber(weekdaySchedule[1]) : -1
  const endDay = weekdaySchedule?.[2] ? dayNumber(weekdaySchedule[2]) : -1
  const openWeekdays = weekdaySchedule
    ? endDay >= 0
      ? Array.from({ length: 7 }, (_, offset) => (startDay + offset) % 7)
        .slice(0, (endDay - startDay + 7) % 7 + 1)
      : [startDay, dayNumber(weekdaySchedule[3])]
    : undefined
  const weekday = closure?.[1]
  const lastEntry = match && note
    ? /(?:^|[，,])\s*(?:约\s*)?(\d{1,2}:\d{2})\s*停止(?:入场|入馆|入园|检票|售票)/.exec(note)?.[1]
    : undefined
  const closedWeekdays = weekday
    ? [['日', '天'], ['一'], ['二'], ['三'], ['四'], ['五'], ['六']]
      .findIndex((names) => names.includes(weekday))
    : undefined
  return {
    ...(open && close ? { open, close } : {}),
    ...(lastEntry ? { lastEntry } : {}),
    ...(openWeekdays ? { openWeekdays } : {}),
    ...(closedWeekdays === undefined ? {} : { closedWeekdays: [closedWeekdays] }),
  }
}
