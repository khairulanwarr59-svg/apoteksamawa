/* ==========================================================================
   ADMIN.JS - SISTEM CRUD & INVENTARIS PRODUK
   Apotek Samawa Pringsewu
   ========================================================================== */

// STATE / MEMORY GLOBAL
let products = [];
let formModal;
let deleteConfirmModal;
let transactionCart = [];

// ON PAGE LOAD
document.addEventListener('DOMContentLoaded', () => {
    // 0. Proteksi Keamanan: Cek Session
    const session = DB.fetchAll(DB.TABLES.SESSION);
    if (!session || session.role !== 'admin') {
        alert("Akses Ditolak! Anda harus login sebagai Admin untuk mengakses halaman ini.");
        window.location.href = 'auth.html';
        return;
    }

    // Update Nama di Profil Admin secara dinamis
    document.querySelector('.admin-navbar h6').textContent = session.name;

    // Inisialisasi modal bootstrap
    const modalEl = document.getElementById('productFormModal');
    if (modalEl) {
        formModal = new bootstrap.Modal(modalEl);
    }

    // Inisialisasi modal konfirmasi hapus
    const deleteModalEl = document.getElementById('deleteConfirmModal');
    if (deleteModalEl) {
        deleteConfirmModal = new bootstrap.Modal(deleteModalEl);
    }

    // Setup drag and drop events
    initDragAndDrop();

    // Sinkronisasi Database LocalStorage
    syncDatabase();

    // Aktifkan Pendengar Notifikasi Otomatis
    initNotificationListener();

    // Render Awal Tabel & Dashboard
    renderProducts();
    renderPrescriptions();
    renderDashboardOverview();

});

/**
 * Mengambil database produk dari localStorage, atau membuat database default jika belum ada
 */
function syncDatabase() {
    let parsedDb = DB.getProducts();

    // Perbaikan: Hanya isi data default jika database benar-benar kosong agar data baru tidak ter-reset
    if (parsedDb.length === 0) {
        const defaultDb = [
            // 1. Obat Bebas
            { kode: 'APC-001', nama: 'Paracetamol 500mg Strip 10 Tablet', kategori: 'Obat Bebas', supplier: 'Kimia Farma', stok: 150, hargaBeli: 5000, hargaJual: 8500, expDate: '2026-12-31', deskripsi: 'Meredakan nyeri ringan hingga sedang dan menurunkan demam.', image: '' },
            { kode: 'APC-002', nama: 'Promag Tablet Kunyah Maag Box 36 Tablet', kategori: 'Obat Bebas', supplier: 'Kalbe Farma', stok: 120, hargaBeli: 6000, hargaJual: 9000, expDate: '2026-10-15', deskripsi: 'Meredakan gejala sakit maag, kembung, dan perih di ulu hati.', image: '' },
            { kode: 'APC-003', nama: 'Bodrex Tablet Obat Sakit Kepala Strip 20 Tablet', kategori: 'Obat Bebas', supplier: 'Tempo Scan', stok: 85, hargaBeli: 3000, hargaJual: 5000, expDate: '2026-08-20', deskripsi: 'Meringankan sakit kepala, sakit gigi, dan menurunkan demam.', image: '' },
            { kode: 'APC-004', nama: 'Diapet Kapsul Obat Diare Strip 10 Kapsul', kategori: 'Obat Bebas', supplier: 'SOHO', stok: 60, hargaBeli: 4500, hargaJual: 7500, expDate: '2026-09-12', deskripsi: 'Obat herbal untuk membantu mengurangi frekuensi buang air besar (diare).', image: '' },

            // 2. Obat Keras
            { kode: 'APC-005', nama: 'Amoxicillin 500mg Antibiotik Strip 10 Kapsul', kategori: 'Obat Keras', supplier: 'Bernofarm', stok: 45, hargaBeli: 9000, hargaJual: 12000, expDate: '2026-07-05', deskripsi: 'Antibiotik spektrum luas untuk mengatasi infeksi bakteri.', image: '' },
            { kode: 'APC-006', nama: 'Amlodipine 5mg Obat Hipertensi Strip 10 Tablet', kategori: 'Obat Keras', supplier: 'Dexa Medica', stok: 70, hargaBeli: 10000, hargaJual: 15000, expDate: '2026-11-30', deskripsi: 'Obat untuk menurunkan tekanan darah tinggi (hipertensi).', image: '' },
            { kode: 'APC-007', nama: 'Asam Mefenamat 500mg Pereda Nyeri Strip 10 Tablet', kategori: 'Obat Keras', supplier: 'Kimia Farma', stok: 40, hargaBeli: 7500, hargaJual: 11500, expDate: '2026-06-18', deskripsi: 'Meredakan berbagai jenis nyeri seperti sakit gigi dan nyeri haid.', image: '' },
            { kode: 'APC-008', nama: 'Metformin 500mg Diabetes Strip 10 Tablet', kategori: 'Obat Keras', supplier: 'Hexpharm', stok: 30, hargaBeli: 9500, hargaJual: 14000, expDate: '2027-01-20', deskripsi: 'Obat untuk mengontrol kadar gula darah pada pasien diabetes tipe 2.', image: '' },

            // 3. Alat Kesehatan
            { kode: 'APC-009', nama: 'Tensimeter Digital Omron HEM-7120', kategori: 'Alat Kesehatan', supplier: 'Omron', stok: 15, hargaBeli: 280000, hargaJual: 345000, expDate: '2028-12-31', deskripsi: 'Alat ukur tekanan darah otomatis yang akurat dan mudah digunakan.', image: '' },
            { kode: 'APC-010', nama: 'Termometer Infrared Digital Gun Non-Contact', kategori: 'Alat Kesehatan', supplier: 'Microlife', stok: 25, hargaBeli: 85000, hargaJual: 120000, expDate: '2028-12-31', deskripsi: 'Pengukur suhu tubuh digital tanpa sentuh dengan teknologi infrared.', image: '' },
            { kode: 'APC-011', nama: 'Masker Medis Sensi 3-Ply Earloop Box 50', kategori: 'Alat Kesehatan', supplier: 'Sensi', stok: 110, hargaBeli: 22000, hargaJual: 35000, expDate: '2027-05-10', deskripsi: 'Masker bedah 3 lapis untuk perlindungan harian dari virus dan debu.', image: '' },
            { kode: 'APC-012', nama: 'Oksimeter Pulse Denyut Nadi Fingertip', kategori: 'Alat Kesehatan', supplier: 'Beurer', stok: 8, hargaBeli: 65000, hargaJual: 95000, expDate: '2028-12-31', deskripsi: 'Alat untuk memantau kadar oksigen dalam darah (SpO2).', image: '' },

            // 4. Obat Lainnya
            { kode: 'APC-013', nama: 'Sangobion Kapsul Penambah Darah Strip 10 Kapsul', kategori: 'Obat Lainnya', supplier: 'Merck', stok: 12, hargaBeli: 18000, hargaJual: 22500, expDate: '2026-06-30', deskripsi: 'Suplemen zat besi dan vitamin untuk mengatasi anemia.', image: '' },
            { kode: 'APC-014', nama: 'Tolak Angin Cair Herbal Sido Muncul Dus 12 Sachet', kategori: 'Obat Lainnya', supplier: 'Sido Muncul', stok: 240, hargaBeli: 3200, hargaJual: 4500, expDate: '2027-02-15', deskripsi: 'Membantu meredakan gejala masuk angin dan meningkatkan imun.', image: '' },
            { kode: 'APC-015', nama: 'Neurobion Forte Tablet Strip 10 Tablet', kategori: 'Obat Lainnya', supplier: 'Merck', stok: 35, hargaBeli: 28000, hargaJual: 35000, expDate: '2026-11-11', deskripsi: 'Vitamin neurotropik (B1, B6, B12) untuk menjaga kesehatan saraf.', image: '' },
            { kode: 'APC-016', nama: 'Sanmol Forte Sirup Penurun Demam Anak 60ml', kategori: 'Obat Lainnya', supplier: 'Sanbe Farma', stok: 0, hargaBeli: 22000, hargaJual: 28000, expDate: '2026-05-01', deskripsi: 'Penurun panas dan pereda nyeri sirup untuk anak-anak.', image: '' }
        ];
        DB.saveProducts(defaultDb);
        products = defaultDb;
    } else {
        products = parsedDb;
    }
}

/**
 * Menyimpan data produk saat ini ke localStorage
 */
function saveDatabase() {
    DB.saveProducts(products);
}

/**
 * Berpindah seksi/menu tampilan di dashboard admin
 * @param {string} sectionId - ID seksi ('dashboard', 'inventory', 'prescriptions', 'suppliers', 'settings')
 * @param {HTMLElement} menuItem - Elemen tombol menu yang diklik
 */
function switchAdminSection(sectionId, menuItem) {
    // 1. Sembunyikan semua seksi
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach(sec => sec.classList.add('d-none'));

    // 2. Tampilkan seksi target
    const targetSection = document.getElementById(`section-${sectionId}`);
    if (targetSection) {
        targetSection.classList.remove('d-none');
    }

    // 3. Update status menu aktif di sidebar
    const menuLinks = document.querySelectorAll('.admin-menu-link');
    menuLinks.forEach(link => link.classList.remove('active'));
    menuItem.classList.add('active');

    // 4. Update Header Title di Navbar atas
    const titleSpan = menuItem.querySelector('span');
    if (titleSpan) {
        document.getElementById('admin-page-title').textContent = titleSpan.textContent;
    }

    // 4. Toggle visibility Floating Action Button (FAB)
    const fab = document.getElementById('fab-add-product');
    if (fab) {
        if (sectionId === 'inventory') {
            fab.classList.remove('d-none');
        } else {
            fab.classList.add('d-none');
        }
    }

    // 5. Trigger aksi render khusus jika masuk ke seksi resep
    if (sectionId === 'prescriptions') {
        renderPrescriptions();
    } else if (sectionId === 'inventory') {
        // Pastikan tabel produk di-render ulang saat pindah ke tab inventaris
        renderProducts();
    } else if (sectionId === 'transactions') {
        renderTransactionSection();
    } else if (sectionId === 'history') {
        renderTransactionHistory();
    } else if (sectionId === 'suppliers') {
        renderSuppliers();
    } else if (sectionId === 'dashboard') {
        renderDashboardOverview();
    }

    // Sembunyikan sidebar pada tampilan mobile setelah diklik
    const sidebar = document.getElementById('adminSidebar');
    if (sidebar) sidebar.classList.remove('show');
}

/**
 * Merender daftar obat ke dalam tabel HTML & memperbarui statistik widgets
 */
function renderProducts(dataList = products) {
    const tableBody = document.getElementById('admin-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (dataList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">Tidak ada data obat ditemukan.</td></tr>`;
        updateStats();
        return;
    }

    dataList.forEach((prod, index) => {
        const originalIndex = products.findIndex(p => p.kode === prod.kode);

        let stockBadge = '';
        if (prod.stok === 0) {
            stockBadge = `<span class="badge-stock stock-danger"><i class="fa-solid fa-circle-xmark"></i> Habis (0)</span>`;
        } else if (prod.stok < 15) {
            stockBadge = `<span class="badge-stock stock-warning"><i class="fa-solid fa-triangle-exclamation"></i> Kritis (${prod.stok})</span>`;
        } else {
            stockBadge = `<span class="badge-stock stock-safe"><i class="fa-solid fa-circle-check"></i> Aman (${prod.stok})</span>`;
        }

        // Logika Kadaluarsa (Red jika <= 90 hari)
        const expDate = prod.expDate || '-';
        let expStyle = '';
        if (prod.expDate) {
            const diff = new Date(prod.expDate) - new Date();
            const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
            if (days <= 90) expStyle = 'color: #dc3545; font-weight: bold;';
            if (days <= 0) expStyle = 'background-color: #dc3545; color: white; padding: 2px 5px; border-radius: 4px;';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="form-check">
                    <input class="form-check-input product-checkbox" type="checkbox" value="${originalIndex}" onchange="updateBulkDeleteButton()">
                </div>
            </td>
            <td>${index + 1}</td>
            <td class="fw-bold text-primary">${prod.kode}</td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    ${prod.image ? `<img src="${prod.image}" alt="${prod.nama}" style="width: 30px; height: 30px; object-fit: contain; border-radius: 4px;">` : `<span class="bg-light p-1 border rounded" style="display:inline-block;"><i class="fa-solid fa-pills text-muted" style="width:18px;text-align:center;"></i></span>`}
                    <span class="text-wrap" style="max-width: 250px;">${prod.nama}</span>
                </div>
            </td>
            <td><span class="badge bg-light text-dark border" style="font-size: 0.7rem;">${prod.kategori}</span></td>
            <td style="font-size: 0.8rem;"><i class="fa-solid fa-truck-ramp-box text-muted me-1"></i> ${prod.supplier}</td>
            <td style="font-size: 0.8rem; ${expStyle}">${expDate}</td>
            <td style="font-size: 0.8rem;">${stockBadge}</td>
            <td class="text-end" style="font-size: 0.8rem;">${prod.hargaBeli.toLocaleString('id-ID')}</td>
            <td class="text-end fw-bold text-success" style="font-size: 0.8rem;">${prod.hargaJual.toLocaleString('id-ID')}</td>
            <td class="text-center">
                <div class="d-inline-flex gap-1">
                    <button class="btn btn-xs btn-outline-success py-0 px-2" onclick="printPurchaseOrder(${originalIndex})" title="Cetak Surat Pesanan" style="font-size: 0.75rem;">
                        <i class="fa-solid fa-print"></i>
                    </button>
                    <button class="btn btn-xs btn-outline-primary py-0 px-2" onclick="editProduct(${originalIndex})" title="Edit Obat" style="font-size: 0.75rem;">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn btn-xs btn-outline-danger py-0 px-2" onclick="deleteProduct(${originalIndex})" title="Hapus Obat" style="font-size: 0.75rem;">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    updateStats();

    // Reset UI Bulk Delete setelah render ulang
    const checkAll = document.getElementById('check-all-products');
    if (checkAll) checkAll.checked = false;
    updateBulkDeleteButton();
}

/**
 * Memperbarui widget ringkasan statistik
 */
function updateStats() {
    const totalItemsEl = document.getElementById('stat-total-items');
    const totalSuppliersEl = document.getElementById('stat-total-suppliers');
    const lowStockEl = document.getElementById('stat-low-stock');
    const dashLowStockEl = document.getElementById('dashboard-low-stock');
    const dashRevenueEl = document.getElementById('dashboard-revenue');
    const dashTransactionsEl = document.getElementById('dashboard-transactions');

    if (totalItemsEl) totalItemsEl.textContent = products.length;

    const uniqueSuppliers = [...new Set(products.map(p => p.supplier))];
    if (totalSuppliersEl) totalSuppliersEl.textContent = uniqueSuppliers.length;

    const lowStockCount = products.filter(p => p.stok < 15).length;
    if (lowStockEl) lowStockEl.textContent = lowStockCount;
    if (dashLowStockEl) dashLowStockEl.textContent = lowStockCount;

    const salesHistory = DB.getTransactions();

    if (dashTransactionsEl) dashTransactionsEl.textContent = salesHistory.length;

    if (dashRevenueEl) {
        const totalRevenue = salesHistory.reduce((sum, trx) => sum + trx.total, 0);
        dashRevenueEl.textContent = `Rp ${totalRevenue.toLocaleString('id-ID')}`;
    }
}

/**
 * Merender Ringkasan Dashboard secara menyeluruh
 */
function renderDashboardOverview() {
    updateStats();
    renderPrescriptions(); // Untuk update counter resep pending
}

/**
 * Merender daftar supplier unik yang bekerja sama
 */
function renderSuppliers() {
    const tableBody = document.getElementById('admin-supplier-table-body');
    if (!tableBody) return;

    const supplierMap = {};
    products.forEach(p => {
        if (!supplierMap[p.supplier]) {
            supplierMap[p.supplier] = 0;
        }
        supplierMap[p.supplier]++;
    });

    tableBody.innerHTML = '';
    Object.keys(supplierMap).forEach((name, index) => {
        tableBody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td class="fw-semibold">${name}</td>
                <td><span class="badge bg-info text-white">${supplierMap[name]} Produk</span></td>
                <td>Aktif</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="alert('Fitur hubungi supplier ${name} akan segera hadir!')">
                        <i class="fa-solid fa-envelope me-1"></i> Kontak
                    </button>
                </td>
            </tr>`;
    });
}

/**
 * Membuka Modal Form dalam mode Tambah Barang Baru
 */
function openAddModal() {
    document.getElementById('admin-product-form').reset();
    document.getElementById('form-product-index').value = '';
    document.getElementById('form-action-title').textContent = 'Tambah';

    removeAdminProductImage();
    generateRandomCode();

    formModal.show();
    setTimeout(() => document.getElementById('form-nama').focus(), 500); // Fokus otomatis ke nama produk
}

/**
 * Menghasilkan Kode Barang Baru secara otomatis dan berurutan (APC-xxx)
 */
function generateRandomCode() {
    const codeInput = document.getElementById('form-kode');

    let maxNum = 0;
    products.forEach(p => {
        const match = p.kode.match(/^APC-(\d+)$/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    });

    const nextNum = maxNum + 1;
    const formattedNum = String(nextNum).padStart(3, '0');
    codeInput.value = `APC-${formattedNum}`;
}

/**
 * Membuka Modal Form dalam mode Edit Barang
 */
function editProduct(index) {
    const prod = products[index];

    // PENTING: Set index agar handleProductFormSubmit tahu ini mode EDIT
    document.getElementById('form-product-index').value = index.toString();

    document.getElementById('form-kode').value = prod.kode;
    document.getElementById('form-nama').value = prod.nama;
    document.getElementById('form-kategori').value = prod.kategori;
    document.getElementById('form-supplier').value = prod.supplier;
    document.getElementById('form-harga-beli').value = prod.hargaBeli;
    document.getElementById('form-harga-jual').value = prod.hargaJual;
    document.getElementById('form-stok').value = prod.stok;
    document.getElementById('form-deskripsi').value = prod.deskripsi || '';
    document.getElementById('form-exp-date').value = prod.expDate || '';

    const previewContainer = document.getElementById('admin-image-preview');
    const previewImg = document.getElementById('admin-preview-img');
    const dragDropZone = document.getElementById('admin-drag-drop-zone');

    if (prod.image) {
        previewImg.src = prod.image;
        previewContainer.style.display = 'flex';
        dragDropZone.style.display = 'none';
    } else {
        removeAdminProductImage();
    }

    document.getElementById('form-action-title').textContent = 'Edit';
    formModal.show();
}

/**
 * Menghapus Obat berdasarkan konfirmasi dialog
 */
function deleteProduct(index) {
    const prod = products[index];

    const msgEl = document.getElementById('delete-confirm-message');
    if (msgEl) {
        msgEl.innerHTML = `Apakah Anda yakin ingin menghapus produk <span class="fw-bold text-danger">${prod.nama}</span> secara permanen? Tindakan ini tidak dapat dibatalkan.`;
    }

    if (deleteConfirmModal) {
        deleteConfirmModal.show();

        const confirmBtn = document.getElementById('btn-confirm-delete-execute');
        if (confirmBtn) {
            confirmBtn.onclick = () => {
                products.splice(index, 1);
                saveDatabase();
                renderProducts();
                deleteConfirmModal.hide();
                alert("Data obat berhasil dihapus dari inventaris.");
            };
        }
    }
}

/**
 * Memilih atau membatalkan pilihan semua produk di tabel
 */
function toggleAllCheckboxes(source) {
    const checkboxes = document.querySelectorAll('.product-checkbox');
    checkboxes.forEach(cb => cb.checked = source.checked);
    updateBulkDeleteButton();
}

/**
 * Memperbarui status tombol Hapus Terpilih berdasarkan jumlah checkbox yang dicentang
 */
function updateBulkDeleteButton() {
    const checkboxes = document.querySelectorAll('.product-checkbox:checked');
    const btnBulk = document.getElementById('btn-bulk-delete');
    const countSpan = document.getElementById('selected-count');

    if (btnBulk && countSpan) {
        if (checkboxes.length > 0) {
            btnBulk.classList.remove('d-none');
            countSpan.textContent = checkboxes.length;
        } else {
            btnBulk.classList.add('d-none');
        }
    }
}

/**
 * Menghapus banyak produk sekaligus dengan konfirmasi keamanan
 */
function deleteSelectedProducts() {
    const checkboxes = document.querySelectorAll('.product-checkbox:checked');
    if (checkboxes.length === 0) return;

    const msgEl = document.getElementById('delete-confirm-message');
    if (msgEl) {
        msgEl.innerHTML = `Apakah Anda yakin ingin menghapus <span class="fw-bold text-danger">${checkboxes.length}</span> produk yang dipilih secara permanen? Tindakan ini tidak dapat dibatalkan.`;
    }

    // Tampilkan modal konfirmasi
    if (deleteConfirmModal) {
        deleteConfirmModal.show();

        // Setup tombol eksekusi di dalam modal
        const confirmBtn = document.getElementById('btn-confirm-delete-execute');
        if (confirmBtn) {
            confirmBtn.onclick = () => {
                // Ambil indeks, urutkan dari yang terbesar ke terkecil agar tidak mengganggu urutan array saat splice
                const indicesToDelete = Array.from(checkboxes)
                    .map(cb => parseInt(cb.value, 10))
                    .sort((a, b) => b - a);

                indicesToDelete.forEach(index => products.splice(index, 1));

                saveDatabase();
                renderProducts();
                deleteConfirmModal.hide();
                alert("Produk yang dipilih berhasil dihapus.");
            };
        }
    }
}

/**
 * Menyimpan Form Data Tambah / Edit
 */
function handleProductFormSubmit(event) {
    event.preventDefault();

    const indexVal = document.getElementById('form-product-index').value;
    const kode = document.getElementById('form-kode').value.trim();
    const nama = document.getElementById('form-nama').value.trim();
    const kategori = document.getElementById('form-kategori').value;
    const supplier = document.getElementById('form-supplier').value.trim();
    const hargaBeli = parseInt(document.getElementById('form-harga-beli').value, 10);
    const hargaJual = parseInt(document.getElementById('form-harga-jual').value, 10);
    const stok = parseInt(document.getElementById('form-stok').value, 10);
    const deskripsi = document.getElementById('form-deskripsi').value.trim();
    const expDate = document.getElementById('form-exp-date').value;
    const previewImg = document.getElementById('admin-preview-img');

    // Validasi Bisnis: Harga jual tidak boleh lebih rendah dari harga beli
    if (hargaJual < hargaBeli) {
        alert("Peringatan: Harga jual lebih rendah dari harga beli! Harap tinjau kembali margin keuntungan Anda.");
        return;
    }

    // Ambil data gambar (Base64) jika ada preview yang aktif
    const isImageVisible = window.getComputedStyle(document.getElementById('admin-image-preview')).display !== 'none';
    const image = isImageVisible ? previewImg.src : '';

    const productData = { kode, nama, kategori, supplier, hargaBeli, hargaJual, stok, deskripsi, expDate, image };

    if (indexVal !== '') {
        // ALUR EDIT: Update data pada index yang sesuai
        const index = parseInt(indexVal, 10);
        products[index] = productData;
        alert(`Produk "${nama}" berhasil diperbarui!`);
    } else {
        // ALUR TAMBAH: Masukkan sebagai data baru di posisi paling atas
        const codeExist = products.some(p => p.kode.toLowerCase() === kode.toLowerCase());
        if (codeExist) {
            alert(`Kode Barang "${kode}" sudah digunakan obat lain! Silakan gunakan kode unik.`);
            return;
        }

        products.unshift(productData); // Tambahkan ke urutan paling atas
        alert(`Produk "${nama}" berhasil ditambahkan ke inventaris.`);
    }

    // Simpan ke database (db.js) dan render ulang tabel
    saveDatabase();
    renderProducts();
    formModal.hide();
}

/**
 * Filter live search pada tabel dashboard admin
 */
function handleAdminSearch() {
    const query = document.getElementById('admin-search-input').value.toLowerCase().trim();
    const category = document.getElementById('admin-filter-category').value;

    let filtered = products;

    // Filter berdasarkan kategori jika dipilih
    if (category) {
        filtered = filtered.filter(p => p.kategori === category);
    }

    // Filter berdasarkan keyword jika ada
    if (query) {
        filtered = filtered.filter(p =>
            p.kode.toLowerCase().includes(query) ||
            p.nama.toLowerCase().includes(query) ||
            p.supplier.toLowerCase().includes(query)
        );
    }

    renderProducts(filtered);
}

/**
 * Mengekspor data produk ke file CSV yang kompatibel dengan Excel
 */
function exportToExcel() {
    if (products.length === 0) {
        alert("Tidak ada data produk untuk diekspor.");
        return;
    }

    // 1. Definisikan Header Kolom
    const headers = ["No", "Kode Barang", "Nama Barang", "Kategori", "Supplier", "Tgl Kadaluarsa", "Stok", "Harga Beli", "Harga Jual"];

    // 2. Map data produk ke dalam baris
    const rows = products.map((p, index) => [
        index + 1,
        p.kode,
        `"${p.nama}"`, // Bungkus dengan kutip untuk menangani koma dalam nama
        p.kategori,
        p.supplier,
        p.expDate || "-",
        p.stok,
        p.hargaBeli,
        p.hargaJual
    ]);

    // 3. Gabungkan menjadi string dengan pemisah titik koma (;) agar otomatis rapi di Excel regional Indonesia
    const csvContent = [headers.join(";"), ...rows.map(e => e.join(";"))].join("\n");

    // 4. Gunakan BOM (Byte Order Mark) agar Excel mendeteksi encoding UTF-8 dengan benar
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);

    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Stok_Samawa_${date}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Mencetak Surat Pesanan (SP) untuk obat tertentu kepada supplier
 * @param {number} index - Indeks produk dalam array global
 */
function printPurchaseOrder(index) {
    const prod = products[index];
    const today = new Date();
    const dateStr = today.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const spNumber = `SP/${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${Math.floor(1000 + Math.random() * 9000)}`;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <title>Surat Pesanan - ${prod.nama}</title>
            <style>
                body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; padding: 40px; }
                .sp-header { text-align: center; border-bottom: 3px double #000; padding-bottom: 15px; margin-bottom: 25px; }
                .sp-header h1 { margin: 0; font-size: 28px; color: #0d6efd; }
                .sp-header p { margin: 2px 0; font-size: 13px; }
                .sp-meta { display: flex; justify-content: space-between; margin-bottom: 30px; }
                .sp-title { text-align: center; font-weight: bold; text-decoration: underline; font-size: 20px; margin-bottom: 20px; }
                .sp-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                .sp-table th, .sp-table td { border: 1px solid #000; padding: 12px; text-align: left; }
                .sp-table th { background-color: #f2f2f2; }
                .sp-footer { margin-top: 60px; display: flex; justify-content: flex-end; }
                .sp-signature { text-align: center; width: 250px; }
                .signature-space { height: 90px; }
                @media print {
                    @page { margin: 1cm; }
                    body { padding: 0; }
                }
            </style>
        </head>
        <body>
            <div class="sp-header">
                <h1>APOTEK SAMAWA</h1>
                <p>Pringsewu, Lampung</p>
                <p>Telp: (021) 555-0123 | WhatsApp: +62 812-3456-7890</p>
                <p><strong>SIA: SIA/503/0091-DPMPTSP/2026</strong></p>
            </div>

            <div class="sp-title">SURAT PESANAN OBAT</div>

            <div class="sp-meta">
                <div>
                    <strong>Kepada Yth,</strong><br>
                    ${prod.supplier}<br>
                    Di Tempat
                </div>
                <div style="text-align: right;">
                    <strong>No. SP:</strong> ${spNumber}<br>
                    <strong>Tanggal:</strong> ${dateStr}
                </div>
            </div>

            <p>Bersama surat ini, kami bermaksud memesan perbekalan farmasi sebagai berikut:</p>

            <table class="sp-table">
                <thead>
                    <tr>
                        <th style="width: 40px;">No</th>
                        <th>Nama Obat / Produk</th>
                        <th>Kategori</th>
                        <th>Satuan</th>
                        <th style="width: 120px;">Jumlah Pesanan</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>1</td>
                        <td><strong>${prod.nama}</strong></td>
                        <td>${prod.kategori}</td>
                        <td>Strip/Box</td>
                        <td>............</td>
                    </tr>
                </tbody>
            </table>

            <p>Mohon barang segera dikirimkan ke alamat apotek kami. Atas perhatian dan kerjasamanya kami ucapkan terima kasih.</p>

            <div class="sp-footer">
                <div class="sp-signature">
                    <p>Jakarta, ${dateStr}</p>
                    <p><strong>Apoteker Pengelola Apotek</strong></p>
                    <div class="signature-space"></div>
                    <p><strong>Rina Anwar, S.Farm., Apt.</strong></p>
                    <p>SIPA: 19900101/SIPA_01/2026/2222</p>
                </div>
            </div>

            <script>
                window.onload = function() {
                    window.print();
                };
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

/* ========================================== */
/* LOGIKA PESANAN RESEP (LIVE DARI CUSTOMER)  */
/* ========================================== */

/**
 * Mendengarkan perubahan localStorage dari tab lain (Customer)
 */
function initNotificationListener() {
    window.addEventListener('storage', (event) => {
        // Jika ada perubahan pada kunci resep
        if (event.key === DB.TABLES.PRESCRIPTIONS) {
            const current = JSON.parse(event.newValue || '[]');
            const previous = JSON.parse(event.oldValue || '[]');

            // Jika jumlah resep bertambah, tampilkan notifikasi
            if (current.length > previous.length) {
                showNewPrescriptionNotification();
            }
        }
    });
}

/**
 * Menampilkan Toast Notifikasi dan memutar suara singkat
 */
function showNewPrescriptionNotification() {
    const toastEl = document.getElementById('newPrescriptionToast');
    const toast = bootstrap.Toast.getOrCreateInstance(toastEl);
    toast.show();
    renderPrescriptions(); // Refresh tabel dan badge secara otomatis
}

/**
 * Merender daftar resep yang masuk dari customer
 */
function renderPrescriptions() {
    const tableBody = document.getElementById('admin-presc-table-body');
    const badge = document.getElementById('admin-presc-badge');
    const dashPending = document.getElementById('dashboard-pending-presc');

    let prescList = DB.fetchAll(DB.TABLES.PRESCRIPTIONS);
    prescList = prescList ? JSON.parse(prescList) : [];

    const pendingCount = prescList.filter(p => p.status === 'Menunggu Review').length;
    if (badge) badge.textContent = pendingCount;
    if (dashPending) dashPending.textContent = pendingCount;

    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (prescList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Belum ada unggahan resep dokter dari customer.</td></tr>`;
        return;
    }

    prescList.forEach((presc, index) => {
        let statusBadgeClass = 'bg-warning text-dark';
        if (presc.status === 'Dihubungi') statusBadgeClass = 'bg-info text-white';
        if (presc.status === 'Selesai') statusBadgeClass = 'bg-success text-white';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${presc.tanggal}</td>
            <td class="fw-semibold text-dark"><i class="fa-brands fa-whatsapp text-success me-1"></i> ${presc.phone}</td>
            <td class="text-center">
                <a href="${presc.image}" target="_blank" class="btn btn-sm btn-outline-secondary py-1 px-2.5">
                    <i class="fa-regular fa-image me-1"></i> Lihat Foto Resep
                </a>
            </td>
            <td><span class="badge ${statusBadgeClass}">${presc.status}</span></td>
            <td class="text-center">
                <div class="dropdown">
                    <button class="btn btn-light btn-sm dropdown-toggle py-1 px-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        Tindakan
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end" style="font-size:0.82rem;">
                        <li><a class="dropdown-item" href="javascript:void(0)" onclick="updatePrescStatus('${presc.id}', 'Dihubungi')"><i class="fa-solid fa-comment-dots text-info me-2"></i> Hubungi / Proses</a></li>
                        <li><a class="dropdown-item" href="javascript:void(0)" onclick="updatePrescStatus('${presc.id}', 'Selesai')"><i class="fa-solid fa-circle-check text-success me-2"></i> Tandai Selesai</a></li>
                        <li><a class="dropdown-item text-danger" href="javascript:void(0)" onclick="deletePrescription('${presc.id}')"><i class="fa-solid fa-trash me-2"></i> Hapus Pesanan</a></li>
                    </ul>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

/**
 * Memperbarui status review pesanan resep dokter
 */
function updatePrescStatus(id, newStatus) {
    let prescList = DB.fetchAll(DB.TABLES.PRESCRIPTIONS);
    const item = prescList.find(p => p.id === id);
    if (item) {
        item.status = newStatus;
        DB.commit(DB.TABLES.PRESCRIPTIONS, prescList);
        renderPrescriptions();
        alert(`Status pesanan resep diperbarui menjadi: ${newStatus}`);
    }
}

/**
 * Menghapus pesanan resep
 */
function deletePrescription(id) {
    if (confirm("Apakah Anda yakin ingin menghapus data resep ini?")) {
        let prescList = DB.fetchAll(DB.TABLES.PRESCRIPTIONS);
        const newList = prescList.filter(p => p.id !== id);
        DB.commit(DB.TABLES.PRESCRIPTIONS, newList);
        renderPrescriptions();
        alert("Data resep berhasil dihapus.");
    }
}

/* ========================================== */
/* DRAG & DROP GAMBAR FORM MODAL ADMIN        */
/* ========================================== */

let adminDropZone;
let adminFileInput;
let adminPreviewContainer;
let adminPreviewImg;

function initDragAndDrop() {
    adminDropZone = document.getElementById('admin-drag-drop-zone');
    adminFileInput = document.getElementById('form-file-input');
    adminPreviewContainer = document.getElementById('admin-image-preview');
    adminPreviewImg = document.getElementById('admin-preview-img');

    if (adminDropZone) {
        ['dragenter', 'dragover'].forEach(eventName => {
            adminDropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                adminDropZone.classList.add('drag-over');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            adminDropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                adminDropZone.classList.remove('drag-over');
            }, false);
        });

        adminDropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                adminFileInput.files = files;
                previewAdminProductImage(adminFileInput);
            }
        });
    }
}

/**
 * Preview gambar obat sebelum upload
 */
function previewAdminProductImage(input) {
    const file = input.files[0];

    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert("File terlalu besar! Maksimal ukuran file adalah 2MB.");
            input.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            adminPreviewImg.src = e.target.result;
            adminPreviewContainer.style.display = 'flex';
            adminDropZone.style.display = 'none';
        }
        reader.readAsDataURL(file);
    }
}

/**
 * Mereset dan menghapus gambar obat dari form modal
 */
function removeAdminProductImage() {
    if (adminFileInput) adminFileInput.value = '';
    if (adminPreviewImg) adminPreviewImg.src = '';
    if (adminPreviewContainer) adminPreviewContainer.style.display = 'none';
    if (adminDropZone) adminDropZone.style.display = 'block';
}

/* ========================================== */
/* LOGIKA TRANSAKSI PENJUALAN (KASIR)         */
/* ========================================== */

/**
 * Inisialisasi tampilan seksi transaksi
 */
function renderTransactionSection() {
    const datalist = document.getElementById('product-list');
    const input = document.getElementById('trans-product-input');
    const barcodeInput = document.getElementById('trans-barcode-input');
    if (!datalist) return;

    if (input) input.value = ''; // Bersihkan input setiap kali menu kasir dibuka
    if (barcodeInput) barcodeInput.value = '';
    datalist.innerHTML = '';

    products.forEach((p, index) => {
        if (p.stok > 0) {
            const option = document.createElement('option');
            // Value adalah nama obat untuk input, textContent adalah info tambahan untuk saran
            option.value = p.nama;
            option.textContent = `Kode: ${p.kode} | Stok: ${p.stok}`;
            datalist.appendChild(option);
        }
    });

    transactionCart = [];
    renderTransactionCart();

    // Fokuskan otomatis ke input barcode untuk kecepatan kerja
    if (barcodeInput) setTimeout(() => barcodeInput.focus(), 300);
}

/**
 * Menangani input dari alat barcode scanner (keyboard emulation)
 */
function handleBarcodeKeypress(e) {
    if (e.key === 'Enter') {
        const code = e.target.value.trim();
        if (!code) return;

        // Cari index berdasarkan kode barang (pencocokan persis)
        const index = products.findIndex(p => p.kode.toLowerCase() === code.toLowerCase());

        if (index !== -1) {
            const qtyInput = document.getElementById('trans-qty');
            const qty = parseInt(qtyInput.value) || 1;
            processTransactionAddition(index, qty);
            e.target.value = ''; // Reset untuk scan berikutnya
        } else {
            alert(`Kode barang "${code}" tidak ditemukan dalam inventaris!`);
            e.target.value = '';
        }
    }
}

/**
 * Menambah item ke daftar belanja kasir
 */
function addTransactionItem() {
    const input = document.getElementById('trans-product-input');
    const qtyInput = document.getElementById('trans-qty');
    const productName = input.value.trim();
    const qty = parseInt(qtyInput.value);

    if (productName === "" || isNaN(qty) || qty <= 0) {
        alert("Harap ketik nama produk dan masukkan jumlah yang valid.");
        return;
    }

    // Cari index berdasarkan nama (pencocokan persis dari datalist)
    const index = products.findIndex(p => p.nama === productName);

    if (index === -1) {
        alert("Produk tidak ditemukan. Silakan pilih dari daftar saran yang muncul saat Anda mengetik.");
        return;
    }

    processTransactionAddition(index, qty);

    // Reset input agar siap untuk item berikutnya
    input.value = '';
    qtyInput.value = 1;
    input.focus();
}

/**
 * Logika inti menambahkan produk ke keranjang transaksi berdasarkan index
 */
function processTransactionAddition(index, qty) {
    const prod = products[index];
    if (qty > prod.stok) {
        alert(`Stok tidak cukup! Tersedia: ${prod.stok}`);
        return;
    }

    const existing = transactionCart.find(item => item.productIndex == index);
    if (existing) {
        if (existing.qty + qty > prod.stok) {
            alert("Total jumlah melebihi stok tersedia.");
            return;
        }
        existing.qty += qty;
    } else {
        transactionCart.push({ productIndex: index, name: prod.nama, price: prod.hargaJual, qty: qty });
    }

    renderTransactionCart();
}

function renderTransactionCart() {
    const body = document.getElementById('trans-cart-body');
    const totalEl = document.getElementById('trans-total');
    let total = 0;
    body.innerHTML = '';

    transactionCart.forEach((item, i) => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        body.innerHTML += `
            <tr>
                <td>${item.name}</td>
                <td class="text-center">${item.qty}</td>
                <td class="text-end">Rp ${item.price.toLocaleString('id-ID')}</td>
                <td class="text-end">Rp ${subtotal.toLocaleString('id-ID')}</td>
                <td class="text-center"><button class="btn btn-sm text-danger" onclick="transactionCart.splice(${i}, 1); renderTransactionCart();"><i class="fa-solid fa-trash"></i></button></td>
            </tr>`;
    });
    totalEl.textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

function finishTransaction() {
    if (transactionCart.length === 0) return alert("Daftar transaksi kosong.");
    if (!confirm("Selesaikan transaksi ini? Stok akan otomatis terpotong.")) return;

    // 1. Hitung Total & Buat Record Riwayat
    const total = transactionCart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const transactionRecord = {
        id: 'TRX-' + Date.now(),
        tanggal: new Date().toLocaleString('id-ID'),
        items: [...transactionCart],
        total: total
    };

    // 2. Simpan ke Riwayat Transaksi di LocalStorage
    DB.recordTransaction(transactionRecord);

    // 3. Potong stok produk
    transactionCart.forEach(item => { products[item.productIndex].stok -= item.qty; });

    saveDatabase();

    // Fitur Cetak Struk Penjualan Otomatis
    printReceipt(transactionRecord);

    alert("Transaksi berhasil! Stok telah diperbarui dan dicatat dalam riwayat.");
    renderTransactionSection();
}

/**
 * Merender tabel riwayat transaksi
 */
function renderTransactionHistory() {
    const tableBody = document.getElementById('admin-history-table-body');
    if (!tableBody) return;

    let salesHistory = DB.getTransactions();
    tableBody.innerHTML = '';

    if (salesHistory.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">Belum ada riwayat transaksi.</td></tr>`;
        return;
    }

    salesHistory.forEach((trx, index) => {
        const itemNames = trx.items.map(i => `${i.name} (${i.qty})`).join(', ');
        tableBody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${trx.tanggal}</td>
                <td class="text-wrap" style="max-width: 350px;">${itemNames}</td>
                <td class="text-end fw-semibold text-primary">Rp ${trx.total.toLocaleString('id-ID')}</td>
                <td class="text-center">
                    <div class="d-flex gap-1 justify-content-center">
                        <button class="btn btn-sm btn-outline-secondary" onclick="printReceiptById('${trx.id}')" title="Cetak Ulang Struk">
                            <i class="fa-solid fa-print"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteTransactionHistory('${trx.id}')" title="Hapus Riwayat">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>`;
    });
}

function deleteTransactionHistory(id) {
    if (confirm("Apakah Anda yakin ingin menghapus catatan riwayat transaksi ini secara permanen?")) {
        let salesHistory = DB.getTransactions();
        salesHistory = salesHistory.filter(t => t.id !== id);
        DB.commit(DB.TABLES.TRANSACTIONS, salesHistory);
        renderTransactionHistory();
    }
}

/**
 * Mencetak struk belanja format thermal printer (58mm/80mm)
 * @param {Object} trx - Objek data transaksi lengkap
 */
function printReceipt(trx) {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <title>Struk Belanja - ${trx.id}</title>
            <style>
                body {
                    width: 58mm; /* Ukuran standar kertas thermal */
                    font-family: 'Courier New', Courier, monospace;
                    font-size: 9pt;
                    padding: 0;
                    margin: 0 auto;
                    color: #000;
                }
                .text-center { text-align: center; }
                .text-right { text-align: right; }
                .divider { border-top: 1px dashed #000; margin: 2mm 0; }
                .header { margin-bottom: 3mm; }
                .header h2 { margin: 0; font-size: 11pt; }
                .header p { margin: 1px 0; font-size: 8pt; }
                .info { margin-bottom: 2mm; font-size: 8pt; }
                .items { margin-bottom: 2mm; }
                .item-name { display: block; margin-bottom: 1px; text-transform: uppercase; }
                .item-calc { display: flex; justify-content: space-between; margin-bottom: 2px; }
                .total { font-weight: bold; margin-top: 2mm; font-size: 10pt; }
                .footer { margin-top: 4mm; font-size: 8pt; line-height: 1.2; }
                @media print {
                    @page { margin: 0; }
                    body { width: 58mm; padding: 0; margin: 0; }
                }
            </style>
        </head>
        <body>
            <div class="header text-center">
                <h2>APOTEK SAMAWA</h2>
                <p>Pringsewu, Lampung</p>
                <p>Telp: (021) 555-0123</p>
            </div>
            <div class="divider"></div>
            <div class="info">
                ID : ${trx.id}<br>
                TGL: ${trx.tanggal}<br>
                KAS: Rina Anwar
            </div>
            <div class="divider"></div>
            <div class="items">
                ${trx.items.map(item => `
                    <div>
                        <span class="item-name">${item.name}</span>
                        <div class="item-calc">
                            <span>${item.qty} x ${item.price.toLocaleString('id-ID')}</span>
                            <span>${(item.qty * item.price).toLocaleString('id-ID')}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="divider"></div>
            <div class="total text-right">
                TOTAL: Rp ${trx.total.toLocaleString('id-ID')}
            </div>
            <div class="divider"></div>
            <div class="footer text-center">
                Terima kasih atas kunjungan Anda.<br>
                Barang yang sudah dibeli tidak dapat ditukar/dikembalikan.<br><br>
                -- Semoga Lekas Sembuh --
            </div>
            <script>
                window.onload = function() {
                    window.print();
                    setTimeout(function() { window.close(); }, 500);
                };
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

/**
 * Helper untuk mencetak ulang struk dari menu riwayat
 * @param {string} id - ID Transaksi yang ingin dicetak
 */
function printReceiptById(id) {
    const salesHistory = DB.getTransactions();
    const trx = salesHistory.find(t => t.id === id);
    if (trx) {
        printReceipt(trx);
    } else {
        alert("Data transaksi tidak ditemukan.");
    }
}

/**
 * Slide/Toggle sidebar admin pada perangkat seluler
 */
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    if (sidebar) {
        sidebar.classList.toggle('show');
    }
}

/**
 * Keluar dari sistem dan hapus session
 */
function logoutAdmin() {
    if (confirm("Apakah Anda yakin ingin keluar dari portal admin?")) {
        localStorage.removeItem(DB.TABLES.SESSION);
        window.location.href = 'auth.html';
    }
}
