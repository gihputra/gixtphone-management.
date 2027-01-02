import "./NotaPembelian.css";

const rupiah = (n) =>
  typeof n === "number" ? "Rp" + n.toLocaleString("id-ID") : "-";

const PATHS = {
  menu: "M4 7h16M4 12h16M4 17h16",
  back: "M19 12H5M11 6l-6 6 6 6",
  next: "M9 6l6 6-6 6",
  rekap: "M7 4h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4V3h6v1M9 10h6M9 14h6",
  manual: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  refresh: "M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5",
  phone: "M9.5 3h5A2.5 2.5 0 0 1 17 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 18.5v-13A2.5 2.5 0 0 1 9.5 3zM11 18h2",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
};

function Icon({ name, size = 20, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export default function NotaPembelian({
  riwayat = [],
  showHeader = true,
  onMenu,
  onKembali,
  onAmbilRekap,
  onBuatManual,
  onMuatRiwayat,
  onDetail,
  onEdit,
  onHapus,
}) {
  return (
    <div className="np-page">
      <div className="np-hero">
        <span className="np-orb np-orb-a" aria-hidden="true" />
        <span className="np-orb np-orb-b" aria-hidden="true" />

        {showHeader && (
          <header className="np-header">
            <div className="np-logo">G</div>
            <div className="np-brand">
              <strong>GIXTPHONE</strong>
              <span>Manajemen Stok &amp; Transaksi HP</span>
            </div>
            <button type="button" className="np-glass" aria-label="Buka menu" onClick={onMenu}>
              <Icon name="menu" />
            </button>
          </header>
        )}

        <div className="np-title np-rise">
          <button type="button" className="np-glass" aria-label="Kembali" onClick={onKembali}>
            <Icon name="back" />
          </button>
          <h1>Nota Pembelian HP</h1>
          <p>Bukti pembelian smartphone dari pelanggan.</p>
        </div>
      </div>

      <main className="np-main">
        <section className="np-stack np-rise np-d1">
          <button type="button" className="np-choice np-primary" onClick={onAmbilRekap}>
            <span className="np-shine" aria-hidden="true" />
            <span className="np-tile"><Icon name="rekap" size={24} /></span>
            <span className="np-choice-text">
              <strong>Ambil dari Rekap Jual Beli</strong>
              <small>Data terisi otomatis</small>
            </span>
            <Icon name="next" size={18} className="np-nudge" />
          </button>

          <button type="button" className="np-choice" onClick={onBuatManual}>
            <span className="np-tile"><Icon name="manual" size={24} /></span>
            <span className="np-choice-text">
              <strong>Buat Nota Manual</strong>
              <small>Isi data sendiri</small>
            </span>
            <Icon name="next" size={18} />
          </button>
        </section>

        <section className="np-stack">
          <div className="np-history-head">
            <h2>Riwayat Pembelian</h2>
            <button type="button" className="np-reload" onClick={onMuatRiwayat}>
              <Icon name="refresh" size={16} />
              Muat Riwayat
            </button>
          </div>

          {riwayat.map((nota, i) => (
            <article
              key={nota.noNota}
              className="np-card np-rise"
              style={{ animationDelay: `${Math.min(i, 5) * 0.1}s` }}
            >
              <div className="np-card-body">
                <div className="np-number">{nota.noNota}</div>
                <div className="np-device">
                  <span className="np-tile"><Icon name="phone" size={24} /></span>
                  <div>
                    <h3>{nota.perangkat}</h3>
                    <span>Pembeli: {nota.pembeli}</span>
                  </div>
                </div>
                <div className="np-price">
                  <span>Harga beli</span>
                  <strong>{rupiah(nota.hargaBeli)}</strong>
                </div>
              </div>
              <div className="np-actions">
                <button type="button" className="np-detail" onClick={() => onDetail?.(nota)}>Detail</button>
                <button type="button" onClick={() => onEdit?.(nota)}>Edit</button>
                <button type="button" className="np-delete" aria-label="Hapus nota" onClick={() => onHapus?.(nota)}>
                  <Icon name="trash" size={18} />
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

