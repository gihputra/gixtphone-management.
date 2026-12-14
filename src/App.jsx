
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import html2pdf from 'html2pdf.js'
import './App.css'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

const emptyForm = {
  category: 'iPhone',
  distribution: 'iBox',
  inter_type: '',
  brand: 'Apple',
  model: '',
  storage: '',
  color: '',
  imei: '',
  imei2: '',
  battery_health: '',
  condition: '',
  completeness: '',
  purchase_cost: '',
  status: 'available',
  notes: ''
}

function App() {
  const [selectedServiceOrder, setSelectedServiceOrder] = useState(null)
  const [selectedServiceItems, setSelectedServiceItems] = useState([])
  const [showServiceReceipt, setShowServiceReceipt] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState('dashboard')
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Semua')

  const [form, setForm] = useState(emptyForm)

const emptyServiceForm = {
  customer_name: '',
  customer_address: '',
  customer_phone: '',
  phone_brand: '',
  phone_model: '',
  imei: '',
  case_color: '',
  accessories: '',
  complaint: '',
  service_status: 'Menunggu',
  seal_status: 'Tidak Disegel',
  total_amount: 0,
  down_payment: 0,
  notes: ''
}

const [serviceForm, setServiceForm] = useState(emptyServiceForm)
const [serviceItems, setServiceItems] = useState([
  { description: '', part_number: '', quantity: 1, unit_price: 0 }
])
const [savingService, setSavingService] = useState(false)
const [serviceOrders, setServiceOrders] = useState([])
const [loadingServices, setLoadingServices] = useState(false)
const [showServiceForm, setShowServiceForm] = useState(false)
const [editingServiceId, setEditingServiceId] = useState(null)


async function saveService() {
  if (!serviceForm.customer_name || !serviceForm.phone_model) {
    alert('Nama pelanggan dan tipe HP wajib diisi!')
    return
  }

  const items = serviceItems
    .filter(item => item.description.trim() !== '')
    .map(item => ({
      description: item.description,
      part_number: item.part_number,
      quantity: Number(item.quantity) || 1,
      unit_price: Number(item.unit_price) || 0,
      subtotal:
        (Number(item.quantity) || 1) *
        (Number(item.unit_price) || 0)
    }))

  const total = items.reduce((sum, item) => sum + item.subtotal, 0)
  const dp = Number(serviceForm.down_payment) || 0

  if (dp > total) {
    alert('DP tidak boleh lebih besar dari total biaya!')
    return
  }

  setSavingService(true)

  try {
    let serviceId = editingServiceId
    let result

    if (editingServiceId) {
      result = await supabase
        .from('service_orders')
        .update({
          ...serviceForm,
          total_amount: total,
          down_payment: dp,
          remaining_payment: total - dp
        })
        .eq('id', editingServiceId)
    } else {
      const invoiceNo = `GX-SRV-${Date.now()}`

      result = await supabase
        .from('service_orders')
        .insert([{
          ...serviceForm,
          invoice_no: invoiceNo,
          total_amount: total,
          down_payment: dp,
          remaining_payment: total - dp,
          created_by: user.id
        }])
        .select()
        .single()

      if (!result.error) {
        serviceId = result.data.id
      }
    }

    if (result.error) throw result.error

    if (editingServiceId) {
      const { error: deleteError } = await supabase
        .from('service_order_items')
        .delete()
        .eq('service_order_id', serviceId)

      if (deleteError) throw deleteError
    }

    if (items.length > 0) {
      const { error: itemError } = await supabase
        .from('service_order_items')
        .insert(
          items.map(item => ({
            ...item,
            service_order_id: serviceId
          }))
        )

      if (itemError) throw itemError
    }

    alert(editingServiceId
      ? 'Nota berhasil diperbarui!'
      : 'Nota service berhasil disimpan!'
    )

    setServiceForm(emptyServiceForm)
    setServiceItems([
      { description: '', part_number: '', quantity: 1, unit_price: 0 }
    ])
    setEditingServiceId(null)
    setShowServiceForm(false)

    await loadServices()

  } catch (error) {
    alert('Gagal menyimpan nota: ' + error.message)
  } finally {
    setSavingService(false)
  }
}

// FUNGSI MENGAMBIL RIWAYAT NOTA SERVICE

async function loadServices() {
  setLoadingServices(true)

  try {
    const { data, error } = await supabase
      .from('service_orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    setServiceOrders(data || [])
  } catch (error) {
    alert('Gagal mengambil nota service: ' + error.message)
  } finally {
    setLoadingServices(false)
  }
}


// CUKUP SATU useEffect
useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    setUser(data.session?.user ?? null)
  })

  const { data: listener } = supabase.auth.onAuthStateChange(
    (_event, session) => setUser(session?.user ?? null)
  )

  return () => listener.subscription.unsubscribe()
}, [])


async function handleLogin(e) {
  e.preventDefault()
  setLoading(true)
  setError('')

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  setLoading(false)

  if (error) setError(error.message)
}


  async function handleLogout() {
  setUser(null)
  setPage('dashboard')
  setError('')
  setPassword('')

  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Logout error:', error.message)
  }
}

  async function loadProducts() {
  setLoadingProducts(true)

  const { data, error } = await supabase
    .from('products')
    .select('*')

  setLoadingProducts(false)

  if (error) {
    alert('Gagal mengambil data: ' + error.message)
    return
  }

  setProducts(data || [])
}

  async function openStock() {
    setPage('stock')
    setSearch('')
    setFilter('Semua')
    await loadProducts()
  }

  function openAddForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
  }

  function openEditForm(product) {
  setForm({
    category: product.category || 'iPhone',
    distribution: product.distribution || 'iBox',
    inter_type: product.inter_type || '',
    brand: product.brand || '',
    model: product.model || '',
    storage: product.storage || '',
    color: product.color || '',
    imei: product.imei || '',
    imei2: product.imei2 || '',
    battery_health: product.battery_health ?? '',
    condition: product.condition || '',
    completeness: product.completeness || '',
    purchase_cost: product.purchase_cost ?? '',
    status: product.status || 'available',
    notes: product.notes || ''
  })

  setEditingId(product.id)
  setShowForm(true)
}

async function editService(order) {
  const { data: items, error } = await supabase
    .from('service_order_items')
    .select('*')
    .eq('service_order_id', order.id)

  if (error) {
    alert('Gagal membuka nota: ' + error.message)
    return
  }

  setServiceForm({
    customer_name: order.customer_name || '',
    customer_address: order.customer_address || '',
    customer_phone: order.customer_phone || '',
    phone_brand: order.phone_brand || '',
    phone_model: order.phone_model || '',
    imei: order.imei || '',
    case_color: order.case_color || '',
    accessories: order.accessories || '',
    complaint: order.complaint || '',
    service_status: order.service_status || 'Menunggu',
    seal_status: order.seal_status || 'Tidak Disegel',
    total_amount: order.total_amount || 0,
    down_payment: order.down_payment || 0,
    notes: order.notes || ''
  })

  setServiceItems(items?.length ? items : [
    { description: '', part_number: '', quantity: 1, unit_price: 0 }
  ])

  setEditingServiceId(order.id)
  setShowServiceForm(true)
}

async function deleteService(order) {
  
  const confirmed = window.confirm(
    `Yakin ingin menghapus nota ${order.invoice_no} milik ${order.customer_name}?`
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('service_orders')
    .delete()
    .eq('id', order.id)

  if (error) {
    alert('Gagal menghapus nota: ' + error.message)
    return
  }

  setServiceOrders(prev => prev.filter(item => item.id !== order.id))
  alert('Nota berhasil dihapus.')
}
async function viewService(order) {
  const { data: items, error } = await supabase
    .from('service_order_items')
    .select('*')
    .eq('service_order_id', order.id)

  if (error) {
    alert('Gagal membuka detail: ' + error.message)
    return
  }

  setSelectedServiceOrder(order)
  setSelectedServiceItems(items || [])
  setShowServiceReceipt(true)
}
 


async function downloadServicePDF() {
  const element = document.getElementById('service-receipt-content')

  if (!element) {
    alert('Tampilan nota tidak ditemukan!')
    return
  }

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      scrollY: 0
    })

    const imageData = canvas.toDataURL('image/jpeg', 0.98)

    const pdfWidth = 110
    const margin = 3
    const imageWidth = pdfWidth - margin * 2
    const imageHeight = canvas.height * imageWidth / canvas.width

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pdfWidth, imageHeight + margin * 2]
    })

    pdf.addImage(
      imageData,
      'JPEG',
      margin,
      margin,
      imageWidth,
      imageHeight
    )

    pdf.save(`Nota-Service-${selectedServiceOrder?.invoice_no || 'GixtPhone'}.pdf`)
  } catch (error) {
    console.error('Gagal membuat PDF:', error)
    alert('Gagal membuat PDF: ' + error.message)
  }
}
  function updateForm(field, value) {
    setForm(previous => {
      const updated = { ...previous, [field]: value }

      if (field === 'category' && value === 'Android') {
        updated.distribution = ''
        updated.inter_type = ''
      }

      if (field === 'category' && value === 'iPhone') {
        updated.distribution = 'iBox'
        updated.inter_type = ''
      }

      if (field === 'distribution' && value === 'iBox') {
        updated.inter_type = ''
      }

      return updated
    })
  }

  async function saveProduct(e) {
    e.preventDefault()

    if (
      form.category === 'iPhone' &&
      form.distribution === 'Inter' &&
      !form.inter_type
    ) {
      alert('Silakan pilih jenis Inter terlebih dahulu.')
      return
    }

    setSaving(true)

    const productData = {
      category: form.category,
      distribution: form.category === 'iPhone' ? form.distribution : null,
      inter_type:
        form.category === 'iPhone' && form.distribution === 'Inter'
          ? form.inter_type
          : null,
      brand: form.brand.trim(),
      model: form.model.trim(),
      storage: form.storage.trim(),
      color: form.color.trim(),
      imei: form.imei.trim(),
      imei2: form.imei2.trim() || null,
      battery_health: form.battery_health === ''
        ? null
        : Number(form.battery_health),
      condition: form.condition.trim(),
      completeness: form.completeness.trim(),
      purchase_cost: Number(form.purchase_cost),
      status: form.status,
      notes: form.notes.trim()
    }

    const result = editingId
      ? await supabase.from('products').update(productData).eq('id', editingId)
      : await supabase.from('products').insert([productData])

    setSaving(false)

    if (result.error) {
      alert('Gagal menyimpan data: ' + result.error.message)
      return
    }

    alert(editingId ? 'Data berhasil diperbarui!' : 'Stok berhasil ditambahkan!')
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    await loadProducts()
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus ${product.brand} ${product.model}?`
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)

    if (error) {
      alert('Gagal menghapus: ' + error.message)
      return
    }

    alert('Data berhasil dihapus.')
    await loadProducts()
  }

  const filteredProducts = products.filter(product => {
    const keyword = search.toLowerCase()

    const matchesSearch = [
      product.brand,
      product.model,
      product.imei,
      product.imei2
    ].some(value => String(value || '').toLowerCase().includes(keyword))

    const matchesFilter =
      filter === 'Semua' || product.category === filter

    return matchesSearch && matchesFilter
  })

  const availableCount = products.filter(
    product => product.status === 'available'
  ).length

  const soldCount = products.filter(
    product => product.status === 'sold'
  ).length

  if (!user) {
    return (
      <div className="page">
        <div className="login-card">
          <div className="brand">
            <div className="brand-icon">G</div>
            <h1>GIXTPHONE</h1>
          </div>

          <div className="welcome">
            <h2>Selamat Datang</h2>
            <p>Silakan login untuk mengelola bisnis GixtPhone.</p>
          </div>

          <form onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {error && <div className="error">{error}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Memproses...' : 'MASUK'}
            </button>
          </form>

          <div className="footer">
            © 2026 GixtPhone. All Rights Reserved.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>GIXTPHONE</h1>
        <div className="header-account">
          <span>{user.email}</span>
          <button onClick={handleLogout}>Keluar</button>
        </div>
      </header>

      <main className="dashboard-main">
        {page === 'dashboard' && (
          <>
            <div className="page-heading">
              <div>
                <h2>Dashboard</h2>
                <p>Selamat datang di GixtPhone Management.</p>
              </div>
            </div>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Total Stok</span>
                <strong>{products.length}</strong>
              </div>
              <div className="summary-card">
                <span>Tersedia</span>
                <strong>{availableCount}</strong>
              </div>
              <div className="summary-card">
                <span>Terjual</span>
                <strong>{soldCount}</strong>
              </div>
            </div>

            
            <div className="menu-grid">
                <button className="menu-card" onClick={openStock}>
                  <span className="menu-icon">▣</span>
                  <h3>Data Stok HP</h3>
                  <p>Kelola dan pantau persediaan smartphone.</p>
                </button>

                <button className="menu-card" onClick={() => alert('Fitur pembelian akan kita buat berikutnya.')}>
                  <span className="menu-icon">＋</span>
                  <h3>Pembelian</h3>
                  <p>Catat pembelian smartphone.</p>
                </button>

                <button className="menu-card" onClick={() => alert('Fitur penjualan akan kita buat berikutnya.')}>
                  <span className="menu-icon">↗</span>
                  <h3>Penjualan</h3>
                  <p>Catat transaksi penjualan HP.</p>
                </button>

                <button className="menu-card" onClick={() => alert('Laporan profit akan kita buat berikutnya.')}>
                  <span className="menu-icon">▤</span>
                  <h3>Laporan Profit</h3>
                  <p>Pantau keuntungan toko.</p>
                </button>

                <button className="menu-card" onClick={() => setPage('service')}>
                  <span className="menu-icon">🛠</span>
                  <h3>Nota Service</h3>
                  <p>Buat dan kelola nota service HP.</p>
                </button>
            </div>

          </>
        )}

        {page === 'stock' && (
          <>
            <button className="back-button" onClick={() => setPage('dashboard')}>
              ← Kembali ke Dashboard
            </button>

            <div className="page-heading stock-title">
              <div>
                <h2>Data Stok HP</h2>
                <p>Kelola inventaris smartphone GixtPhone.</p>
              </div>
              <button className="primary-button" onClick={openAddForm}>
                + Tambah HP
              </button>
            </div>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Total Unit</span>
                <strong>{products.length}</strong>
              </div>
              <div className="summary-card">
                <span>Tersedia</span>
                <strong>{availableCount}</strong>
              </div>
              <div className="summary-card">
                <span>Terjual</span>
                <strong>{soldCount}</strong>
              </div>
            </div>

            {showForm && (
              <form className="stock-form" onSubmit={saveProduct}>
                <div className="form-heading">
                  <div>
                    <h3>{editingId ? 'Edit Data HP' : 'Tambah Smartphone'}</h3>
                    <p>Lengkapi informasi unit smartphone.</p>
                  </div>
                  <button
                    type="button"
                    className="close-button"
                    onClick={() => setShowForm(false)}
                  >
                    ✕
                  </button>
                </div>

                <div className="form-grid">
                  <div>
                    <label>Category</label>
                    <select
                      value={form.category}
                      onChange={e => updateForm('category', e.target.value)}
                    >
                      <option value="iPhone">iPhone</option>
                      <option value="Android">Android</option>
                    </select>
                  </div>

                  <div>
                    <label>Brand</label>
                    <input
                      value={form.brand}
                      onChange={e => updateForm('brand', e.target.value)}
                      placeholder="Apple, Samsung, Xiaomi..."
                      required
                    />
                  </div>

                  <div>
                    <label>Model</label>
                    <input
                      value={form.model}
                      onChange={e => updateForm('model', e.target.value)}
                      placeholder="Contoh: iPhone 13"
                      required
                    />
                  </div>

                  <div>
                    <label>Storage</label>
                    <input
                      value={form.storage}
                      onChange={e => updateForm('storage', e.target.value)}
                      placeholder="128GB"
                    />
                  </div>

                  <div>
                    <label>Color</label>
                    <input
                      value={form.color}
                      onChange={e => updateForm('color', e.target.value)}
                      placeholder="Pink"
                    />
                  </div>

                  <div>
                    <label>IMEI 1</label>
                    <input
                      value={form.imei}
                      onChange={e => updateForm('imei', e.target.value)}
                      placeholder="Masukkan IMEI 1"
                      required
                    />
                  </div>

                  <div>
                    <label>IMEI 2</label>
                    <input
                      value={form.imei2}
                      onChange={e => updateForm('imei2', e.target.value)}
                      placeholder="Masukan IMEI 2"
                    />
                  </div>

                  <div>
                    <label>Battery Health (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.battery_health}
                      onChange={e => updateForm('battery_health', e.target.value)}
                      placeholder="Contoh: 85"
                    />
                  </div>

                  <div>
                    <label>Kondisi</label>
                    <input
                      value={form.condition}
                      onChange={e => updateForm('condition', e.target.value)}
                      placeholder="Bekas / Baru"
                    />
                  </div>

                  <div>
                    <label>Kelengkapan</label>
                    <input
                      value={form.completeness}
                      onChange={e => updateForm('completeness', e.target.value)}
                      placeholder="Fullset / Unit only"
                    />
                  </div>

                   {form.category === 'iPhone' && (
                    <>
                      <div>
                        <label>Distribusi</label>
                        <select
                          value={form.distribution}
                          onChange={e => updateForm('distribution', e.target.value)}
                          required
                        >
                          <option value="iBox">iBox</option>
                          <option value="Inter">Inter</option>
                        </select>
                      </div>

                      {form.distribution === 'Inter' && (
                        <div>
                          <label>Jenis Inter</label>
                          <select
                            value={form.inter_type}
                            onChange={e => updateForm('inter_type', e.target.value)}
                            required
                          >
                            <option value="">Pilih jenis Inter</option>
                            <option value="All Operator">All Operator</option>
                            <option value="Register">Register</option>
                            <option value="Bea Cukai">Bea Cukai</option>
                          </select>
                        </div>
                      )}
                    </>
                  )}

                  <div>
  <label>Harga Modal (Rp)</label>
  <input
    type="text"
    inputMode="numeric"
    value={
      form.purchase_cost
        ? Number(form.purchase_cost).toLocaleString('id-ID')
        : ''
    }
    onChange={e =>
      updateForm(
        'purchase_cost',
        e.target.value.replace(/\D/g, '')
      )
    }
    placeholder="Contoh: 4.500.000"
    required
  />
</div>
                  <div>
                    <label>Status</label>
                    <select
                      value={form.status}
                      onChange={e => updateForm('status', e.target.value)}
                    >
                      <option value="available">Tersedia</option>
                      <option value="sold">Terjual</option>
                    </select>
                  </div>

                  <div className="full-width">
                    <label>Keterangan</label>
                    <textarea
                      value={form.notes}
                      onChange={e => updateForm('notes', e.target.value)}
                      placeholder="Catatan kondisi atau informasi tambahan..."
                      rows="3"
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setShowForm(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="primary-button" disabled={saving}>
                    {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Stok'}
                  </button>
                </div>
              </form>
            )}

            <section className="stock-section">
              <div className="stock-toolbar">
                <input
                  className="search-input"
                  placeholder="Cari model atau IMEI..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <select
                  className="filter-select"
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                >
                  <option>Semua</option>
                  <option>iPhone</option>
                  <option>Android</option>
                </select>
              </div>

              {loadingProducts ? (
                <p className="empty-state">Memuat data stok...</p>
              ) : filteredProducts.length === 0 ? (
                <p className="empty-state">Belum ada data yang ditemukan.</p>
              ) : (
                <div className="stock-table-wrap">
                  <table className="stock-table">
                    <thead>
                      <tr>
                        <th>Smartphone</th>
                        <th>IMEI 1</th>
                        <th>Battery</th>
                        <th>Harga Modal</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map(product => (
                        <tr key={product.id}>
                          <td>
                            <strong>{product.brand} {product.model}</strong>
                            <small>
                              {product.category}
                              {product.distribution && ` · ${product.distribution}`}
                              {product.inter_type && ` · ${product.inter_type}`}
                              {product.storage && ` · ${product.storage}`}
                              {product.color && ` · ${product.color}`}
                            </small>
                          </td>
                          <td>{product.imei}</td>
                          <td>{product.battery_health == null ? '-' : `${product.battery_health}%`}</td>
                          <td>Rp{Number(product.purchase_cost || 0).toLocaleString('id-ID')}</td>
                          <td>
                            <span className={`status-pill ${product.status === 'available' ? 'is-available' : 'is-sold'}`}>
                              {product.status === 'available' ? 'Tersedia' : 'Terjual'}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button className="edit-button" onClick={() => openEditForm(product)}>
                                Edit
                              </button>
                              <button className="delete-button" onClick={() => deleteProduct(product)}>
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </> 
        )}


{page === 'service' && (
  <>
    <button
      className="back-button"
      onClick={() => setPage('dashboard')}
    >
      ← Kembali ke Dashboard
    </button>

    <div className="page-heading">
      <div>
        <h2>Nota Service HP</h2>
        <p>Kelola data pelanggan dan transaksi service.</p>
      </div>

      <button
        className="primary-button"
        onClick={() => {
          setServiceForm(emptyServiceForm)
          setServiceItems([
            { description: '', part_number: '', quantity: 1, unit_price: 0 }
          ])
          setShowServiceForm(true)
        }}
      >
        + Buat Nota Service
      </button>
    </div>

    <div className="summary-grid">
      <div className="summary-card">
        <span>Total Nota</span>
        <strong>{serviceOrders.length}</strong>
      </div>
      <div className="summary-card">
        <span>Menunggu</span>
        <strong>
          {serviceOrders.filter(item => item.service_status === 'Menunggu').length}
        </strong>
      </div>
      <div className="summary-card">
        <span>Selesai</span>
        <strong>
          {serviceOrders.filter(item => item.service_status === 'Selesai').length}
        </strong>
      </div>
    </div>

    {showServiceForm && (
      <div className="stock-form">
        <h3>{editingServiceId ? 'Edit Nota Service' : 'Buat Nota Service'}</h3>
        <p>Formulir data pelanggan dan perangkat.</p>

        <div className="form-grid">
          <div>
            <label>Nama Pelanggan *</label>
            <input
              value={serviceForm.customer_name}
              onChange={e => setServiceForm({
                ...serviceForm,
                customer_name: e.target.value
              })}
              placeholder="Nama pelanggan"
            />
          </div>

          <div>
            <label>No. WhatsApp</label>
            <input
              value={serviceForm.customer_phone}
              onChange={e => setServiceForm({
                ...serviceForm,
                customer_phone: e.target.value
              })}
              placeholder="08xxxxxxxxxx"
            />
          </div>

          <div className="full-width">
            <label>Alamat</label>
            <input
              value={serviceForm.customer_address}
              onChange={e => setServiceForm({
                ...serviceForm,
                customer_address: e.target.value
              })}
              placeholder="Alamat pelanggan"
            />
          </div>

          <div>
            <label>Merek HP</label>
            <input
              value={serviceForm.phone_brand}
              onChange={e => setServiceForm({
                ...serviceForm,
                phone_brand: e.target.value
              })}
              placeholder="Contoh: Apple"
            />
          </div>

          <div>
            <label>Tipe HP *</label>
            <input
              value={serviceForm.phone_model}
              onChange={e => setServiceForm({
                ...serviceForm,
                phone_model: e.target.value
              })}
              placeholder="Contoh: iPhone 13"
            />
          </div>

          <div>
            <label>IMEI</label>
            <input
              value={serviceForm.imei}
              onChange={e => setServiceForm({
                ...serviceForm,
                imei: e.target.value
              })}
              placeholder="Nomor IMEI"
            />
          </div>

          <div>
            <label>Warna / Ciri HP</label>
            <input
              value={serviceForm.case_color}
              onChange={e => setServiceForm({
                ...serviceForm,
                case_color: e.target.value
              })}
              placeholder="Warna perangkat"
            />
          </div>

          <div>
            <label>Kelengkapan</label>
            <input
              value={serviceForm.accessories}
              onChange={e => setServiceForm({
                ...serviceForm,
                accessories: e.target.value
              })}
              placeholder="Unit, charger, SIM tray..."
            />
          </div>

          <div>
            <label>Status Service</label>
            <select
              value={serviceForm.service_status}
              onChange={e => setServiceForm({
                ...serviceForm,
                service_status: e.target.value
              })}
            >
              <option>Menunggu</option>
              <option>Proses</option>
              <option>Selesai</option>
              <option>Diambil</option>
              <option>Batal</option>
            </select>
          </div>

          <div>
            <label>Status Segel</label>
            <select
              value={serviceForm.seal_status}
              onChange={e => setServiceForm({
                ...serviceForm,
                seal_status: e.target.value
              })}
            >
              <option>Tidak Disegel</option>
              <option>Disegel</option>
            </select>
          </div>

          <div className="full-width">
            <label>Keluhan Pelanggan</label>
            <textarea
              rows="3"
              value={serviceForm.complaint}
              onChange={e => setServiceForm({
                ...serviceForm,
                complaint: e.target.value
              })}
              placeholder="Jelaskan kerusakan HP..."
            />
          </div>
        </div>

        <h3>Rincian Biaya Service</h3>

        {serviceItems.map((item, index) => (
          <div className="form-grid" key={index}>
            <div>
              <label>Jenis Perbaikan / Sparepart</label>
              <input
                value={item.description}
                onChange={e => {
                  const updated = [...serviceItems]
                  updated[index].description = e.target.value
                  setServiceItems(updated)
                }}
                placeholder="Contoh: Ganti LCD"
              />
            </div>

            <div>
              <label>Nomor Part</label>
              <input
                value={item.part_number}
                onChange={e => {
                  const updated = [...serviceItems]
                  updated[index].part_number = e.target.value
                  setServiceItems(updated)
                }}
                placeholder="Opsional"
              />
            </div>

            <div>
              <label>Jumlah</label>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={e => {
                  const updated = [...serviceItems]
                  updated[index].quantity = e.target.value
                  setServiceItems(updated)
                }}
              />
            </div>

            <div>
              <label>Harga Satuan (Rp)</label>
              <input
                type="number"
                min="0"
                value={item.unit_price}
                onChange={e => {
                  const updated = [...serviceItems]
                  updated[index].unit_price = e.target.value
                  setServiceItems(updated)
                }}
              />
            </div>

            <div className="full-width">
              <strong>
                Subtotal: Rp{(
                  (Number(item.quantity) || 1) *
                  (Number(item.unit_price) || 0)
                ).toLocaleString('id-ID')}
              </strong>
              {serviceItems.length > 1 && (
                <button
                  type="button"
                  className="delete-button"
                  onClick={() => setServiceItems(
                    serviceItems.filter((_, i) => i !== index)
                  )}
                >
                  Hapus rincian
                </button>
              )}
            </div>
          </div>
        ))}

        <button
          type="button"
          className="secondary-button"
          onClick={() => setServiceItems([
            ...serviceItems,
            { description: '', part_number: '', quantity: 1, unit_price: 0 }
          ])}
        >
          + Tambah Rincian
        </button>

        <div className="form-grid">
          <div>
            <label>DP (Rp)</label>
            <input
              type="number"
              min="0"
              value={serviceForm.down_payment}
              onChange={e => setServiceForm({
                ...serviceForm,
                down_payment: e.target.value
              })}
            />
          </div>

          <div>
            <label>Total Biaya (Rp)</label>
            <strong>
              Rp{serviceItems.reduce(
                (sum, item) =>
                  sum + (Number(item.quantity) || 1) *
                  (Number(item.unit_price) || 0),
                0
              ).toLocaleString('id-ID')}
            </strong>
          </div>

          <div className="full-width">
            <label>Catatan Tambahan</label>
            <textarea
              rows="3"
              value={serviceForm.notes}
              onChange={e => setServiceForm({
                ...serviceForm,
                notes: e.target.value
              })}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowServiceForm(false)}
          >
            Batal
          </button>

          <button
            type="button"
            className="primary-button"
            disabled={savingService}
            onClick={saveService}
          >
           {savingService
  ? 'Menyimpan...'
  : editingServiceId
    ? 'Simpan Perubahan'
    : 'Simpan Nota'}
          </button>
        </div>
      </div>
    )}

    <section className="stock-section">
      <h3>Riwayat Nota Service</h3>

      <button
        className="secondary-button"
        onClick={loadServices}
        disabled={loadingServices}
      >
        {loadingServices ? 'Memuat...' : 'Muat Riwayat'}
      </button>

      {serviceOrders.length === 0 ? (
        <p className="empty-state">Belum ada nota service.</p>
      ) : (
        <div className="stock-table-wrap">
          <table className="stock-table">
           <thead>
  <tr>
    <th>No. Nota</th>
    <th>Pelanggan</th>
    <th>Perangkat</th>
    <th>Total</th>
    <th>Status</th>
    <th>Aksi</th>
  </tr>
</thead>
            <tbody>
             {serviceOrders.map(item => ( 
                <tr key={item.id}>
                  <td>{item.invoice_no}</td>
                  <td>{item.customer_name}</td>
                  <td>{item.phone_brand} {item.phone_model}</td>
                  <td>Rp{Number(item.total_amount).toLocaleString('id-ID')}</td>
                  <td>{item.service_status}</td>
<td>
  <div className="action-buttons">
    <button
      className="secondary-button"
      onClick={() => viewService(item)}
    >
      Detail
    </button>

    <button
      className="edit-button"
      onClick={() => editService(item)}
    >
      Edit
    </button>

    <button
      className="delete-button"
      onClick={() => deleteService(item)}
    >
      Hapus
    </button>
  </div>
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </>
)}

      {showServiceReceipt && selectedServiceOrder && (
  <div className="receipt-modal">
    <div className="receipt-actions">
      <button onClick={downloadServicePDF} className="primary-button">
        Download PDF
      </button>
      <button
        onClick={() => setShowServiceReceipt(false)}
        className="secondary-button"
      >
        Tutup
      </button>
    </div>

    <div id="service-receipt-content" className="receipt-paper">
      <div className="receipt-header">
        <h2>GIXTPHONE</h2>
        <strong>MENERIMA SERVICE HP</strong>
        <p>HP Software & Hardware | Menjual HP Baru dan Second</p>
        <p>Carat RT01/RW06, Trasan, Juwiring, Klaten</p>
        <p>WhatsApp: 085549033506</p>
      </div>

      <hr />

      <h3>NOTA SERVICE</h3>
      <p>No. Nota: {selectedServiceOrder.invoice_no}</p>
      <p>
        Tanggal: {new Date(selectedServiceOrder.created_at).toLocaleDateString('id-ID')}
      </p>

      <h4>DATA PELANGGAN</h4>
      <p>Nama: {selectedServiceOrder.customer_name}</p>
      <p>Alamat: {selectedServiceOrder.customer_address || '-'}</p>
      <p>No. HP: {selectedServiceOrder.customer_phone || '-'}</p>

      <h4>DATA PERANGKAT</h4>
      <p>Perangkat: {selectedServiceOrder.phone_brand} {selectedServiceOrder.phone_model}</p>
      <p>IMEI: {selectedServiceOrder.imei || '-'}</p>
      <p>Warna/Casing: {selectedServiceOrder.case_color || '-'}</p>
      <p>Kelengkapan: {selectedServiceOrder.accessories || '-'}</p>
      <p>Keluhan: {selectedServiceOrder.complaint || '-'}</p>

      <h4>RINCIAN SERVICE</h4>
      <table className="receipt-table">
        <thead>
          <tr>
            <th>Deskripsi</th>
            <th>Qty</th>
            <th>Harga</th>
          </tr>
        </thead>
        <tbody>
          {selectedServiceItems.map((item, index) => (
            <tr key={item.id || index}>
              <td>{item.description}</td>
              <td>{item.quantity}</td>
              <td>Rp {Number(item.unit_price || 0).toLocaleString('id-ID')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-payment">
        <p>Total: Rp {Number(selectedServiceOrder.total_amount || 0).toLocaleString('id-ID')}</p>
        <p>DP: Rp {Number(selectedServiceOrder.down_payment || 0).toLocaleString('id-ID')}</p>
        <strong>
          Sisa: Rp {Number(selectedServiceOrder.remaining_payment || 0).toLocaleString('id-ID')}
        </strong>
      </div>

      <p>Status Service: {selectedServiceOrder.service_status || '-'}</p>
      <p>Status Segel: {selectedServiceOrder.seal_status || '-'}</p>
      <p>Catatan: {selectedServiceOrder.notes || '-'}</p>

      <hr />

      <h4>KETENTUAN GARANSI</h4>
      <ol>
        <li>Garansi 5 hari sejak pengambilan terakhir setelah perbaikan, tidak termasuk sparepart yang diganti.</li>
        <li>Garansi tidak berlaku jika segel rusak/hilang, perangkat jatuh, terbentur, salah penggunaan, terkena air atau api.</li>
        <li>Nota wajib dibawa saat pengambilan perangkat.</li>
        <li>Pembayaran dilakukan secara tunai.</li>
        <li>Nota berlaku 1 bulan sejak tanggal diterbitkan.</li>
        <li>Kerusakan atau kehilangan akibat bencana alam di toko tidak menjadi tanggung jawab toko jika perangkat tidak diambil dalam 1 bulan.</li>
        <li>Sparepart yang telah diganti tidak dapat diminta kembali.</li>
        <li>Jika kemudian ditemukan perubahan jenis kerusakan pada item service, hal tersebut di luar tanggung jawab toko.</li>
      </ol>

      <div className="receipt-signatures">
        <div>
          <p>Pelanggan,</p>
          <br /><br /><br />
          <strong>(....................)</strong>
        </div>
        <div>
          <p>Teknisi,</p>
          <br /><br /><br />
          <strong>(....................)</strong>
        </div>
      </div>

      <div className="receipt-footer">
        <strong>Terima kasih telah mempercayakan service kepada GIXTPHONE.</strong>
      </div>
    </div>
  </div>
)}

      </main>
    </div>
  )
}


export default App
