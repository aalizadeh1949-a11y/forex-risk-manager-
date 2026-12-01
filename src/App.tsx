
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

  const actualRisk = lot * distance * contractSize
  const minimumLotRisk = minLot * distance * contractSize

  const target = direction === 'Buy'
    ? e + distance * rr
    : e - distance * rr

  const expectedProfit = lot * distance * rr * contractSize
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
    <main className="app" dir="rtl">
      <header className="header">
        <div className="logo">FX</div>
        <div>
          <h1>مدیریت ریسک فارکس</h1>
          <p>محاسبه حجم معامله و کنترل سرمایه</p>
        </div>
      </header>

      <section className="panel">
        <h2>۱. مشخصات معامله</h2>

        <label>نماد معاملاتی</label>
        <select value={symbol}
          onChange={e => setSymbol(e.target.value)}>
          <option value="XAUUSD">طلا - XAU/USD</option>
          <option value="EURUSD">یورو - EUR/USD</option>
        </select>

        <label>جهت معامله</label>
        <div className="choices">
          <button
            type="button"
            className={direction === 'Buy' ? 'selected buy' : ''}
            aria-pressed={direction === 'Buy'}
            onClick={() => setDirection('Buy')}
          >
            خرید (Buy)
          </button>

          <button
            type="button"
            className={direction === 'Sell' ? 'selected sell' : ''}
            aria-pressed={direction === 'Sell'}
            onClick={() => setDirection('Sell')}
          >
            فروش (Sell)
          </button>
        </div>

        <label>موجودی حساب (USD)</label>
        <input type="number" value={balance}
          onChange={e => setBalance(e.target.value)} />

        <label>درصد ریسک معامله (%)</label>
        <input type="number" step="any" value={riskPercent}
          onChange={e => setRiskPercent(e.target.value)} />

        <label>قیمت ورود</label>
        <input type="number" step="any" value={entry}
          onChange={e => setEntry(e.target.value)} />

        <label>قیمت حد ضرر (Stop Loss)</label>
        <input type="number" step="any" value={stop}
          onChange={e => setStop(e.target.value)} />

        <label>نسبت سود به زیان</label>
        <select value={rewardRisk}
          onChange={e => setRewardRisk(e.target.value)}>
          <option value="1">۱ به ۱</option>
          <option value="2">۱ به ۲</option>
          <option value="3">۱ به ۳</option>
        </select>
      </section>

      <section className="results">
        <h2>۲. نتایج محاسبات</h2>

        {!basicValid && (
          <div className="warning">
            لطفاً تمام اطلاعات را با مقادیر معتبر وارد کنید.
          </div>
        )}

        {basicValid && !directionValid && (
          <div className="warning">
            جهت حد ضرر اشتباه است.
            {direction === 'Buy'
              ? ' در معامله خرید، حد ضرر باید پایین‌تر از قیمت ورود باشد.'
              : ' در معامله فروش، حد ضرر باید بالاتر از قیمت ورود باشد.'}
          </div>
        )}

        {basicValid && directionValid && (
          <>
            <div className="result-card highlight"
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span>جهت معامله</span>
              <strong>
                {direction === 'Buy' ? 'خرید (Buy)' : 'فروش (Sell)'}
              </strong>
            </div>

            <div className="result-card">
              <span>مبلغ ریسک مجاز</span>
              <strong>${money(riskMoney)}</strong>
            </div>

            <div className="result-card">
              <span>فاصله حد ضرر</span>
              <strong>{distanceFormat(distance)}</strong>
            </div>

            <div className="result-card highlight">
              <span>حجم پیشنهادی معامله</span>
              <strong>{lot.toFixed(2)} Lot</strong>
            </div>

            <div className="result-card">
              <span>زیان احتمالی با حجم پیشنهادی</span>
              <strong>${money(actualRisk)}</strong>
            </div>

            <div className="result-card">
              <span>قیمت حد سود</span>
              <strong>{price(target)}</strong>
            </div>

            <div className="result-card">
              <span>سود احتمالی با حجم پیشنهادی</span>
              <strong>${money(expectedProfit)}</strong>
            </div>

            {lot < minLot && (
              <div className="warning">
                معامله با این شرایط مجاز نیست.
                حجم محاسبه‌شده کمتر از حداقل لات ۰٫۰۱ است.
                ریسک حداقل لات برابر ${money(minimumLotRisk)} است،
                در حالی که ریسک مجاز شما ${money(riskMoney)} است.
                حداقل لات را به اجبار انتخاب نکنید.
              </div>
            )}

            {lot >= minLot && (
              <div className="success">
                حجم معامله در محدوده ریسک انتخاب‌شده است.
              </div>
            )}

            <p className="note">
              محاسبات بدون احتساب کمیسیون، اسپرد و لغزش قیمت است.
              مشخصات قرارداد و حداقل حجم باید با بروکر تطبیق داده شود.
            </p>
          </>
        )}
      </section>

      <footer>
        ابزار آموزشی مدیریت ریسک | نسخه آزمایشی ۲
      </footer>
    </main>
  )
}

export default App
