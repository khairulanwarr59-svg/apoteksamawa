/* ==========================================================================
   MAIN.JS - INTERAKSI HALAMAN UTAMA CUSTOMER
   Apotek Samawa Pringsewu
   ========================================================================== */

// STATE GLOBAL
let cart = [];
let detailModal;
let activeCategory = '';

/**
 * Mengambil database produk dari localStorage, atau membuat database default jika belum ada
 */
function getDatabase() {
    let parsedDb = DB.getProducts();

    // Sinkronisasi/Reset database ke 16 katalog produk baru jika belum sesuai
    if (parsedDb.length !== 16) {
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
        return defaultDb;
    }
    return parsedDb;
}

/**
 * Membantu menghitung rata-rata rating dari array ulasan
 */
function getAverageRating(reviews) {
    // Simulasi jika belum ada ulasan di database, gunakan dummy data yang konsisten
    const dummyReviews = [
        { rating: 5 }, { rating: 4 }, { rating: 5 }
    ];
    const list = reviews || dummyReviews;
    const sum = list.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / list.length).toFixed(1);
}

/**
 * Merender ikon bintang berdasarkan nilai rating
 */
function renderStarsHTML(rating) {
    let stars = '';
    const roundedRating = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
        if (i <= roundedRating) {
            stars += '<i class="fa-solid fa-star"></i>';
        } else {
            stars += '<i class="fa-regular fa-star text-muted"></i>';
        }
    }
    return stars;
}

/**
 * Merender produk ke grid halaman customer secara dinamis
 * @param {Array} list - Daftar produk yang akan dirender
 */
function renderCustomerProducts(list) {
    const container = document.getElementById('products-grid-container');
    if (!container) return;
    container.innerHTML = '';

    if (list.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5 text-muted">
                <i class="fa-solid fa-face-frown fs-1 mb-3 opacity-50"></i>
                <p class="mb-0 fw-semibold">Maaf, obat tidak ditemukan.</p>
                <small>Silakan cari dengan kata kunci lain atau unggah resep dokter.</small>
            </div>
        `;
        return;
    }

    list.forEach(prod => {
        // Tentukan style badge kategori
        let badgeClass = 'badge-bebas';
        if (prod.kategori === 'Obat Keras') badgeClass = 'badge-resep';
        if (prod.kategori === 'Alat Kesehatan') badgeClass = 'badge-terbatas';

        const isOut = prod.stok === 0;
        const statusText = isOut ? 'Stok Habis' : 'Tersedia';
        const statusClass = isOut ? 'status-out' : 'status-available';
        const cardClass = isOut ? 'bg-light bg-opacity-70' : '';
        const bodyClass = isOut ? 'opacity-75' : '';

        let buttonHtml = '';
        if (isOut) {
            buttonHtml = `<button class="btn btn-secondary w-100" disabled><i class="fa-solid fa-ban"></i> Stok Habis</button>`;
        } else {
            buttonHtml = `<button class="btn btn-add-cart" onclick="addToCart('${prod.nama}', ${prod.hargaJual})"><i class="fa-solid fa-cart-plus"></i> + Keranjang</button>`;
        }

        // Pilihan Ikon FontAwesome jika tidak ada URL gambar produk
        let imgIcon = 'fa-pills text-success';
        if (prod.kategori === 'Obat Keras') imgIcon = 'fa-capsules text-danger';
        if (prod.kategori === 'Alat Kesehatan') imgIcon = 'fa-stethoscope text-primary';
        if (prod.kategori === 'Obat Lainnya') imgIcon = 'fa-prescription-bottle-medical text-warning';

        // Hitung Rating
        const avgRating = getAverageRating(prod.reviews);
        const starsHtml = renderStarsHTML(avgRating);
        const reviewCount = (prod.reviews || [{}]).length + 2; // Simulasi jumlah ulasan

        const col = document.createElement('div');
        col.className = 'col product-item-card';
        col.innerHTML = `
            <div class="card product-card ${cardClass}">
                <div class="product-badge-group">
                    <span class="product-badge ${badgeClass}">${prod.kategori}</span>
                </div>
                <span class="badge-status ${statusClass}">${statusText}</span>
                <div class="product-img-wrapper ${isOut ? 'bg-secondary bg-opacity-10' : ''}" onclick="showProductDetail('${prod.kode}')" style="cursor: pointer;">
                    ${prod.image ? `<img src="${prod.image}" alt="${prod.nama}" class="product-img">` : `<i class="fa-solid ${imgIcon}" style="font-size: 3.5rem; ${isOut ? 'opacity: 0.5;' : ''}"></i>`}
                </div>
                <div class="product-body ${bodyClass}">
                    <div class="product-supplier">${prod.supplier}</div>
                    <h5 class="product-title" title="${prod.nama}">${prod.nama}</h5>
                    <div class="product-rating">
                        <div class="rating-stars">${starsHtml}</div>
                        <span class="rating-value">${avgRating}</span>
                        <span class="text-muted small" style="font-size: 0.7rem;">(${reviewCount})</span>
                    </div>
                    <p class="product-desc-short small text-muted mb-2" style="font-size: 0.8rem; height: 38px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${prod.deskripsi || 'Sesuai dengan anjuran tenaga medis.'}</p>
                    <h6 class="product-price">Rp ${prod.hargaJual.toLocaleString('id-ID')}</h6>
                    ${buttonHtml}
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}

/**
 * Menampilkan Modal Detail Produk
 * @param {string} code - Kode produk yang unik
 */
function showProductDetail(code) {
    const products = getDatabase();
    const prod = products.find(p => p.kode === code);
    if (!prod) return;

    document.getElementById('detail-product-name').textContent = prod.nama;
    document.getElementById('detail-product-category').textContent = prod.kategori;
    document.getElementById('detail-product-supplier').textContent = prod.supplier;
    document.getElementById('detail-product-desc').textContent = prod.deskripsi || 'Sesuai dengan anjuran tenaga medis.';
    document.getElementById('detail-product-price').textContent = `Rp ${prod.hargaJual.toLocaleString('id-ID')}`;

    // Load Simulated Reviews
    const dummyReviews = [
        { name: 'Budi Santoso', rating: 5, comment: 'Barang asli, packing sangat aman. Sampai tepat waktu.', date: '10 Mei 2024' },
        { name: 'Siti Aminah', rating: 4, comment: 'Harga lebih bersahabat dibanding apotek lain di Pringsewu.', date: '12 Mei 2024' },
        { name: 'Hendra Wijaya', rating: 5, comment: 'Sangat terbantu bisa konsultasi resep dulu. Recomended!', date: '15 Mei 2024' }
    ];

    const reviews = prod.reviews || dummyReviews;
    const reviewsContainer = document.getElementById('detail-product-reviews');
    const reviewsTabBtn = document.getElementById('reviews-tab');

    reviewsTabBtn.textContent = `Ulasan (${reviews.length})`;
    reviewsContainer.innerHTML = '';

    reviews.forEach(rev => {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<i class="fa-solid fa-star ${i <= rev.rating ? 'text-warning' : 'text-muted'}" style="font-size: 0.75rem;"></i>`;
        }

        reviewsContainer.innerHTML += `
            <div class="review-item">
                <div class="d-flex justify-content-between mb-1">
                    <span class="fw-semibold small text-dark">${rev.name}</span>
                    <span class="text-muted" style="font-size: 0.7rem;">${rev.date}</span>
                </div>
                <div class="mb-1">${stars}</div>
                <p class="small text-muted mb-0">${rev.comment}</p>
            </div>
        `;
    });

    // Reset tab ke Deskripsi setiap kali modal dibuka
    const descTabTrigger = document.querySelector('#desc-tab');
    if (descTabTrigger) {
        const tab = bootstrap.Tab.getOrCreateInstance(descTabTrigger);
        tab.show();
    }

    const imgEl = document.getElementById('detail-product-img');
    const iconEl = document.getElementById('detail-product-icon');

    if (prod.image) {
        imgEl.src = prod.image;
        imgEl.classList.remove('d-none');
        iconEl.classList.add('d-none');
    } else {
        imgEl.classList.add('d-none');
        iconEl.classList.remove('d-none');

        let imgIcon = 'fa-pills';
        if (prod.kategori === 'Obat Keras') imgIcon = 'fa-capsules';
        if (prod.kategori === 'Alat Kesehatan') imgIcon = 'fa-stethoscope';
        if (prod.kategori === 'Obat Lainnya') imgIcon = 'fa-prescription-bottle-medical';

        iconEl.className = `fa-solid ${imgIcon}`;
    }

    const actionContainer = document.getElementById('detail-product-action');
    if (prod.stok > 0) {
        actionContainer.innerHTML = `
            <button class="btn btn-primary px-4 shadow-sm" onclick="addToCart('${prod.nama}', ${prod.hargaJual}); detailModal.hide();">
                <i class="fa-solid fa-cart-plus"></i> Tambah ke Keranjang
            </button>`;
    } else {
        actionContainer.innerHTML = `<button class="btn btn-secondary px-4" disabled><i class="fa-solid fa-ban"></i> Stok Habis</button>`;
    }

    detailModal.show();
}

/**
 * Menambahkan Item ke Keranjang Belanja
 */
function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    updateCartUI();

    // Efek Animasi pada Badge Keranjang
    const badge = document.getElementById('cart-counter-badge');
    badge.classList.remove('pulse');
    void badge.offsetWidth; // Restart animasi pulse
    badge.classList.add('pulse');

    alert(`"${name}" berhasil dimasukkan ke keranjang.`);
}

/**
 * Memperbarui Tampilan Keranjang Belanja
 */
function updateCartUI() {
    const badge = document.getElementById('cart-counter-badge');
    const emptyState = document.getElementById('cart-empty-state');
    const cartList = document.getElementById('cart-list');
    const itemList = document.getElementById('cart-item-list');
    const totalPriceEl = document.getElementById('cart-total-price');
    const btnCheckout = document.getElementById('btn-checkout');

    let totalItems = 0;
    let totalPrice = 0;

    itemList.innerHTML = '';

    cart.forEach((item, index) => {
        totalItems += item.quantity;
        totalPrice += (item.price * item.quantity);

        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center py-3 border-bottom';
        li.innerHTML = `
            <div class="pe-2">
                <h6 class="mb-0 fw-semibold text-truncate" style="max-width: 220px;">${item.name}</h6>
                <small class="text-muted">Rp ${item.price.toLocaleString('id-ID')} / pcs</small>
            </div>
            <div class="d-flex align-items-center gap-2">
                <div class="input-group input-group-sm" style="width: 100px;">
                    <button class="btn btn-outline-secondary py-0" onclick="changeQty(${index}, -1)">-</button>
                    <span class="form-control text-center py-0 fw-semibold bg-light">${item.quantity}</span>
                    <button class="btn btn-outline-secondary py-0" onclick="changeQty(${index}, 1)">+</button>
                </div>
                <button class="btn btn-outline-danger btn-sm p-1.5 border-0 rounded-circle" onclick="removeFromCart(${index})" title="Hapus">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
        itemList.appendChild(li);
    });

    badge.textContent = totalItems;

    if (cart.length === 0) {
        emptyState.classList.remove('d-none');
        cartList.classList.add('d-none');
        btnCheckout.setAttribute('disabled', 'true');
        totalPriceEl.textContent = 'Rp 0';
    } else {
        emptyState.classList.add('d-none');
        cartList.classList.remove('d-none');
        btnCheckout.removeAttribute('disabled');
        totalPriceEl.textContent = `Rp ${totalPrice.toLocaleString('id-ID')}`;
    }
}

/**
 * Mengubah Kuantitas Item
 */
function changeQty(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
}

/**
 * Menghapus Item dari Keranjang
 */
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

/**
 * Checkout Belanja
 */
function checkoutCart() {
    const session = DB.fetchAll(DB.TABLES.SESSION);

    if (!session || Array.isArray(session)) { // DB.fetchAll returns [] if empty
        alert("Silakan login terlebih dahulu untuk melakukan checkout dan menerima struk via WhatsApp.");
        window.location.href = 'auth.html';
        return;
    }

    let totalPrice = 0;
    let itemDetails = "";

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        totalPrice += subtotal;
        itemDetails += `- ${item.name} (${item.quantity}x) : Rp ${subtotal.toLocaleString('id-ID')}\n`;
    });

    const transactionId = 'TRX-' + Date.now();
    const dateStr = new Date().toLocaleString('id-ID');

    // 1. Rangkai Pesan WhatsApp (Format Bold/Italic khas WA)
    let waMessage = `*STRUK BELANJA - APOTEK SAMAWA PRINGSEWU*\n`;
    waMessage += `------------------------------------------\n`;
    waMessage += `*ID Transaksi:* ${transactionId}\n`;
    waMessage += `*Tanggal:* ${dateStr}\n`;
    waMessage += `*Pelanggan:* ${session.name}\n`;
    waMessage += `------------------------------------------\n`;
    waMessage += itemDetails;
    waMessage += `------------------------------------------\n`;
    waMessage += `*TOTAL PEMBAYARAN: Rp ${totalPrice.toLocaleString('id-ID')}*\n\n`;
    waMessage += `_Terima kasih telah berbelanja! Pesanan Anda sedang kami siapkan dan akan segera dikirim._\n\n`;
    waMessage += `*Apotek Samawa* - Terbesar & Terlengkap di Pringsewu.`;

    // 2. Format Nomor WhatsApp (Pastikan kode negara 62)
    let cleanPhone = session.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '62' + cleanPhone.substring(1);

    // 3. Eksekusi Pengiriman
    const waLink = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(waMessage)}`;

    alert(`Checkout Berhasil!\n\nTotal: Rp ${totalPrice.toLocaleString('id-ID')}\n\nStruk belanja akan otomatis dikirim ke WhatsApp Anda.`);
    if (cleanPhone) window.open(waLink, '_blank');

    cart = [];
    updateCartUI();

    const cartModalEl = document.getElementById('cartModal');
    const modalInstance = bootstrap.Modal.getInstance(cartModalEl);
    if (modalInstance) {
        modalInstance.hide();
    }
}

/**
 * Menyaring Produk Berdasarkan Kategori Cepat
 */
function filterByCategory(category) {
    activeCategory = category;
    applyAllFilters();
}

/**
 * Menyaring Produk Berdasarkan Kolom Pencarian
 */
function handleSearch(event) {
    event.preventDefault();
    applyAllFilters();
}

/**
 * Menyaring Produk Berdasarkan Rentang Harga
 */
function handlePriceFilter() {
    applyAllFilters();
}

/**
 * Logika Terpusat untuk Menerapkan Semua Filter (Kategori, Pencarian, & Harga)
 */
function applyAllFilters() {
    const db = getDatabase();
    const titleEl = document.getElementById('product-grid-title');
    const btnReset = document.getElementById('btn-reset-filter');

    const query = (document.getElementById('desktop-search').value.trim() || document.getElementById('mobile-search').value.trim()).toLowerCase();
    const minPriceInput = document.getElementById('filter-min-price').value;
    const maxPriceInput = document.getElementById('filter-max-price').value;
    const minPrice = parseInt(minPriceInput) || 0;
    const maxPrice = parseInt(maxPriceInput) || Infinity;

    let filtered = db;

    // 1. Filter Kategori
    if (activeCategory) {
        filtered = filtered.filter(p => p.kategori === activeCategory);
    }

    // 2. Filter Pencarian
    if (query) {
        filtered = filtered.filter(p =>
            p.nama.toLowerCase().includes(query) ||
            p.kategori.toLowerCase().includes(query) ||
            p.supplier.toLowerCase().includes(query)
        );
    }

    // 3. Filter Rentang Harga
    filtered = filtered.filter(p => p.hargaJual >= minPrice && p.hargaJual <= maxPrice);

    renderCustomerProducts(filtered);

    // Update UI Status Filter
    if (activeCategory || query || minPriceInput || maxPriceInput) {
        btnReset.classList.remove('d-none');
        let statusParts = [];
        if (activeCategory) statusParts.push(`Kategori: ${activeCategory}`);
        if (query) statusParts.push(`Cari: "${query}"`);
        if (minPriceInput || maxPriceInput) {
            statusParts.push(`Harga: Rp ${minPrice.toLocaleString('id-ID')} - ${maxPrice === Infinity ? '∞' : 'Rp ' + maxPrice.toLocaleString('id-ID')}`);
        }
        titleEl.innerHTML = `<i class="fa-solid fa-filter text-primary me-2"></i> ${statusParts.join(' | ')}`;
    } else {
        titleEl.innerHTML = `<i class="fa-solid fa-capsules text-primary me-2"></i>Rekomendasi Produk Obat`;
        btnReset.classList.add('d-none');
    }

    document.getElementById('produk-section').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Mereset filter produk ke default
 */
function resetProductFilter() {
    activeCategory = '';
    document.getElementById('desktop-search').value = '';
    document.getElementById('mobile-search').value = '';
    document.getElementById('filter-min-price').value = '';
    document.getElementById('filter-max-price').value = '';

    applyAllFilters();
}

/* ========================================== */
/* DRAG & DROP & PREVIEW UNGGAH RESEP DOKTER  */
/* ========================================== */

const dropZone = document.getElementById('presc-drag-drop-zone');
const prescFileInput = document.getElementById('presc-file-input');
const imagePreview = document.getElementById('presc-image-preview');
const previewImg = document.getElementById('presc-preview-img');

if (dropZone) {
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.add('drag-over');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.remove('drag-over');
        }, false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            prescFileInput.files = files;
            previewPrescriptionFile(prescFileInput);
        }
    });
}

/**
 * Preview file resep
 */
function previewPrescriptionFile(input) {
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            previewImg.src = e.target.result;
            imagePreview.style.display = 'flex';
            dropZone.style.display = 'none';
        }
        reader.readAsDataURL(file);
    }
}

/**
 * Hapus file resep
 */
function removePrescriptionFile() {
    prescFileInput.value = '';
    previewImg.src = '';
    imagePreview.style.display = 'none';
    if (dropZone) dropZone.style.display = 'block';
}

/**
 * Menyimpan data Unggah Resep Dokter ke LocalStorage
 */
function handlePrescriptionSubmit(event) {
    event.preventDefault();

    const phone = document.getElementById('presc-phone').value;
    const file = prescFileInput.files[0];

    if (!file) {
        alert("Silakan pilih atau unggah foto resep dokter Anda terlebih dahulu!");
        return;
    }

    if (!phone) {
        alert("Nomor WhatsApp wajib diisi!");
        return;
    }

    // Simpan ke localStorage agar disinkronkan dengan admin
    let prescList = localStorage.getItem('medikaklik_prescriptions');
    prescList = prescList ? JSON.parse(prescList) : [];

    const newPrescription = {
        id: 'PRSC-' + Date.now(),
        tanggal: new Date().toLocaleString('id-ID'),
        phone: phone,
        image: previewImg.src, // Base64 data url
        fileName: file.name,
        status: 'Menunggu Review'
    };

    prescList.push(newPrescription);
    localStorage.setItem('medikaklik_prescriptions', JSON.stringify(prescList));

    alert(`Resep Dokter Berhasil Dikirim!\n\nFile: ${file.name}\nWhatsApp: ${phone}\n\nTim apoteker kami akan memproses resep obat dan mengirimkan total harga serta rincian pembayaran ke WhatsApp Anda dalam 10-15 menit.`);

    // Reset modal state
    removePrescriptionFile();
    document.getElementById('prescription-upload-form').reset();

    const modalEl = document.getElementById('prescriptionModal');
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) {
        modalInstance.hide();
    }
}

/**
 * Mengecek status login dan memperbarui UI Navbar
 */
function updateAuthUI() {
    const session = DB.fetchAll(DB.TABLES.SESSION);
    const authBtnContainer = document.querySelector('.d-flex.align-items-center.gap-3');

    // Cari tombol masuk yang lama (desktop & mobile)
    const loginBtns = document.querySelectorAll('a[href="auth.html"]');

    if (session && session.name) {
        loginBtns.forEach(btn => {
            if (btn.classList.contains('d-none')) { // Desktop
                btn.outerHTML = `
                    <div class="dropdown d-none d-md-inline-block">
                        <button class="btn btn-outline-primary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                            <i class="fa-solid fa-user-circle"></i> Halo, ${session.name.split(' ')[0]}
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            ${session.role === 'admin' ? '<li><a class="dropdown-item" href="admin.html"><i class="fa-solid fa-gauge me-2"></i>Dashboard Admin</a></li>' : ''}
                            <li><a class="dropdown-item text-danger" href="javascript:void(0)" onclick="logoutUser()"><i class="fa-solid fa-power-off me-2"></i>Keluar</a></li>
                        </ul>
                    </div>
                `;
            } else { // Mobile
                btn.setAttribute('href', 'javascript:void(0)');
                btn.setAttribute('onclick', 'logoutUser()');
                btn.innerHTML = '<i class="fa-solid fa-sign-out-alt"></i>';
                btn.classList.replace('btn-primary', 'btn-outline-danger');
            }
        });
    }
}

function logoutUser() {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
        localStorage.removeItem(DB.TABLES.SESSION);
        window.location.reload();
    }
}

// INISIALISASI HALAMAN
document.addEventListener('DOMContentLoaded', () => {
    // Muat produk dari database localStorage
    const currentProducts = getDatabase();
    renderCustomerProducts(currentProducts);

    // Update UI Berdasarkan Session
    updateAuthUI();

    // Inisialisasi Modal Detail
    const detailModalEl = document.getElementById('productDetailModal');
    if (detailModalEl) {
        detailModal = new bootstrap.Modal(detailModalEl);
    }

    // Set keranjang kosong
    updateCartUI();
});
