/* ==========================================================================
   DB.JS - DATABASE ENGINE (DATA ACCESS LAYER)
   Apotek Samawa Pringsewu
   ========================================================================== */

const DB = {
    // Nama Tabel (Keys di LocalStorage)
    TABLES: {
        PRODUCTS: 'medikaklik_products',
        TRANSACTIONS: 'medikaklik_history',
        PRESCRIPTIONS: 'medikaklik_prescriptions',
        USERS: 'medikaklik_users',
        SESSION: 'medikaklik_session'
    },

    // Fungsi Dasar CRUD
    fetchAll: function (tableName) {
        const data = localStorage.getItem(tableName);
        return data ? JSON.parse(data) : [];
    },

    commit: function (tableName, data) {
        localStorage.setItem(tableName, JSON.stringify(data));
    },

    // Operasi Khusus Produk
    getProducts: function () {
        return this.fetchAll(this.TABLES.PRODUCTS);
    },

    saveProducts: function (products) {
        this.commit(this.TABLES.PRODUCTS, products);
    },

    // Operasi Khusus Transaksi (Kasir)
    getTransactions: function () {
        return this.fetchAll(this.TABLES.TRANSACTIONS);
    },

    recordTransaction: function (record) {
        const history = this.getTransactions();
        history.unshift(record); // Tambahkan ke urutan teratas
        this.commit(this.TABLES.TRANSACTIONS, history);
    },

    // Operasi Khusus Resep
    getPrescriptions: function () {
        return this.fetchAll(this.TABLES.PRESCRIPTIONS);
    },

    savePrescription: function (newPresc) {
        const list = this.getPrescriptions();
        list.push(newPresc);
        this.commit(this.TABLES.PRESCRIPTIONS, list);
    },

    // Inisialisasi Database (Jika Kosong)
    init: function () {
        if (!localStorage.getItem(this.TABLES.USERS)) {
            // Buat Admin Default jika database baru
            this.commit(this.TABLES.USERS, [
                { name: 'Admin Samawa', email: 'admin@apoteksamawa.com', phone: '08123456789', password: 'YWRtaW4=', role: 'admin' } // password 'admin' di-encode b64
            ]);
        }

        if (!localStorage.getItem(this.TABLES.TRANSACTIONS)) {
            this.commit(this.TABLES.TRANSACTIONS, []);
        }

        if (!localStorage.getItem(this.TABLES.PRESCRIPTIONS)) {
            this.commit(this.TABLES.PRESCRIPTIONS, []);
        }
        console.log("Apotek Samawa DB Engine: Connected & Ready.");
    }
};

// Jalankan Inisialisasi
DB.init();