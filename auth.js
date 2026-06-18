/* ==========================================================================
   AUTH.JS - LOGIC UNTUK OTENTIKASI
   Apotek Online MedikaKlik
   ========================================================================== */

// Global State untuk Reset Password
let resetSession = {
    email: '',
    code: ''
};

/**
 * Mengubah visibilitas input kata sandi (Show/Hide Password)
 * @param {string} inputId - ID dari elemen input password
 * @param {string} iconId - ID dari elemen ikon penunjuk mata
 */
function togglePasswordVisibility(inputId, iconId) {
    const passwordInput = document.getElementById(inputId);
    const toggleIcon = document.getElementById(iconId);

    if (passwordInput && toggleIcon) {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            // Ubah ikon ke mata tertutup / disilang
            toggleIcon.classList.remove('fa-eye');
            toggleIcon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            // Ubah ikon ke mata terbuka
            toggleIcon.classList.remove('fa-eye-slash');
            toggleIcon.classList.add('fa-eye');
        }
    }
}

/**
 * Berpindah tab antara form Login dan Register
 * @param {string} tab - 'login', 'register', 'forgot', 'reset'
 */
function switchAuthTab(tab) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const formLogin = document.getElementById('form-login-wrapper');
    const formRegister = document.getElementById('form-register-wrapper');
    const formForgot = document.getElementById('form-forgot-wrapper');
    const formReset = document.getElementById('form-reset-wrapper');

    // Sembunyikan semua form
    [formLogin, formRegister, formForgot, formReset].forEach(f => f.classList.add('d-none'));
    [tabLogin, tabRegister].forEach(t => t.classList.remove('active'));

    if (tab === 'login') {
        tabLogin.classList.add('active');
        formLogin.classList.remove('d-none');
    } else if (tab === 'register') {
        tabRegister.classList.add('active');
        formRegister.classList.remove('d-none');
    } else if (tab === 'forgot') {
        formForgot.classList.remove('d-none');
    } else if (tab === 'reset') {
        formReset.classList.remove('d-none');
    }
}

/**
 * Berpindah peran saat registrasi (Customer vs Admin)
 * @param {string} role - 'customer' atau 'admin'
 */
function switchUserRole(role) {
    const pillCustomer = document.getElementById('pill-customer');
    const pillAdmin = document.getElementById('pill-admin');
    const adminCodeWrapper = document.getElementById('admin-auth-code-wrapper');
    const adminCodeInput = document.getElementById('reg-admin-code');

    if (role === 'admin') {
        pillAdmin.classList.add('active');
        pillCustomer.classList.remove('active');

        // Tampilkan field kode otorisasi dengan transisi CSS
        adminCodeWrapper.classList.add('show');
        adminCodeInput.setAttribute('required', 'true');
        adminCodeInput.focus();
    } else {
        pillCustomer.classList.add('active');
        pillAdmin.classList.remove('active');

        // Sembunyikan field kode otorisasi
        adminCodeWrapper.classList.remove('show');
        adminCodeInput.removeAttribute('required');
        adminCodeInput.value = ''; // Reset nilainya
    }
}

/**
 * Simulasi Penanganan Form Login
 */
function handleLogin(event) {
    event.preventDefault();

    const identifier = document.getElementById('login-identifier').value.trim();
    const password = document.getElementById('login-password').value;

    // Validasi sederhana
    if (!identifier || !password) {
        alert("Harap isi semua bidang!");
        return;
    }

    // Ambil database user dari localStorage
    const users = DB.fetchAll(DB.TABLES.USERS);

    // Simulasi Hashing untuk pengecekan
    const hashedInputPassword = btoa(password);

    // 1. Cari user berdasarkan identifier (Email atau Phone)
    const user = users.find(u => u.email === identifier || u.phone === identifier);

    // 2. Validasi bertahap untuk pesan kesalahan spesifik
    if (!user) {
        alert("Email atau Nomor WhatsApp tidak terdaftar. Silakan periksa kembali atau daftar akun baru.");
        return;
    }

    if (user.password !== hashedInputPassword) {
        alert("Kata sandi salah. Silakan coba lagi.");
        return;
    }

    // 3. Login Berhasil
    // Buat Session (Simulasi)
    DB.commit(DB.TABLES.SESSION, {
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone
    });

    if (user.role === 'admin') {
        alert(`Login Berhasil! Selamat datang Admin, ${user.name}`);
        window.location.href = 'admin.html';
    } else {
        alert(`Login Berhasil! Selamat datang, ${user.name}`);
        window.location.href = 'index.html';
    }
}

/**
 * Simulasi Penanganan Form Register
 */
function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-password-confirm').value;
    const isAdmin = document.getElementById('pill-admin').classList.contains('active');
    const role = isAdmin ? 'admin' : 'customer';

    // Ambil database user yang ada
    let users = DB.fetchAll(DB.TABLES.USERS);

    // Cek apakah email sudah terdaftar
    if (users.some(u => u.email === email)) {
        alert("Email ini sudah terdaftar! Silakan gunakan email lain.");
        return;
    }

    // Validasi Konfirmasi Password
    if (password !== confirmPassword) {
        alert("Kata sandi dan konfirmasi kata sandi tidak cocok!");
        return;
    }

    if (isAdmin) {
        const adminCode = document.getElementById('reg-admin-code').value;
        if (adminCode !== 'kodeadmin') {
            alert("Kode Otorisasi Khusus Admin tidak valid! Harap masukkan kode otorisasi yang benar.");
            return;
        }
    }

    // Simpan user baru ke database local
    // Menggunakan btoa() sebagai simulasi enkripsi password sederhana
    const newUser = { name, email, phone, password: btoa(password), role };
    users.push(newUser);
    DB.commit(DB.TABLES.USERS, users);

    alert(`Registrasi Berhasil sebagai ${role}! Silakan masuk.`);
    switchAuthTab('login');
}

/**
 * Menangani permintaan Lupa Kata Sandi
 */
function handleForgotPassword(event) {
    event.preventDefault();
    const email = document.getElementById('forgot-email').value;
    const users = DB.fetchAll(DB.TABLES.USERS);
    const user = users.find(u => u.email === email);

    if (!user) {
        alert("Email tidak ditemukan dalam sistem kami.");
        return;
    }

    // 1. Generate Kode 6 Digit Acak
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    resetSession = { email: email, code: code };

    // 2. Simulasi Pengiriman via WhatsApp
    // Format nomor: pastikan dimulai dengan 62 (Indonesia)
    let cleanPhone = user.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '62' + cleanPhone.substring(1);

    const waMessage = `Halo ${user.name}, kode verifikasi reset kata sandi MedikaKlik Anda adalah: *${code}*. Jangan berikan kode ini kepada siapapun.`;
    const waLink = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(waMessage)}`;

    alert(`Simulasi: Kode reset (${code}) sedang dikirim ke WhatsApp nomor ${user.phone}.\n\nJendela WhatsApp akan terbuka otomatis.`);

    window.open(waLink, '_blank');

    // 3. Pindah ke form verifikasi kode
    switchAuthTab('reset');
}

/**
 * Menangani pembaruan kata sandi setelah verifikasi kode
 */
function handleResetPassword(event) {
    event.preventDefault();
    const inputCode = document.getElementById('reset-code').value;
    const newPassword = document.getElementById('reset-password').value;

    if (inputCode !== resetSession.code) {
        alert("Kode verifikasi salah! Silakan periksa kembali pesan WhatsApp Anda.");
        return;
    }

    if (newPassword.length < 8) {
        alert("Kata sandi baru minimal harus 8 karakter.");
        return;
    }

    // Update Database
    let users = DB.fetchAll(DB.TABLES.USERS);
    const userIndex = users.findIndex(u => u.email === resetSession.email);

    users[userIndex].password = btoa(newPassword);
    DB.commit(DB.TABLES.USERS, users);

    alert("Kata sandi berhasil diperbarui! Silakan masuk dengan sandi baru Anda.");
    switchAuthTab('login');
}

// Inisialisasi awal jika dibutuhkan
document.addEventListener('DOMContentLoaded', () => {
    // Pastikan status default ter-reset dengan benar
    switchAuthTab('login');
    switchUserRole('customer');
});
