export const AI_CITY_PREFIX = 'ai:'

export function parseAICityId(id: string): string | null {
  return id.startsWith(AI_CITY_PREFIX) ? id.slice(AI_CITY_PREFIX.length) : null
}
