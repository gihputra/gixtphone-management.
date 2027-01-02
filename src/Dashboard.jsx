import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './Dashboard.css'

const ICONS = {
  rekap: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  beli: 'M6 2h9l4 4v16H6zM14 2v5h5M12 11v6M9 14h6',
  service: 'M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-3-3z',
  dp: 'M3 6h18v12H3zM3 10h18M7 15h4',
  hp: 'M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2'
}

const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)

const rupiah = value =>
  `${value < 0 ? '-' : ''}Rp${Math.abs(value).toLocaleString('id-ID')}`

const monthKey = date =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

const tanggal = t =>
  t ? new Date(`${String(t).slice(0, 10)}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

// Angka menghitung naik
function Hitung({ nilai }) {
  const [angka, setAngka] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAngka(nilai)
      return
    }
    let i = 0
    const t = setInterval(() => {
      i += 1
      setAngka(Math.round((nilai * i) / 30))
      if (i >= 30) clearInterval(t)
    }, 30)
    return () => clearInterval(t)
  }, [nilai])
  return rupiah(angka)
}

export default function Dashboard({ onOpen }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      supabase.from('bookkeeping').select('*'),
      supabase.from('service_orders').select('service_status')
    ]).then(([units, services]) => {
      if (!active) return
      const failed = units.error || services.error
      if (failed) setError(failed.message)
      else setData({ units: units.data || [], services: services.data || [] })
    }).catch(e => active && setError(e.message))

    return () => { active = false }
  }, [])

  const units = data?.units || []
  const now = new Date()

  // 6 bulan terakhir, bulan ini paling kanan
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    const key = monthKey(date)
    const sold = units.filter(u => !u.is_returned && String(u.sale_date || '').startsWith(key))

    return {
      key,
      label: date.toLocaleDateString('id-ID', { month: 'short' }),
      sold: sold.length,
      profit: sold.reduce((sum, u) => sum + Number(u.sale_price || 0) - Number(u.purchase_price || 0), 0)
    }
  })

  const current = months[5]
  const highest = Math.max(1, ...months.map(m => m.profit))
  const stockUnits = units
    .filter(u => !u.sale_date)
    .sort((a, b) => String(b.purchase_date || '').localeCompare(String(a.purchase_date || '')))
  const capital = stockUnits.reduce((sum, u) => sum + Number(u.purchase_price || 0), 0)
  const pending = (data?.services || []).filter(s => ['Menunggu', 'Proses'].includes(s.service_status)).length
  const monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  const menus = [
    { page: 'bookkeeping', icon: 'rekap', title: 'Rekap Jual Beli', text: 'Data dan profit' },
    { page: 'purchase', icon: 'beli', title: 'Nota Pembelian', text: 'Beli HP dari pelanggan' },
    { page: 'service', icon: 'service', title: 'Nota Service', text: data ? `${pending} belum selesai` : 'Kelola perbaikan' },
    { page: 'dp', icon: 'dp', title: 'Nota DP', text: 'DP dan pencarian unit' }
  ]

  return (
    <div className="dx">
      <section className="dx-hero">
        <div className="dx-wrap dx-top">
          <div className="dx-glass">
            <p>Profit {monthName}</p>
            <h2>{data ? <Hitung nilai={current.profit} /> : '–'}</h2>
            {data ? (
              <>
                <span className="dx-pill dx-green">{current.sold} terjual</span>
                <span className="dx-pill dx-yellow">{stockUnits.length} stok · {rupiah(capital)}</span>
              </>
            ) : (
              <span className="dx-pill dx-yellow">{error ? 'Data tidak tersedia' : 'Memuat...'}</span>
            )}
          </div>

          <div className="dx-glass dx-chart" role="img"
            aria-label={`Profit 6 bulan: ${months.map(m => `${m.label} ${rupiah(m.profit)}`).join(', ')}`}>
            {months.map(m => (
              <div key={m.key} title={rupiah(m.profit)}>
                <i style={{ '--h': `${Math.max(8, (m.profit / highest) * 120)}px` }} />
                <small>{m.label}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="dx-wrap dx-body">
        {error && <p className="dx-error">Gagal memuat ringkasan: {error}</p>}

        <div className="dx-menus">
          {menus.map(m => (
            <button type="button" className={`dx-menu dx-${m.icon}`} key={m.page} onClick={() => onOpen(m.page)}>
              <span className="dx-icon"><Icon name={m.icon} /></span>
              <span>
                <b>{m.title}</b>
                <small>{m.text}</small>
              </span>
            </button>
          ))}
        </div>

        {stockUnits.length > 0 && (
          <>
            <h3>Stok siap jual</h3>
            <div className="dx-stock">
              {stockUnits.slice(0, 6).map(u => (
                <button type="button" className="dx-unit" key={u.id} onClick={() => onOpen('bookkeeping')}>
                  <span className="dx-icon"><Icon name="hp" /></span>
                  <span className="dx-name">
                    <b>{u.name}</b>
                    <small>{[u.color, u.distributor, tanggal(u.purchase_date)].filter(Boolean).join(' · ')}</small>
                  </span>
                  <strong>{rupiah(Number(u.purchase_price || 0))}</strong>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}