/** Compare equal beginning-of-period purchases with investing all available cash at the first price. */
export function calculate({ amount, fee = 0, prices } = {}) {
  // Inputs are amounts in a single currency, fees per order and prices per unit.
  if (!Array.isArray(prices) || prices.length < 2 || prices.length > 600 ||
      Array.from(prices).some(p => !Number.isFinite(p) || p < .000001 || p > 1e9)) {
    throw new RangeError('Enter 2 to 600 prices from 0.000001 to 1 billion, one per period.')
  }
  if (!Number.isFinite(amount) || amount < .01 || amount > 1e8)
    throw new RangeError('Enter a periodic amount between 0.01 and 100 million.')
  if (!Number.isFinite(fee) || fee < 0 || fee >= amount)
    throw new RangeError('The cost per purchase must be zero or more and less than the amount invested.')
  const budget = amount * prices.length
  const lumpUnits = (budget - fee) / prices[0]
  let units = 0
  const rows = prices.map((price, i) => {
    const bought = (amount - fee) / price
    units += bought
    const deposits = (i + 1) * amount
    const value = units * price
    return { period:i + 1, price, bought, units, deposits, averageCost:deposits / units,
      value, uninvested:budget - deposits, total:value + (budget - deposits), lump:lumpUnits * price }
  })
  const { value, lump, averageCost } = rows.at(-1)
  return { budget, units, averageCost, value, lump, fees:fee * prices.length, gain:value - budget,
    difference:value - lump, rows }
}
