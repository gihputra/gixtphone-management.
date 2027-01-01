import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './Dashboard.css'

const ICONS = {
  rekap: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  beli: 'M6 2h9l4 4v16H6zM14 2v5h5M12 11v6M9 14h6',
  service: 'M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-3-3z',
  dp: 'M3 6h18v12H3zM3 10h18M7 15h4'
}

const rupiah = value =>
  `${value < 0 ? '-' : ''}Rp${Math.abs(value).toLocaleString('id-ID')}`

const monthKey = date =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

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
  const stock = units.filter(u => !u.sale_date).length
  const pending = (data?.services || []).filter(s => ['Menunggu', 'Proses'].includes(s.service_status)).length

  const menus = [
    { page: 'bookkeeping', icon: 'rekap', title: 'Rekap Jual Beli', text: 'Data dan profit' },
    { page: 'purchase', icon: 'beli', title: 'Nota Pembelian', text: 'Beli HP dari pelanggan' },
    { page: 'service', icon: 'service', title: 'Nota Service', text: data ? `${pending} belum selesai` : 'Kelola perbaikan' },
    { page: 'dp', icon: 'dp', title: 'Nota DP', text: 'DP dan pencarian unit' }
  ]

  return (
    <div className="dx">
      <section className="dx-hero">
        <div className="dx-wrap">
          <div>
            <p>Profit bulan ini</p>
            <h2>{data ? rupiah(current.profit) : '–'}</h2>
            <span className="dx-pill">
              {data ? `${current.sold} unit terjual · ${stock} unit di stok` : error ? 'Data tidak tersedia' : 'Memuat...'}
            </span>
          </div>

          <div className="dx-chart" role="img"
            aria-label={`Profit 6 bulan: ${months.map(m => `${m.label} ${rupiah(m.profit)}`).join(', ')}`}>
            {months.map(m => (
              <div key={m.key} title={rupiah(m.profit)}>
                <i style={{ height: `${Math.max(4, (m.profit / highest) * 116)}px` }} />
                <small>{m.label}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="dx-wrap dx-menus">
        {error && <p className="dx-error">Gagal memuat ringkasan: {error}</p>}

        {menus.map(m => (
          <button type="button" className={`dx-menu dx-${m.icon}`} key={m.page} onClick={() => onOpen(m.page)}>
            <span className="dx-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={ICONS[m.icon]} />
              </svg>
            </span>
            <b>{m.title}</b>
            <small>{m.text}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
