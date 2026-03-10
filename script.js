// --- NAVIGASI HALAMAN ---
function showPage(pageId) {
    document.getElementById('loginPage').classList.add('d-none');
    document.getElementById('regPage').classList.add('d-none');
    document.getElementById('mainPage').classList.add('d-none');
    document.getElementById(pageId).classList.remove('d-none');
}

// --- AUTHENTICATION (Login & Register) ---
async function auth(type) {
    let user = (type === 'login') ? document.getElementById('logUser').value : document.getElementById('regUser').value;
    let pass = (type === 'login') ? document.getElementById('logPass').value : document.getElementById('regPass').value;
    let role = (type === 'register') ? document.getElementById('regRole').value : '';

    let fd = new FormData();
    fd.append('username', user); fd.append('password', pass);
    if(type === 'register') fd.append('role', role);

    const res = await fetch(`api.php?action=${type}`, { method: 'POST', body: fd });
    const data = await res.json();

    if(data.success) {
        if(type === 'login') {
            alert('Selamat Datang!'); showPage('mainPage'); loadTransaksi();
        } else {
            alert('Registrasi Berhasil! Silakan Login.'); showPage('loginPage');
        }
    } else { alert('Gagal! Periksa kembali data anda.'); }
}

// --- CRUD TRANSAKSI ---
async function loadTransaksi() {
    const res = await fetch('api.php?action=read');
    const data = await res.json();
    const tbody = document.getElementById('tabelBody');
    tbody.innerHTML = '';
    let grandTotal = 0;

    data.forEach(t => {
        grandTotal += parseInt(t.total);
        tbody.innerHTML += `
            <tr>
                <td>${t.nama_pelanggan}</td>
                <td>${t.menu}</td>
                <td>${t.qty}</td>
                <td>Rp ${parseInt(t.total).toLocaleString()}</td>
                <td><button class="btn btn-danger btn-sm" onclick="hapus(${t.id})">Hapus</button></td>
            </tr>`;
    });
    document.getElementById('grandTotal').innerText = "Rp " + grandTotal.toLocaleString();
}

async function simpanTransaksi() {
    const nama = document.getElementById('nama').value;
    const menuEl = document.getElementById('menu');
    const menu = menuEl.value;
    const harga = menuEl.options[menuEl.selectedIndex].dataset.harga;
    const qty = document.getElementById('qty').value;

    let fd = new FormData();
    fd.append('nama', nama); fd.append('menu', menu);
    fd.append('harga', harga); fd.append('qty', qty);

    await fetch('api.php?action=create', { method: 'POST', body: fd });
    cetakPDF(nama, menu, harga, qty);
    loadTransaksi();
}

function cetakPDF(nama, menu, harga, qty) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: [80, 100] });
    doc.setFontSize(10);
    doc.text("STRUK", 25, 10);
    doc.text("--------------------------------", 10, 15);
    doc.text(`Pelanggan : ${nama}`, 10, 25);
    doc.text(`Item      : ${menu}`, 10, 32);
    doc.text(`Qty       : ${qty}`, 10, 39);
    doc.text(`Total     : Rp ${harga * qty}`, 10, 46);
    doc.text("--------------------------------", 10, 53);
    doc.text("Terima Kasih!", 30, 60);
    doc.save(`Struk_${nama}.pdf`);
}

async function hapus(id) {
    if(confirm('Hapus transaksi ini?')) {
        let fd = new FormData(); fd.append('id', id);
        await fetch('api.php?action=delete', { method: 'POST', body: fd });
        loadTransaksi();
    }
}
// Fungsi untuk memindahkan data dari tabel ke form
function pilihEdit(id, nama, menu, qty) {
    document.getElementById('transaksiId').value = id;
    document.getElementById('nama').value = nama;
    document.getElementById('menu').value = menu;
    document.getElementById('qty').value = qty;

    // Tampilkan tombol update, sembunyikan tombol simpan
    document.getElementById('btnSimpan').classList.add('d-none');
    document.getElementById('editGroup').classList.remove('d-none');
    
    // Ubah warna card agar user tahu sedang mode edit
    document.querySelector('.col-md-4 .card').style.backgroundColor = '#fff3cd'; 
}

// Fungsi untuk mengosongkan form kembali
function resetForm() {
    document.getElementById('transaksiId').value = '';
    document.getElementById('nama').value = '';
    document.getElementById('qty').value = '1';
    document.getElementById('btnSimpan').classList.remove('d-none');
    document.getElementById('editGroup').classList.add('d-none');
    document.querySelector('.col-md-4 .card').style.backgroundColor = '#ffffff';
}

// Fungsi mengirim data update ke API
async function prosesUpdate() {
    const id = document.getElementById('transaksiId').value;
    const nama = document.getElementById('nama').value;
    const menuEl = document.getElementById('menu');
    const menu = menuEl.value;
    const harga = menuEl.options[menuEl.selectedIndex].dataset.harga;
    const qty = document.getElementById('qty').value;

    let fd = new FormData();
    fd.append('id', id);
    fd.append('nama', nama);
    fd.append('menu', menu);
    fd.append('harga', harga);
    fd.append('qty', qty);

    const res = await fetch('api.php?action=update', { method: 'POST', body: fd });
    const data = await res.json();
    
    if(data.success) {
        alert('Data Berhasil Diperbarui!');
        resetForm();
        loadTransaksi();
    }
}

// UPDATE pada fungsi loadTransaksi() -> tambahkan tombol Edit di tabel
async function loadTransaksi() {
    const res = await fetch('api.php?action=read');
    const data = await res.json();
    const tbody = document.getElementById('tabelBody');
    tbody.innerHTML = '';
    let grandTotal = 0;

    data.forEach(t => {
        grandTotal += parseInt(t.total);
        tbody.innerHTML += `
            <tr>
                <td>${t.nama_pelanggan}</td>
                <td>${t.menu}</td>
                <td>${t.qty}</td>
                <td>Rp ${parseInt(t.total).toLocaleString()}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="pilihEdit(${t.id}, '${t.nama_pelanggan}', '${t.menu}', ${t.qty})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="hapus(${t.id})">Hapus</button>
                </td>
            </tr>`;
    });
    document.getElementById('grandTotal').innerText = "Rp " + grandTotal.toLocaleString();
}