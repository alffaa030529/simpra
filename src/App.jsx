
import { useState, useEffect } from 'react'
import './App.css'

const initialAssets = [
  { code: 'AST-001', name: 'Laptop ASUS', category: 'Elektronik', location: 'Ruang IT', condition: 'Baik' },
  { code: 'AST-002', name: 'LCD Proyektor', category: 'Elektronik', location: 'Ruang Kelas 1', condition: 'Baik' },
  { code: 'AST-003', name: 'Meja Kerja', category: 'Furniture', location: 'Ruang Staf', condition: 'Baik' },
  { code: 'AST-004', name: 'Kursi Kantor', category: 'Furniture', location: 'Ruang Staf', condition: 'Rusak' },
  { code: 'AST-005', name: 'AC Split', category: 'Elektronik', location: 'Ruang Rapat', condition: 'Perawatan' },
]


function App() {

  const [procurementSearch, setProcurementSearch] = useState('');
const [procurementStatusFilter, setProcurementStatusFilter] = useState('Semua');
  
  const [recentActivities, setRecentActivities] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('simpra-activities') || '[]'
      )
    } catch {
      return []
    }
  })

  function recordActivity(action, assetName) {
    const activity = {
      id: Date.now(),
      action,
      assetName,
      date: new Date().toLocaleString('id-ID')
    }

    setRecentActivities(current => {
      const updated = [activity, ...current].slice(0, 10)
      localStorage.setItem('simpra-activities', JSON.stringify(updated))
      return updated
    })
  }

  const [assets, setAssets] = useState(() => {
  const savedAssets = localStorage.getItem('simpra-assets')

  if (savedAssets) {
    try {
      return JSON.parse(savedAssets)
    } catch {
      localStorage.removeItem('simpra-assets')
    }
  }

  return initialAssets
})

const [procurements, setProcurements] = useState(() => {
  const savedProcurements = localStorage.getItem('simpra-procurements')

  if (savedProcurements) {
    try {
      return JSON.parse(savedProcurements)
    } catch {
      localStorage.removeItem('simpra-procurements')
    }
  }

  return []
})

useEffect(() => {
    localStorage.setItem(
      'simpra-assets',
      JSON.stringify(assets)
    )
  }, [assets])

  
useEffect(() => {
  localStorage.setItem(
    'simpra-procurements',
    JSON.stringify(procurements)
  )
}, [procurements])


  // State lainnya tetap digunakan
  const [search, setSearch] = useState('')
  const [conditionFilter, setConditionFilter] = useState('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [selectedLocation, setSelectedLocation] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isProcurementModalOpen, setIsProcurementModalOpen] = useState(false)
  const [procurementMessage, setProcurementMessage] = useState('')
  
const [editingProcurementId, setEditingProcurementId] = useState(null)

  

  useEffect(() => {
  if (!procurementMessage) return

  const timer = setTimeout(() => {
    setProcurementMessage('')
  }, 3000)

  return () => clearTimeout(timer)
}, [procurementMessage])

  const [procurementForm, setProcurementForm] = useState({
  name: '',
  quantity: '',
  location: '',
  notes: '',
})

  // Menyimpan isi formulir aset
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: 'Elektronik',
    location: '',
    purchaseDate: '',
    price: '',
    condition: 'Baik',
    notes: '',
  })
  const [formErrors, setFormErrors] = useState({})
const [successMessage, setSuccessMessage] = useState('')
useEffect(() => {
  if (!successMessage) return

  const timer = setTimeout(() => {
    setSuccessMessage('')
  }, 3000)

  return () => clearTimeout(timer)
}, [successMessage])
const [editingAssetCode, setEditingAssetCode] = useState(null)
const [deletingAssetCode, setDeletingAssetCode] = useState(null)

const [categories, setCategories] = useState([
  'Elektronik',
  'Furniture',
])


useEffect(() => {
  if (!successMessage) return

  const timer = setTimeout(() => {
    setSuccessMessage('')
  }, 3000)

  return () => clearTimeout(timer)
}, [successMessage])


  // Kode fungsi dashboard lainnya tetap dilanjutkan di bawah sini

  const locations = [
  ...new Set(
    assets
      .map((asset) => asset.location.trim())
      .filter(Boolean)
  )
]
  const filteredAssets = assets.filter((asset) => {
  const matchesSearch =
    `${asset.code} ${asset.name} ${asset.category} ${asset.location}`
      .toLowerCase()
      .includes(search.toLowerCase())

  const matchesCondition =
  conditionFilter === 'Semua' ||
  asset.condition === conditionFilter

const matchesCategory =
  categoryFilter === 'Semua' ||
  asset.category === categoryFilter

const matchesLocation =
  activeMenu !== 'Lokasi' ||
  selectedLocation === '' ||
  asset.location.trim() === selectedLocation

return matchesSearch && matchesCondition && matchesCategory && matchesLocation
})

function openAddProcurement() {
  setIsProcurementModalOpen(true)
}
  
function openAddAsset() {
  const highestNumber = Math.max(
    0,
    ...assets.map((asset) => Number(asset.code.split('-')[1]) || 0)
  )

  setFormData({
    code: `AST-${String(highestNumber + 1).padStart(3, '0')}`,
    name: '',
    category: 'Elektronik',
    location: '',
    purchaseDate: '',
    price: '',
    condition: 'Baik',
    notes: '',
  })

  setIsModalOpen(true)
}
function openAddPengadaan() {
  openAddProcurement()
}
function editAsset(code) {
  const assetToEdit = assets.find((asset) => asset.code === code)

  if (!assetToEdit) return

  setFormData({
  code: assetToEdit.code,
  name: assetToEdit.name ?? '',
  category: assetToEdit.category ?? 'Elektronik',
  location: assetToEdit.location ?? '',
  purchaseDate: assetToEdit.purchaseDate ?? '',
  price: assetToEdit.price ?? '',
  condition: assetToEdit.condition ?? 'Baik',
  notes: assetToEdit.notes ?? '',
})
  setFormErrors({})
  setSuccessMessage('')
  setEditingAssetCode(assetToEdit.code)
  setIsModalOpen(true)
}



function handleSubmitProcurement(event) {
  event.preventDefault()

  if (
    !procurementForm.name.trim() ||
    !procurementForm.quantity ||
    Number(procurementForm.quantity) <= 0 ||
    !procurementForm.location.trim()
  ) {
    alert('Nama barang, jumlah, dan lokasi wajib diisi. Jumlah harus lebih dari 0.')
    return
  }

  if (editingProcurementId !== null) {
    setProcurements((currentProcurements) =>
      currentProcurements.map((item) =>
        item.id === editingProcurementId
          ? {
              ...item,
              name: procurementForm.name.trim(),
              quantity: Number(procurementForm.quantity),
              location: procurementForm.location.trim(),
              notes: procurementForm.notes.trim(),
            }
          : item
      )
    )

    setProcurementMessage('Pengadaan berhasil diperbarui!')
  } else {
    const newProcurement = {
      id: Date.now(),
      name: procurementForm.name.trim(),
      quantity: Number(procurementForm.quantity),
      location: procurementForm.location.trim(),
      notes: procurementForm.notes.trim(),
      status: 'Diajukan',
    }

    setProcurements((currentProcurements) => [
      ...currentProcurements,
      newProcurement,
    ])

    setProcurementMessage('Pengadaan berhasil ditambahkan!')
  }

  setProcurementForm({
    name: '',
    quantity: '',
    location: '',
    notes: '',
  })

  setEditingProcurementId(null)
  setIsProcurementModalOpen(false)
}


  

  
function handleSubmitAsset(event) {
  event.preventDefault()

  const errors = {}

  // Validasi nama aset
  if (!formData.name.trim()) {
    errors.name = 'Nama aset wajib diisi.'
  }

  // Validasi lokasi
  if (!formData.location.trim()) {
    errors.location = 'Lokasi aset wajib diisi.'
  }

  // Validasi tanggal perolehan
  if (!formData.purchaseDate) {
    errors.purchaseDate = 'Tanggal perolehan wajib diisi.'
  }

  // Validasi harga
  if (
    formData.price === '' ||
    !Number.isFinite(Number(formData.price)) ||
    Number(formData.price) < 0
  ) {
    errors.price = 'Masukkan harga yang valid.'
  }

  // Jika ada kesalahan, hentikan penyimpanan
  if (Object.keys(errors).length > 0) {
    setFormErrors(errors)
    setSuccessMessage('')
    return
  }

  // Simpan aset jika semua validasi lolos
  const newAsset = {
    ...formData,
    name: formData.name.trim(),
    location: formData.location.trim(),
    price: Number(formData.price),
  }


if (editingAssetCode) {
  setAssets((currentAssets) =>
    currentAssets.map((asset) =>
      asset.code === editingAssetCode
        ? { ...asset, ...newAsset, code: asset.code }
        : asset
    )
  )
} else {
  setAssets((currentAssets) => [
    ...currentAssets,
    newAsset,
  ])
}


  setFormErrors({})
  recordActivity(
  editingAssetCode ? 'Aset diperbarui' : 'Aset ditambahkan',
  newAsset.name
)
setSuccessMessage(
  editingAssetCode
    ? 'Aset berhasil diperbarui.'
    : 'Aset berhasil disimpan.'
)
  setEditingAssetCode(null)
  setIsModalOpen(false)
  
}



    

function deleteAsset(code) {
  setDeletingAssetCode(code)
  
}

function confirmDeleteAsset() {
  if (!deletingAssetCode) return

  setAssets((currentAssets) =>
    currentAssets.filter((asset) => asset.code !== deletingAssetCode)
  )
  const deletedAsset = assets.find(
  (asset) => asset.code === deletingAssetCode
)

if (deletedAsset) {
  recordActivity('Aset dihapus', deletedAsset.name)
}

  setDeletingAssetCode(null)
  setSuccessMessage('Aset berhasil dihapus.')
}



  const menu = [
    ['▦', 'Dashboard'],
    ['□', 'Aset'],
    ['▤', 'Kategori'],
    ['⌖', 'Lokasi'],
    ['⚒', 'Pemeliharaan'],
    ['＋', 'Pengadaan'],
    ['▧', 'Laporan'],
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar glass">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>SIMPRA</h2>
            <p>Asset Management</p>
          </div>
        </div>

        <div className="nav-label">MENU UTAMA</div>
        <nav>
          {menu.map(([icon, label]) => (
            <button
              key={label}
              className={`nav-item ${activeMenu === label ? 'active' : ''}`}
              onClick={() => setActiveMenu(label)}
            >
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="avatar">A</div>
          <div><strong>Administrator</strong><small>Admin SIMPRA</small></div>
        </div>
      </aside>

      <main className="main-content">
        
  {successMessage && (
    <div className="success-message" role="status">
      <span>✓</span>
      <span>{successMessage}</span>
    </div>
  )}
  
{procurementMessage && (
  <div className="success-message" role="status">
    ✓ {procurementMessage}
  </div>
)}


        <header className="topbar glass">
          <div className="breadcrumb">SIMPRA <span>/</span> {activeMenu}</div>
          <div className="top-actions">
            <span className="date-label">Sistem Inventaris</span>
            <div className="avatar">A</div>
          </div>
        </header>
{activeMenu === 'Lokasi' ? (
 <section className="content-card glass">
 <div className="section-heading">
  <div>
    <h2>Daftar Lokasi</h2>
    <p>Daftar lokasi penyimpanan aset sarana dan prasarana</p>
    
  </div>

  
</div>

 <div className="category-list">
  <div
        className="category-item"
        onClick={() => setSelectedLocation('')}
    >
        <strong>Semua Lokasi</strong>
        <span>Tampilkan semua aset</span>
    </div>
  {locations.map((location) => {
    const totalAssets = assets.filter(
      (asset) => asset.location.trim() === location
    ).length

    return (
      <div
  className="category-item"
  key={location}
  onClick={() => setSelectedLocation(location)}
>
        <strong>{location}</strong>
        <span>{totalAssets} aset</span>
      </div>
    )
  })}
</div>
{selectedLocation && (
  <div className="location-assets">
    <div className="section-heading">
      <div>
        <h3>Aset di {selectedLocation}</h3>
        <p>Daftar aset yang berada di lokasi ini</p>
      </div>
    </div>

    <div className="location-asset-list">
      {assets
        .filter(
          (asset) =>
            asset.location.trim() === selectedLocation
        )
        .map((asset) => (
          <div className="location-asset-item" key={asset.code}>
            <div>
              <strong>{asset.name}</strong>
              <span>
                {asset.code} • {asset.category}
              </span>
            </div>

            <span className={`status status-${asset.condition.toLowerCase()}`}>
              {asset.condition}
            </span>
          </div>
        ))}
    </div>
  </div>
)}
</section>
) : activeMenu === 'Pemeliharaan' ? (
  <section className="content-card glass">
    <div className="section-heading">
      <div>
        <h2>Pemeliharaan Aset</h2>
        <p>Daftar aset yang sedang dalam proses perawatan</p>
      </div>
    </div>

    <div className="category-list">
      {assets
        .filter((asset) => asset.condition === 'Perawatan')
        .map((asset) => (
          <div className="category-item" key={asset.code}>
            <strong>{asset.name}</strong>
            <span>
              {asset.code} • {asset.location}
            </span>

            <span className="status status-perawatan">
              Perawatan
            </span>
          </div>
        ))}
    </div>
  </section>
) : activeMenu === 'Pengadaan' ? (
  <section className="content-card glass">
   <div className="section-heading">
  <div>
    <h2>Pengadaan Aset</h2>
    <p>Daftar pengadaan sarana dan prasarana</p>
  </div>

  <button
    className="primary-button"
    onClick={openAddProcurement}
  >
    + Tambah Pengadaan
  </button>
</div>

    <div className="category-list">
      <div className="category-item">
        <strong>Pengadaan Aset SIMPRA</strong>
        <span>Kelola kebutuhan pengadaan sarana dan prasarana</span>
      </div>

      <div className="category-item">
        <strong>Status Pengadaan</strong>
        <span>Diajukan • Diproses • Selesai</span>
      </div>

      
<div className="category-item">
  <strong>Daftar Pengadaan</strong>

  
<div className="procurement-filters">
  <input
    type="text"
    placeholder="Cari nama barang atau lokasi..."
    value={procurementSearch}
    onChange={(event) => setProcurementSearch(event.target.value)}
  />

  <select
    value={procurementStatusFilter}
    onChange={(event) => setProcurementStatusFilter(event.target.value)}
  >
    <option value="Semua">Semua Status</option>
    <option value="Diajukan">Diajukan</option>
    <option value="Diproses">Diproses</option>
    <option value="Selesai">Selesai</option>
  </select>
</div>


  {(procurements.filter((item) => {
  const keyword = procurementSearch.trim().toLowerCase();
  const cocokNama = (item.name || "").toLowerCase().includes(keyword);
  const cocokLokasi = (item.location || "").toLowerCase().includes(keyword);
  const cocokStatus =
    procurementStatusFilter === "Semua" ||
    (item.status || "Diajukan") === procurementStatusFilter;

  return (cocokNama || cocokLokasi) && cocokStatus;
}).length === 0) ? (
    <span>Belum ada data pengadaan</span>
  ) : (
    <div className="procurement-list">
      {procurements.filter((item) => {
  const keyword = procurementSearch.trim().toLowerCase();
  const cocokNama = (item.name || "").toLowerCase().includes(keyword);
  const cocokLokasi = (item.location || "").toLowerCase().includes(keyword);
  const cocokStatus =
    procurementStatusFilter === "Semua" ||
    (item.status || "Diajukan") === procurementStatusFilter;

  return (cocokNama || cocokLokasi) && cocokStatus;
}).map((item) => (
        <div className="procurement-item" key={item.id}>
          <div>
            <strong>{item.name}</strong>
            <p>Jumlah: {item.quantity}</p>
            <p>Lokasi: {item.location}</p>
            {item.notes && <p>Keterangan: {item.notes}</p>}
          </div>

          
<div className="procurement-actions">
  
<select
  className="procurement-status"
  value={item.status || "Diajukan"}
  onChange={(event) => {
    const statusBaru = event.target.value;

    setProcurements((dataSebelumnya) =>
      dataSebelumnya.map((procurement) =>
        procurement.id === item.id
          ? { ...procurement, status: statusBaru }
          : procurement
      )
    );

    setProcurementMessage("Status pengadaan berhasil diubah!");
  }}
>
  <option value="Diajukan">Diajukan</option>
  <option value="Diproses">Diproses</option>
  <option value="Selesai">Selesai</option>
</select>
```

  <button
    type="button"
    className="secondary-button"
    
onClick={() => {
  setEditingProcurementId(item.id)
  setProcurementForm({
    name: item.name,
    quantity: String(item.quantity),
    location: item.location,
    notes: item.notes || '',
  })
  setIsProcurementModalOpen(true)
}}

  >
    Edit
  </button>
  
<button
  type="button"
  className="secondary-button"
  onClick={() => {
    const yakin = window.confirm(
      `Yakin ingin menghapus pengadaan "${item.name}"?`
    )

    if (yakin) {
      setProcurements((currentProcurements) =>
        currentProcurements.filter(
          (procurement) => procurement.id !== item.id
        )
      )
      setProcurementMessage('Pengadaan berhasil dihapus!')
    }
  }}
>
  Hapus
</button>

</div>

        </div>
      ))}
    </div>
  )}
</div>

    </div>
  </section>
) : activeMenu === 'Kategori' ? (
 <section className="content-card glass">
    <div className="section-heading">
      <div>
        <h2>Kategori Aset</h2>
        <p>Daftar kategori aset SIMPRA</p>
      </div>
    </div>

   <div className="category-list">
  <div
  className="category-item"
  onClick={() => setCategoryFilter('Semua')}
>
  <strong>Semua Kategori</strong>
  <span>Tampilkan semua aset</span>
</div>
  {categories.map((category) => (
    <div
  className="category-item"
  key={category}
  onClick={() => setCategoryFilter(category)}
>
  <strong>{category}</strong>
  <span>Kategori aset SIMPRA</span>
</div>
  ))}
</div>
{categoryFilter !== 'Semua' && (
  <div className="location-assets">
    <div className="section-heading">
      <div>
        <h3>Aset Kategori {categoryFilter}</h3>
        <p>Daftar aset berdasarkan kategori</p>
      </div>
    </div>

    <div className="location-asset-list">
      {assets
        .filter((asset) => asset.category === categoryFilter)
        .map((asset) => (
          <div className="location-asset-item" key={asset.code}>
            <div>
              <strong>{asset.name}</strong>
              <span>
                {asset.code} • {asset.location}
              </span>
            </div>

            <span className={`status status-${asset.condition.toLowerCase()}`}>
              {asset.condition}
            </span>
          </div>
        ))}
    </div>
  </div>
)}

  </section>
) : activeMenu === 'Laporan' ? (
  <section className="content-card glass">
    <div className="section-heading">
      <div>
        <h2>Laporan Inventaris Aset</h2>
        <p>Rekap data sarana dan prasarana SIMPRA</p>
      </div>
    </div>

    <div className="stats-grid">
      <div className="stat-card glass">
        <div className="stat-top"><span>Total Aset</span></div>
        <h2>{assets.length}</h2>
      </div>

      <div className="stat-card glass">
        <div className="stat-top"><span>Aset Baik</span></div>
        <h2>{assets.filter(a => a.condition === 'Baik').length}</h2>
      </div>

      <div className="stat-card glass">
        <div className="stat-top"><span>Aset Rusak</span></div>
        <h2>{assets.filter(a => a.condition === 'Rusak').length}</h2>
      </div>

      <div className="stat-card glass">
        <div className="stat-top"><span>Dalam Perawatan</span></div>
        <h2>{assets.filter(a => a.condition === 'Perawatan').length}</h2>
      </div>
    </div>

    <div className="section-heading">
      <div>
        <h2>Data Inventaris</h2>
        <p>Daftar seluruh aset yang tercatat di SIMPRA</p>
      </div>

      <button
        className="primary-button"
        onClick={() => {
          const header = [
            'Kode Aset',
            'Nama Aset',
            'Kategori',
            'Lokasi',
            'Kondisi',
            'Tanggal Pembelian',
            'Harga'
          ]

          const rows = assets.map(a => [
            a.code,
            a.name,
            a.category,
            a.location,
            a.condition,
            a.purchaseDate || '',
            a.price ?? ''
          ])

          const csv = [header, ...rows]
            .map(row =>
              row.map(value =>
                `"${String(value ?? '').replace(/"/g, '""')}"`
              ).join(';')
            ).join('\r\n')

          const blob = new Blob(
            ['\uFEFF' + csv],
            { type: 'text/csv;charset=utf-8;' }
          )

          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = 'laporan-inventaris-simpra.csv'
          link.click()
          URL.revokeObjectURL(url)
        }}
      >
        Ekspor CSV
      </button>
    </div>

    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>KODE</th>
            <th>NAMA ASET</th>
            <th>KATEGORI</th>
            <th>LOKASI</th>
            <th>KONDISI</th>
            <th>HARGA</th>
          </tr>
        </thead>
        <tbody>
          {assets.map(asset => (
            <tr key={asset.code}>
              <td className="asset-code">{asset.code}</td>
              <td><strong>{asset.name}</strong></td>
              <td>{asset.category}</td>
              <td>{asset.location}</td>
              <td>
                <span className={`status status-${asset.condition === 'Baik' ? 'baik' : asset.condition === 'Rusak' ? 'rusak' : 'rawat'}`}>
                  {asset.condition}
                </span>
              </td>
              <td>
                {Number(asset.price || 0).toLocaleString('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  maximumFractionDigits: 0
                })}
              </td>
            </tr>
          ))}

          {assets.length === 0 && (
            <tr>
              <td colSpan="6" className="empty-state">
                Belum ada data aset.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    <div className="table-footer">
      Total {assets.length} aset dalam laporan
    </div>
  </section>

) : activeMenu === 'Aset' ? (
  <section className="content-card glass">
    <div className="section-heading">
      <div>
        <h2>Data Aset</h2>
        <p>Kelola seluruh aset sarana dan prasarana SIMPRA</p>
      </div>

      <button
        className="primary-button"
        onClick={openAddAsset}
      >
        + Tambah Aset
      </button>
    </div>

    <div className="condition-filter">
      <span>Kondisi:</span>
      {['Semua', 'Baik', 'Rusak', 'Perawatan'].map(kondisi => (
        <button
          key={kondisi}
          className={conditionFilter === kondisi ? 'active' : ''}
          onClick={() => setConditionFilter(kondisi)}
        >
          {kondisi}
        </button>
      ))}
    </div>

    <div className="procurement-filters">
      <input
        type="text"
        placeholder="Cari kode, nama, kategori, atau lokasi..."
        value={search}
        onChange={event => setSearch(event.target.value)}
      />
    </div>

    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>KODE</th>
            <th>NAMA ASET</th>
            <th>KATEGORI</th>
            <th>LOKASI</th>
            <th>KONDISI</th>
            <th>AKSI</th>
          </tr>
        </thead>

        <tbody>
          {filteredAssets.map(asset => (
            <tr key={asset.code}>
              <td className="asset-code">{asset.code}</td>
              <td><strong>{asset.name}</strong></td>
              <td>{asset.category}</td>
              <td>{asset.location}</td>
              <td>
                <span className={`status status-${asset.condition === 'Baik' ? 'baik' : asset.condition === 'Rusak' ? 'rusak' : 'rawat'}`}>
                  {asset.condition}
                </span>
              </td>
              <td>
                <button
                  className="edit-button"
                  onClick={() => editAsset(asset.code)}
                >
                  Edit
                </button>
                <button
                  className="delete-button"
                  onClick={() => deleteAsset(asset.code)}
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}

          {filteredAssets.length === 0 && (
            <tr>
              <td colSpan="6" className="empty-state">
                Aset tidak ditemukan.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    <div className="table-footer">
      Menampilkan {filteredAssets.length} dari {assets.length} aset
    </div>
  </section>
) : (

  
  <>
        <section className="welcome">
          <div>
            <p className="eyebrow">SISTEM MANAJEMEN ASET</p>
            <h1>{activeMenu === 'Dashboard' ? 'Dashboard' : activeMenu}</h1>
            <p className="subtitle">
              Pantau dan kelola sarana dan prasarana dalam satu tempat.
            </p>
          </div>
          <button className="primary-button" onClick={openAddAsset}>＋ Tambah Aset</button>
        </section>

        <section className="stats-grid">
          <div className="stat-card glass">
            <div className="stat-top"><span>Total Aset</span><span className="stat-icon blue">▦</span></div>
            <h2>{assets.length}</h2>
            <p>Seluruh aset terdaftar</p>
          </div>
          <div className="stat-card glass">
            <div className="stat-top"><span>Aset Baik</span><span className="stat-icon green">✓</span></div>
            <h2>{assets.filter(a => a.condition === 'Baik').length}</h2>
            <p className="positive">● Kondisi baik</p>
          </div>
          <div className="stat-card glass">
            <div className="stat-top"><span>Aset Rusak</span><span className="stat-icon red">!</span></div>
            <h2>{assets.filter(a => a.condition === 'Rusak').length}</h2>
            <p className="negative">● Perlu diperiksa</p>
          </div>
          <div className="stat-card glass">
            <div className="stat-top"><span>Pemeliharaan</span><span className="stat-icon purple">⚒</span></div>
            <h2>{assets.filter(a => a.condition === 'Perawatan').length}</h2>
            <p>Dalam proses perawatan</p>
          </div>
          
<div className="stat-card glass">
  <div className="stat-top">
    <span>Total Nilai Aset</span>
    <span className="stat-icon blue">Rp</span>
  </div>
  <h2>
    {assets
      .reduce((total, asset) => total + (Number(asset.price) || 0), 0)
      .toLocaleString('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      })}
  </h2>
  <p>Akumulasi harga seluruh aset</p>
</div>

        </section>

        <section className="content-card glass">
        
<section className="content-card glass dashboard-chart">
  <div className="section-heading">
    <div>
      <h2>Kondisi Aset</h2>
      <p>Ringkasan kondisi seluruh aset</p>
    </div>
  </div>

  {[
    {
      label: 'Baik',
      count: assets.filter(a => a.condition === 'Baik').length,
      color: '#10b981',
    },
    {
      label: 'Rusak',
      count: assets.filter(a => a.condition === 'Rusak').length,
      color: '#ef4444',
    },
    {
      label: 'Perawatan',
      count: assets.filter(a => a.condition === 'Perawatan').length,
      color: '#8b5cf6',
    },
  ].map(item => {
    const percentage =
      assets.length > 0
        ? (item.count / assets.length) * 100
        : 0;

    return (
      <div className="condition-chart-row" key={item.label}>
        <div className="condition-chart-label">
          <span>{item.label}</span>
          <strong>{item.count} aset ({percentage.toFixed(1)}%)</strong>
        </div>

        <div className="condition-chart-track">
          <div
            className="condition-chart-fill"
            style={{
              width: `${percentage}%`,
              backgroundColor: item.color,
            }}
          />
        </div>
      </div>
    );
  })}
</section>

<section className="content-card glass asset-alerts">
  <div className="section-heading">
    <div>
      <h2>⚠️ Peringatan Aset</h2>
      <p>Aset yang membutuhkan perhatian</p>
    </div>
    <span className="count-badge">
      {assets.filter(a => a.condition === 'Rusak').length} aset
    </span>
  </div>

  {assets.filter(a => a.condition === 'Rusak').length === 0 ? (
    <p className="alert-empty">
      Semua aset dalam kondisi baik.
    </p>
  ) : (
    <div className="asset-alert-list">
      {assets
        .filter(a => a.condition === 'Rusak')
        .map((asset, index) => (
          <div
            className="asset-alert-item"
            key={asset.id ?? asset.code ?? index}
          >
            <div className="asset-alert-icon">!</div>
            <div className="asset-alert-info">
              <strong>
                {asset.name ?? asset.nama ?? 'Aset tanpa nama'}
              </strong>
              <span>
                {asset.location ?? asset.lokasi ?? 'Lokasi belum diisi'}
              </span>
            </div>
            <span className="asset-alert-status">Rusak</span>
          </div>
        ))}
    </div>
  )}
</section>


<section className="content-card glass recent-activities">
  <div className="section-heading">
    <div>
      <h2>Aktivitas Terbaru</h2>
      <p>Riwayat perubahan data aset</p>
    </div>
    <span className="count-badge">
      {recentActivities.length} aktivitas
    </span>
  </div>

  {recentActivities.length === 0 ? (
    <p className="alert-empty">
      Belum ada aktivitas. Tambahkan, edit, atau hapus aset untuk melihat riwayatnya.
    </p>
  ) : (
    <div className="recent-activity-list">
      {recentActivities.map(activity => (
        <div className="recent-activity-item" key={activity.id}>
          <div className="recent-activity-dot" />
          <div className="recent-activity-info">
            <strong>{activity.action}</strong>
            <span>{activity.assetName}</span>
            <small>{activity.date}</small>
          </div>
        </div>
      ))}
    </div>
  )}
</section>


        </section>

        <footer className="page-footer">© 2026 SIMPRA · Sistem Manajemen Sarana dan Prasarana</footer>
      </>
      )}
        </main> 
      {deletingAssetCode && (
  <div
    className="delete-confirm-overlay"
    onClick={() => setDeletingAssetCode(null)}
  >
    <div
      className="delete-confirm-box"
      onClick={(event) => event.stopPropagation()}
    >
      <h3>Hapus Aset?</h3>

      <p>
        Yakin ingin menghapus aset <strong>{deletingAssetCode}</strong>?
      </p>

      <div className="delete-confirm-actions">
        <button
          type="button"
          onClick={() => setDeletingAssetCode(null)}
        >
          Batal
        </button>

        <button
          type="button"
          onClick={confirmDeleteAsset}
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
)}{isModalOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsModalOpen(false)}
        >
          <section
            className="asset-modal glass"
            role="dialog"
            aria-modal="true"
            aria-labelledby="asset-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">INVENTARIS SIMPRA</p>
                <h2 id="asset-modal-title">Tambah Aset Baru</h2>
                <p className="modal-description">
                  Lengkapi informasi aset yang akan didaftarkan.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                aria-label="Tutup formulir"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitAsset} noValidate>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="asset-code">Kode Aset</label>
                  <input
                    id="asset-code"
                    value={formData.code}
                    readOnly
                    className="readonly-input"
                  />
                  <small>Kode dibuat otomatis oleh sistem.</small>
                </div>

                <div className="form-field">
                  <label htmlFor="asset-name">Nama Aset *</label>
                  <input
                    id="asset-name"
                    placeholder="Contoh: Laptop Lenovo"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        name: event.target.value,
                      })
                    }
                    required
                    maxLength={100}
                  />

                  {formErrors.name && (
    <p className="error-message">
      {formErrors.name}
    </p>
  )}
                </div>

                <div className="form-field">
                  <label htmlFor="asset-category">Kategori *</label>
                  <select
                    id="asset-category"
                    value={formData.category}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        category: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="Elektronik">Elektronik</option>
                    <option value="Furniture">Furniture / Perabot</option>
                    <option value="Kendaraan">Kendaraan</option>
                    <option value="Bangunan">Bangunan</option>
                    <option value="Peralatan">Peralatan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="asset-location">Lokasi *</label>
                  <input
                    id="asset-location"
                    placeholder="Contoh: Ruang IT"
                    value={formData.location}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        location: event.target.value,
                      })
                    }
                    required
                    maxLength={100}
                  />
                  {formErrors.location && (
  <p className="error-message">
    {formErrors.location}
  </p>
)}
                </div>

                <div className="form-field">
                  <label htmlFor="asset-date">Tanggal Pembelian</label>
                  <input
                    id="asset-date"
                    type="date"
                    value={formData.purchaseDate}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        purchaseDate: event.target.value,
                      })
                    }
                  />
                  {formErrors.purchaseDate && (
  <p className="error-message">
    {formErrors.purchaseDate}
  </p>
)}
                </div>

                <div className="form-field">
                  <label htmlFor="asset-price">Harga Perolehan (Rp)</label>
                  <input
                    id="asset-price"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Contoh: 7500000"
                    value={formData.price}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        price: event.target.value,
                      })
                    }
                  />
                  {formErrors.price && (
  <p className="error-message">
    {formErrors.price}
  </p>
)}
                </div>

                <div className="form-field">
                  <label htmlFor="asset-condition">Kondisi Aset *</label>
                  <select
                    id="asset-condition"
                    value={formData.condition}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        condition: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="Baik">Baik</option>
                    <option value="Rusak">Rusak</option>
                    <option value="Perawatan">Dalam Perawatan</option>
                  </select>
                </div>

                <div className="form-field full-width">
                  <label htmlFor="asset-notes">Catatan</label>
                  <textarea
                    id="asset-notes"
                    rows="3"
                    placeholder="Informasi tambahan tentang aset..."
                    value={formData.notes}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        notes: event.target.value,
                      })
                    }
                    maxLength={500}
                  />
                </div>
              </div>

              <p className="required-note">
                * Wajib diisi
              </p>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setIsModalOpen(false)}
                >
                  Batal
                </button>

                <button type="submit" className="primary-button">
                  Simpan Aset
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

{isProcurementModalOpen && (
  <div
    className="modal-overlay"
    onClick={() => setIsProcurementModalOpen(false)}
  >
    <section
      className="asset-modal glass"
      role="dialog"
      aria-modal="true"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="modal-header">
        <div>
          <p className="eyebrow">SIMPRA</p>
          <h2>Tambah Pengadaan</h2>
          <p className="modal-description">
            Formulir pengadaan sarana dan prasarana.
          </p>
        </div>

        <button
          type="button"
          className="modal-close"
          onClick={() => setIsProcurementModalOpen(false)}
        >
          ×
        </button>
      </div>

      
<div className="procurement-form">
  <div className="form-group">
    <label>Nama Barang</label>
    <input
      type="text"
      placeholder="Masukkan nama barang"
      value={procurementForm.name}
      onChange={(event) =>
        setProcurementForm({
          ...procurementForm,
          name: event.target.value,
        })
      }
    />
  </div>

  <div className="form-group">
    <label>Jumlah</label>
    <input
      type="number"
      min="1"
      placeholder="Masukkan jumlah"
      value={procurementForm.quantity}
      onChange={(event) =>
        setProcurementForm({
          ...procurementForm,
          quantity: event.target.value,
        })
      }
    />
  </div>

  <div className="form-group">
    <label>Lokasi</label>
    <input
      type="text"
      placeholder="Masukkan lokasi"
      value={procurementForm.location}
      onChange={(event) =>
        setProcurementForm({
          ...procurementForm,
          location: event.target.value,
        })
      }
    />
  </div>

  <div className="form-group">
    <label>Keterangan</label>
    <textarea
      placeholder="Masukkan keterangan pengadaan"
      value={procurementForm.notes}
      onChange={(event) =>
        setProcurementForm({
          ...procurementForm,
          notes: event.target.value,
        })
      }
    />
  </div>
</div>


      
<div className="modal-actions">
  <button
    type="button"
    className="secondary-button"
    onClick={() => setIsProcurementModalOpen(false)}
  >
    Tutup
  </button>

  <button
  type="button"
  className="primary-button"
  onClick={handleSubmitProcurement}
>
  Simpan Pengadaan
</button>
</div>

    </section>
  </div>
)}

    </div>
  )
}
 

export default App
