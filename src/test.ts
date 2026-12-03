export const test: string = 'banana'

export const luckyNumber = 42

export function pickRandom<T>(items: readonly T[]): T | undefined {
  return items[Math.floor(Math.random() * items.length)]
}
