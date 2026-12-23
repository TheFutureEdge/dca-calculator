# DCA calculator

Compare regular purchases with investing the same budget upfront. Enter a price for each purchase to see what you would own and what it would cost.

[Use the calculator on iPulse AI](https://ipulseai.com/tools/dca-calculator) or [download the offline version](https://github.com/TheFutureEdge/dca-calculator/releases/latest/download/demo.html).
Save `demo.html` and open it in a browser. The example, model, chart and table run locally. No account, data feed, tracking or server is required. Keep exports private.

## Compare two scenarios

Select **Pin these results** and edit your assumptions. Change the purchase schedule or fee to see what it costs to invest in stages.
The comparison stays in memory until you clear it or leave the calculator.
The download still describes the current plan. The module also exports
`scenarioChanges(current, pinned)` for comparing two calculation results.
It returns the value, the previous figure and the signed change. A missing
checkpoint has no numeric change. Dollar amounts use dollars even when
the underlying model represents a value in cents.

## How does the purchase price affect the result?

Invest $500 at each of $100, $80 and $120. You buy 5, 6.25 and 4.1667 units. At the last price, those units are worth $1,850. Investing all $1,500 at $100 gives you 15 units worth $1,800. A different price path can reverse the outcome.

Divide each payment after its order cost by that period’s price. Add the units and multiply by the last price. Average cost includes fees. The chart counts unused cash at face value and assumes the whole budget was available on day one. For someone investing a paycheck as it arrives, the upfront comparison may be unavailable.

Each price represents one equally spaced purchase, including the last one. Fractional units are allowed. The example uses fictional prices, excludes dividends, spreads, tax and interest on cash, and makes no prediction about future prices.

See the [Investor.gov glossary](https://www.investor.gov/introduction-investing/investing-basics/glossary/dollar-cost-averaging) for background. This model provides educational scenarios. It does not select investments, estimate their suitability or place orders.

## Use the module

Download the [release archive](https://github.com/TheFutureEdge/dca-calculator/releases/latest) or clone this repository. Import the local ES module in Node or a modern browser. It includes TypeScript declarations and has no dependencies.

```js
import { calculate } from './index.js'

const result = calculate({ amount: 500, prices: [100, 80, 120], fee: 0 })
console.table(result.rows)
```

Use 2 to 600 positive prices from 0.000001 to 1 billion. Invest 0.01 to 100 million per purchase. The order fee defaults to zero and must be lower than each contribution. Each row reports the balance after buying. The upfront purchase incurs one fee. Both paths end at the final observed price.

The module returns numeric results in the input currency. The demo labels amounts in USD. Invalid numeric input raises a `RangeError`. Keep full precision for subsequent calculations. Only display values are formatted.

## Embed and test

Load `widget.css`, then insert the fixed template returned by `renderCalculator()` from `widget.js` inside an empty container. Call `mountCalculator(container)` after the document loads. Call the returned cleanup function before removing it. The widget reads numeric input locally. The exported CSV is a snapshot of the calculated schedule.

Run `npm run build` after editing the model, widget, styles or template. Run `npm test` on Node 24 to verify the calculations and check that the offline build is reproducible. Use `npm pack` to create a local package. No registry publishing step is required.

Contributions are welcome with a reproducible example and a test. See [security guidance](SECURITY.md) before reporting a problem.

MIT licensed by Future Edge Group FZE.

## Display precision

Monetary results and exported dollar amounts use at most two decimal places. The model retains calculation precision internally.
