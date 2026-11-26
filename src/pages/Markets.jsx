import { useEffect, useRef, useState } from 'react'

const TAPE_SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js'
const TAPE_CONFIG = {
  symbols: [
    { proName: 'FOREXCOM:SPXUSD', description: 'S&P 500' },
    { proName: 'FOREXCOM:NSXUSD', description: 'Nasdaq 100' },
    { proName: 'FX_IDC:USDZAR', description: 'USD/ZAR' },
    { proName: 'FX_IDC:EURUSD', description: 'EUR/USD' },
    { proName: 'OANDA:XAUUSD', description: 'Gold' },
    { proName: 'BITSTAMP:BTCUSD', description: 'Bitcoin' },
  ],
  showSymbolLogo: true,
  colorTheme: 'dark',
  isTransparent: true,
  displayMode: 'adaptive',
  locale: 'en',
}

const CHART_SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'
const CHART_BASE = {
  symbol: 'FOREXCOM:SPXUSD',
  interval: 'D',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  theme: 'dark',
  style: '1',
  locale: 'en',
  backgroundColor: '#04060d',
  gridColor: 'rgba(159, 176, 216, 0.08)',
  allow_symbol_change: true,
  hide_side_toolbar: true,
  calendar: false,
  support_host: 'https://www.tradingview.com',
}

function EmbedWidget({ src, config, className, height }) {
  const ref = useRef(null)

  useEffect(() => {
    const container = ref.current
    container.innerHTML = ''

    const widget = document.createElement('div')
    widget.className = 'tradingview-widget-container__widget'
    container.appendChild(widget)

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = src
    script.async = true
    script.text = JSON.stringify(config)
    container.appendChild(script)

    return () => {
      container.innerHTML = ''
    }
  }, [src, config])

  return (
    <div
      className={`tradingview-widget-container ${className}`}
      ref={ref}
      style={height ? { height } : undefined}
    />
  )
}

export default function Markets() {
  // The chart gets a fixed pixel height, worked out once when the page opens.
  const [chartConfig] = useState(() => ({
    ...CHART_BASE,
    width: '100%',
    height: Math.max(520, window.innerHeight - 380),
  }))

  return (
    <main className="wxpage">
      <div className="grid" />
      <section className="wx-panel wide">
        <p className="label">// Markets</p>
        <EmbedWidget src={TAPE_SRC} config={TAPE_CONFIG} className="tvtape" />

        <p className="label section">// Chart</p>
        <EmbedWidget
          src={CHART_SRC}
          config={chartConfig}
          className="tvbox"
          height={chartConfig.height}
        />

        <p className="muted credit">
          Charts and market data by{' '}
          <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer">
            TradingView
          </a>
        </p>
      </section>
    </main>
  )
}