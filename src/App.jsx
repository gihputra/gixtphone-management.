
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import Dashboard from './Dashboard'
import NotaPembelian from './NotaPembelian'



function App() {
  const [selectedServiceOrder, setSelectedServiceOrder] = useState(null)
  const [selectedServiceItems, setSelectedServiceItems] = useState([])
  const [showServiceReceipt, setShowServiceReceipt] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState('dashboard')
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showReturnModal, setShowReturnModal] = useState(false)
  const [returnReason, setReturnReason] = useState('')
  const [returningBookkeeping, setReturningBookkeeping] = useState(null)
 const [savingReturn, setSavingReturn] = useState(false)

const [notification, setNotification] = useState({
  show: false,
  message: '',
  type: 'success'
})
const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
const [deletingBookkeeping, setDeletingBookkeeping] = useState(null)
const [showPurchaseDeleteConfirm, setShowPurchaseDeleteConfirm] = useState(false)
const [deletingPurchase, setDeletingPurchase] = useState(null)
const [showServiceDeleteConfirm, setShowServiceDeleteConfirm] = useState(false)
const [deletingService, setDeletingService] = useState(null)
const [showChangePassword, setShowChangePassword] = useState(false)
const [newPassword, setNewPassword] = useState('')
const [confirmPassword, setConfirmPassword] = useState('')
const [showDeleteDpModal, setShowDeleteDpModal] = useState(false)
const [deletingDp, setDeletingDp] = useState(null)
const [deletingDpLoading, setDeletingDpLoading] = useState(false)
const [showDpStatusOptions, setShowDpStatusOptions] = useState(false)
const [purchaseBookkeepingSearch, setPurchaseBookkeepingSearch] = useState('')



useEffect(() => {
  if (!notification.show) return

  const timer = setTimeout(() => {
    setNotification({
      show: false,
      message: '',
      type: 'success'
    })
  }, 3000)

  return () => clearTimeout(timer)
}, [notification.show, notification.message])

// OTOMATIS MUAT RIWAYAT NOTA SERVICE
useEffect(() => {
  if (page === 'service' && user) {
    loadServices()
  }
}, [page, user])
  

const emptyBookkeepingForm = {
  purchase_date: new Date().toLocaleDateString('en-CA'),
  sale_date: '',
  name: '',
  color: '',
  imei_1: '',
  imei_2: '',
  serial_number: '',
  distributor: 'iBox',
  inter_type: '',
  battery_health: '',
  minus: '',
  phone_condition: '',
  purchase_price: '',
  sale_price: '',
  profit_gigih: '',
  profit_yheni: '',
  notes: ''
}

const [bookkeepingForm, setBookkeepingForm] = useState(emptyBookkeepingForm)
const [bookkeepingData, setBookkeepingData] = useState([])
const [purchaseSource, setPurchaseSource] = useState('')
const [selectedBookkeepingId, setSelectedBookkeepingId] = useState('')
const [showBookkeepingForm, setShowBookkeepingForm] = useState(false)
const [editingBookkeepingId, setEditingBookkeepingId] = useState(null)
const [loadingBookkeeping, setLoadingBookkeeping] = useState(false)
const [savingBookkeeping, setSavingBookkeeping] = useState(false)
const [bookkeepingSearch, setBookkeepingSearch] = useState('')
const [bookkeepingFilter, setBookkeepingFilter] = useState('semua')
const [bookkeepingPage, setBookkeepingPage] = useState(1)
const [selectedBookkeeping, setSelectedBookkeeping] = useState(null)

const [bookkeepingMonth, setBookkeepingMonth] = useState(() => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
})
// PERIODE REKAP BULANAN
const [bookkeepingYear, bookkeepingMonthNumber] = bookkeepingMonth.split('-')

const monthStart = `${bookkeepingMonth}-01`

const lastDay = new Date(
  Number(bookkeepingYear),
  Number(bookkeepingMonthNumber),
  0
).getDate()

const monthEnd =
  `${bookkeepingMonth}-${String(lastDay).padStart(2, '0')}`

 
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
const emptyPurchaseForm = {
  category: 'iPhone',
  seller_name: '',
  seller_phone: '',
  brand: 'Apple',
  model: '',
  color: '',
  imei: '',
  imei2: '',
  serial_number: '',
  battery_health: '',
  distribution: 'iBox',
  inter_type: '',
  phone_condition: '',
  completeness: '',
  minus: '',
  purchase_price: '',
  payment_method: 'Tunai',
  notes: ''
}

const [purchaseForm, setPurchaseForm] = useState(emptyPurchaseForm)
const [purchaseReceipts, setPurchaseReceipts] = useState([])
const [selectedPurchase, setSelectedPurchase] = useState(null)
const [showPurchaseDetail, setShowPurchaseDetail] = useState(false)
const [showPurchaseForm, setShowPurchaseForm] = useState(false)
const [savingPurchase, setSavingPurchase] = useState(false)
const [editingPurchaseId, setEditingPurchaseId] = useState(null)
const [loadingPurchases, setLoadingPurchases] = useState(false)


// ===== NOTA DP HP =====

const emptyDpForm = {
  invoice_no: '',
  customer_name: '',
  customer_phone: '',
  customer_address: '',

  phone_type: 'Apple',
  brand: 'Apple',
  distributor: 'iBox',
  inter_type: '',
  model: '',
  storage: '',
  color: '',
  phone_condition: 'Second',
  battery_health: '',
  completeness: '',
  notes: '',

  agreed_price: '',
  down_payment: '',
  payment_date: new Date().toLocaleDateString('en-CA')
}

const [dpForm, setDpForm] = useState(emptyDpForm)
const [dpReceipts, setDpReceipts] = useState([])
const [selectedDp, setSelectedDp] = useState(null)

const [showDpForm, setShowDpForm] = useState(false)
const [showDpDetail, setShowDpDetail] = useState(false)

const [editingDpId, setEditingDpId] = useState(null)
const [loadingDp, setLoadingDp] = useState(false)
const [savingDp, setSavingDp] = useState(false)

async function savePurchase() {
  if (!purchaseForm.seller_name.trim() || !purchaseForm.model.trim()) {
    setNotification({
      show: true,
      message: 'Nama penjual dan tipe HP wajib diisi!',
      type: 'error'
    })
    return
  }

  setSavingPurchase(true)
  const isEditing = Boolean(editingPurchaseId)

  try {
    const purchaseData = {
      ...purchaseForm,
      color: purchaseForm.color || null,
      serial_number: purchaseForm.category === 'iPhone'
        ? purchaseForm.serial_number || null
        : null,
      battery_health:
        purchaseForm.category === 'iPhone' && purchaseForm.battery_health !== ''
          ? Number(purchaseForm.battery_health)
          : null,
      distribution: purchaseForm.category === 'iPhone'
        ? purchaseForm.distribution
        : null,
      inter_type:
        purchaseForm.category === 'iPhone' &&
        purchaseForm.distribution === 'Inter'
          ? purchaseForm.inter_type || null
          : null,
      purchase_price: Number(purchaseForm.purchase_price) || 0,
    }

    let result

    if (isEditing) {
      result = await supabase
        .from('purchase_receipts')
        .update(purchaseData)
        .eq('id', editingPurchaseId)
    } else {
      result = await supabase
        .from('purchase_receipts')
        .insert([{
          ...purchaseData,
          invoice_no: `GX-BUY-${Date.now()}`,
          created_by: user.id
        }])
    }

    if (result.error) throw result.error

   setNotification({
  show: true,
  message: isEditing
    ? 'Nota pembelian berhasil diperbarui!'
    : 'Nota pembelian berhasil disimpan!',
  type: 'success'
})

    setPurchaseForm(emptyPurchaseForm)
    setEditingPurchaseId(null)
    setShowPurchaseForm(false)
    await loadPurchases()

  } catch (error) {
    alert('Gagal menyimpan nota: ' + error.message)
  } finally {
    setSavingPurchase(false)
  }
}

async function loadPurchases() {
  setLoadingPurchases(true)

  try {
    const { data, error } = await supabase
      .from('purchase_receipts')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    setPurchaseReceipts(data || [])
  } catch (error) {
    alert('Gagal mengambil riwayat pembelian: ' + error.message)
  } finally {
    setLoadingPurchases(false)
  }
}

async function loadBookkeeping() {
  setLoadingBookkeeping(true)

  try {
    const { data, error } = await supabase
      .from('bookkeeping')
      .select('*')
      .order('purchase_date', { ascending: false })

    if (error) throw error

    setBookkeepingData(data || [])
  } catch (error) {
    alert('Gagal mengambil data pembukuan: ' + error.message)
  } finally {
    setLoadingBookkeeping(false)
  }
}

function openBookkeepingForm() {
  setBookkeepingForm(emptyBookkeepingForm)
  setEditingBookkeepingId(null)
  setShowBookkeepingForm(true)
}

function editBookkeeping(item) {
  const isInter = (item.distributor || '').startsWith('Inter')

  setBookkeepingForm({
    purchase_date: item.purchase_date || '',
    sale_date: item.is_returned ? '' : (item.sale_date || ''),
    name: item.name || '',
    color: item.color || '',
    imei_1: item.imei_1 || '',
    imei_2: item.imei_2 || '',
    serial_number: item.serial_number || '',
    distributor: isInter ? 'Inter' : 'iBox',
    inter_type: isInter
      ? item.distributor.replace(/^Inter\s*/, '')
      : '',
    battery_health: item.battery_health || '',
    minus: item.minus || '',
    phone_condition: item.phone_condition || '',
    purchase_price: item.purchase_price ?? '',
    sale_price: item.sale_price ?? '',
    profit_gigih: item.profit_gigih ?? '',
    profit_yheni: item.profit_yheni ?? '',
    notes: item.notes || ''
  })

  setEditingBookkeepingId(item.id)
  setShowBookkeepingForm(true)
}


async function returnBookkeeping() {
  const item = returningBookkeeping
  const reason = returnReason.trim()

  if (!item || !reason) {
    setNotification({
      show: true,
      message: 'Alasan retur wajib diisi.',
      type: 'error'
    })
    return
  }

  setSavingReturn(true)

  const now = new Date()
  const returnDate =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  const history = Array.isArray(item.return_history)
    ? item.return_history
    : []

  const newHistory = [
    ...history,
    {
      sale_date: item.sale_date,
      sale_price: item.sale_price,
      profit_gigih: item.profit_gigih,
      profit_yheni: item.profit_yheni,
      return_date: returnDate,
      return_reason: reason
    }
  ]

  const record = {
    is_returned: true,
    return_date: returnDate,
    return_reason: reason,
    return_history: newHistory,
    sale_date: null,
    sale_price: 0,
    profit_gigih: 0,
    profit_yheni: 0
  }

  try {
    const { data, error } = await supabase.functions.invoke(
      'bookkeeping-sync',
      {
        body: {
          action: 'update',
          id: item.id,
          record
        }
      }
    )

    if (error) throw error
    if (data?.error) throw new Error(data.error)

    const updatedItem = { ...item, ...record }

    setBookkeepingData(prev =>
      prev.map(row => row.id === item.id ? updatedItem : row)
    )

    setSelectedBookkeeping(updatedItem)
    setShowReturnModal(false)
    setReturnReason('')
    setReturningBookkeeping(null)

   setNotification({
  show: true,
  message: 'Retur unit berhasil disimpan.',
  type: 'success'
})
  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menyimpan retur: ' + error.message,
      type: 'error'
    })
  } finally {
    setSavingReturn(false)
  }
}


function deleteBookkeeping(item) {
  setDeletingBookkeeping(item)
  setShowDeleteConfirm(true)
}

async function confirmDeleteBookkeeping() {
  if (!deletingBookkeeping) return

  try {
    const { data, error } = await supabase.functions.invoke(
      'bookkeeping-sync',
      {
        body: {
          action: 'delete',
          id: deletingBookkeeping.id
        }
      }
    )

    if (error) throw error
    if (data?.error) throw new Error(data.error)

    setBookkeepingData(prev =>
      prev.filter(data => data.id !== deletingBookkeeping.id)
    )

    setShowDeleteConfirm(false)
    setDeletingBookkeeping(null)

    setNotification({
      show: true,
      message: 'Data berhasil dihapus.',
      type: 'success'
    })

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menghapus data: ' + error.message,
      type: 'error'
    })
  }
}

function deleteBookkeeping(item) {
  setDeletingBookkeeping(item)
  setShowDeleteConfirm(true)
}

async function confirmDeleteBookkeeping() {
  if (!deletingBookkeeping) return

  try {
    const { data, error } = await supabase.functions.invoke(
      'bookkeeping-sync',
      {
        body: {
          action: 'delete',
          id: deletingBookkeeping.id
        }
      }
    )

    if (error) throw error
    if (data?.error) throw new Error(data.error)

    setBookkeepingData(prev =>
      prev.filter(data => data.id !== deletingBookkeeping.id)
    )

    setShowDeleteConfirm(false)
    setDeletingBookkeeping(null)

    setNotification({
      show: true,
      message: 'Data berhasil dihapus.',
      type: 'success'
    })

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menghapus data: ' + error.message,
      type: 'error'
    })
  }
}

async function saveBookkeeping() {
 if (!bookkeepingForm.name.trim()) {
  setNotification({
    show: true,
    message: 'Nama HP wajib diisi.',
    type: 'error'
  })
  return
}

 if (!bookkeepingForm.purchase_date) {
  setNotification({
    show: true,
    message: 'Tanggal beli wajib diisi.',
    type: 'error'
  })
  return
}

 if (
  bookkeepingForm.distributor === 'Inter' &&
  !bookkeepingForm.inter_type
) {
  setNotification({
    show: true,
    message: 'Pilih tipe Inter terlebih dahulu.',
    type: 'error'
  })
  return
}
  setSavingBookkeeping(true)

 try {
    const existingBookkeeping = bookkeepingData.find(
      item => item.id === editingBookkeepingId
    )

    const payload = {
      return_history: existingBookkeeping?.return_history || [],
      purchase_date: bookkeepingForm.purchase_date,
      sale_date: bookkeepingForm.sale_date || null,
      name: bookkeepingForm.name.trim(),
      color: bookkeepingForm.color,
      imei_1: bookkeepingForm.imei_1,
      imei_2: bookkeepingForm.imei_2,
      serial_number: bookkeepingForm.serial_number,
      distributor:
        bookkeepingForm.distributor === 'Inter'
          ? `Inter ${bookkeepingForm.inter_type}`
          : 'iBox',

purchase_price: bookkeepingForm.purchase_price
  ? Number(bookkeepingForm.purchase_price)
  : null,

battery_health: bookkeepingForm.battery_health
  ? Number(String(bookkeepingForm.battery_health).replace('%', '').trim())
  : null,
  minus: bookkeepingForm.minus || null,
  phone_condition: bookkeepingForm.phone_condition || null,
      sale_price: bookkeepingForm.sale_price
        ? Number(bookkeepingForm.sale_price)
        : null,
      profit_gigih: bookkeepingForm.profit_gigih
        ? Number(bookkeepingForm.profit_gigih)
        : null,
      profit_yheni: bookkeepingForm.profit_yheni
        ? Number(bookkeepingForm.profit_yheni)
        : null,
     notes: bookkeepingForm.notes,
        ...(existingBookkeeping?.is_returned
  ? (
      bookkeepingForm.sale_date
        ? {
            is_returned: false,
            return_date: null,
            return_reason: null
          }
        : {
            is_returned: true
          }
    )
  : {
      is_returned: false,
      return_date: null,
      return_reason: null
    })
  }

    const action = editingBookkeepingId ? 'update' : 'insert'
    console.log('DEBUG BOOKKEEPING:', {
  action,
  editingBookkeepingId,
  payload
})

    const { data, error } = await supabase.functions.invoke(
      'bookkeeping-sync',
      {
        body: editingBookkeepingId
          ? {
              action,
              id: editingBookkeepingId,
              record: payload
            }
          : {
              action,
              record: payload
            }
      }
    )
    if (error) {
      console.log('DETAIL ERROR:', error)

      if (error.context) {
        const responseText = await error.context.clone().text()
        console.log('SERVER RESPONSE:', responseText)
      }

      throw error
    }

    if (data?.error) throw new Error(data.error)
setNotification({
  show: true,
  message: 'Data berhasil disimpan.',
  type: 'success'
})

   setShowBookkeepingForm(false)
setEditingBookkeepingId(null)
setBookkeepingForm(emptyBookkeepingForm)

await loadBookkeeping()

window.scrollTo({
  top: 0,
  behavior: 'smooth'
})
} catch (error) {
  setNotification({
    show: true,
    message: 'Gagal menyimpan data: ' + error.message,
    type: 'error'
  })
} finally {
  setSavingBookkeeping(false)
}
}

// PERIODE REKAP BULANAN
// MENGHITUNG STATUS UNIT PADA AKHIR BULAN
function getMonthlyUnitStatus(item) {
  const history = Array.isArray(item.return_history)
    ? item.return_history
    : []

  const events = []

  const purchaseDate = String(item.purchase_date || '').slice(0, 10)

  if (purchaseDate) {
    events.push({ date: purchaseDate, type: 'purchase' })
  }

  history.forEach(entry => {
    const saleDate = String(entry.sale_date || '').slice(0, 10)
    const returnDate = String(entry.return_date || '').slice(0, 10)

    if (saleDate) {
      events.push({ date: saleDate, type: 'sale' })
    }

    if (returnDate) {
      events.push({ date: returnDate, type: 'return' })
    }
  })

  const currentSaleDate = String(item.sale_date || '').slice(0, 10)
  const currentReturnDate = String(item.return_date || '').slice(0, 10)

  if (currentSaleDate) {
    events.push({ date: currentSaleDate, type: 'sale' })
  }

  const returnAlreadyRecorded = currentReturnDate && history.some(entry =>
    String(entry.return_date || '').slice(0, 10) === currentReturnDate
  )

  if (item.is_returned && currentReturnDate && !returnAlreadyRecorded) {
    events.push({ date: currentReturnDate, type: 'return' })
  }

  // Urutkan seluruh riwayat berdasarkan tanggal
  events.sort((a, b) => a.date.localeCompare(b.date))

  let inStockAtMonthEnd = false
  let latestInStock = false
  let activeDuringMonth = false
  let soldDuringMonth = false

  events.forEach(event => {
    // Hitung status sampai akhir bulan terpilih
    if (event.date <= monthEnd) {
      if (event.type === 'purchase' || event.type === 'return') {
        inStockAtMonthEnd = true
      } else if (event.type === 'sale') {
        inStockAtMonthEnd = false
      }
    }

    // Hitung status terkini berdasarkan seluruh riwayat
    if (event.type === 'purchase' || event.type === 'return') {
      latestInStock = true
    } else if (event.type === 'sale') {
      latestInStock = false
    }

    // Aktivitas pada bulan terpilih
    if (event.date >= monthStart && event.date <= monthEnd) {
      activeDuringMonth = true

      if (event.type === 'sale') {
        soldDuringMonth = true
      }
    }
  })

  // Jika status terkini sudah terjual setelah bulan terpilih,
  // sembunyikan unit dari daftar aktif bulan sebelumnya.
  const hasLaterTransaction = events.some(event => event.date > monthEnd)

  if (hasLaterTransaction && !latestInStock) {
    activeDuringMonth = false
  }

  if (inStockAtMonthEnd && latestInStock) {
    activeDuringMonth = true
  }

  return {
    activeDuringMonth,
    inStockAtMonthEnd,
    soldDuringMonth
  }
}
// DATA UNIT YANG AKTIF DALAM PERIODE BULAN TERPILIH
const monthlyBookkeepingData = bookkeepingData
  .filter(item => getMonthlyUnitStatus(item).activeDuringMonth)
  .sort((a, b) => {
    const getPriority = (item) => {
      const status = getMonthlyUnitStatus(item)

      if (status.inStockAtMonthEnd && item.is_returned) return 1
      if (status.inStockAtMonthEnd) return 0
      return 2
    }

    return getPriority(a) - getPriority(b)
  })


// Pilihan bulan dari riwayat data
const monthOptions = (() => {
  const dates = bookkeepingData
    .flatMap(item => [item.purchase_date, item.sale_date])
    .filter(Boolean)
    .sort()

  const now = new Date()

  const currentMonth =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const firstMonth = dates.length
    ? dates[0].slice(0, 7)
    : currentMonth

  const options = []
  let cursor = new Date(`${firstMonth}-01T00:00:00`)
  const last = new Date('2030-12-01T00:00:00')

  while (cursor <= last) {
    options.push(
      `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`
    )
    cursor.setMonth(cursor.getMonth() + 1)
  }

  return options
})()


// MENGAMBIL RIWAYAT PENJUALAN DALAM BULAN TERPILIH
function getSalesInSelectedMonth(item) {
  const history = Array.isArray(item.return_history)
    ? item.return_history
    : []

  const pastSales = history
    .filter(entry => {
      const date = String(entry.sale_date || '').slice(0, 10)
      return date >= monthStart && date <= monthEnd
    })

  const currentSaleDate = String(item.sale_date || '').slice(0, 10)

  const currentSale =
    currentSaleDate >= monthStart && currentSaleDate <= monthEnd
      ? [{
          sale_date: currentSaleDate,
          sale_price: item.sale_price
        }]
      : []

  return [...pastSales, ...currentSale]
}

const filteredBookkeeping = monthlyBookkeepingData.filter((item) => {
  const search = bookkeepingSearch.toLowerCase().trim()

  const matchesSearch = [
    item.name,
    item.color,
    item.imei_1,
    item.imei_2,
    item.serial_number,
    item.distributor
  ].some(value =>
    String(value || '').toLowerCase().includes(search)
  )
const isSold = getSalesInSelectedMonth(item).length > 0

const matchesFilter =
  bookkeepingFilter === 'semua' ||
  (bookkeepingFilter === 'terjual' && isSold) ||
  (bookkeepingFilter === 'belum' && !isSold)

return matchesSearch && matchesFilter
})

const bookkeepingPerPage = 10

const totalBookkeepingPages = Math.ceil(
  filteredBookkeeping.length / bookkeepingPerPage
)

const paginatedBookkeeping = filteredBookkeeping.slice(
  (bookkeepingPage - 1) * bookkeepingPerPage,
  bookkeepingPage * bookkeepingPerPage
)

function editPurchase(item) {
 setPurchaseForm({
  category: item.category || 'iPhone',
  seller_name: item.seller_name || '',
  seller_phone: item.seller_phone || '',
  brand: item.brand || 'Apple',
  model: item.model || '',
  color: item.color || '',
  imei: item.imei || '',
  imei2: item.imei2 || '',
  serial_number: item.serial_number || '',
  battery_health: item.battery_health ?? '',
  distribution: item.distribution || 'iBox',
  inter_type: item.inter_type || '',
  phone_condition: item.phone_condition || '',
  completeness: '',
  minus: item.minus || '',
  purchase_price: item.purchase_price ?? '',
  payment_method: item.payment_method || 'Tunai',
warranty: item.warranty || 'Tanpa Garansi',
notes: item.notes || ''
})

  setEditingPurchaseId(item.id)
  setShowPurchaseDetail(false)
  setShowPurchaseForm(true)
}
function deletePurchase(item) {
  setDeletingPurchase(item)
  setShowPurchaseDeleteConfirm(true)
}

async function confirmDeletePurchase() {
  if (!deletingPurchase) return

  try {
    const { error } = await supabase
      .from('purchase_receipts')
      .delete()
      .eq('id', deletingPurchase.id)

    if (error) throw error

    setPurchaseReceipts(prev =>
      prev.filter(receipt => receipt.id !== deletingPurchase.id)
    )

    if (selectedPurchase?.id === deletingPurchase.id) {
      setSelectedPurchase(null)
      setShowPurchaseDetail(false)
    }

    setShowPurchaseDeleteConfirm(false)
    setDeletingPurchase(null)

    setNotification({
      show: true,
      message: 'Nota pembelian berhasil dihapus!',
      type: 'success'
    })

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menghapus nota: ' + error.message,
      type: 'error'
    })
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


// ===== FUNGSI RIWAYAT NOTA DP =====

async function loadDpReceipts() {
  setLoadingDp(true)

  try {
    const { data, error } = await supabase
      .from('dp_receipts')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    setDpReceipts(data || [])
  } catch (error) {
    alert('Gagal mengambil riwayat DP: ' + error.message)
  } finally {
    setLoadingDp(false)
  }
}

// HITUNG BATAS PENCARIAN 7 HARI
function getDpDeadline(paymentDate) {
  if (!paymentDate) return '-'

  const date = new Date(`${paymentDate}T00:00:00`)
  date.setDate(date.getDate() + 7)

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

// UPDATE STATUS NOTA DP
async function updateDpStatus(id, newStatus) {
  try {
    const { error } = await supabase
      .from('dp_receipts')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) throw error

    const updatedDp = {
      ...selectedDp,
      status: newStatus
    }

    setSelectedDp(updatedDp)

    setDpReceipts(prev =>
      prev.map(item =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    )

    setNotification({
      show: true,
      message: 'Status nota DP berhasil diperbarui!',
      type: 'success'
    })

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal memperbarui status: ' + error.message,
      type: 'error'
    })
  }
}

// ===== FUNGSI SIMPAN NOTA DP =====

async function saveDpReceipt() {
  if (
    !dpForm.customer_name.trim() ||
    !dpForm.model.trim()
  ) {
    setNotification({
      show: true,
      message: 'Nama pelanggan dan model HP wajib diisi!',
      type: 'error'
    })
    return
  }

  if (!Number(dpForm.down_payment) || Number(dpForm.down_payment) <= 0) {
    setNotification({
      show: true,
      message: 'Nominal DP harus lebih dari 0!',
      type: 'error'
    })
    return
  }

  if (!user?.id) {
    setNotification({
      show: true,
      message: 'Sesi login tidak ditemukan. Silakan login kembali.',
      type: 'error'
    })
    return
  }

  setSavingDp(true)
  const isEditing = Boolean(editingDpId)

  try {
    const dpData = {
      ...dpForm,
      distributor: dpForm.phone_type === 'Apple' ? (dpForm.distributor || 'iBox') : null,
      inter_type: dpForm.phone_type === 'Apple' && dpForm.distributor === 'Inter'
        ? (dpForm.inter_type || null)
        : null,
      invoice_no: editingDpId
        ? dpForm.invoice_no
        : `GX-DP-${Date.now()}`,
      agreed_price: Number(dpForm.agreed_price || 0),
      down_payment: Number(dpForm.down_payment || 0),
      status: isEditing
        ? (dpReceipts.find(item => item.id === editingDpId)?.status || 'DP Sudah Diterima')
        : 'DP Sudah Diterima',
      created_by: user.id
    }

    let result

    if (editingDpId) {
      const { error } = await supabase
        .from('dp_receipts')
        .update(dpData)
        .eq('id', editingDpId)

      if (error) throw error
    } else {
      const { error } = await supabase
        .from('dp_receipts')
        .insert([dpData])

      if (error) throw error
    }

    await loadDpReceipts()

    setDpForm(emptyDpForm)
    setEditingDpId(null)
    setShowDpForm(false)

    setNotification({
      show: true,
      message: isEditing
        ? 'Nota DP berhasil diperbarui!'
        : 'Nota DP berhasil disimpan!',
      type: 'success'
    })

  } catch (error) {
    console.error('Gagal menyimpan DP:', error)

    setNotification({
      show: true,
      message: 'Gagal menyimpan nota DP: ' + error.message,
      type: 'error'
    })
  } finally {
    setSavingDp(false)
  }
}


function deleteDpReceipt(item) {
  setDeletingDp(item)
  setShowDeleteDpModal(true)
}

async function confirmDeleteDpReceipt() {
  if (!deletingDp || deletingDpLoading) return

  setDeletingDpLoading(true)

  try {
    const { error } = await supabase
      .from('dp_receipts')
      .delete()
      .eq('id', deletingDp.id)

    if (error) throw error

    setDpReceipts(prev =>
      prev.filter(row => row.id !== deletingDp.id)
    )

    if (selectedDp?.id === deletingDp.id) {
      setSelectedDp(null)
      setShowDpDetail(false)
    }

    setShowDeleteDpModal(false)
    setDeletingDp(null)

    setNotification({
      show: true,
      message: 'Nota DP berhasil dihapus!',
      type: 'success'
    })
  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menghapus nota DP: ' + error.message,
      type: 'error'
    })
  } finally {
    setDeletingDpLoading(false)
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

// TAMBAHKAN FUNGSI BARU DI SINI
async function handleChangePassword() {
  if (!newPassword || !confirmPassword) {
    alert('Password baru dan konfirmasi wajib diisi!')
    return
  }

  if (newPassword.length < 6) {
    alert('Password minimal 6 karakter!')
    return
  }

  if (newPassword !== confirmPassword) {
    alert('Konfirmasi password tidak cocok!')
    return
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword
  })

  if (error) {
    alert('Gagal mengganti password: ' + error.message)
    return
  }

  setShowChangePassword(false)
  setNewPassword('')
  setConfirmPassword('')

  setNotification({
    show: true,
    message: 'Password berhasil diganti!',
    type: 'success'
  })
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


async function saveService() {
  if (!serviceForm.customer_name.trim() || !serviceForm.phone_model.trim()) {
    setNotification({
      show: true,
      message: 'Nama pelanggan dan tipe HP wajib diisi!',
      type: 'error'
    })
    return
  }

 const total = serviceItems
  .filter(item => item.description?.trim())
  .reduce((sum, item) => {
    return sum +
      (Number(item.quantity) || 1) *
      (Number(item.unit_price) || 0)
  }, 0)

const dp = Number(serviceForm.down_payment || 0)

  if (dp > total) {
    setNotification({
      show: true,
      message: 'DP tidak boleh lebih besar dari total biaya!',
      type: 'error'
    })
    return
  }

  setSavingService(true)

  try {
    const serviceData = {
      ...serviceForm,
      total_amount: total,
      down_payment: dp,
      remaining_payment: total - dp
    }

    let serviceId = editingServiceId

    if (editingServiceId) {
      const { error } = await supabase
        .from('service_orders')
        .update(serviceData)
        .eq('id', editingServiceId)

      if (error) throw error
    } else {
      const { data, error } = await supabase
        .from('service_orders')
        .insert([{
          ...serviceData,
          invoice_no: `GX-SRV-${Date.now()}`,
          created_by: user.id
        }])
        .select()
        .single()

      if (error) throw error

      serviceId = data.id
    }

    const { error: deleteItemsError } = await supabase
      .from('service_order_items')
      .delete()
      .eq('service_order_id', serviceId)

    if (deleteItemsError) throw deleteItemsError

    const itemsToSave = serviceItems
      .filter(item => item.description?.trim())
      .map(item => ({
        service_order_id: serviceId,
        description: item.description,
        part_number: item.part_number || '',
        quantity: Number(item.quantity || 1),
        unit_price: Number(item.unit_price || 0),
        subtotal:
          Number(item.quantity || 1) *
          Number(item.unit_price || 0)
      }))

    if (itemsToSave.length > 0) {
      const { error } = await supabase
        .from('service_order_items')
        .insert(itemsToSave)

      if (error) throw error
    }

    await loadServices()

    setShowServiceForm(false)
    setEditingServiceId(null)
    setServiceForm(emptyServiceForm)
    setServiceItems([
      { description: '', part_number: '', quantity: 1, unit_price: 0 }
    ])

    setNotification({
      show: true,
      message: editingServiceId
        ? 'Nota service berhasil diperbarui.'
        : 'Nota service berhasil disimpan.',
      type: 'success'
    })

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menyimpan nota: ' + error.message,
      type: 'error'
    })
  } finally {
    setSavingService(false)
  }
}


async function viewService(order) {
  try {
    const { data: items, error } = await supabase
      .from('service_order_items')
      .select('*')
      .eq('service_order_id', order.id)

    if (error) throw error

    setSelectedServiceOrder(order)
    setSelectedServiceItems(items || [])
    setShowServiceReceipt(true)

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal membuka detail nota: ' + error.message,
      type: 'error'
    })
  }
}


function deleteService(order) {
  setDeletingService(order)
  setShowServiceDeleteConfirm(true)
}

async function confirmDeleteService() {
  if (!deletingService) return

  try {
    const { error } = await supabase
      .from('service_orders')
      .delete()
      .eq('id', deletingService.id)

    if (error) throw error

    setServiceOrders(prev =>
      prev.filter(item => item.id !== deletingService.id)
    )

    setShowServiceDeleteConfirm(false)
    setDeletingService(null)

    setNotification({
      show: true,
      message: 'Nota service berhasil dihapus.',
      type: 'success'
    })

  } catch (error) {
    setNotification({
      show: true,
      message: 'Gagal menghapus nota: ' + error.message,
      type: 'error'
    })
  }
}
 



async function downloadServicePDF(shareToWhatsApp = false) {
  const source = document.getElementById('service-receipt-content')

  if (!source) {
    alert('Tampilan nota service tidak ditemukan!')
    return
  }

  let exportNode

  
  try {
    if (document.fonts?.ready) await document.fonts.ready

    // Buat salinan nota untuk proses export PDF.
    exportNode = source.cloneNode(true)

    Object.assign(exportNode.style, {
      position: 'fixed',
      left: '-12000px',
      top: '0',
      display: 'flex',
      flexDirection: 'column',
           width: '756px',
      minWidth: '756px',
      maxWidth: '756px',
      zoom: '1',
      transform: 'none',
      margin: '0',
      boxSizing: 'border-box',
      overflow: 'visible',
      background: '#ffffff',
      boxShadow: 'none'
    })

    // Override aturan tinggi halaman yang sebelumnya membuat isi tertekan.
    exportNode.style.setProperty('height', 'auto', 'important')
    exportNode.style.setProperty('min-height', '27cm', 'important')
    exportNode.style.setProperty('max-height', 'none', 'important')
    exportNode.style.setProperty('min-width', '756px', 'important')
    exportNode.style.setProperty('max-width', '756px', 'important')
    exportNode.style.setProperty('zoom', '1', 'important')
    exportNode.style.setProperty('transform', 'none', 'important')

    // Jangan biarkan flex-shrink mengecilkan tabel/detail saat konten panjang.
    Array.from(exportNode.children).forEach(child => {
      child.style.setProperty('flex-shrink', '0', 'important')
    })

    const footer = exportNode.querySelector('.sr-footer')
    if (footer) {
      footer.style.setProperty('flex', '0 0 132px', 'important')
      footer.style.setProperty('flex-shrink', '0', 'important')
    }

    document.body.appendChild(exportNode)

    await Promise.all(
      [...exportNode.querySelectorAll('img')].map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve()
        return new Promise(resolve => {
          img.onload = resolve
          img.onerror = resolve
        })
      })
    )

    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )

    const fullHeight = Math.max(
      exportNode.scrollHeight,
      exportNode.getBoundingClientRect().height
    )

    const canvas = await html2canvas(exportNode, {
      scale: 2,
            width: 756,
      height: fullHeight,
      windowWidth: 1200,
      windowHeight: Math.max(1600, fullHeight + 100),
      scrollX: 0,
      scrollY: 0,
      backgroundColor: '#ffffff',
      useCORS: true,
      allowTaint: false,
      logging: false
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Gagal merender nota service.')
    }

   const pdfWidth = 200
const pdfHeight = (canvas.height / canvas.width) * pdfWidth
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pdfWidth, pdfHeight],
      compress: true
    })

    pdf.addImage(
      canvas.toDataURL('image/jpeg', 0.95),
      'JPEG',
      0,
      0,
      pdfWidth,
      pdfHeight,
      undefined,
      'FAST'
    )

    const fileName = `Nota-Service-${selectedServiceOrder?.invoice_no || 'GixtPhone'}.pdf`

    if (shareToWhatsApp) {
      const file = new File(
        [pdf.output('blob')],
        fileName,
        { type: 'application/pdf' }
      )

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Nota Service GixtPhone',
          text: 'Berikut nota service dari GixtPhone.'
        })
        return
      }

      pdf.save(fileName)
      window.open(
        'https://wa.me/?text=' + encodeURIComponent(
          'Berikut nota service dari GixtPhone. Silakan lampirkan PDF nota yang baru diunduh.'
        ),
        '_blank'
      )
      return
    }

    pdf.save(fileName)
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Berbagi nota service dibatalkan oleh pengguna.')
      return
    }

    console.error('Gagal membuat PDF nota service:', error)
    alert('Gagal membuat PDF nota service: ' + error.message)
  } finally {
    if (exportNode?.parentNode) exportNode.parentNode.removeChild(exportNode)
  }
}

async function downloadPurchasePDF(shareToWhatsApp = false) {
  const source = document.getElementById('purchase-receipt-content')

  if (!source || !selectedPurchase) {
    alert('Data nota pembelian tidak ditemukan. Tutup lalu buka kembali Detail.')
    return
  }

  let exportNode

  try {
    if (document.fonts?.ready) await document.fonts.ready

    // Salinan export terpisah: menghapus zoom .47 yang hanya untuk preview HP.
    exportNode = source.cloneNode(true)
    Object.assign(exportNode.style, {
      position: 'fixed',
      left: '-12000px',
      top: '0',
      display: 'block',
      width: '718px',
      minWidth: '718px',
      maxWidth: '718px',
      height: 'auto',
      minHeight: '0',
      maxHeight: 'none',
      zoom: '1',
      transform: 'none',
      margin: '0',
      boxSizing: 'border-box',
      overflow: 'visible',
      background: '#ffffff',
      boxShadow: 'none'
    })

    exportNode.style.setProperty('width', '718px', 'important')
    exportNode.style.setProperty('min-width', '718px', 'important')
    exportNode.style.setProperty('max-width', '718px', 'important')
    exportNode.style.setProperty('zoom', '1', 'important')
    exportNode.style.setProperty('transform', 'none', 'important')
    document.body.appendChild(exportNode)

    await Promise.all(
      [...exportNode.querySelectorAll('img')].map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve()
        return new Promise(resolve => {
          img.onload = resolve
          img.onerror = resolve
        })
      })
    )

    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )

    const canvas = await html2canvas(exportNode, {
      scale: 2,
      width: 718,
      windowWidth: 1200,
      windowHeight: Math.max(1600, exportNode.scrollHeight + 100),
      scrollX: 0,
      scrollY: 0,
      backgroundColor: '#ffffff',
      useCORS: true,
      allowTaint: false,
      logging: false
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Gagal merender nota pembelian.')
    }

        const hasil = document.createElement('canvas')
    hasil.width = canvas.width
    hasil.height = canvas.height - 4
    hasil.getContext('2d').drawImage(canvas, 0, 0)

    const pdfWidth = 190
    const pdfHeight = (hasil.height / hasil.width) * pdfWidth
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pdfWidth, pdfHeight],
      compress: true
    })


    pdf.addImage(
            hasil.toDataURL('image/jpeg', 0.95),
      'JPEG',
      0,
      0,
      pdfWidth,
      pdfHeight,
      undefined,
      'FAST'
    )

        pdf.setFillColor(4, 40, 90)
        pdf.rect(0, pdfHeight - 0.7, pdfWidth, 1.5, 'F')

   const fileName = `Nota-Pembelian-${selectedPurchase.invoice_no || 'GixtPhone'}.pdf`

if (shareToWhatsApp) {
  const file = new File(
    [pdf.output('blob')],
    fileName,
    { type: 'application/pdf' }
  )

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: 'Nota Pembelian GixtPhone',
      text: 'Berikut nota pembelian dari GixtPhone.'
    })
    return
  }

  pdf.save(fileName)

  window.open(
    'https://wa.me/?text=' +
      encodeURIComponent(
        'Berikut nota pembelian dari GixtPhone. Silakan lampirkan PDF nota yang baru diunduh.'
      ),
    '_blank'
  )
  return
}

pdf.save(fileName)
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Berbagi nota dibatalkan oleh pengguna.')
      return
    }

    console.error('Gagal membuat PDF nota pembelian:', error)
    alert('Gagal membuat PDF nota pembelian: ' + error.message)
  } finally {
    if (exportNode?.parentNode) exportNode.parentNode.removeChild(exportNode)
  }
}


async function downloadDpPDF(shareToWhatsApp = false) {
  const source = document.getElementById('dp-receipt-content')

  if (!source || !selectedDp) {
    alert('Data nota DP tidak ditemukan. Tutup lalu buka kembali Detail.')
    return
  }

  let exportNode

  try {
    if (document.fonts?.ready) await document.fonts.ready

    // PDF memakai ukuran dan rasio yang sama seperti Nota Pembelian:
    // 190 x 280 mm. Ukuran ini konsisten dari desktop maupun HP.
    const exportWidth = 718
    const exportHeight = 1058

    exportNode = source.cloneNode(true)
    exportNode.classList.add('dp-pdf-export')

    Object.assign(exportNode.style, {
      position: 'fixed',
      left: '-12000px',
      top: '0',
      display: 'flex',
      flexDirection: 'column',
      width: `${exportWidth}px`,
      minWidth: `${exportWidth}px`,
      maxWidth: `${exportWidth}px`,
      height: `${exportHeight}px`,
      minHeight: `${exportHeight}px`,
      maxHeight: `${exportHeight}px`,
      zoom: '1',
      transform: 'none',
      margin: '0',
      boxSizing: 'border-box',
      overflow: 'hidden',
      background: '#ffffff',
      boxShadow: 'none'
    })

    exportNode.style.setProperty('width', `${exportWidth}px`, 'important')
    exportNode.style.setProperty('min-width', `${exportWidth}px`, 'important')
    exportNode.style.setProperty('max-width', `${exportWidth}px`, 'important')
    exportNode.style.setProperty('height', `${exportHeight}px`, 'important')
    exportNode.style.setProperty('min-height', `${exportHeight}px`, 'important')
    exportNode.style.setProperty('max-height', `${exportHeight}px`, 'important')
    exportNode.style.setProperty('zoom', '1', 'important')
    exportNode.style.setProperty('transform', 'none', 'important')

       exportNode.style.setProperty('zoom', '1', 'important')
    exportNode.style.setProperty('transform', 'none', 'important')


    // Ganti dropdown status dengan teks status aktif agar hasil PDF rapi.
    const sourceSelects = source.querySelectorAll('select')
    const exportSelects = exportNode.querySelectorAll('select')

    sourceSelects.forEach((original, index) => {
      const cloned = exportSelects[index]
      if (!cloned) return

      const statusText =
        original.options[original.selectedIndex]?.text || original.value || '-'

      const statusValue = document.createElement('div')
      statusValue.className = `${original.className} dp-pdf-status-value`
      statusValue.textContent = statusText
            const panah = document.createElement('span')
      panah.textContent = '▼'
      panah.style.marginLeft = 'auto'
      statusValue.appendChild(panah)
      statusValue.style.cssText = [
        'display:flex',
        'align-items:center',
        'width:100%',
        'height:27px',
        'min-height:27px',
        'margin:0',
        'padding:4px 9px',
        'box-sizing:border-box',
        'border:1px solid #9bc9aa',
        'border-radius:6px',
        'background:#ffffff',
        'color:#174b33',
        'font-family:inherit',
        'font-size:10px',
        'font-weight:700',
        'line-height:1.2',
        'text-align:left'
      ].join(';')

      cloned.replaceWith(statusValue)
    })

    document.body.appendChild(exportNode)

    await Promise.all(
      [...exportNode.querySelectorAll('img')].map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve()
        return new Promise(resolve => {
          img.onload = resolve
          img.onerror = resolve
        })
      })
    )

    if (document.fonts?.ready) await document.fonts.ready
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )

    const canvas = await html2canvas(exportNode, {
      scale: 2,
      width: exportWidth,
      height: exportHeight,
      windowWidth: 1200,
      windowHeight: 1400,
      scrollX: 0,
      scrollY: 0,
      backgroundColor: '#ffffff',
      useCORS: true,
      allowTaint: false,
      logging: false
    })

    if (!canvas.width || !canvas.height) {
      throw new Error('Gagal merender nota DP.')
    }

    // Ukuran halaman sama dengan Nota Pembelian (190 x 280 mm).
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [190, 280],
      compress: true
    })

    pdf.addImage(
      canvas.toDataURL('image/jpeg', 0.97),
      'JPEG',
      0,
      0,
      190,
      280,
      undefined,
      'FAST'
    )

    const fileName = `Nota-DP-${selectedDp.invoice_no || 'GixtPhone'}.pdf`

    if (shareToWhatsApp) {
      const file = new File(
        [pdf.output('blob')],
        fileName,
        { type: 'application/pdf' }
      )

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Nota DP HP GixtPhone',
          text: 'Berikut nota DP HP dari GixtPhone.'
        })
        return
      }

      pdf.save(fileName)
      window.open(
        'https://wa.me/?text=' + encodeURIComponent(
          'Berikut nota DP HP dari GixtPhone. Silakan lampirkan PDF nota yang baru diunduh.'
        ),
        '_blank'
      )
      return
    }

    pdf.save(fileName)
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Berbagi nota DP dibatalkan oleh pengguna.')
      return
    }

    console.error('Gagal membuat PDF nota DP:', error)
    alert('Gagal membuat PDF nota DP: ' + error.message)
  } finally {
    if (exportNode?.parentNode) exportNode.parentNode.removeChild(exportNode)
  }
}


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
<div className="password-input-wrapper">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Masukkan password"
    value={password}
    onChange={e => setPassword(e.target.value)}
    required
  />

  <button
    type="button"
    className="toggle-password"
    onClick={() => setShowPassword(!showPassword)}
    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
  >
    {showPassword ? (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
        <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.3 2.5-2.5 3.5" />
        <path d="M6.2 6.2C4.1 7.4 2.6 9.3 2 12c1 3 5 7 10 7 1.2 0 2.3-.2 3.3-.6" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )}
  </button>
</div>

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
  <div
    className="header-brand"
    style={{ cursor: 'pointer' }}
    onClick={() => {
      setPage('dashboard')
      setShowMobileMenu(false)
    }}
  >
    <div className="header-logo">G</div>

    <div className="header-brand-text">
      <h1>GIXTPHONE</h1>
      <p>Manajemen Stok & Transaksi HP</p>
    </div>
  </div>

  <button
    type="button"
    className="mobile-menu-toggle"
    onClick={() => setShowMobileMenu(!showMobileMenu)}
    aria-label="Menu akun"
    aria-expanded={showMobileMenu}
  >
    {showMobileMenu ? '✕' : '☰'}
  </button>

  {showMobileMenu && (
    <div
      className="menu-backdrop"
      onClick={() => setShowMobileMenu(false)}
    />
  )}

  <div className={`header-account ${showMobileMenu ? 'is-open' : ''}`}>
    <span className="header-user-email">{user.email}</span>

    <button
      type="button"
      className="header-menu-home"
      onClick={() => {
        setPage('dashboard')
        setShowMobileMenu(false)
      }}
    >
      🏠 Menu Utama
    </button>

    <button
      type="button"
      onClick={() => {
        setShowChangePassword(true)
        setShowMobileMenu(false)
      }}
    >
      Ganti Password
    </button>

    <button
      type="button"
      onClick={() => {
        setShowMobileMenu(false)
        handleLogout()
      }}
    >
      Keluar
    </button>
  </div>
</header>

      
      <main
  key={page}
  className="dashboard-main page-transition"
>

        {showChangePassword && (
  <div className="delete-modal-overlay">
    <div className="delete-modal">
      <h3>Ganti Password</h3>

    <div className="password-field">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Password baru"
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
    aria-label="Tampilkan atau sembunyikan password"
  >
    <icon name={showPassword ? "eye-off" : "eye"} />
  </button>
</div>

     <div className="password-field">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Konfirmasi password baru"
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
    aria-label="Tampilkan atau sembunyikan password"
  >
    <icon name={showPassword ? "eye-off" : "eye"} />
  </button>
</div>

      <div className="action-buttons">
        <button
          className="secondary-button"
          onClick={() => {
            setShowChangePassword(false)
            setNewPassword('')
            setConfirmPassword('')
          }}
        >
          Batal
        </button>

        <button
          className="primary-button"
          onClick={handleChangePassword}
        >
          Simpan Password
        </button>
      </div>
    </div>
  </div>
)}

  {notification.show && (
    <div className={`custom-notification ${notification.type}`}>
      <span className="notification-icon">
        {notification.type === 'success' ? '✓' : '⚠'}
      </span>
      <span className="notification-message">
        {notification.message}
      </span>
      <button
        type="button"
        onClick={() => setNotification({
          show: false,
          message: '',
          type: 'success'
        })}
      >
        ×
      </button>
    </div>
  )}
  {showDeleteConfirm && (
  <div className="delete-modal-overlay">
    <div className="delete-modal">
      <div className="delete-modal-icon">🗑</div>

      <h3>Hapus Data Rekap?</h3>

      <p>
        Yakin ingin menghapus data
        <strong> {deletingBookkeeping?.name}</strong>?
        Data yang dihapus tidak dapat dikembalikan.
      </p>

      <div className="delete-modal-actions">
        <button
          type="button"
          className="delete-cancel-btn"
          onClick={() => {
            setShowDeleteConfirm(false)
            setDeletingBookkeeping(null)
          }}
        >
          Batal
        </button>

        <button
          type="button"
          className="delete-confirm-btn"
          onClick={confirmDeleteBookkeeping}
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
)}

{showPurchaseDeleteConfirm && (
  <div className="delete-modal-overlay">
    <div className="delete-modal">
      <div className="delete-modal-icon">🗑</div>

      <h3>Hapus Nota Pembelian?</h3>

      <p>
        Yakin ingin menghapus nota
        <strong> {deletingPurchase?.invoice_no}</strong>
         {' '}milik{' '}
        <strong> {deletingPurchase?.seller_name}</strong>?
        Data yang dihapus tidak dapat dikembalikan.
      </p>

      <div className="delete-modal-actions">
        <button
          type="button"
          className="delete-cancel-btn"
          onClick={() => {
            setShowPurchaseDeleteConfirm(false)
            setDeletingPurchase(null)
          }}
        >
          Batal
        </button>

        <button
          type="button"
          className="delete-confirm-btn"
          onClick={confirmDeletePurchase}
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
)}
{showServiceDeleteConfirm && (
  <div className="delete-modal-overlay">
    <div className="delete-modal">
      <div className="delete-modal-icon">🗑</div>

      <h3>Hapus Nota Service?</h3>

      <p>
        Yakin ingin menghapus nota
        <strong> {deletingService?.invoice_no}</strong>
        {' '}milik{' '}
        <strong> {deletingService?.customer_name}</strong>?
        Data yang dihapus tidak dapat dikembalikan.
      </p>

      <div className="delete-modal-actions">
        <button
          type="button"
          className="delete-cancel-btn"
          onClick={() => {
            setShowServiceDeleteConfirm(false)
            setDeletingService(null)
          }}
        >
          Batal
        </button>

        <button
          type="button"
          className="delete-confirm-btn"
          onClick={confirmDeleteService}
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
)}

 {page === 'dashboard' && (
  <Dashboard
    onOpen={async (target) => {
      setPage(target)

      if (target === 'bookkeeping') {
        await loadBookkeeping()
      }

      if (target === 'purchase') {
        setShowPurchaseForm(false)
        await loadPurchases()
      }

      if (target === 'dp') {
        setShowDpForm(false)
        await loadDpReceipts()
      }
    }}
  />
)}
{page === 'bookkeeping' && (
  <div className="page-container bookkeeping-page">
   

{showBookkeepingForm && (
  <div className="form-card bookkeeping-form-card">
    <div className="page-header bookkeeping-header">
      <div>
        <h2>{editingBookkeepingId ? 'Edit Data Rekap' : 'Tambah Data Rekap'}</h2>
        <p>Isi informasi perangkat dan transaksi jual beli HP.</p>
      </div>
    </div>

    <h3>Informasi Perangkat</h3>

    <div className="form-grid">
     <label>Nama HP
  <input
    list="riwayat-nama-hp"
    value={bookkeepingForm.name}
    onChange={(e) =>
      setBookkeepingForm({
        ...bookkeepingForm,
        name: e.target.value
      })
    }
    placeholder="Contoh: iPhone 13 128 GB"
  />

  <datalist id="riwayat-nama-hp">
    {[...new Set(
      bookkeepingData
        .map(item => item.name)
        .filter(Boolean)
    )].map((nama, index) => (
      <option key={index} value={nama} />
    ))}
  </datalist>
</label>

      <label>Warna
        <input value={bookkeepingForm.color} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, color: e.target.value })} />
      </label>

      <label>IMEI 1
        <input value={bookkeepingForm.imei_1} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, imei_1: e.target.value })} />
      </label>

      <label>IMEI 2
        <input value={bookkeepingForm.imei_2} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, imei_2: e.target.value })} />
      </label>

      <label>Serial Number
        <input value={bookkeepingForm.serial_number} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, serial_number: e.target.value })} />
      </label>

      <label>Distributor
        <select value={bookkeepingForm.distributor} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, distributor: e.target.value, inter_type: e.target.value === 'Inter' ? bookkeepingForm.inter_type : '' })}>
          <option value="iBox">iBox</option>
          <option value="Inter">Inter</option>
        </select>
      </label>

      {bookkeepingForm.distributor === 'Inter' && (
        <label>Tipe Inter
          <select value={bookkeepingForm.inter_type} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, inter_type: e.target.value })}>
            <option value="">Pilih Tipe Inter</option>
            <option value="All Operator">All Operator</option>
            <option value="Register">Register</option>
            <option value="Bea Cukai">Bea Cukai</option>
          </select>
        </label>
      )}

      <label>Battery Health
        <input value={bookkeepingForm.battery_health} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, battery_health: e.target.value })} placeholder="Contoh: 88%" />
      </label>

      <label>Minus
  <input
    value={bookkeepingForm.minus || ''}
    onChange={(e) => setBookkeepingForm({
      ...bookkeepingForm,
      minus: e.target.value
    })}
    placeholder="Contoh: LCD shadow, kamera buram"
  />
</label>

      <label>Kondisi
        <input value={bookkeepingForm.phone_condition} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, phone_condition: e.target.value })} placeholder="Baru / Bekas" />
      </label>
    </div>

    <h3>Informasi Transaksi</h3>

    <div className="form-grid">
      <label>Tanggal Beli
        <input type="date" value={bookkeepingForm.purchase_date} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, purchase_date: e.target.value })} />
      </label>

      <label>Tanggal Jual
        <input type="date" value={bookkeepingForm.sale_date} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, sale_date: e.target.value })} />
      </label>

     
<label>Harga Beli
  <input
    type="text"
    inputMode="numeric"
    value={String(bookkeepingForm.purchase_price || '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
    onChange={(e) => setBookkeepingForm({
      ...bookkeepingForm,
      purchase_price: e.target.value.replace(/\D/g, '')
    })}
  />
</label>


      
<label>Harga Jual
  <input
    type="text"
    inputMode="numeric"
    value={String(bookkeepingForm.sale_price || '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
    onChange={(e) => setBookkeepingForm({
      ...bookkeepingForm,
      sale_price: e.target.value.replace(/\D/g, '')
    })}
  />
</label>
<label>Profit Gigih
  <input
    type="text"
    inputMode="text"
    value={`${String(bookkeepingForm.profit_gigih || '').startsWith('-') ? '-' : ''}${String(bookkeepingForm.profit_gigih || '').replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`}
    onChange={(e) => setBookkeepingForm({
      ...bookkeepingForm,
      profit_gigih: e.target.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, '')
    })}
  />
</label>
<label>Profit Yheni
  <input
    type="text"
    inputMode="text"
    value={`${String(bookkeepingForm.profit_yheni || '').startsWith('-') ? '-' : ''}${String(bookkeepingForm.profit_yheni || '').replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`}
    onChange={(e) => setBookkeepingForm({
      ...bookkeepingForm,
      profit_yheni: e.target.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, '')
    })}
  />
</label>
      <label>Catatan
        <textarea value={bookkeepingForm.notes} onChange={(e) => setBookkeepingForm({ ...bookkeepingForm, notes: e.target.value })} />
      </label>

    </div>

  
<div className="form-actions">
  <button
    type="button"
    className="btn-secondary"
    onClick={() => {
      setShowBookkeepingForm(false)
      setEditingBookkeepingId(null)

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }}
  >
    Batal
  </button>

  <button
    type="button"
    className="btn-primary"
    onClick={saveBookkeeping}
    disabled={savingBookkeeping}
  >
    {savingBookkeeping ? 'Menyimpan...' : 'Simpan Data'}
  </button>
</div>
</div>
)}


{!showBookkeepingForm && (
  <>
   
<div className="rk-hero">
  <div className="rk-icon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M11 18h2" />
    </svg>
  </div>

  <div className="rk-text">
    <h2>Rekap Jual Beli HP</h2>
    <p>Kelola data pembelian dan penjualan HP dengan mudah.</p>
  </div>

  <button type="button" className="rk-back" onClick={() => setPage('dashboard')}>
    Kembali
  </button>

  <button type="button" className="rk-add" onClick={openBookkeepingForm}>
    <b>+</b>
    <span>Tambah<br />Data Rekap</span>
  </button>
</div>

<div className="bookkeeping-summary">

  <div className="summary-card">
    <div className="summary-icon">📱</div>
    <div>
      <p>Total Unit</p>
      <h2>{monthlyBookkeepingData.length} Unit</h2>
    </div>
  </div>

  <div className="summary-card">
  <div className="summary-icon">🛍️</div>
  <div>
    <p>Sudah Terjual</p>
    <h2>
      {monthlyBookkeepingData.filter(item => {
        const status = getMonthlyUnitStatus(item)

        return status.soldDuringMonth && !status.inStockAtMonthEnd
      }).length} Unit
    </h2>
  </div>
</div>

 <div className="summary-card">
  <div className="summary-icon">📦</div>
  <div>
    <p>Belum Terjual</p>
    <h2>
      {monthlyBookkeepingData.filter(item =>
        getMonthlyUnitStatus(item).inStockAtMonthEnd
      ).length} Unit
    </h2>
  </div>
</div>

 <div className="summary-card">
  <div className="summary-icon">💰</div>
  <div>
    <p>Total Profit</p>
    <h2>
      {new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
      }).format(
        monthlyBookkeepingData.reduce((total, item) => {
          const saleDate = String(item.sale_date || '').slice(0, 10)

          if (
            !saleDate ||
            item.is_returned ||
            saleDate < monthStart ||
            saleDate > monthEnd
          ) {
            return total
          }

          const profit =
            Number(item.sale_price || 0) -
            Number(item.purchase_price || 0)

          return total + profit
        }, 0)
      )}
    </h2>
  </div>
</div>

</div>


<div className="bookkeeping-search-bar">
  <div className="bookkeeping-search-input">
    <span>📅</span>
    <select
      id="bookkeeping-month"
      value={bookkeepingMonth}
      onChange={(e) => {
        setBookkeepingMonth(e.target.value)
        setBookkeepingPage(1)
      }}
    >
      {monthOptions.map(month => (
        <option key={month} value={month}>
          {new Date(`${month}-01T00:00:00`).toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric'
          })}
        </option>
      ))}
    </select>
  </div>
</div>


<div className="bookkeeping-search-bar">
  <div className="bookkeeping-search-input">
    <span>🔍</span>
    <input
      type="text"
      placeholder="Cari nama HP, IMEI, warna, nomor seri..."
      value={bookkeepingSearch}
      onChange={(e) => {
        setBookkeepingSearch(e.target.value)
        setBookkeepingPage(1)
      }}
    />
  </div>

  <select
    value={bookkeepingFilter}
    onChange={(e) => {
      setBookkeepingFilter(e.target.value)
      setBookkeepingPage(1)
    }}
  >
    <option value="semua">Semua Status</option>
    <option value="belum">Belum Terjual</option>
    <option value="terjual">Terjual</option>
  </select>
</div>
    <div className="bookkeeping-list-container">
  <div className="bookkeeping-list-header">
    <h3>📋 Data Rekap</h3>
    <span>{filteredBookkeeping.length} Data</span>
  </div>

  {loadingBookkeeping ? (
    <p>Memuat data...</p>
  ) : filteredBookkeeping.length === 0 ? (
    <p>Belum ada data HP.</p>
  ) : (
  paginatedBookkeeping.map((item) => {
  const monthlyStatus = getMonthlyUnitStatus(item)

  const isSold =
    monthlyStatus.soldDuringMonth &&
    !monthlyStatus.inStockAtMonthEnd

  const isInStock = monthlyStatus.inStockAtMonthEnd

  const profit = Number(item.sale_price || 0) - Number(item.purchase_price || 0)

      return (
        <div className="bookkeeping-phone-card" key={item.id}>
          <div className="bookkeeping-phone-info">
            <h3>{item.name || '-'}</h3>
            <p>🎨 {item.color || '-'} • {item.distributor || '-'}</p>
            <p>📅 Dibeli: {item.purchase_date || '-'}</p>
            <p>▤ No. Seri: {item.serial_number || '-'}</p>
          </div>

         <div className="bookkeeping-phone-finance">

  <span className={`bookkeeping-status ${
    item.is_returned ? 'returned' : isSold ? 'sold' : 'unsold'
  }`}>
    {item.is_returned
      ? '↩ Diretur'
      : isSold
        ? '✓ Sudah Terjual'
        : 'Belum Terjual'}
  </span>

  <p>
    Modal: <strong>Rp{Number(item.purchase_price || 0).toLocaleString('id-ID')}</strong>
  </p>

  {item.is_returned ? (
    <p className="bookkeeping-not-sold">Unit sudah diretur</p>
  ) : isSold ? (
    <p className={`bookkeeping-profit ${
      profit < 0 ? 'profit-loss' : 'profit-positive'
    }`}>
      Profit:{' '}
      <strong>
        {profit > 0 ? '+' : profit < 0 ? '-' : ''}
        {' '}Rp{Math.abs(profit).toLocaleString('id-ID')}
      </strong>
    </p>
  ) : (
    <p className="bookkeeping-not-sold">Belum ada profit</p>
  )}

</div>

          <div className="bookkeeping-card-actions">
            <button type="button" className="bookkeeping-action detail" onClick={() => setSelectedBookkeeping(item)}>
              👁 <span>Detail</span>
            </button>
            <button type="button" className="bookkeeping-action edit" onClick={() => editBookkeeping(item)}>
              ✎ <span>Edit</span>
            </button>
            <button type="button" className="bookkeeping-action delete" onClick={() => deleteBookkeeping(item)}>
              🗑 <span>Hapus</span>
            </button>
          </div>
        </div>
      )})
  )}


{selectedBookkeeping && (
  <div className="bookkeeping-detail-overlay">
    <div className="bookkeeping-detail-modal premium-detail">

      {/* HEADER */}
      <div className="premium-detail-header">
        <div>
          <span className="premium-detail-eyebrow">GIXTPHONE MANAGEMENT</span>
          <h2>Detail Perangkat</h2>
          <p>Informasi lengkap perangkat dan transaksi.</p>
        </div>

        <button
          type="button"
          className="premium-detail-close"
          onClick={() => setSelectedBookkeeping(null)}
        >
          ✕
        </button>
      </div>

      {/* IDENTITAS HP */}
      <div className="premium-device-heading">
        <div className="premium-device-icon">📱</div>

        <div className="premium-device-name">
          <h3>{selectedBookkeeping.name || '-'}</h3>
          <p>
            {selectedBookkeeping.color || '-'}
            {' '}<span>•</span>{' '}
            {selectedBookkeeping.distributor || '-'}
          </p>
        </div>

   <span className={`premium-status ${
  selectedBookkeeping.is_returned
    ? 'returned'
    : selectedBookkeeping.sale_date
      ? 'sold'
      : 'unsold'
}`}>
  {selectedBookkeeping.is_returned
    ? '↩ Diretur'
    : selectedBookkeeping.sale_date
      ? '✓ Sudah Terjual'
      : 'Belum Terjual'}
</span>
      </div>

      {/* INFORMASI PERANGKAT */}
      <div className="premium-section">
        <div className="premium-section-title">
          <span className="premium-section-icon">📋</span>
          <h3>Informasi Perangkat</h3>
        </div>

        <div className="premium-info-grid">
          <div className="premium-info-item">
            <span>IMEI 1</span>
            <strong>{selectedBookkeeping.imei_1 || '-'}</strong>
          </div>

          <div className="premium-info-item">
            <span>IMEI 2</span>
            <strong>{selectedBookkeeping.imei_2 || '-'}</strong>
          </div>

          <div className="premium-info-item">
            <span>Serial Number</span>
            <strong>{selectedBookkeeping.serial_number || '-'}</strong>
          </div>

          <div className="premium-info-item">
  <span>Battery Health</span>
  <strong>
    {selectedBookkeeping.battery_health
      ? `${selectedBookkeeping.battery_health}%`
      : '-'}
  </strong>
</div>

<div className="premium-info-item">
  <span>Minus</span>
  <strong>{selectedBookkeeping.minus || '-'}</strong>
</div>

<div className="premium-info-item">
  <span>Kondisi</span>
  <strong>{selectedBookkeeping.phone_condition || '-'}</strong>
</div>
        </div>
      </div>

      {/* INFORMASI TRANSAKSI */}
      <div className="premium-section">
        <div className="premium-section-title">
          <span className="premium-section-icon">💰</span>
          <h3>Informasi Transaksi</h3>
        </div>

        <div className="premium-info-grid">
          <div className="premium-info-item">
            <span>Tanggal Beli</span>
            <strong>
              {selectedBookkeeping.purchase_date
                ? new Date(`${selectedBookkeeping.purchase_date}T00:00:00`)
                    .toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })
                : '-'}
            </strong>
          </div>

          <div className="premium-info-item">
            <span>Tanggal Jual</span>
            <strong>
              {selectedBookkeeping.sale_date
                ? new Date(`${selectedBookkeeping.sale_date}T00:00:00`)
                    .toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })
                : '-'}
            </strong>
          </div>

          <div className="premium-info-item">
            <span>Harga Modal</span>
            <strong>
              Rp{Number(selectedBookkeeping.purchase_price || 0).toLocaleString('id-ID')}
            </strong>
          </div>

          <div className="premium-info-item">
            <span>Harga Jual</span>
            <strong>
              {selectedBookkeeping.sale_date
                ? `Rp${Number(selectedBookkeeping.sale_price || 0).toLocaleString('id-ID')}`
                : '-'}
            </strong>
          </div>
        </div>
      </div>

     {/* PROFIT */}
{selectedBookkeeping.sale_date && !selectedBookkeeping.is_returned && (
  <div className="premium-profit-box">
    <span className="premium-profit-label">TOTAL PROFIT</span>
    <h2>
      Rp{(
        Number(selectedBookkeeping.sale_price || 0) -
        Number(selectedBookkeeping.purchase_price || 0)
      ).toLocaleString('id-ID')}
    </h2>

    <div className="premium-profit-divider"></div>

    <div className="premium-profit-split">
      <div>
        <span>Profit Gigih</span>
        <strong>
          Rp{Number(selectedBookkeeping.profit_gigih || 0).toLocaleString('id-ID')}
        </strong>
      </div>

      <div>
        <span>Profit Yheni</span>
        <strong>
          Rp{Number(selectedBookkeeping.profit_yheni || 0).toLocaleString('id-ID')}
        </strong>
      </div>
    </div>
  </div>
)}

{/* INFORMASI RETUR */}
{selectedBookkeeping.is_returned && (
  <div className="premium-section">
    <div className="premium-section-title">
      <span className="premium-section-icon">↩️</span>
      <h3>Informasi Retur</h3>
    </div>

    <div className="premium-info-grid">
      <div className="premium-info-item">
        <span>Tanggal Retur</span>
        <strong>
          {selectedBookkeeping.return_date
            ? new Date(`${selectedBookkeeping.return_date}T00:00:00`)
                .toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })
            : '-'}
        </strong>
      </div>

      <div className="premium-info-item">
        <span>Alasan Retur</span>
        <strong>{selectedBookkeeping.return_reason || '-'}</strong>
      </div>
    </div>
  </div>
)}

{/* RIWAYAT RETUR */}
{Array.isArray(selectedBookkeeping.return_history) &&
 selectedBookkeeping.return_history.length > 0 && (
  <div className="premium-section">
    <div className="premium-section-title">
      <span className="premium-section-icon">📜</span>
      <h3>Riwayat Retur</h3>
    </div>

    {selectedBookkeeping.return_history.map((history, index) => (
      <div className="premium-info-grid" key={index}>
        <div className="premium-info-item">
          <span>Retur ke-{index + 1}</span>
          <strong>
            {history.return_date
              ? new Date(`${history.return_date}T00:00:00`)
                  .toLocaleDateString('id-ID')
              : '-'}
          </strong>
        </div>

        <div className="premium-info-item">
          <span>Alasan Retur</span>
          <strong>{history.return_reason || '-'}</strong>
        </div>

        <div className="premium-info-item">
          <span>Harga Jual Sebelumnya</span>
          <strong>
            Rp{Number(history.sale_price || 0).toLocaleString('id-ID')}
          </strong>
        </div>
      </div>
    ))}
  </div>
)}

      {/* CATATAN */}
      <div className="premium-notes">
        <span>Catatan</span>
        <p>{selectedBookkeeping.notes || 'Tidak ada catatan.'}</p>
      </div>

      
{/* FOOTER */}
<div className="premium-detail-footer">

  {selectedBookkeeping.sale_date &&
   !selectedBookkeeping.is_returned && (
    <button
      type="button"
      className="return-unit-button"
      onClick={() => {
  setReturningBookkeeping(selectedBookkeeping)
  setReturnReason('')
  setShowReturnModal(true)
}}
    >
      ↩ Retur Unit
    </button>
  )}

  <button
    type="button"
    onClick={() => setSelectedBookkeeping(null)}
  >
    Tutup
  </button>

</div>


    </div>
  </div>
)}


{!loadingBookkeeping && filteredBookkeeping.length > 0 && (
  <div className="bookkeeping-pagination">
    <span>
      Menampilkan{' '}
      {(bookkeepingPage - 1) * bookkeepingPerPage + 1}
      {' - '}
      {Math.min(
        bookkeepingPage * bookkeepingPerPage,
        filteredBookkeeping.length
      )}
      {' dari '}
      {filteredBookkeeping.length} data
    </span>

    <div className="bookkeeping-pagination-buttons">
      {Array.from(
        { length: Math.max(totalBookkeepingPages, 1) },
        (_, index) => index + 1
      ).map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          className={bookkeepingPage === pageNumber ? 'active' : ''}
          onClick={() => setBookkeepingPage(pageNumber)}
        >
          {pageNumber}
        </button>
      ))}
    </div>
  </div>
)}
  </div>
  </>
)}
</div>
)}

{page === 'purchase' && (
  <>
    {(showPurchaseForm || purchaseSource === 'rekap') && (
      <div className="page-heading purchase-page-heading">
        <div>
          <h2>Nota Pembelian HP</h2>
          <p>Bukti pembelian smartphone dari pelanggan.</p>
        </div>

        <div className="purchase-page-actions">
          <button
            className="back-button"
            onClick={() => setPage('dashboard')}
          >
            ← Kembali
          </button>
        </div>
      </div>
    )}

   {!showPurchaseForm && purchaseSource !== 'rekap' && (
  <NotaPembelian
    showHeader={false}
    riwayat={purchaseReceipts.map(item => ({
      ...item,
      noNota: item.invoice_no,
      perangkat: `${item.brand || ''} ${item.model || ''}`.trim(),
      pembeli: item.seller_name || '-',
      hargaBeli: Number(item.purchase_price || 0)
    }))}
    onKembali={() => setPage('dashboard')}
    onAmbilRekap={async () => {
      await loadBookkeeping()
      setPurchaseSource('rekap')
    }}
    onBuatManual={() => {
      setPurchaseSource('manual')
      setPurchaseForm(emptyPurchaseForm)
      setEditingPurchaseId(null)
      setShowPurchaseForm(true)
    }}
    onMuatRiwayat={loadPurchases}
    onDetail={item => {
      setSelectedPurchase(item)
      setShowPurchaseDetail(true)
    }}
    onEdit={editPurchase}
    onHapus={deletePurchase}
  />
)}

{purchaseSource === 'rekap' && !showPurchaseForm && (
  <div className="stock-form purchase-form">
    <h3>📋 Pilih HP dari Rekap Jual Beli</h3>

    {bookkeepingData.length === 0 ? (
      <p className="empty-state">
        Belum ada data HP di Rekap Jual Beli.
      </p>
    ) : (
     
<div className="form-grid">
  <div className="full-width">
    <label>Cari HP dari Rekap Jual Beli</label>

    <input
      type="text"
      value={purchaseBookkeepingSearch}
      onChange={e => {
        setPurchaseBookkeepingSearch(e.target.value)
        setSelectedBookkeepingId('')
      }}
      placeholder="Cari nama HP, IMEI, warna, atau nomor seri..."
    />

    <div className="bookkeeping-search-results">
      {bookkeepingData
        .filter(item => {
          const keyword = purchaseBookkeepingSearch
            .toLowerCase()
            .trim()

          if (!keyword) return true

          return [
            item.name,
            item.color,
            item.imei_1,
            item.imei_2,
            item.serial_number
          ].some(value =>
            String(value || '')
              .toLowerCase()
              .includes(keyword)
          )
        })
        .map(item => (
          <button
            key={item.id}
            type="button"
            className={`bookkeeping-search-item ${
              String(selectedBookkeepingId) === String(item.id)
                ? 'active'
                : ''
            }`}
            onClick={() => setSelectedBookkeepingId(item.id)}
          >
            <strong>{item.name}</strong>
           <small>
  {item.color || '-'}
  {' • IMEI: '}
  {item.imei_1 || '-'}
  {' • No. Seri: '}
  {item.serial_number || '-'}
</small>
          </button>
        ))}

      {bookkeepingData.filter(item => {
        const keyword = purchaseBookkeepingSearch
          .toLowerCase()
          .trim()

        if (!keyword) return true

        return [
          item.name,
          item.color,
          item.imei_1,
          item.imei_2,
          item.serial_number
        ].some(value =>
          String(value || '')
            .toLowerCase()
            .includes(keyword)
        )
      }).length === 0 && (
        <p className="empty-state">
          HP tidak ditemukan.
        </p>
      )}
    </div>
  </div>
</div>

    )}

    <div className="form-actions rekap-purchase-actions">
      <button
        type="button"
        className="btn-secondary"
        onClick={() => {
          setShowPurchaseForm(false)
          setEditingPurchaseId(null)
          setPurchaseForm(emptyPurchaseForm)
          setSelectedBookkeepingId('')
          setPurchaseSource('')
        }}
      >
        Batal
      </button>

      <button
        type="button"
        className="btn-primary"
        disabled={!selectedBookkeepingId}
        onClick={() => {
          const item = bookkeepingData.find(
            data => String(data.id) === String(selectedBookkeepingId)
          )

          if (!item) return

          const isIPhone = /iphone/i.test(item.name || '')

         setPurchaseForm({
  ...emptyPurchaseForm,
  category: isIPhone ? 'iPhone' : 'Android',
  seller_name: '',
  seller_phone: '',
  brand: isIPhone ? 'Apple' : 'Samsung',
  model: item.name || '',
  color: item.color || '',
  imei: item.imei_1 || '',
  imei2: item.imei_2 || '',
  serial_number: item.serial_number || '',
  battery_health: item.battery_health || '',
  distribution: item.distributor || 'iBox',
  inter_type: item.inter_type || '',
  phone_condition: item.phone_condition || '',
  completeness: '',
  minus: item.minus || '',
  purchase_price: item.sale_price || '',
  payment_method: 'Tunai',
  warranty: 'Tanpa Garansi',
  notes: item.notes || ''
})

          setEditingPurchaseId(null)
          setShowPurchaseForm(true)
          setPurchaseSource('rekap')
        }}
      >
        Gunakan Data Ini
      </button>
    </div>
  </div>
)}

    {showPurchaseForm && (
     <div className="stock-form purchase-form">
        <h3>Formulir Pembelian HP</h3>

        <div className="form-grid">
          <div>
            <label>Nama Penjual *</label>
            <input
              value={purchaseForm.seller_name}
              onChange={e => setPurchaseForm({
                ...purchaseForm,
                seller_name: e.target.value
              })}
              placeholder="Nama penjual"
            />
          </div>

          <div>
            <label>Nomor HP Penjual</label>
            <input
              value={purchaseForm.seller_phone}
              onChange={e => setPurchaseForm({
                ...purchaseForm,
                seller_phone: e.target.value
              })}
              placeholder="08xxxxxxxxxx"
            />
          </div>

                    <div>
            <label>Kategori HP *</label>
            <select
              value={purchaseForm.category}
              onChange={e => {
                const category = e.target.value
                setPurchaseForm({
                  ...purchaseForm,
                  category,
                  brand: category === 'iPhone' ? 'Apple' : 'Samsung',
                  serial_number: '',
                  battery_health: '',
                  distribution: 'iBox',
                  inter_type: ''
                })
              }}
            >
              <option value="iPhone">iPhone</option>
              <option value="Android">Android</option>
            </select>
          </div>

          <div>
            <label>Merek HP</label>
            <input
              value={purchaseForm.brand}
              onChange={e => setPurchaseForm({
                ...purchaseForm,
                brand: e.target.value
              })}
            />
          </div>
          <div>
  <label>Warna HP</label>
  <input
    value={purchaseForm.color}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      color: e.target.value
    })}
    placeholder="Contoh: Midnight, Pink, Black"
  />
</div>

         <div>
  <label>Tipe HP *</label>
  <input
    list="riwayat-tipe-hp"
    value={purchaseForm.model}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      model: e.target.value
    })}
    placeholder="Contoh: iPhone 13 128GB"
  />

  <datalist id="riwayat-tipe-hp">
    {[...new Set(
      purchaseReceipts
        .map(item => item.model)
        .filter(Boolean)
    )].map((tipe, index) => (
      <option key={index} value={tipe} />
    ))}
  </datalist>
</div>

          <div>
            <label>IMEI 1</label>
            <input
              value={purchaseForm.imei}
              onChange={e => setPurchaseForm({
                ...purchaseForm,
                imei: e.target.value
              })}
              placeholder="Masukkan IMEI 1"
            />
          </div>

          <div>
            <label>IMEI 2</label>
            <input
              value={purchaseForm.imei2}
              onChange={e => setPurchaseForm({
                ...purchaseForm,
                imei2: e.target.value
              })}
              placeholder="Masukkan IMEI 2"
            />
          </div>

          {purchaseForm.category === 'iPhone' && (
            <>
              <div>
                <label>Nomor Serial</label>
                <input
                  value={purchaseForm.serial_number}
                  onChange={e => setPurchaseForm({
                    ...purchaseForm,
                    serial_number: e.target.value
                  })}
                  placeholder="Nomor serial"
                />
              </div>

              <div>
                <label>Battery Health (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={purchaseForm.battery_health}
                  onChange={e => setPurchaseForm({
                    ...purchaseForm,
                    battery_health: e.target.value
                  })}
                  placeholder="Contoh: 85"
                />
              </div>

              <div>
                <label>Distribusi</label>
                <select
                  value={purchaseForm.distribution}
                  onChange={e => setPurchaseForm({
                    ...purchaseForm,
                    distribution: e.target.value,
                    inter_type: ''
                  })}
                >
                  <option value="iBox">iBox</option>
                  <option value="Inter">Inter</option>
                </select>
              </div>

              {purchaseForm.distribution === 'Inter' && (
                <div>
                  <label>Jenis Inter</label>
                  <select
                    value={purchaseForm.inter_type}
                    onChange={e => setPurchaseForm({
                      ...purchaseForm,
                      inter_type: e.target.value
                    })}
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
  <label>Kondisi HP</label>
  <input
    value={purchaseForm.phone_condition}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      phone_condition: e.target.value
    })}
    placeholder="Contoh: Normal"
  />
</div>

<div>
  <label>Kelengkapan</label>
  <input
    value={purchaseForm.completeness}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      completeness: e.target.value
    })}
    placeholder="Fullset / Unit only"
  />
</div>

<div>
  <label>Minus</label>
  <input
    value={purchaseForm.minus}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      minus: e.target.value
    })}
    placeholder="Contoh: Lecet, Face ID rusak"
  />
</div>

          <div>
            <div>
  <label>Harga Pembelian (Rp)</label>
  <input
    type="text"
    inputMode="numeric"
    value={
      purchaseForm.purchase_price
        ? Number(purchaseForm.purchase_price).toLocaleString('id-ID')
        : ''
    }
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      purchase_price: e.target.value.replace(/\D/g, '')
    })}
    placeholder="Contoh: 4.500.000"
  />
</div>
          </div>

          <div>
            <label>Metode Pembayaran</label>
            <select
              value={purchaseForm.payment_method}
              onChange={e => setPurchaseForm({
                ...purchaseForm,
                payment_method: e.target.value
              })}
            >
              <option>Tunai</option>
              <option>Transfer</option>
            </select>
          </div>

         <div className="full-width">
  <label>Garansi</label>
  <select
    value={purchaseForm.warranty || 'Tidak Bergaransi'}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      warranty: e.target.value
    })}
  >
    <option value="Tidak Bergaransi">Tidak Bergaransi</option>
    <option value="1x24 Jam">1x24 Jam</option>
    <option value="3 Hari">3 Hari</option>
    <option value="7 Hari">7 Hari</option>
  </select>
</div>

<div className="full-width">
  <label>Catatan</label>
  <textarea
    rows="3"
    value={purchaseForm.notes}
    onChange={e => setPurchaseForm({
      ...purchaseForm,
      notes: e.target.value
    })}
    placeholder="Catatan tambahan..."
  />
</div>
</div>

        
<div className="form-actions">
  <button
    type="button"
    className="btn-secondary"
    onClick={() => {
      setShowPurchaseForm(false)
      setEditingPurchaseId(null)
      setPurchaseForm(emptyPurchaseForm)
    }}
  >
    Batal
  </button>


  <button
    type="button"
    className="btn-primary"
    onClick={savePurchase}
    disabled={savingPurchase}
  >
    {savingPurchase
      ? 'Menyimpan...'
      : editingPurchaseId
        ? 'Simpan Perubahan'
        : 'Simpan Nota'}
  </button>
</div>

</div>
)}

{!showPurchaseForm && purchaseSource === 'rekap' && (
  <section className="stock-section">

  <button
    className="secondary-button"
    onClick={loadPurchases}
    disabled={loadingPurchases}
  >
    {loadingPurchases ? 'Memuat...' : 'Muat Riwayat'}
  </button>

  {purchaseReceipts.length === 0 ? (
    <p className="empty-state">Belum ada nota pembelian.</p>
  ) : (
   
<div className="stock-table-wrap purchase-history-wrap">
  <table className="stock-table purchase-history-table">
    <thead>
      <tr>
        <th>No. Nota</th>
        <th>Pembeli</th>
        <th>Perangkat</th>
        <th>Harga Beli</th>
        <th>Aksi</th>
      </tr>
    </thead>

    <tbody>
      {purchaseReceipts.map(item => (
        <tr key={item.id}>
          <td data-label="No. Nota">{item.invoice_no}</td>

          <td data-label="Pembeli">
            {item.seller_name || '-'}
          </td>

          <td data-label="Perangkat">
            {item.brand} {item.model}
          </td>

          <td data-label="Harga Beli">
            Rp{Number(item.purchase_price).toLocaleString('id-ID')}
          </td>

          <td data-label="Aksi">
            <div className="action-buttons">
              <button
                className="secondary-button"
                onClick={() => {
                  setSelectedPurchase(item)
                  setShowPurchaseDetail(true)
                }}
              >
                Detail
              </button>

              <button
                className="edit-button"
                onClick={() => editPurchase(item)}
              >
                Edit
              </button>

              <button
                className="delete-button"
                onClick={() => deletePurchase(item)}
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
)}

{showPurchaseDetail && selectedPurchase && (
  <div className="receipt-modal">

    <div className="receipt-actions purchase-receipt-actions">
      <button
        type="button"
        className="primary-button"
            onClick={() => downloadPurchasePDF(false)}
      >
        Download PDF
      </button>

      <button
        type="button"
        className="purchase-whatsapp-button"
        onClick={() => downloadPurchasePDF(true)}
      >
        Bagikan WA
      </button>

      <button
        type="button"
        className="secondary-button"
        onClick={() => setShowPurchaseDetail(false)}
      >
        Tutup
      </button>
    </div>

    <div
      className="receipt-paper purchase-receipt-redesign"
      id="purchase-receipt-content"
    >

  {/* HEADER TOKO */}
  <div className="pr-header">

  <div className="pr-brand">

    <img src="/logo.png" alt="Logo GIXTPHONE" />

    <div className="pr-brand-divider"></div>

    <div className="pr-brand-text">
      <h1 className="pr-brand-name">
        <span>GIXT</span><span>PHONE</span>
      </h1>

      <strong>SMARTPHONE SALES &amp; SERVICE</strong>
      <p>Jual • Beli • Service • Tukar Tambah</p>
    </div>

  </div>

  <div className="sr-contact">

    <div className="sr-contact-item">
      <img src="google-maps.png" alt="Google Maps" />
      <div>
        <b>Alamat</b>
        <span>Carat RT 01/RW 06, Trasan, Juwiring, Klaten.</span>
      </div>
    </div>

    <div className="sr-contact-item">
      <img src="whatsapp.png" alt="WhatsApp" />
      <div>
        <b>WhatsApp</b>
        <span>085549033506</span>
      </div>
    </div>

    <div className="sr-contact-item">
      <img src="tiktok.png" alt="TikTok" />
      <div>
        <b>TikTok</b>
        <span>@gixtphone</span>
      </div>
    </div>

    <div className="sr-contact-item">
      <img src="instagram.png" alt="Instagram" />
      <div>
        <b>Instagram</b>
        <span>@gixtphone</span>
      </div>
    </div>

  </div>

</div>
  {/* JUDUL NOTA */}
  <div className="pr-title">
    <h2>▤ NOTA PEMBELIAN</h2>
  </div>

  {/* INFORMASI TRANSAKSI */}
  <div className="pr-info">
    <div>
      <p><b>No. Nota</b><span>:</span>{selectedPurchase.invoice_no}</p>
      <p><b>Tanggal</b><span>:</span>{selectedPurchase.purchase_date}</p>
    </div>
    <div>
      <p><b>Kasir</b><span>:</span>Admin</p>
      <p><b>Pelanggan</b><span>:</span>{selectedPurchase.seller_name}</p>
    </div>
  </div>

  {/* TABEL BARANG */}
  <table className="pr-table">
    <thead>
      <tr>
        <th>No.</th>
        <th>Nama Barang</th>
        <th>Harga</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td>{selectedPurchase.model}</td>
        <td>Rp{Number(selectedPurchase.purchase_price || 0).toLocaleString('id-ID')}</td>
      </tr>
    </tbody>
  </table>

  {/* DETAIL DAN GARANSI */}
  <div className="pr-content-grid">

    
<div className="pr-detail">
  <h3>▣ Detail Perangkat</h3>

  {[
    ['Kategori', selectedPurchase.category],
    ['Merek', selectedPurchase.brand],
    ['Model', selectedPurchase.model],
    ['Warna', selectedPurchase.color],
    ['IMEI 1', selectedPurchase.imei],
    ['IMEI 2', selectedPurchase.imei2],
    ['Serial Number', selectedPurchase.serial_number],
    ['Battery Health', selectedPurchase.battery_health ? `${selectedPurchase.battery_health}%` : '-'],
    ['Distribusi', selectedPurchase.distribution],
    ...(selectedPurchase.distribution === 'Inter'
      ? [['Jenis Inter', selectedPurchase.inter_type]]
      : []),
    ['Kondisi', selectedPurchase.phone_condition],
    ['Kelengkapan', selectedPurchase.completeness],
    ['Minus', selectedPurchase.minus]
  ].map(([label, value]) => (
    <div className="pr-detail-row" key={label}>
      <span>{label}</span>
      <b>:</b>
      <span>{value || '-'}</span>
    </div>
  ))}
</div>


    <div className="pr-side">

      <div className="pr-warranty">
  <h3>🛡 Garansi</h3>
  <strong>{selectedPurchase.warranty || 'Tanpa Garansi'}</strong>
  <p>Berlaku sesuai ketentuan garansi yang disepakati saat transaksi.</p>
</div>

      <div className="pr-notes">
        <h3>▤ Catatan</h3>
        <p>{selectedPurchase.notes || 'Terima kasih telah berbelanja di GIXTPHONE. Semoga puas dengan produk dan layanan kami. 😊'}</p>
      </div>

    </div>
  </div>

 {/* TOTAL PEMBAYARAN */}
<div className="pr-total">
  <strong>Total Pembayaran</strong>
  <b>
    Rp{Number(
      selectedPurchase.purchase_price || 0
    ).toLocaleString('id-ID')}
  </b>
</div>

  {/* KETENTUAN DAN TANDA TANGAN */}
  <div className="pr-bottom">

    <div className="pr-terms">
      <h3>ⓘ Ketentuan Garansi</h3>
      <ol>
        <li>GixtPhone menjamin perangkat yang dijual sesuai dengan informasi kondisi yang telah disampaikan.</li>
        <li>Pembeli telah memeriksa dan memahami kondisi perangkat sebelum transaksi.</li>
        <li>Garansi berlaku apabila ada, mengikuti ketentuan yang disepakati saat pembelian.</li>
        <li>Setelah pembayaran diterima, perangkat menjadi milik pembeli.</li>
        <li>Kerusakan akibat kelalaian, benturan, terkena cairan, atau penyalahgunaan setelah transaksi menjadi tanggung jawab pembeli.</li>
      </ol>
    </div>

    <div className="pr-sign">
      <h3>✎ Tanda Tangan</h3>
      <div className="pr-sign-grid">
        <div>
          <b>Pembeli</b>
          <div className="pr-sign-box"></div>
        </div>
        <div>
          <b>Penjual</b>
          <div className="pr-sign-box"></div>
        </div>
      </div>
    </div>

  </div>

  {/* FOOTER PEMBELIAN GIXTPHONE */}
  <div className="pr-footer">
    <svg
      className="pr-footer-art"
      viewBox="0 0 1000 180"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="prFooterBlue" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0879D9" />
          <stop offset="52%" stopColor="#0870D0" />
          <stop offset="100%" stopColor="#0750A5" />
        </linearGradient>
        <linearGradient id="prFooterNavy" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#07377B" />
          <stop offset="52%" stopColor="#031D4B" />
          <stop offset="100%" stopColor="#073777" />
        </linearGradient>
      </defs>

      {/* Dasar footer */}
      <rect y="20" width="1000" height="160" fill="url(#prFooterNavy)" />

      {/* Bidang putih di atas gelombang */}
      <path
        d="M0 0 H1000 V27
           C910 37 850 66 760 70
           C640 76 580 43 475 37
           C350 29 260 73 160 66
           C92 61 43 38 0 23 Z"
        fill="#FFFFFF"
      />

      {/* Gelombang biru muda */}
      <path
        d="M0 22
           C105 53 175 83 278 71
           C390 58 465 29 570 43
           C690 59 760 83 865 57
           C925 42 967 28 1000 25
           L1000 51
           C910 65 860 94 760 94
           C645 94 575 65 470 57
           C360 49 285 91 175 88
           C100 85 45 59 0 48 Z"
        fill="#8CCFFF"
      />

      {/* Gelombang electric blue */}
      <path
        d="M0 48
           C105 77 178 110 285 94
           C405 76 470 48 585 63
           C700 78 770 111 875 81
           C930 65 970 49 1000 43
           L1000 91
           C900 112 835 132 730 118
           C610 102 550 82 445 103
           C310 130 220 151 105 112
           C62 97 28 83 0 76 Z"
        fill="url(#prFooterBlue)"
      />

      {/* Garis putih yang memisahkan sapuan gelombang */}
      <path
        d="M0 151
           C105 100 185 72 300 72
           C425 72 505 102 625 101
           C765 100 875 61 1000 39"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="5"
      />

      {/* Gelombang navy depan, membentuk bidang teks */}
      <path
        d="M0 180
           L0 151
           C105 100 185 77 300 78
           C425 79 510 111 630 110
           C770 109 880 72 1000 49
           L1000 180 Z"
        fill="url(#prFooterNavy)"
      />
    </svg>

    <span className="pr-footer-thanks">
      TERIMA KASIH TELAH BERBELANJA DI GIXTPHONE
    </span>
    <p>Kepuasan Anda Prioritas Kami</p>
    <strong><span aria-hidden="true">☎</span> GIXTPHONE</strong>
  </div>

</div>

    </div>
)}

  </>
)}

{/* bagian nota service */}

{page === "service" && (
  <>
   <div className="page-heading service-page-heading">
  <div>
    <h2>Nota Service HP</h2>
    <p>Kelola data pelanggan dan transaksi service.</p>
  </div>

  <div className="service-page-actions">
    <button
  className="back-button"
  onClick={() => {
    setShowServiceForm(false)
    setPage('dashboard')
  }}
>
  ← Kembali
</button>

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
</div>

{!showServiceForm && (
  <div className="bookkeeping-summary service-summary-grid">

    <div className="summary-card">
      <div className="summary-icon">🧾</div>
      <div className="summary-info">
        <p>Total Nota</p>
        <h2>
          {serviceOrders.length} <span>Nota</span>
        </h2>
      </div>
    </div>

    <div className="summary-card">
      <div className="summary-icon">⏳</div>
      <div className="summary-info">
        <p>Menunggu</p>
        <h2>
          {serviceOrders.filter(
            item => item.service_status === 'Menunggu'
          ).length} <span>Nota</span>
        </h2>
      </div>
    </div>

    <div className="summary-card">
      <div className="summary-icon">✅</div>
      <div className="summary-info">
        <p>Selesai</p>
        <h2>
          {serviceOrders.filter(
            item => item.service_status === 'Selesai'
          ).length} <span>Nota</span>
        </h2>
      </div>
    </div>

  </div>
)}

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
    list="riwayat-tipe-service"
    value={serviceForm.phone_model}
    onChange={e => setServiceForm({
      ...serviceForm,
      phone_model: e.target.value
    })}
    placeholder="Contoh: iPhone 13"
  />

  <datalist id="riwayat-tipe-service">
    {[...new Set(
      (serviceOrders || [])
        .map(item => item.phone_model)
        .filter(Boolean)
    )].map((tipe, index) => (
      <option key={index} value={tipe} />
    ))}
  </datalist>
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

            <div className="full-width service-item-subtotal">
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
<div
  style={{
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '16px 0 22px'
  }}
>
  <button
    type="button"
    className="secondary-button"
    style={{
      display: 'block',
      margin: '0 auto',
      float: 'none'
    }}
    onClick={() => setServiceItems([
      ...serviceItems,
      { description: '', part_number: '', quantity: 1, unit_price: 0 }
    ])}
  >
    + Tambah Rincian
  </button>
</div>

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

   {!showServiceForm && (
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
       
<>
  {/* TABEL DESKTOP */}
  <div className="stock-table-wrap service-desktop-table">
    <table className="stock-table service-history-table">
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
            <td>Rp{Number(item.total_amount || 0).toLocaleString('id-ID')}</td>
            <td>
              <span className={`service-status-pill ${(item.service_status || '').toLowerCase()}`}>
                {item.service_status}
              </span>
            </td>
            <td>
              <div className="action-buttons">
                <button className="secondary-button" onClick={() => viewService(item)}>Detail</button>
                <button className="edit-button" onClick={() => editService(item)}>Edit</button>
                <button className="delete-button" onClick={() => deleteService(item)}>Hapus</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  {/* KARTU HP */}
  <div className="service-history-cards">
    {serviceOrders.map(item => (
      <div className="service-history-card" key={item.id}>
        <div className="service-card-header">
          <strong>{item.invoice_no}</strong>
          <span className={`service-status-pill ${(item.service_status || '').toLowerCase()}`}>
            {item.service_status}
          </span>
        </div>

        <div className="service-card-info">
          <div>
            <span>Pelanggan</span>
            <strong>{item.customer_name || '-'}</strong>
          </div>
          <div>
            <span>Perangkat</span>
            <strong>{item.phone_brand} {item.phone_model}</strong>
          </div>
          <div>
            <span>Total</span>
            <strong>Rp{Number(item.total_amount || 0).toLocaleString('id-ID')}</strong>
          </div>
        </div>

        <div className="service-card-actions">
          <button className="secondary-button" onClick={() => viewService(item)}>Detail</button>
          <button className="edit-button" onClick={() => editService(item)}>Edit</button>
          <button className="delete-button" onClick={() => deleteService(item)}>Hapus</button>
        </div>
      </div>
    ))}
  </div>
</>
      )}
      </section>
)}
  </>
)}

    
{showServiceReceipt && selectedServiceOrder && (
  <div className="receipt-modal service-modal">

    <div className="receipt-actions purchase-receipt-actions">
      <button
        type="button"
        onClick={() => downloadServicePDF(false)}
        className="primary-button"
      >
        Download PDF
      </button>
      <button
        type="button"
        onClick={() => downloadServicePDF(true)}
        className="purchase-whatsapp-button"
      >
        Bagikan WA
      </button>
      <button
        type="button"
        onClick={() => setShowServiceReceipt(false)}
        className="secondary-button"
      >
        Tutup
      </button>
    </div>

    <div
      id="service-receipt-content"
      className="receipt-paper service-receipt-redesign"
    >

      {/* HEADER 3 KOLOM */}
      <div className="sr-header">

       <div className="sr-logo">
        <img src="/logo.png" alt="Logo GixtPhone" />
        </div>

        <div className="sr-brand">
          <h1>GIXTPHONE</h1>
          <strong>SMARTPHONE SALES &amp; SERVICE</strong>
          <p>Jual • Beli • Service • Tukar Tambah</p>
        </div>

<div className="sr-contact">

  <div className="sr-contact-item">
    <img src="google-maps.png" alt="Google Maps" />
    <div>
      <b>Alamat</b>
      <span>Carat RT 01/RW 06, Trasan, Juwiring, Klaten.</span>
    </div>
  </div>

  <div className="sr-contact-item">
    <img src="whatsapp.png" alt="WhatsApp" />
    <div>
      <b>WhatsApp</b>
      <span>085549033506</span>
    </div>
  </div>

  <div className="sr-contact-item">
    <img src="tiktok.png" alt="TikTok" />
    <div>
      <b>TikTok</b>
      <span>@gixtphone</span>
    </div>
  </div>

  <div className="sr-contact-item">
    <img src="instagram.png" alt="Instagram" />
    <div>
      <b>Instagram</b>
      <span>@gixtphone</span>
    </div>
  </div>

</div>


      </div>

      <div className="sr-dashed-line"></div>

      {/* JUDUL */}
      <div className="sr-title">
        <span></span>
        <h2>🔧 NOTA SERVICE</h2>
        <span></span>
      </div>

      {/* INFORMASI PELANGGAN */}
      <div className="sr-customer">

        <div className="sr-invoice">
          <div className="sr-icon">▤</div>
          <div>
            <span>No. Nota</span>
            <strong>{selectedServiceOrder.invoice_no}</strong>
            <p>
              Tanggal: {new Date(selectedServiceOrder.created_at).toLocaleDateString('id-ID')}
            </p>
          </div>
        </div>

        <div className="sr-customer-info">
          <div className="sr-customer-icon">●</div>
          <div>
            <span>Nama Pelanggan</span>
            <strong>{selectedServiceOrder.customer_name || '-'}</strong>
            <span>Alamat/No. HP</span>
            <strong>
              {selectedServiceOrder.customer_address || selectedServiceOrder.customer_phone || '-'}
            </strong>
            {selectedServiceOrder.customer_address && selectedServiceOrder.customer_phone && (
              <strong>{selectedServiceOrder.customer_phone}</strong>
            )}
          </div>
        </div>

      </div>

      {/* DETAIL PERANGKAT */}
      <div className="sr-block">

        <div className="sr-block-title">
          <span>▣</span>
          <strong>Detail Perangkat</strong>
        </div>

        <div className="sr-detail-row">
          <span>Perangkat</span><b>:</b>
          <strong>{selectedServiceOrder.phone_brand} {selectedServiceOrder.phone_model}</strong>
        </div>

        <div className="sr-detail-row">
          <span>IMEI</span><b>:</b>
          <strong>{selectedServiceOrder.imei || '-'}</strong>
        </div>

        <div className="sr-detail-row">
          <span>Warna/Casing</span><b>:</b>
          <strong>{selectedServiceOrder.case_color || '-'}</strong>
        </div>

        <div className="sr-detail-row">
          <span>Kelengkapan</span><b>:</b>
          <strong>{selectedServiceOrder.accessories || '-'}</strong>
        </div>

        <div className="sr-detail-row">
          <span>Keluhan</span><b>:</b>
          <strong>{selectedServiceOrder.complaint || '-'}</strong>
        </div>

      </div>

      {/* RINCIAN SERVICE */}
      <div className="sr-block sr-service-table">

        <div className="sr-block-title">
          <span>⚙</span>
          <strong>Rincian Service</strong>
        </div>

        <table>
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
                <td>
                  Rp {Number(item.unit_price || 0).toLocaleString('id-ID')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>

      {/* PEMBAYARAN */}
      <div className="sr-payment">

        <div>
          <span>Total :</span>
          <strong>
            Rp {Number(selectedServiceOrder.total_amount || 0).toLocaleString('id-ID')}
          </strong>
        </div>

        <div>
          <span>DP :</span>
          <strong>
            Rp {Number(selectedServiceOrder.down_payment || 0).toLocaleString('id-ID')}
          </strong>
        </div>

        <div className="sr-payment-total">
          <span>Sisa :</span>
          <strong>
            Rp {Number(selectedServiceOrder.remaining_payment || 0).toLocaleString('id-ID')}
          </strong>
        </div>

      </div>

      {/* GARANSI */}
      <div className="sr-warranty">

        <div className="sr-warranty-title">
          <span>🛡</span>
          <strong>Ketentuan Garansi</strong>
        </div>

        <ol>
          <li>Garansi berlaku selama 5 hari kalender sejak perangkat diambil oleh pelanggan setelah perbaikan selesai. Garansi tidak mencakup sparepart yang diganti.</li>
          <li>Garansi tidak berlaku apabila kerusakan disebabkan oleh perangkat terjatuh, terbentur, terkena air, api, atau kesalahan penggunaan.</li>
          <li>Garansi tidak berlaku apabila segel service rusak, terlepas, atau hilang.</li>
          <li>Kerusakan yang tidak berkaitan dengan pekerjaan service yang dilakukan bukan menjadi tanggung jawab GixtPhone.</li>
          <li>Sparepart lama yang telah diganti tidak dapat diminta kembali, kecuali telah disepakati sebelumnya.</li>
        </ol>

      </div>

      {/* TANDA TANGAN */}
      <div className="sr-signatures">

        <div>
          <p>Pelanggan,</p>
          <div className="sr-sign-space"></div>
          <strong>(................................)</strong>
        </div>

        <div>
          <p>Teknisi,</p>
          <div className="sr-sign-space"></div>
          <strong>(................................)</strong>
        </div>

      </div>

      {/* FOOTER GELOMBANG */}
      <div className="sr-footer">

        <svg
          className="sr-footer-art"
          viewBox="0 0 1000 180"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="srFooterBlue" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0879D9" />
              <stop offset="52%" stopColor="#0870D0" />
              <stop offset="100%" stopColor="#0750A5" />
            </linearGradient>

            <linearGradient id="srFooterNavy" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#07377B" />
              <stop offset="52%" stopColor="#031D4B" />
              <stop offset="100%" stopColor="#073777" />
            </linearGradient>
          </defs>

                    <rect y="20" width="1000" height="160" fill="url(#srFooterNavy)" />

          <path
            d="M0 0 H1000 V27 C910 37 850 66 760 70 C640 76 580 43 475 37 C350 29 260 73 160 66 C92 61 43 38 0 23 Z"
            fill="#FFFFFF"
          />

          <path
            d="M0 22 C105 53 175 83 278 71 C390 58 465 29 570 43 C690 59 760 83 865 57 C925 42 967 28 1000 25 L1000 51 C910 65 860 94 760 94 C645 94 575 65 470 57 C360 49 285 91 175 88 C100 85 45 59 0 48 Z"
            fill="#8CCFFF"
          />

          <path
            d="M0 48 C105 77 178 110 285 94 C405 76 470 48 585 63 C700 78 770 111 875 81 C930 65 970 49 1000 43 L1000 91 C900 112 835 132 730 118 C610 102 550 82 445 103 C310 130 220 151 105 112 C62 97 28 83 0 76 Z"
            fill="url(#srFooterBlue)"
          />

          <path
            d="M0 151 C105 100 185 72 300 72 C425 72 505 102 625 101 C765 100 875 61 1000 39"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5"
          />

          <path
            d="M0 180 L0 151 C105 100 185 77 300 78 C425 79 510 111 630 110 C770 109 880 72 1000 49 L1000 180 Z"
            fill="url(#srFooterNavy)"
          />
        </svg>

        <p>Kepuasan Anda Prioritas Kami</p>
        <strong>☎ GIXTPHONE</strong>

      </div>

    </div>
  </div>
)}

{/* TEMPEL KODE HALAMAN NOTA DP HP DI SINI */}

{page === 'dp' && (
  <>
    <div className="page-heading service-page-heading dp-page-heading">
      <div>
        <h2>Nota DP HP</h2>
        <p>Kelola pembayaran DP dan pencarian unit HP pelanggan.</p>
      </div>

      <div className="service-page-actions">
        <button
          className="back-button"
          onClick={() => {
            setShowDpForm(false)
            setShowDpDetail(false)
            setPage('dashboard')
          }}
        >
          ← Kembali
        </button>

        <button
          className="primary-button"
          onClick={() => {
            setDpForm(emptyDpForm)
            setEditingDpId(null)
            setShowDpDetail(false)
            setShowDpForm(true)
          }}
        >
          + Buat Nota DP
        </button>
      </div>
    </div>

    {!showDpForm && !showDpDetail && (
      <>
        <div className="bookkeeping-summary service-summary-grid">
                   <div className="summary-card">
  <div className="summary-icon">📱</div>
  <div>
    <p>Total DP Diterima</p>
    <h2>
      {dpReceipts.length}
    </h2>
  </div>
</div>

<div className="summary-card">
  <div className="summary-icon">🧾</div>
  <div>
    <p>Nilai Kesepakatan Selesai</p>
    <h2>
      {dpReceipts.filter(item =>
        item.status === 'Selesai'
      ).length}
    </h2>
  </div>
</div>
        </div>

        <section className="stock-section">
          <h3>Riwayat Nota DP</h3>

          <button
            className="secondary-button"
            onClick={loadDpReceipts}
            disabled={loadingDp}
          >
            {loadingDp ? 'Memuat...' : 'Muat Riwayat'}
          </button>

         {dpReceipts.length === 0 ? (
  <p className="empty-state">Belum ada nota DP.</p>
) : (
 

<>
  {/* TABEL DESKTOP - TETAP */}
  <div className="stock-table-wrap dp-history-wrap service-desktop-table">
    <table className="stock-table dp-history-table">
      <thead>
        <tr>
          <th>No. Nota</th>
          <th>Pelanggan</th>
          <th>Unit HP</th>
          <th>DP Diterima</th>
          <th>Tanggal DP</th>
          <th>Batas Pencarian</th>
          <th>Status</th>
          <th>Aksi</th>
        </tr>
      </thead>

      <tbody>
        {dpReceipts.map(item => (
          <tr key={item.id}>
            <td>{item.invoice_no}</td>
            <td>{item.customer_name}</td>
            <td>{item.brand} {item.model}</td>
            <td>Rp{Number(item.down_payment || 0).toLocaleString('id-ID')}</td>
            <td>
              {item.payment_date
                ? new Date(item.payment_date + 'T00:00:00').toLocaleDateString('id-ID')
                : '-'}
            </td>
            <td>{getDpDeadline(item.payment_date)}</td>
            <td>
              <span className={`service-status-pill ${(item.status || '').toLowerCase().replace(/\s+/g, '-')}`}>
                {item.status}
              </span>
            </td>
            <td>
              <div className="action-buttons">
                <button
                  className="secondary-button"
                  onClick={() => {
                    setSelectedDp(item)
                    setShowDpDetail(true)
                  }}
                >
                  Detail
                </button>

                <button
                  className="edit-button"
                  onClick={() => {
                    setDpForm({
                      ...emptyDpForm,
                      ...item,
                      inter_type: item.inter_type === 'All Operator Register'
                        ? 'All Operator'
                        : (item.inter_type || ''),
                      agreed_price: String(item.agreed_price || ''),
                      down_payment: String(item.down_payment || '')
                    })
                    setEditingDpId(item.id)
                    setShowDpForm(true)
                  }}
                >
                  Edit
                </button>

                <button
                  className="delete-button"
                  onClick={() => deleteDpReceipt(item)}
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

  {/* KARTU MOBILE - SAMA SEPERTI NOTA SERVICE */}
  <div className="service-history-cards">
    {dpReceipts.map(item => (
      <div className="service-history-card" key={item.id}>
        <div className="service-card-header">
          <strong>{item.invoice_no}</strong>
          <span className={`service-status-pill ${(item.status || '').toLowerCase().replace(/\s+/g, '-')}`}>
            {item.status}
          </span>
        </div>

        <div className="service-card-info">
          <div>
            <span>Pelanggan</span>
            <strong>{item.customer_name || '-'}</strong>
          </div>

          <div>
            <span>Unit HP</span>
            <strong>{item.brand} {item.model}</strong>
          </div>

          <div>
            <span>DP Diterima</span>
            <strong>Rp{Number(item.down_payment || 0).toLocaleString('id-ID')}</strong>
          </div>

          <div>
            <span>Tanggal DP</span>
            <strong>
              {item.payment_date
                ? new Date(item.payment_date + 'T00:00:00').toLocaleDateString('id-ID')
                : '-'}
            </strong>
          </div>

          <div>
            <span>Batas Pencarian</span>
            <strong>{getDpDeadline(item.payment_date)}</strong>
          </div>
        </div>

        <div className="service-card-actions">
          <button
            className="secondary-button"
            onClick={() => {
              setSelectedDp(item)
              setShowDpDetail(true)
            }}
          >
            Detail
          </button>

          <button
            className="edit-button"
            onClick={() => {
              setDpForm({
                ...emptyDpForm,
                ...item,
                inter_type: item.inter_type === 'All Operator Register'
                  ? 'All Operator'
                  : (item.inter_type || ''),
                agreed_price: String(item.agreed_price || ''),
                down_payment: String(item.down_payment || '')
              })
              setEditingDpId(item.id)
              setShowDpForm(true)
            }}
          >
            Edit
          </button>

          <button
            className="delete-button"
            onClick={() => deleteDpReceipt(item)}
          >
            Hapus
          </button>
        </div>
      </div>
    ))}
  </div>
</>

          )}
        </section>
      </>
    )}


    {showDpForm && (
      <div className="stock-form">
        <h3>{editingDpId ? 'Edit Nota DP HP' : 'Buat Nota DP HP'}</h3>
        <p>Masukkan data pelanggan dan spesifikasi unit HP yang dicari.</p>

        <div className="form-grid">
          <div>
            <label>Nama Pelanggan *</label>
            <input
              value={dpForm.customer_name}
              onChange={e => setDpForm({
                ...dpForm,
                customer_name: e.target.value
              })}
              placeholder="Nama pelanggan"
            />
          </div>

          <div>
            <label>No. WhatsApp</label>
            <input
              value={dpForm.customer_phone}
              onChange={e => setDpForm({
                ...dpForm,
                customer_phone: e.target.value
              })}
              placeholder="08xxxxxxxxxx"
            />
          </div>

          <div className="full-width">
            <label>Alamat</label>
            <input
              value={dpForm.customer_address}
              onChange={e => setDpForm({
                ...dpForm,
                customer_address: e.target.value
              })}
              placeholder="Alamat pelanggan"
            />
          </div>

          <div>
            <label>Tipe HP *</label>
            <select
              value={dpForm.phone_type}
              onChange={e => {
                const phoneType = e.target.value
                setDpForm({
                  ...dpForm,
                  phone_type: phoneType,
                  brand: phoneType === 'Apple' ? 'Apple' : '',
                  battery_health: phoneType === 'Apple' ? dpForm.battery_health : '',
                  distributor: phoneType === 'Apple' ? (dpForm.distributor || 'iBox') : '',
                  inter_type: phoneType === 'Apple' && dpForm.distributor === 'Inter'
                    ? dpForm.inter_type
                    : ''
                })
              }}
            >
              <option value="Apple">Apple</option>
              <option value="Android">Android</option>
            </select>
          </div>

          <div>
            <label>Merek HP</label>
            <input
              value={dpForm.brand}
              onChange={e => setDpForm({
                ...dpForm,
                brand: e.target.value
              })}
              placeholder="Contoh: Apple"
            />
          </div>

          {dpForm.phone_type === 'Apple' && (
            <>
              <div>
                <label>Distributor</label>
                <select
                  value={dpForm.distributor}
                  onChange={e => setDpForm({
                    ...dpForm,
                    distributor: e.target.value,
                    inter_type: e.target.value === 'Inter'
                      ? (dpForm.inter_type || 'All Operator')
                      : ''
                  })}
                >
                  <option value="iBox">iBox</option>
                  <option value="Inter">Inter</option>
                </select>
              </div>

              {dpForm.distributor === 'Inter' && (
                <div>
                  <label>Jenis Inter</label>
                  <select
                    value={dpForm.inter_type}
                    onChange={e => setDpForm({
                      ...dpForm,
                      inter_type: e.target.value
                    })}
                  >
                    <option value="All Operator">All Operator</option>
                    <option value="Register">Register</option>
                    <option value="Bea Cukai">Bea Cukai</option>
                  </select>
                </div>
              )}
            </>
          )}

          <div>
            <label>Model HP *</label>
            <input
              value={dpForm.model}
              onChange={e => setDpForm({
                ...dpForm,
                model: e.target.value
              })}
              placeholder="Contoh: iPhone 13 Pro"
            />
          </div>

          <div>
            <label>Kapasitas Penyimpanan</label>
            <input
              value={dpForm.storage}
              onChange={e => setDpForm({
                ...dpForm,
                storage: e.target.value
              })}
              placeholder="Contoh: 128GB"
            />
          </div>

          <div>
            <label>Warna</label>
            <input
              value={dpForm.color}
              onChange={e => setDpForm({
                ...dpForm,
                color: e.target.value
              })}
              placeholder="Warna yang diinginkan"
            />
          </div>

          <div>
            <label>Kondisi HP</label>
            <input
              value={dpForm.phone_condition}
              onChange={e => setDpForm({
                ...dpForm,
                phone_condition: e.target.value
              })}
              placeholder="Contoh: Second / Baru"
            />
          </div>

          {dpForm.phone_type === 'Apple' && (
            <div>
              <label>Battery Health</label>
              <input
                value={dpForm.battery_health}
                onChange={e => setDpForm({
                  ...dpForm,
                  battery_health: e.target.value
                })}
                placeholder="Contoh: 85% (opsional)"
              />
            </div>
          )}

          <div>
            <label>Kelengkapan</label>
            <input
              value={dpForm.completeness}
              onChange={e => setDpForm({
                ...dpForm,
                completeness: e.target.value
              })}
              placeholder="Contoh: Unit saja / Fullset"
            />
          </div>

         <div>
  <label>Harga Kesepakatan (Rp)</label>
  <input
    type="text"
    inputMode="numeric"
    value={dpForm.agreed_price ? Number(dpForm.agreed_price).toLocaleString('id-ID') : ''}
    onChange={e => {
      const value = e.target.value.replace(/\D/g, '')
      setDpForm({
        ...dpForm,
        agreed_price: value
      })
    }}
    placeholder="Contoh: 1.000.000"
  />
</div>

<div>
  <label>Uang DP Diterima (Rp) *</label>
  <input
    type="text"
    inputMode="numeric"
    value={dpForm.down_payment ? Number(dpForm.down_payment).toLocaleString('id-ID') : ''}
    onChange={e => {
      const value = e.target.value.replace(/\D/g, '')
      setDpForm({
        ...dpForm,
        down_payment: value
      })
    }}
    placeholder="Contoh: 500.000"
  />
</div>

          <div>
            <label>Tanggal Pembayaran DP</label>
            <input
              type="date"
              value={dpForm.payment_date}
              onChange={e => setDpForm({
                ...dpForm,
                payment_date: e.target.value
              })}
            />
          </div>

          <div className="full-width">
            <label>Catatan Tambahan</label>
            <textarea
              rows="3"
              value={dpForm.notes}
              onChange={e => setDpForm({
                ...dpForm,
                notes: e.target.value
              })}
              placeholder="Catatan spesifikasi atau permintaan khusus pelanggan"
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setShowDpForm(false)
              setEditingDpId(null)
            }}
          >
            Batal
          </button>

          <button
            type="button"
            className="primary-button"
            disabled={savingDp}
            onClick={saveDpReceipt}
          >
            {savingDp
              ? 'Menyimpan...'
              : editingDpId
                ? 'Simpan Perubahan'
                : 'Simpan Nota DP'}
          </button>
        </div>
      </div>
    )}

    

{showDpDetail && selectedDp && (
  <div className="receipt-modal service-modal dp-service-modal">
    <div className="receipt-actions purchase-receipt-actions">
      <button
        type="button"
        onClick={() => downloadDpPDF(false)}
        className="primary-button"
      >
        Download PDF
      </button>
      <button
        type="button"
        onClick={() => downloadDpPDF(true)}
        className="purchase-whatsapp-button"
      >
        Bagikan WA
      </button>
      <button
        type="button"
        onClick={() => setShowDpDetail(false)}
        className="secondary-button"
      >
        Tutup
      </button>
    </div>

   <div
  id="dp-receipt-content"
  className="dp-detail-receipt"
>
      <header className="dp-original-header">
        <div className="dp-original-logo">
          <img src="/logo.png" alt="Logo GIXTPHONE" />
        </div>

       <div className="dp-original-brand">
  <h1 className="dp-brand-name">
    <span>GIXT</span><span>PHONE</span>
  </h1>

  <strong>SMARTPHONE SALES & SERVICE</strong>
  <p>Jual • Beli • Service • Tukar Tambah</p>
</div>

       <div className="dp-original-contact sr-contact">

  <div className="sr-contact-item">
    <img src="/google-maps.png" alt="Google Maps" />
    <div>
      <b>Alamat</b>
      <span>Carat RT 01/RW 06, Trasan, Juwiring, Klaten.</span>
    </div>
  </div>

  <div className="sr-contact-item">
    <img src="/whatsapp.png" alt="WhatsApp" />
    <div>
      <b>WhatsApp</b>
      <span>085549033506</span>
    </div>
  </div>

  <div className="sr-contact-item">
    <img src="/tiktok.png" alt="TikTok" />
    <div>
      <b>TikTok</b>
      <span>@gixtphone</span>
    </div>
  </div>

  <div className="sr-contact-item">
    <img src="/instagram.png" alt="Instagram" />
    <div>
      <b>Instagram</b>
      <span>@gixtphone</span>
    </div>
  </div>

</div>
      </header>

      <div className="dp-original-title">
        <span className="dp-title-lines" aria-hidden="true">━━━━━━</span>
        <div>
          <h2>▤ NOTA DP HP</h2>
          <p>Bukti Pembayaran Uang Muka (DP) untuk Pemesanan Unit HP</p>
        </div>
        <span className="dp-title-lines" aria-hidden="true">━━━━━━</span>
      </div>

      <section className="dp-original-meta">
        <div>
          <p><b>No. Nota</b><span>:</span><strong>{selectedDp.invoice_no}</strong></p>
          <p>
            <b>Tanggal</b><span>:</span>
            <strong>
              {selectedDp.payment_date
                ? new Date(selectedDp.payment_date + 'T00:00:00').toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })
                : '-'}
            </strong>
          </p>
        </div>
        <div>
          <p><b>Kasir</b><span>:</span><strong>Admin</strong></p>
        </div>
      </section>

      <div className="dp-original-columns">
        <div className="dp-original-left">
          <section className="dp-original-section">
            <h3><span>♟</span> Data Pelanggan</h3>
            <div className="dp-original-table">
              <div><b>Nama</b><span>{selectedDp.customer_name}</span></div>
              <div><b>No. HP</b><span>{selectedDp.customer_phone || '-'}</span></div>
             <div className="dp-address-row">
  <b>Alamat</b>
  <span>{selectedDp.customer_address || '-'}</span>
</div>
            </div>
          </section>

          <section className="dp-original-section">
            <h3><span>▣</span> Detail Unit HP</h3>
            <div className="dp-original-table">
              <div><b>Jenis HP</b><span>{selectedDp.phone_type || '-'}</span></div>
              <div><b>Merek</b><span>{selectedDp.brand || '-'}</span></div>
              {selectedDp.phone_type === 'Apple' && (
                <>
                  <div><b>Distributor</b><span>{selectedDp.distributor || '-'}</span></div>
                  {selectedDp.distributor === 'Inter' && (
                    <div><b>Jenis Inter</b><span>{selectedDp.inter_type === 'All Operator Register' ? 'All Operator' : (selectedDp.inter_type || '-')}</span></div>
                  )}
                </>
              )}
              <div><b>Model / Tipe</b><span>{selectedDp.model || '-'}</span></div>
              <div><b>Kapasitas</b><span>{selectedDp.storage || '-'}</span></div>
              <div><b>Warna</b><span>{selectedDp.color?.trim() || 'Bebas aja'}</span></div>
              <div><b>Kondisi</b><span>{selectedDp.phone_condition || '-'}</span></div>
              {selectedDp.phone_type === 'Apple' && (
                <div><b>Battery Health</b><span>{selectedDp.battery_health || '-'}</span></div>
              )}
              <div><b>Kelengkapan</b><span>{selectedDp.completeness || '-'}</span></div>
              <div><b>Catatan</b><span>{selectedDp.notes || '-'}</span></div>
            </div>
          </section>
        </div>

        <div className="dp-original-right">
          <section className="dp-original-status">
            <h3><span>✓</span> Status DP</h3>
            <div className="dp-status-content">
              <div className="dp-status-main">
                <span className="dp-status-check">✓</span>
                <strong>
                  {selectedDp.status === 'Dalam Pencarian'
                    ? 'Proses Pencarian Unit'
                    : selectedDp.status === 'Unit Ditemukan'
                      ? 'Unit Ditemukan'
                      : selectedDp.status === 'Selesai'
                        ? 'Transaksi Selesai'
                        : selectedDp.status === 'DP Dikembalikan'
                          ? 'DP Dikembalikan'
                          : selectedDp.status === 'DP Hangus'
                            ? 'DP Hangus'
                            : 'DP Sudah Diterima'}
                </strong>
              </div>
              <div className="dp-status-divider" />
              <p>Batas Pencarian : 7 Hari</p>
              <small>Terhitung sejak pembayaran DP.</small>
              <strong className="dp-deadline">{getDpDeadline(selectedDp.payment_date)}</strong>
             <label className="dp-status-label" htmlFor="dp-status-update">
  Ubah Status
</label>

<div className="dp-status-custom-wrapper">

  {/* DROPDOWN DESKTOP */}
  <select
  id="dp-status-update"
  className={`dp-status-desktop dp-status-select ${(selectedDp.status || 'DP Sudah Diterima').toLowerCase().replace(/\s+/g, '-')}`}
  value={selectedDp.status || 'DP Sudah Diterima'}
  onChange={e => updateDpStatus(selectedDp.id, e.target.value)}
>
    <option value="DP Sudah Diterima">DP Sudah Diterima</option>
    <option value="Dalam Pencarian">Dalam Pencarian</option>
    <option value="Unit Ditemukan">Unit Ditemukan</option>
    <option value="Selesai">Selesai</option>
    <option value="DP Dikembalikan">DP Dikembalikan</option>
    <option value="DP Hangus">DP Hangus</option>
  </select>

  {/* DROPDOWN HP */}
  <div className="dp-status-mobile">

    <button
      type="button"
      className="dp-status-mobile-trigger"
      onClick={() => setShowDpStatusOptions(prev => !prev)}
    >
      <span>{selectedDp.status || 'DP Sudah Diterima'}</span>
      <span>{showDpStatusOptions ? '▲' : '▼'}</span>
    </button>

    {showDpStatusOptions && (
      <div className="dp-status-mobile-options">
        {[
          'DP Sudah Diterima',
          'Dalam Pencarian',
          'Unit Ditemukan',
          'Selesai',
          'DP Dikembalikan',
          'DP Hangus'
        ].map(status => (
          <button
            type="button"
            key={status}
            className={
              (selectedDp.status || 'DP Sudah Diterima') === status
                ? 'active'
                : ''
            }
            onClick={() => {
              updateDpStatus(selectedDp.id, status)
              setShowDpStatusOptions(false)
            }}
          >
            {status}
          </button>
        ))}
      </div>
    )}

  </div>
</div>
            </div>
          </section>

          <section className="dp-original-payment">
            <h3><span>▣</span> Rincian Pembayaran</h3>
            <div>
              <span>Harga Kesepakatan</span>
              <b>Rp {Number(selectedDp.agreed_price || 0).toLocaleString('id-ID')}</b>
            </div>
            <div className="dp-original-highlight">
              <span>DP Diterima</span>
              <b>Rp {Number(selectedDp.down_payment || 0).toLocaleString('id-ID')}</b>
            </div>
            <div>
              <span>Sisa Pembayaran</span>
              <b>
                Rp {Math.max(
                  0,
                  Number(selectedDp.agreed_price || 0) -
                  Number(selectedDp.down_payment || 0)
                ).toLocaleString('id-ID')}
              </b>
            </div>
          </section>
        </div>
      </div>

      <section className="dp-original-terms">
        <h3><span>▤</span> Ketentuan dan Kesepakatan DP</h3>
        <ol>
          <li>Pembayaran DP merupakan tanda jadi pemesanan unit HP sesuai spesifikasi dan kesepakatan pelanggan.</li>
          <li>GIXTPHONE diberikan waktu maksimal 7 (tujuh) hari kalender sejak pembayaran DP untuk mencarikan unit sesuai permintaan pelanggan.</li>
          <li>Apabila dalam jangka waktu tersebut unit yang sesuai belum berhasil ditemukan, maka DP akan dikembalikan sepenuhnya kepada pelanggan.</li>
          <li>Apabila pelanggan membatalkan pemesanan secara sepihak, DP dinyatakan hangus dan tidak dapat dikembalikan.</li>
          <li>Apabila ditemukan unit yang sesuai, pelanggan akan dihubungi untuk konfirmasi sebelum transaksi dilanjutkan.</li>
          <li>Spesifikasi unit yang dicantumkan dalam nota menjadi acuan pencarian unit oleh GIXTPHONE.</li>
          <li>Nota ini merupakan bukti pembayaran DP sekaligus bukti pemesanan pencarian unit HP.</li>
        </ol>
      </section>

      <div className="dp-original-agreement">
        <b>✓</b>
        <strong>
          Dengan melakukan pembayaran DP, pelanggan dianggap telah membaca,
          memahami, dan menyetujui seluruh ketentuan yang tercantum dalam nota ini.
        </strong>
      </div>
<footer className="dp-original-footer">
  <span className="dp-footer-wave dp-footer-wave-light" />
<span className="dp-footer-wave dp-footer-wave-white" />

  <strong>Terima Kasih Telah Bersama Kami</strong>
  <h2>Kepuasan Anda Prioritas Kami</h2>
  <b>▣ GIXTPHONE</b>
</footer>
    </div>
  </div>
)}
</>
)}




{showReturnModal && (
  <div className="return-modal-overlay">
    <div className="return-modal">
      <div className="return-modal-header">
        <div>
          <span className="return-modal-icon">↩</span>
          <h2>Retur Unit</h2>
          <p>Konfirmasi pengembalian perangkat.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowReturnModal(false)}
        >
          ×
        </button>
      </div>

      <div className="return-modal-body">
        <label>Perangkat</label>
        <div className="return-device-name">
          {returningBookkeeping?.name}
        </div>

        <label htmlFor="return-reason">Alasan Retur</label>
        <textarea
          id="return-reason"
          value={returnReason}
          onChange={e => setReturnReason(e.target.value)}
          placeholder="Tuliskan alasan pengembalian unit..."
          rows={4}
        />
      </div>

      <div className="return-modal-footer">
        <button
          type="button"
          className="return-cancel-button"
          onClick={() => {
            setShowReturnModal(false)
            setReturnReason('')
            setReturningBookkeeping(null)
          }}
          disabled={savingReturn}
        >
          Batal
        </button>

        <button
          type="button"
          className="return-confirm-button"
          onClick={returnBookkeeping}
          disabled={savingReturn || !returnReason.trim()}
        >
          {savingReturn ? 'Menyimpan...' : 'Konfirmasi Retur'}
        </button>
      </div>
    </div>
  </div>
)}

{showDeleteDpModal && deletingDp && (
  <div className="delete-dp-overlay">
    <div className="delete-dp-modal">

      <div className="delete-dp-icon">!</div>

      <h2>Hapus Nota DP?</h2>

      <p className="delete-dp-description">
        Apakah kamu yakin ingin menghapus nota DP ini?
      </p>

      <div className="delete-dp-info">
        <div>
          <span>No. Nota</span>
          <strong>{deletingDp.invoice_no}</strong>
        </div>

        <div>
          <span>Nama Pelanggan</span>
          <strong>{deletingDp.customer_name}</strong>
        </div>
      </div>

      <p className="delete-dp-warning">
        Data yang dihapus tidak bisa dikembalikan.
      </p>

      <div className="delete-dp-actions">
        <button
          type="button"
          className="delete-dp-cancel"
          onClick={() => {
            setShowDeleteDpModal(false)
            setDeletingDp(null)
          }}
          disabled={deletingDpLoading}
        >
          Batal
        </button>

        <button
          type="button"
          className="delete-dp-confirm"
          onClick={confirmDeleteDpReceipt}
          disabled={deletingDpLoading}
        >
          {deletingDpLoading ? 'Menghapus...' : 'Ya, Hapus'}
        </button>
      </div>

    </div>
  </div>
)}

           </main>
    </div>
  )}


export default App
