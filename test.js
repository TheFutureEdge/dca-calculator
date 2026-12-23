import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate } from './index.js'
import { renderCalculator, reportCsv } from './widget.js'
const close = (x,y) => assert.ok(Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(y)), x+' vs '+y)

test('matches fractional purchases, fee-inclusive cost and the upfront comparison',()=>{
  const result=calculate({amount:500,prices:[100,80,120]})
  close(result.value,1850)
  close(result.lump,1800)
  close(result.averageCost,1500/(5+6.25+500/120))
  close(result.rows[0].total,1500)
  close(result.rows[1].uninvested,500)
  close(result.difference,50)
})
test('pays per order and only once for lump sum',()=>{
  const r=calculate({amount:100,prices:[20,20,20],fee:2})
  close(r.fees,6)
  close(r.value,294)
  close(r.lump,298)
  close(r.averageCost,300/14.7)
})
test('price path matters even with the same endpoints',()=>{
  const run=price=>calculate({amount:120,prices:[10,price,10]})
  assert.ok(run(8).difference>0)
  assert.ok(run(12).difference<0)
  close(run(10).gain,0)
})
test('conserves cash and units over the maximum schedule',()=>{
  const r=calculate({amount:10.25,fee:.01,prices:Array.from({length:600},(_,i)=>i+1)})
  let units=0
  for(const x of r.rows){
    units+=x.bought
    close(x.deposits+x.uninvested,r.budget)
    close(x.value,x.price*units)
    close(x.total,x.value+x.uninvested)
  }
})
test('rejects missing, sparse, negative, unbounded or malformed inputs',()=>{
  for(const prices of [null,[],[1],new Array(2),[0,1],[1,-1],['2',2],[1,Infinity],Array(601).fill(1)])
    assert.throws(()=>calculate({amount:100,prices}),RangeError)
  for(const fee of [-1,100,Infinity,NaN]) assert.throws(()=>calculate({fee,amount:100,prices:[10,10]}),RangeError)
})

test('renders a deterministic example with no remote resources',()=>{
  const html=renderCalculator()
  assert.equal(html,renderCalculator())
  assert.match(html,/<table>/)
  assert.match(html,/Download CSV/)
  assert.doesNotMatch(html,/NaN|Infinity|undefined|https?:|<script/)
})
test('rejects an empty request',()=>assert.throws(()=>calculate(),RangeError))
import { scenarioChanges } from './index.js'
test('compare raw model results with a pinned scenario without changing either', () => {
  const current = calculate({amount:500,prices:[100,80,120]})
  const original = JSON.stringify(current)
  assert.equal(scenarioChanges(current).length, 4)
  for (const r of scenarioChanges(current)) {
    assert.equal(r.change, null)
    assert.ok(r.value === null || Number.isFinite(r.value))
  }
  for (const r of scenarioChanges(current, current)) assert.equal(r.change, r.value === null ? null : 0)
  assert.equal(JSON.stringify(current), original)
})

test('reports only money in cents and retains non-monetary quantities', () => {
  const plan = calculate({amount:173.25, fee:0.25, prices:[17.1357,23.17,21.15]})
  const [header, ...rows] = reportCsv(plan).split('\r\n').map(line => line.split(','))
  assert.equal(rows.length, plan.rows.length)
  rows.forEach((row, i) => row.forEach((cell, j) => {
    if (['period', 'units', 'bought'].includes(header[j])) assert.equal(Number(cell), plan.rows[i][header[j]])
    else assert.match(cell, /^-?\d+\.\d{2}$/)
  }))
  assert.doesNotMatch(renderCalculator(), /\$[\d,]+\.\d{3}/)
})
