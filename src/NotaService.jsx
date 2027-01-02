import { useEffect, useState } from "react";
import "./NotaService.css";

const TAHAP = ["Diterima", "Dikerjakan", "Selesai"];

// Nama field mengikuti tabel service_orders
const petakan = (n) => ({
  id: n.id,
  nomor: n.invoice_no,
  pelanggan: n.customer_name || "-",
  perangkat: `${n.phone_brand || ""} ${n.phone_model || ""}`.trim(),
  total: Number(n.total_amount) || 0,
  status: n.service_status || "Menunggu",
  asli: n,
});

const STATUS = ["Menunggu", "Proses", "Selesai", "Diambil", "Batal"];
const TAHAP_STATUS = { Menunggu: 0, Proses: 1, Selesai: 2, Diambil: 2, Batal: -1 };
const keTahap = (status) => TAHAP_STATUS[status] ?? 0;

const rupiah = (v) => "Rp" + v.toLocaleString("id-ID");

const ICON = {
  kembali: "M19 12H5M11 6l-6 6 6 6",
  nota: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  tunggu: "M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9",
  selesai: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6",
  tambah: "M12 5v14M5 12h14",
  panah: "M5 12h14M13 6l6 6-6 6",
  muat: "M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5",
  hp: "M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2",
  hapus: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  kunci: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
};

function Ikon({ nama, size = 22, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON[nama]} />
    </svg>
  );
}

// Angka menghitung naik
function Hitung({ nilai }) {
  const [angka, setAngka] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAngka(nilai);
      return;
    }
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setAngka(Math.round((nilai * i) / 30));
      if (i >= 30) clearInterval(t);
    }, 35);
    return () => clearInterval(t);
  }, [nilai]);
  return angka;
}

export default function NotaService({
  data = [],
  loading = false,
  onKembali,
  onBuat,
  onMuat,
  onDetail,
  onEdit,
  onHapus,
}) {
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [putaran, setPutaran] = useState(0);

  const semua = data.map(petakan);
  const jumlah = (status) => semua.filter((n) => n.status === status).length;
  const kata = cari.trim().toLowerCase();
  const tampil = semua.filter(
    (n) =>
      (filter === "Semua" || n.status === filter) &&
      `${n.nomor} ${n.pelanggan} ${n.perangkat}`.toLowerCase().includes(kata)
  );

  const statistik = [
    { label: "Total Nota", nilai: semua.length, ikon: "nota", warna: "biru" },
    { label: "Menunggu", nilai: jumlah("Menunggu"), ikon: "tunggu", warna: "oranye" },
    { label: "Selesai", nilai: jumlah("Selesai"), ikon: "selesai", warna: "hijau" },
  ];

  return (
    <div className="ns">
      <header className="ns-hero">
        <span className="ns-blob ns-blob-kiri" />
        <span className="ns-blob ns-blob-kanan" />
        <div className="ns-judul ns-masuk">
          <button type="button" className="ns-kembali ns-tombol" onClick={onKembali} aria-label="Kembali">
            <Ikon nama="kembali" />
          </button>
          <span className="ns-logo">
            <svg className="ns-gear" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="8" strokeDasharray="3 3.28" strokeWidth="3" />
              <circle cx="12" cy="12" r="6.5" strokeWidth="1.3" />
            </svg>
            <Ikon nama="kunci" size={28} className="ns-kunci" />
          </span>
          <div>
            <h1>Nota Service HP</h1>
            <p>Kelola data pelanggan dan transaksi service.</p>
          </div>
        </div>
      </header>

      <main className="ns-isi">
        <div className="ns-statistik">
          {statistik.map((s, i) => (
            <div key={s.label} className={`ns-stat ns-${s.warna} ns-masuk`} style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="ns-stat-ikon"><Ikon nama={s.ikon} size={30} /></span>
              <div>
                <span>{s.label}</span>
                <strong><Hitung nilai={s.nilai} /> Nota</strong>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="ns-cta" onClick={onBuat}>
          <span className="ns-cta-plus">
            <span className="ns-cincin" />
            <Ikon nama="tambah" size={30} />
          </span>
          <span className="ns-cta-teks">
            <strong>Buat Nota Service</strong>
            <span>Catat HP masuk, kerusakan, dan biaya service</span>
          </span>
          <Ikon nama="panah" size={34} className="ns-panah" />
          <span className="ns-kilau" />
        </button>

        <div className="ns-saring">
          <input type="search" value={cari} onChange={(e) => setCari(e.target.value)}
            placeholder="Cari pelanggan, perangkat, atau no. nota..." aria-label="Cari nota" />
          <div className="ns-tab">
            {["Semua", ...STATUS].map((t) => (
              <button type="button" key={t} aria-pressed={filter === t} onClick={() => setFilter(t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className="ns-kepala">
          <h2>Riwayat Nota Service</h2>
          <button type="button" className="ns-muat ns-tombol" disabled={loading}
            onClick={() => { setPutaran(putaran + 1); onMuat?.(); }}>
            <span className="ns-putar" style={{ transform: `rotate(${putaran * 360}deg)` }}>
              <Ikon nama="muat" size={18} />
            </span>
            {loading ? "Memuat..." : "Muat Riwayat"}
          </button>
        </div>

        {tampil.map((n, i) => {
          const tahap = keTahap(n.status);
          return (
            <article key={n.id} className="ns-kartu ns-masuk" style={{ animationDelay: `${0.25 + Math.min(i, 8) * 0.1}s` }}>
              <div className="ns-baris">
                <span className="ns-hp"><Ikon nama="hp" size={26} /></span>
                <div className="ns-info">
                  <strong>{n.perangkat}</strong>
                  <span>Pelanggan: {n.pelanggan}</span>
                  <small>{n.nomor}</small>
                </div>
                <div className="ns-total">
                  <span>Total</span>
                  <strong>{rupiah(n.total)}</strong>
                </div>
                <span className={`ns-status ns-status-${tahap}`}>{n.status}</span>
                <div className="ns-aksi">
                  <button type="button" className="ns-detail ns-tombol" onClick={() => onDetail?.(n.asli)}>Detail</button>
                  <button type="button" className="ns-edit ns-tombol" onClick={() => onEdit?.(n.asli)}>Edit</button>
                  <button type="button" className="ns-hapus ns-tombol" onClick={() => onHapus?.(n.asli)} aria-label="Hapus nota">
                    <Ikon nama="hapus" size={19} />
                  </button>
                </div>
              </div>

              <div>
                <div className="ns-garis">
                  <div style={{ clipPath: `inset(0 ${tahap < 0 ? 100 : [92, 50, 0][tahap]}% 0 0 round 8px)` }} />
                </div>
                <div className="ns-tahap">
                  {TAHAP.map((t, k) => (
                    <span key={t} className={k === tahap ? `ns-aktif-${k}` : ""}>{t}</span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}

        {tampil.length === 0 && (
          <div className="ns-kosong">
            <Ikon nama="kunci" size={54} className="ns-kunci" />
            <strong>Tidak ada nota di sini</strong>
            <span>{semua.length === 0 ? "Belum ada nota service." : "Tidak ada yang cocok dengan pencarian."}</span>
          </div>
        )}
      </main>
    </div>
  );
}