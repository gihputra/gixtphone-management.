import { useEffect, useState } from 'react'
import './NotaService.css'
import './NotaDp.css'
import './RekapDesain.css'

const rupiah = (n) => {
  const angka = Number(n || 0)
  return `${angka < 0 ? '-' : ''}Rp${Math.abs(angka).toLocaleString('id-ID')}`
}

const tanggal = (t) =>
  t
    ? new Date(`${String(t).slice(0, 10)}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric'
      })
    : '-'

const namaBulan = (b) =>
  new Date(`${b}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

const TAHAP = ['Dibeli', 'Ready Stok', 'Terjual']

const IKON = {
  kembali: 'M19 12H5M11 6l-6 6 6 6',
  tambah: 'M12 5v14M5 12h14',
  panah: 'M5 12h14M13 6l6 6-6 6',
  hp: 'M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2',
  cek: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',
  box: 'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
  naik: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  rekap: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4',
  hapus: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'
}

function Ikon({ nama, size = 22, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={IKON[nama]} />
    </svg>
  )
}

// Angka menghitung naik
function Hitung({ nilai, format = String }) {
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
    }, 35)
    return () => clearInterval(t)
  }, [nilai])
  return format(angka)
}

export default function RekapDesain({
  monthlyBookkeepingData = [],
  filteredBookkeeping = [],
  paginatedBookkeeping = [],
  loadingBookkeeping,
  bookkeepingMonth,
  setBookkeepingMonth,
  monthOptions = [],
  bookkeepingSearch,
  setBookkeepingSearch,
  bookkeepingFilter,
  setBookkeepingFilter,
  setBookkeepingPage,
  getMonthlyUnitStatus,
  getSalesInSelectedMonth,
  monthStart,
  monthEnd,
  onBack,
  onAdd,
  onDetail,
  onEdit,
  onDelete
}) {
  const stok = monthlyBookkeepingData.filter(
    (item) => getMonthlyUnitStatus(item).inStockAtMonthEnd
  )
  const terjual = monthlyBookkeepingData.filter(
    (item) =>
      !getMonthlyUnitStatus(item).inStockAtMonthEnd &&
      getSalesInSelectedMonth(item).length > 0
  )
  const modalStok = stok.reduce((s, item) => s + Number(item.purchase_price || 0), 0)

  // Profit: penjualan aktif (tidak diretur) pada bulan terpilih
  const dijualBulanIni = monthlyBookkeepingData.filter((item) => {
    const t = String(item.sale_date || '').slice(0, 10)
    return !item.is_returned && t >= monthStart && t <= monthEnd
  })
  const jumlah = (hitung) => dijualBulanIni.reduce((s, item) => s + hitung(item), 0)
  const profit = jumlah((i) => Number(i.sale_price || 0) - Number(i.purchase_price || 0))
  const gigih = jumlah((i) => Number(i.profit_gigih || 0))
  const yheni = jumlah((i) => Number(i.profit_yheni || 0))

  const unit = (n) => `${n} Unit`
  const statistik = [
    { label: 'Total Unit', nilai: monthlyBookkeepingData.length, format: unit, ikon: 'hp', warna: 'biru' },
    { label: 'Sudah Terjual', nilai: terjual.length, format: unit, ikon: 'cek', warna: 'hijau' },
    { label: 'Belum Terjual', nilai: stok.length, format: unit, ikon: 'box', warna: 'oranye', catatan: `Modal ${rupiah(modalStok)}` },
    { label: 'Total Profit', nilai: profit, format: rupiah, ikon: 'naik', warna: 'ungu', catatan: `Gigih ${rupiah(gigih)} · Yheni ${rupiah(yheni)}` }
  ]

  // Setiap ganti pencarian atau filter, kembali ke halaman 1
  const ubah = (setter) => (e) => {
    setter(e.target.value)
    setBookkeepingPage(1)
  }

  return (
    <div className="ns ns-dp ns-rkp">
      <header className="ns-hero">
        <span className="ns-blob ns-blob-kiri" />
        <span className="ns-blob ns-blob-kanan" />
        <div className="ns-judul ns-masuk">
          <button type="button" className="ns-kembali ns-tombol" onClick={onBack} aria-label="Kembali">
            <Ikon nama="kembali" />
          </button>
          <span className="ns-logo">
            <svg className="ns-gear" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="10" strokeDasharray="3 3" strokeWidth="1.5" />
            </svg>
            <Ikon nama="rekap" size={30} />
          </span>
          <div>
            <h1>Rekap Jual Beli HP</h1>
            <p>Kelola data pembelian dan penjualan HP dengan mudah.</p>
          </div>
        </div>
      </header>

      <main className="ns-isi">
        <div className="ns-statistik">
          {statistik.map((s, i) => (
            <div key={s.label} className={`ns-stat ns-${s.warna} ns-masuk`} style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="ns-stat-ikon"><Ikon nama={s.ikon} size={26} /></span>
              <div>
                <span>{s.label}</span>
                <strong><Hitung nilai={s.nilai} format={s.format} /></strong>
                {s.catatan && <small>{s.catatan}</small>}
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="ns-cta" onClick={onAdd}>
          <span className="ns-cta-plus">
            <span className="ns-cincin" />
            <Ikon nama="tambah" size={30} />
          </span>
          <span className="ns-cta-teks">
            <strong>Tambah Data Rekap</strong>
            <span>Catat HP yang dibeli dan dijual</span>
          </span>
          <Ikon nama="panah" size={34} className="ns-panah" />
          <span className="ns-kilau" />
        </button>

        <div className="ns-saring">
          <input type="search" aria-label="Cari data rekap"
            placeholder="Cari nama HP, IMEI, warna, nomor seri..."
            value={bookkeepingSearch} onChange={ubah(setBookkeepingSearch)} />
          <select aria-label="Bulan" value={bookkeepingMonth} onChange={ubah(setBookkeepingMonth)}>
            {monthOptions.map((b) => <option key={b} value={b}>{namaBulan(b)}</option>)}
          </select>
          <select aria-label="Status" value={bookkeepingFilter} onChange={ubah(setBookkeepingFilter)}>
            <option value="semua">Semua Status</option>
            <option value="belum">Belum Terjual</option>
            <option value="terjual">Terjual</option>
          </select>
        </div>

        <div className="ns-kepala">
          <h2>Data Rekap</h2>
          <span className="ns-jumlah">{filteredBookkeeping.length} Data</span>
        </div>

        {loadingBookkeeping && <p>Memuat data...</p>}

        {!loadingBookkeeping && paginatedBookkeeping.map((item, i) => {
          const diStok = getMonthlyUnitStatus(item).inStockAtMonthEnd
          const tahap = diStok ? 1 : 2
          const [label, status] = !diStok
            ? ['Terjual', 3]
            : item.is_returned ? ['Diretur', -1] : ['Belum Terjual', 1]
          const jual = getSalesInSelectedMonth(item).at(-1)

          return (
            <article key={item.id} className="ns-kartu ns-masuk" style={{ animationDelay: `${0.25 + Math.min(i, 8) * 0.1}s` }}>
              <div className="ns-baris">
                <span className="ns-hp"><Ikon nama="hp" size={26} /></span>
                <div className="ns-info">
                  <strong>{item.name}</strong>
                  <span>{[item.color, item.distributor].filter(Boolean).join(' · ') || '-'}</span>
                  <small>No. Seri {item.serial_number || '-'}</small>
                </div>
                <div className="ns-total">
                  <span>Modal</span>
                  <strong>{rupiah(item.purchase_price)}</strong>
                </div>
                <span className={`ns-status ns-dp-status-${status}`}>{label}</span>
                <div className="ns-aksi">
                  <button type="button" className="ns-detail ns-tombol" onClick={() => onDetail(item)}>Detail</button>
                  <button type="button" className="ns-edit ns-tombol" onClick={() => onEdit(item)}>Edit</button>
                  <button type="button" className="ns-hapus ns-tombol" onClick={() => onDelete(item)} aria-label="Hapus data">
                    <Ikon nama="hapus" size={19} />
                  </button>
                </div>
              </div>

              <div className="ns-tanggal">
                <span>Dibeli: <b>{tanggal(item.purchase_date)}</b></span>
                {!diStok && jual && <span>Harga jual: <b>{rupiah(jual.sale_price)}</b></span>}
              </div>

              <div>
                <div className="ns-garis">
                  <div style={{ clipPath: `inset(0 ${diStok ? 50 : 0}% 0 0 round 8px)` }} />
                </div>
                <div className="ns-tahap">
                  {TAHAP.map((t, k) => (
                    <span key={t} className={k === tahap ? `ns-aktif-${k}` : ''}>{t}</span>
                  ))}
                </div>
              </div>
            </article>
          )
        })}

        {!loadingBookkeeping && filteredBookkeeping.length === 0 && (
          <div className="ns-kosong">
            <Ikon nama="rekap" size={54} />
            <strong>Tidak ada data di sini</strong>
            <span>Tidak ada data untuk pilihan ini.</span>
          </div>
        )}
      </main>
    </div>
  )
}