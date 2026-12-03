import { luckyNumber, pickRandom } from './test'

export const fruits = ['apple', 'kiwi', 'mango'] as const

export const randomFruit = pickRandom(fruits) ?? `fruit #${luckyNumber}`
