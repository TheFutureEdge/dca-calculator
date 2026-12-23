export interface Input { amount:number; fee?:number; prices:readonly number[] }
export interface Row {
  period: number
  price: number
  bought: number
  units: number
  deposits: number
  averageCost: number
  value: number
  uninvested: number
  total: number
  lump: number
}
export interface Result {
  budget: number
  units: number
  averageCost: number
  value: number
  lump: number
  fees: number
  gain: number
  difference: number
  rows: Row[]
}
export function calculate(input: Input): Result
export function scenarioChanges(current: Result, pinned?: Result): Array<{
  label: string; unit: string; before: number | null; value: number | null; change: number | null
}>
