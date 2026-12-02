
import { useState } from 'react'
import './App.css'

function App() {
  const [symbol, setSymbol] = useState('XAUUSD')
  const [direction, setDirection] = useState('Buy')
  const [balance, setBalance] = useState('1000')
  const [riskPercent, setRiskPercent] = useState('1')
  const [entry, setEntry] = useState('3600')
  const [stop, setStop] = useState('3595')
  const [rewardRisk, setRewardRisk] = useState('2')

  const contractSize = symbol === 'XAUUSD' ? 100 : 100000
  const minLot = 0.01
  const lotStep = 0.01

  const b = Number(balance)
  const r = Number(riskPercent)
  const e = Number(entry)
  const s = Number(stop)
  const rr = Number(rewardRisk)

  const basicValid =
    balance.trim() !== '' &&
    riskPercent.trim() !== '' &&
    entry.trim() !== '' &&
    stop.trim() !== '' &&
    rewardRisk.trim() !== '' &&
    Number.isFinite(b) &&
    Number.isFinite(r) &&
    Number.isFinite(e) &&
    Number.isFinite(s) &&
    Number.isFinite(rr) &&
    b > 0 &&
    r > 0 &&
    r <= 100 &&
    e > 0 &&
    s > 0 &&
    rr > 0

  const directionValid =
    direction === 'Buy' ? s < e : s > e

  const distance = Math.abs(e - s)
  const riskMoney = b * r / 100

  const rawLot = basicValid && directionValid
    ? riskMoney / (distance * contractSize)
    : 0

  const lot = Math.floor(
    (rawLot + 1e-10) / lotStep
  ) * lotStep

  const roundedLot = Number(lot.toFixed(2))
  const actualRisk = roundedLot * distance * contractSize

  const target = direction === 'Buy'
    ? e + distance * rr
    : e - distance * rr

  const expectedProfit = roundedLot * distance * rr * contractSize

  const money = (value: number) =>
    value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const price = (value: number) =>
    value.toLocaleString('en-US', {
      minimumFractionDigits: symbol === 'EURUSD' ? 5 : 2,
      maximumFractionDigits: symbol === 'EURUSD' ? 5 : 2,
    })

  const distanceFormat = (value: number) =>
    value.toLocaleString('en-US', {
      minimumFractionDigits: symbol === 'EURUSD' ? 5 : 2,
      maximumFractionDigits: symbol === 'EURUSD' ? 5 : 2,
    })

  return (
    <main className="app" dir="ltr">
      <header className="header">
        <div className="logo">FX</div>
        <div>
          <h1>FX Risk Manager</h1>
          <p>Position Size Calculator & Risk Control</p>
        </div>
      </header>

      <section className="panel">
        <h2>1. Trade Details</h2>

        <label>Trading Symbol</label>
        <select value={symbol}
          onChange={e => setSymbol(e.target.value)}>
          <option value="XAUUSD">Gold - XAU/USD</option>
          <option value="EURUSD">Euro - EUR/USD</option>
        </select>

        <label>Trade Direction</label>
        <div className="choices">
          <button
            type="button"
            className={direction === 'Buy' ? 'selected buy' : ''}
            aria-pressed={direction === 'Buy'}
            onClick={() => setDirection('Buy')}
          >
            Buy
          </button>

          <button
            type="button"
            className={direction === 'Sell' ? 'selected sell' : ''}
            aria-pressed={direction === 'Sell'}
            onClick={() => setDirection('Sell')}
          >
            Sell
          </button>
        </div>

        <label>Account Balance (USD)</label>
        <input type="number" min="0" value={balance}
          onChange={e => setBalance(e.target.value)} />

        <label>Risk Percentage (%)</label>
        <input type="number" min="0" max="100" step="any" value={riskPercent}
          onChange={e => setRiskPercent(e.target.value)} />

        <label>Entry Price</label>
        <input type="number" min="0" step="any" value={entry}
          onChange={e => setEntry(e.target.value)} />

        <label>Stop Loss Price</label>
        <input type="number" min="0" step="any" value={stop}
          onChange={e => setStop(e.target.value)} />

        <label>Risk-to-Reward Ratio</label>
        <select value={rewardRisk} onChange={e => setRewardRisk(e.target.value)}>
          <option value="1">1:1</option>
          <option value="2">1:2</option>
          <option value="3">1:3</option>
        </select>
      </section>

      <section className="results">
        <h2>2. Calculation Results</h2>

        {!basicValid && (
          <div className="warning">
            Please enter valid values. Balance, prices, and risk must be greater than zero.
            Risk percentage must not exceed 100%.
          </div>
        )}

        {basicValid && !directionValid && (
          <div className="warning">
            Invalid Stop Loss. For a Buy trade, Stop Loss must be below Entry Price.
            For a Sell trade, Stop Loss must be above Entry Price.
          </div>
        )}

        {basicValid && directionValid && (
          <>
            <div className="result-card highlight">
              <span>Trade Direction</span>
              <strong>{direction}</strong>
            </div>

            <div className="result-card">
              <span>Maximum Allowed Risk</span>
              <strong>${money(riskMoney)}</strong>
            </div>

            <div className="result-card">
              <span>Stop Loss Distance</span>
              <strong>{distanceFormat(distance)}</strong>
            </div>

            <div className="result-card highlight">
              <span>Recommended Position Size</span>
              <strong>{roundedLot.toFixed(2)} Lot</strong>
            </div>

            <div className="result-card">
              <span>Estimated Loss at Suggested Size</span>
              <strong>${money(actualRisk)}</strong>
            </div>

            <div className="result-card">
              <span>Take Profit Price</span>
              <strong>{price(target)}</strong>
            </div>

            <div className="result-card">
              <span>Estimated Profit at Suggested Size</span>
              <strong>${money(expectedProfit)}</strong>
            </div>

            {roundedLot < minLot && (
              <div className="warning">
                The calculated position size is below the minimum lot size of 0.01.
                Do not place this trade at the minimum lot because it would exceed your selected risk.
              </div>
            )}

            {roundedLot >= minLot && (
              <div className="success">
                Position size calculated. Estimated risk is within your selected risk limit.
              </div>
            )}

            <p className="note">
              Calculations are estimates and exclude spread, commission, and slippage.
              Always verify contract specifications with your broker before placing a trade.
            </p>
          </>
        )}
      </section>

      <footer>
        FX Risk Manager | Use a demo account for practice
      </footer>
    </main>
  )
}

export default App
