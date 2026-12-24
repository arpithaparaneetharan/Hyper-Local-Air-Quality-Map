
import React, { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'
import './App.css'
function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [summary, setSummary] = useState(null)
const [apiError, setApiError] = useState('')
const [trend, setTrend] = useState([])
const [trendError, setTrendError] = useState('')
const [heatmap, setHeatmap] = useState([])
const [heatmapError, setHeatmapError] = useState('')
const [statistics, setStatistics] = useState(null)
const [statisticsError, setStatisticsError] = useState('')
const [monthlyTrend, setMonthlyTrend] = useState([])
const [monthlyTrendError, setMonthlyTrendError] = useState('')

useEffect(() => {
  fetch('http://127.0.0.1:5000/api/summary')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Unable to fetch air quality data')
      }
      return response.json()
    })
    .then((data) => setSummary(data))
    .catch((error) => setApiError(error.message))
}, [])

useEffect(() => {
  fetch('http://127.0.0.1:5000/api/trend')
    .then(response => {
      if (!response.ok) {
        throw new Error('Unable to fetch trend data')
      }
      return response.json()
    })
    .then(data => {
      const formattedData = data.map(item => ({
        date: item.Date,
        pm25: Number(item['PM2.5 (µg/m³)'].toFixed(2))
      }))
      setTrend(formattedData)
    })
    .catch(error => setTrendError(error.message))
}, [])


useEffect(() => {
  fetch('http://127.0.0.1:5000/api/statistics')
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch statistics')
      }
      return response.json()
    })
    .then(data => {
      setStatistics(data)
      setStatisticsError('')
    })
    .catch(error => setStatisticsError(error.message))
}, [])

useEffect(() => {
  fetch('http://127.0.0.1:5000/api/heatmap')
    .then(response => {
      if (!response.ok) {
        throw new Error('Unable to fetch heatmap data')
      }
      return response.json()
    })
    .then(data => setHeatmap(data))
    .catch(error => setHeatmapError(error.message))
}, [])

useEffect(() => {
  fetch('http://127.0.0.1:5000/api/monthly-trend')
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch monthly trend')
      }
      return response.json()
    })
    .then(data => {
      setMonthlyTrend(
        data.map(item => ({
          month: item.Month,
          pm25: Number(item['PM2.5 (µg/m³)'].toFixed(2))
        }))
      )
    })
    .catch(error => {
      setMonthlyTrendError(error.message)
    })
}, [])
    
const heatmapDates = [...new Set(
  heatmap.map(item => item.Date)
)].sort().slice(-14)

const heatmapHours = Array.from(
  { length: 24 },
  (_, hour) => hour
)

const getHeatmapColor = (value) => {
  if (value === null || value === undefined) return '#edf1f5'
  if (value <= 12) return '#d9f3e5'
  if (value <= 35) return '#f7edb0'
  if (value <= 55) return '#f6c58f'
  if (value <= 150) return '#ee9b91'
  return '#c77dba'
}
  const menu = [
    'Overview',
    'Live Air Quality',
    'Statistical Analysis',
    'Trend Analysis',
    'Data Visualization',
    'Correlation Analysis',
    'Feature Engineering'
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">◉</span>
          <div>
            <h2>AirScope</h2>
            <small>HYPERLOCAL MONITORING</small>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menu.map((item, index) => (
            <button
              key={item}
              className={activePage === item ? 'nav-item active' : 'nav-item'}
              onClick={() => setActivePage(item)}
            >
              <span>{['⌂', '◎', '▦', '↗', '▥', '⌘', '⚙'][index]}</span>
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="status-dot"></span>
          Historical dataset
          <small>Velachery, Chennai</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">AIR QUALITY MONITORING / CHENNAI</p>
            <h1>{activePage}</h1>
          </div>
          <div className="location-tag">📍 Velachery, Chennai</div>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">HYPERLOCAL AIR QUALITY MAP</p>
            <h2>Understand the air you breathe.</h2>
            <p>Explore historical pollution patterns, environmental conditions and PM2.5 forecasting research.</p>
          </div>
          <div className="welcome-icon">🌍</div>
        </section>
{activePage === 'Overview' ? (
  <>
<section className="stats">
  <article className="stat-card">
    <span>LATEST HISTORICAL PM2.5</span>
    <h2>{summary ? `${summary.latest_pm25}` : '--'}</h2>
    <p>µg/m³ · Historical observation</p>
  </article>

  <article className="stat-card">
    <span>6-HOUR FORECAST</span>
    <h2>--</h2>
    <p>Forecast model pending</p>
  </article>

  <article className="stat-card">
    <span>HISTORICAL RECORDS</span>
    <h2>{summary ? summary.total_records.toLocaleString() : '--'}</h2>
    <p>{summary ? summary.valid_readings.toLocaleString() : '--'} valid PM2.5 readings</p>
  </article>

  <article className="stat-card">
    <span>AVERAGE PM2.5</span>
    <h2>{summary ? summary.average_pm25 : '--'}</h2>
    <p>µg/m³ · Historical average</p>
  </article>
</section>

<section className="panel visualization-panel">
  <div className="panel-heading">
    <div>
      <h3>PM2.5 Historical Trend</h3>
      <p>Daily average pollution · Last 30 available dates</p>
    </div>
    <span className="tag">HISTORICAL DATA</span>
  </div>

  {trendError ? (
    <p>{trendError}</p>
  ) : trend.length === 0 ? (
    <p>Loading trend data...</p>
  ) : (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={trend}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10 }}
          interval="preserveStartEnd"
        />
        <YAxis
          label={{
            value: 'PM2.5 (µg/m³)',
            angle: -90,
            position: 'insideLeft'
          }}
        />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="pm25"
          stroke="#2586d8"
          strokeWidth={3}
          dot={false}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )}
</section>

<section className="panel visualization-panel">
  <div className="panel-heading">
    <div>
      <h3>PM2.5 Pollution Heatmap</h3>
      <p>Daily pollution intensity by hour</p>
    </div>
    <span className="tag">HISTORICAL DATA</span>
  </div>

  {heatmapError ? (
  <p>{heatmapError}</p>
) : heatmap.length === 0 ? (
  <p>Loading heatmap data...</p>
) : (
  <div className="heatmap-container">
    <div className="heatmap-grid">
      <div className="heatmap-date-label">DATE</div>

      {heatmapHours.map(hour => (
        <div className="heatmap-hour" key={hour}>
          {hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}
        </div>
      ))}

      {heatmapDates.map(date => (
        <React.Fragment key={date}>
          <div className="heatmap-date-label">
            {date.slice(5)}
          </div>

          {heatmapHours.map(hour => {
            const reading = heatmap.find(item =>
              item.Date === date &&
              Number(item.Hour) === hour
            )

            const value = reading
              ? Number(reading['PM2.5 (µg/m³)'])
              : null

            return (
              <div
                key={`${date}-${hour}`}
                className="heatmap-cell"
                style={{
                  backgroundColor: getHeatmapColor(value)
                }}
                title={
                  value !== null
                    ? `${date} ${String(hour).padStart(2, '0')}:00 — ${value.toFixed(2)} µg/m³`
                    : `${date} ${hour}:00 — No data`
                }
              />
            )
          })}
        </React.Fragment>
      ))}
    </div>

    <div className="heatmap-legend">
      <span>Lower</span>
      <span style={{ background: '#d9f3e5' }} />
      <span style={{ background: '#f7edb0' }} />
      <span style={{ background: '#f6c58f' }} />
      <span style={{ background: '#ee9b91' }} />
      <span style={{ background: '#c77dba' }} />
      <span>Higher PM2.5 (µg/m³)</span>
    </div>
  </div>
)}
</section>
        <section className="content-grid">
          <article className="panel map-panel">
            <div className="panel-heading">
              <div>
                <h3>Air Quality Map</h3>
                <p>Velachery monitoring area</p>
              </div>
              <span className="tag">MAP PREVIEW</span>
            </div>
            <div className="map-placeholder">
              <div className="map-road road-one"></div>
              <div className="map-road road-two"></div>
              <div className="map-road road-three"></div>
              <div className="map-pin">📍</div>
              <div className="map-label">VELACHERY</div>
              <p>Interactive map integration coming soon</p>
            </div>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <div>
                <h3>Project Analytics</h3>
                <p>Explore your EDA results</p>
              </div>
            </div>
            <div className="analytics-list">
              {menu.slice(2).map((item, index) => (
                <button key={item} onClick={() => setActivePage(item)}>
                  <span className="analytics-number">0{index + 1}</span>
                  <span>{item}</span>
                  <span className="arrow">→</span>
                </button>
              ))}
            </div>
                    </article>
        </section>
      </>
) : activePage === 'Statistical Analysis' ? (
  <div className="statistics-page">

    {statisticsError ? (
      <p className="error-message">{statisticsError}</p>
    ) : !statistics ? (
      <p>Loading statistical analysis...</p>
    ) : (
      <>
        <section className="stats">
          <article className="stat-card">
            <span>TOTAL READINGS</span>
            <h2>{statistics.count.toLocaleString()}</h2>
            <p>Valid PM2.5 observations</p>
          </article>

          <article className="stat-card">
            <span>MEAN PM2.5</span>
            <h2>{statistics.mean}</h2>
            <p>µg/m³ · Average</p>
          </article>

          <article className="stat-card">
            <span>MEDIAN PM2.5</span>
            <h2>{statistics.median}</h2>
            <p>µg/m³ · Middle value</p>
          </article>

          <article className="stat-card">
            <span>MAXIMUM PM2.5</span>
            <h2>{statistics.max}</h2>
            <p>µg/m³ · Highest reading</p>
          </article>
        </section>

        <section className="panel visualization-panel">
          <div className="panel-heading">
            <div>
              <h3>PM2.5 Category Distribution</h3>
              <p>Distribution of historical pollution readings</p>
            </div>
            <span className="tag">STATISTICAL ANALYSIS</span>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={statistics.categories}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#2586d8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="panel visualization-panel">
          <div className="panel-heading">
            <div>
              <h3>Top 10 PM2.5 Pollution Events</h3>
              <p>Highest recorded pollution readings</p>
            </div>
            <span className="tag">PEAK EVENTS</span>
          </div>

          <div className="events-table-wrapper">
            <table className="events-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Timestamp</th>
                  <th>PM2.5 (µg/m³)</th>
                </tr>
              </thead>
              <tbody>
                {statistics.top_events.map((event, index) => (
                  <tr key={`${event.timestamp}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{event.timestamp}</td>
                    <td>{event.pm25}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>
    )}
  </div>
) : activePage === 'Trend Analysis' ? (
  <div className="statistics-page">

    <section className="panel visualization-panel">
      <div className="panel-heading">
        <div>
          <h3>PM2.5 Historical Trend Analysis</h3>
          <p>Daily average pollution levels in Velachery, Chennai</p>
        </div>
        <span className="tag">TREND ANALYSIS</span>
      </div>

      {trendError ? (
        <p>{trendError}</p>
      ) : trend.length === 0 ? (
        <p>Loading trend data...</p>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis
              label={{
                value: 'PM2.5 (µg/m³)',
                angle: -90,
                position: 'insideLeft'
              }}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="pm25"
              stroke="#2586d8"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>

    <section className="stats">
      <article className="stat-card">
        <span>DATA POINTS</span>
        <h2>{trend.length}</h2>
        <p>Available daily averages</p>
      </article>

      <article className="stat-card">
        <span>HIGHEST DAILY AVERAGE</span>
        <h2>
          {trend.length
            ? Math.max(...trend.map(item => item.pm25)).toFixed(2)
            : '--'}
        </h2>
        <p>µg/m³</p>
      </article>

      <article className="stat-card">
        <span>LOWEST DAILY AVERAGE</span>
        <h2>
          {trend.length
            ? Math.min(...trend.map(item => item.pm25)).toFixed(2)
            : '--'}
        </h2>
        <p>µg/m³</p>
      </article>
    </section>

  </div>

) : activePage === 'Data Visualization' ? (
  <div className="statistics-page">

    <section className="panel visualization-panel">
      <div className="panel-heading">
        <div>
          <h3>Daily PM2.5 Visualization</h3>
          <p>Historical daily average pollution levels</p>
        </div>
        <span className="tag">DAILY DATA</span>
      </div>

      {trend.length === 0 ? (
        <p>Loading visualization...</p>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="pm25" fill="#2586d8" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>

    <section className="panel visualization-panel">
      <div className="panel-heading">
        <div>
          <h3>Hourly PM2.5 Distribution</h3>
          <p>Average pollution level for each hour</p>
        </div>
        <span className="tag">HOURLY DATA</span>
      </div>

      {heatmap.length === 0 ? (
        <p>Loading hourly data...</p>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={heatmapHours.map(hour => {
              const readings = heatmap.filter(
                item => Number(item.Hour) === hour
              )

              const average = readings.length
                ? readings.reduce(
                    (sum, item) =>
                      sum + Number(item['PM2.5 (µg/m³)']),
                    0
                  ) / readings.length
                : 0

              return {
                hour: `${String(hour).padStart(2, '0')}:00`,
                pm25: Number(average.toFixed(2))
              }
            })}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="pm25" fill="#20a58a" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
    <section className="panel visualization-panel">
  <div className="panel-heading">
    <div>
      <h3>PM2.5 Category Distribution</h3>
      <p>Percentage of readings in each pollution category</p>
    </div>
    <span className="tag">CATEGORY ANALYSIS</span>
  </div>

  {!statistics ? (
    <p>Loading category data...</p>
  ) : (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie
          data={statistics.categories}
          dataKey="count"
          nameKey="category"
          cx="50%"
          cy="50%"
          innerRadius={75}
          outerRadius={115}
          paddingAngle={3}
        >
          {statistics.categories.map((entry, index) => (
            <Cell
              key={entry.category}
              fill={[
                '#36a878',
                '#83bd65',
                '#e5c84b',
                '#ef9849',
                '#e66c61',
                '#a65a9e'
              ][index]}
            />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )}
</section>
<section className="panel visualization-panel">
  <div className="panel-heading">
    <div>
      <h3>PM2.5 Statistical Box Plot</h3>
      <p>Distribution and spread of historical pollution readings</p>
    </div>
    <span className="tag">STATISTICAL DISTRIBUTION</span>
  </div>

  {!statistics ? (
    <p>Loading statistical data...</p>
  ) : (
    <div style={{ padding: '30px 20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '25px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <span>Minimum: {statistics.min} µg/m³</span>
        <span>Q1: {statistics.q1} µg/m³</span>
        <span>Median: {statistics.median} µg/m³</span>
        <span>Q3: {statistics.q3} µg/m³</span>
        <span>Maximum: {statistics.max} µg/m³</span>
      </div>

      <div style={{
        position: 'relative',
        height: '90px',
        margin: '20px 0'
      }}>
        <div style={{
          position: 'absolute',
          left: '0%',
          right: '0%',
          top: '40px',
          height: '3px',
          background: '#9aa9b8'
        }} />

        <div style={{
          position: 'absolute',
          left: `${statistics.q1 / statistics.max * 100}%`,
          width: `${(statistics.q3 - statistics.q1) / statistics.max * 100}%`,
          top: '20px',
          height: '40px',
          background: '#b9dafa',
          border: '2px solid #2586d8',
          borderRadius: '5px'
        }} />

        <div style={{
          position: 'absolute',
          left: `${statistics.median / statistics.max * 100}%`,
          top: '17px',
          height: '46px',
          borderLeft: '3px solid #174f85'
        }} />

        <div style={{
          position: 'absolute',
          left: '0%',
          top: '28px',
          height: '24px',
          borderLeft: '3px solid #2586d8'
        }} />

        <div style={{
          position: 'absolute',
          right: '0%',
          top: '28px',
          height: '24px',
          borderLeft: '3px solid #2586d8'
        }} />
      </div>

      <p style={{ textAlign: 'center', color: '#64748b' }}>
        PM2.5 concentration (µg/m³)
      </p>
    </div>
  )}
</section>
<section className="panel visualization-panel">
  <div className="panel-heading">
    <div>
      <h3>Monthly PM2.5 Trend</h3>
      <p>Average PM2.5 concentration across each month</p>
    </div>
    <span className="tag">MONTHLY ANALYSIS</span>
  </div>

  {monthlyTrendError ? (
    <p>{monthlyTrendError}</p>
  ) : monthlyTrend.length === 0 ? (
    <p>Loading monthly data...</p>
  ) : (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={monthlyTrend}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="pm25" fill="#2586d8" />
      </BarChart>
    </ResponsiveContainer>
  )}
</section>
  </div>
) : (
  <section className="panel page-content">

    <div className="panel-heading">
      <div>
        <h2>{activePage}</h2>
        <p>Explore your air quality research and analysis.</p>
      </div>
      <span className="tag">AIR QUALITY ANALYSIS</span>
    </div>

    <div className="page-placeholder">
      <h3>{activePage}</h3>
      <p>This analysis page is ready for integration.</p>
    </div>
  </section>
)}

        
        <footer>
          HyperLocal Air Quality Map · Velachery, Chennai
          <span>Historical data dashboard · 2026</span>
        </footer>
      </main>
    </div>
  )
}

export default App
