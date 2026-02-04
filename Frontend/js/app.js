const API_URL = "http://127.0.0.1:8000/api";
let selectedUserId = null;
let selectedKategoriId = null;
let selectedBukuId = null;
let selectedPeminjamanId = null;

// =====================
// Cek login
// =====================
const token = localStorage.getItem('access_token');
if (!token) {
    window.location.href = '../signin.html'; // redirect jika belum login
}

// ==========================
// FETCH HELPER
// ==========================
async function fetchData(endpoint) {
    const res = await fetch(`${API_URL}/${endpoint}/`);
    const data = await res.json();
    return data.results || data;
}

// ==========================
// LOAD USER
// ==========================
async function loadUser() {
    const tbody = document.getElementById("user-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    const data = await fetchData("users");

    data.forEach((u, i) => {
        tbody.innerHTML += `
        <tr>
            <td>${i + 1}</td>
            <td>${u.nim}</td>
            <td>${u.nama}</td>
            <td>${u.alamat}</td>
            <td>${u.no_hp}</td>
            <td>${u.role}</td>
            <td>
                <button class="btn btn-warning btn-sm"
                    onclick="editUser(${u.id}, '${u.nim}', '${u.nama}', '${u.alamat}', '${u.no_hp}', '${u.role}')">
                    Edit
                </button>
                <button class="btn btn-danger btn-sm"
                    onclick="deleteUser(${u.id})">
                    Hapus
                </button>
            </td>
        </tr>
        `;
    });
}

// ==========================
// CREATE USER
// ==========================
async function createUser() {
    const payload = {
        nim: document.getElementById("nim").value,
        nama: document.getElementById("nama").value,
        alamat: document.getElementById("alamat").value,
        no_hp: document.getElementById("no_hp").value,
        role: document.getElementById("role").value
    };

    let url = `${API_URL}/users/`;
    let method = "POST";

    if (selectedUserId) {
        url = `${API_URL}/users/${selectedUserId}/`;
        method = "PUT";
    }

    await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    // reset
    selectedUserId = null;
    document.getElementById("nim").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("alamat").value = "";
    document.getElementById("no_hp").value = "";

    bootstrap.Modal.getInstance(
        document.getElementById("userModal")
    ).hide();

    loadUser();
}

// ==========================
// EDIT USER
// ==========================
function editUser(id, nim, nama, alamat, no_hp, role) {
    selectedUserId = id;

    document.getElementById("nim").value = nim;
    document.getElementById("nama").value = nama;
    document.getElementById("alamat").value = alamat;
    document.getElementById("no_hp").value = no_hp;
    document.getElementById("role").value = role;

    const modal = new bootstrap.Modal(
        document.getElementById("userModal")
    );
    modal.show();
}

// ==========================
// DELETE USER
// ==========================
async function deleteUser(id) {
    if (!confirm("Hapus user ini?")) return;

    await fetch(`${API_URL}/users/${id}/`, {
        method: "DELETE"
    });

    loadUser();
}


// ==========================
// LOAD KATEGORI
// ==========================
async function loadKategori() {
    const tbody = document.getElementById("kategori-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    const data = await fetchData("kategori");

    data.forEach((k, i) => {
        tbody.innerHTML += `
        <tr>
            <td>${i + 1}</td>
            <td>${k.nama_kategori}</td>
            <td>
                <button class="btn btn-warning btn-sm"
                    onclick='editKategori(${JSON.stringify(k)})'>
                    Edit
                </button>
                <button class="btn btn-danger btn-sm"
                    onclick="deleteKategori(${k.id})">
                    Hapus
                </button>
            </td>
        </tr>
        `;
    });
}

// ==========================
// OPEN MODAL (CREATE) KATEGORI
// ==========================
function openKategoriModal() {
    selectedKategoriId = null;
    document.getElementById("nama_kategori").value = "";

    new bootstrap.Modal(
        document.getElementById("kategoriModal")
    ).show();
}

// ==========================
// SAVE (CREATE / UPDATE) KATEGORI
// ==========================
async function saveKategori() {
    const payload = {
        nama_kategori: document.getElementById("nama_kategori").value
    };

    let url = `${API_URL}/kategori/`;
    let method = "POST";

    if (selectedKategoriId) {
        url = `${API_URL}/kategori/${selectedKategoriId}/`;
        method = "PUT";
    }

    await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    bootstrap.Modal.getInstance(
        document.getElementById("kategoriModal")
    ).hide();

    loadKategori();
}

// ==========================
// EDIT KATEGORI
// ==========================
function editKategori(kategori) {
    selectedKategoriId = kategori.id;
    document.getElementById("nama_kategori").value = kategori.nama_kategori;

    new bootstrap.Modal(
        document.getElementById("kategoriModal")
    ).show();
}

// ==========================
// DELETE KATEGORI
// ==========================
async function deleteKategori(id) {
    if (!confirm("Hapus kategori ini?")) return;

    await fetch(`${API_URL}/kategori/${id}/`, {
        method: "DELETE"
    });

    loadKategori();
}


// ==========================
// LOAD BUKU
// ==========================
async function loadBuku() {
    const tbody = document.getElementById("buku-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    const data = await fetchData("buku");

    data.forEach((b, i) => {
        tbody.innerHTML += `
        <tr>
            <td>${i + 1}</td>
            <td>${b.judul_buku}</td>
            <td>${b.penerbit}</td>
            <td>${b.tahun_terbit}</td>
            <td>${b.kategori}</td>
            <td>${b.stok}</td>
            <td>
                <button class="btn btn-warning btn-sm"
                    onclick="editBuku(
                        ${b.id},
                        '${b.judul_buku}',
                        '${b.penerbit}',
                        ${b.tahun_terbit},
                        '${b.kategori}',
                        ${b.stok}
                    )">
                    Edit
                </button>
                <button class="btn btn-danger btn-sm"
                    onclick="deleteBuku(${b.id})">
                    Hapus
                </button>
            </td>
        </tr>
        `;
    });
}

// ==========================
// LOAD KATEGORI (DROPDOWN)
// ==========================
async function loadKategoriDropdown() {
    const select = document.getElementById("kategori_nama");
    if (!select) return;

    select.innerHTML = `<option value="">-- Pilih Kategori --</option>`;

    const data = await fetchData("kategori");

    data.forEach(k => {
        select.innerHTML += `
            <option value="${k.nama_kategori}">
                ${k.nama_kategori}
            </option>
        `;
    });
}

// ==========================
// OPEN MODAL TAMBAH
// ==========================
function openBukuModal() {
    selectedBukuId = null;
    resetFormBuku();
    loadKategoriDropdown();

    new bootstrap.Modal(
        document.getElementById("bukuModal")
    ).show();
}

// ==========================
// SAVE (CREATE / UPDATE)
// ==========================
async function saveBuku() {
    const payload = {
        judul_buku: document.getElementById("judul_buku").value,
        penerbit: document.getElementById("penerbit").value,
        tahun_terbit: document.getElementById("tahun_terbit").value,
        kategori_nama: document.getElementById("kategori_nama").value,
        stok: document.getElementById("stok").value
    };

    let url = `${API_URL}/buku/`;
    let method = "POST";

    if (selectedBukuId) {
        url = `${API_URL}/buku/${selectedBukuId}/`;
        method = "PUT";
    }

    await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    bootstrap.Modal.getInstance(
        document.getElementById("bukuModal")
    ).hide();

    resetFormBuku();
    loadBuku();
}

// ==========================
// EDIT BUKU
// ==========================
function editBuku(id, judul, penerbit, tahun, kategori, stok) {
    selectedBukuId = id;

    document.getElementById("judul_buku").value = judul;
    document.getElementById("penerbit").value = penerbit;
    document.getElementById("tahun_terbit").value = tahun;
    document.getElementById("stok").value = stok;

    loadKategoriDropdown();

    setTimeout(() => {
        document.getElementById("kategori_nama").value = kategori;
    }, 100);

    new bootstrap.Modal(
        document.getElementById("bukuModal")
    ).show();
}

// ==========================
// DELETE BUKU
// ==========================
async function deleteBuku(id) {
    if (!confirm("Yakin hapus buku ini?")) return;

    await fetch(`${API_URL}/buku/${id}/`, {
        method: "DELETE"
    });

    loadBuku();
}

// ==========================
// RESET FORM
// ==========================
function resetFormBuku() {
    document.getElementById("judul_buku").value = "";
    document.getElementById("penerbit").value = "";
    document.getElementById("tahun_terbit").value = "";
    document.getElementById("stok").value = "";
    document.getElementById("kategori_nama").value = "";
}

// ======================================
// LOAD USER (ANGGOTA) KE DROPDOWN
// ======================================
async function loadUserDropdownPeminjaman() {
    const select = document.getElementById("user");
    if (!select) return;

    select.innerHTML = "<option value=''>-- Pilih Anggota --</option>";

    const users = await fetchData("users");

    users.forEach(u => {
        if (u.role === "anggota") {
            select.innerHTML += `
                <option value="${u.id}">
                    ${u.nama} (${u.nim})
                </option>
            `;
        }
    });
}

// ======================================
// LOAD BUKU KE DROPDOWN
// ======================================
async function loadBukuDropdownPeminjaman() {
    const select = document.getElementById("buku");
    if (!select) return;

    select.innerHTML = "<option value=''>-- Pilih Buku --</option>";

    const buku = await fetchData("buku");

    buku.forEach(b => {
        select.innerHTML += `
            <option value="${b.id}">
                ${b.judul_buku} (stok: ${b.stok})
            </option>
        `;
    });
}

// ======================================
// LOAD DATA PEMINJAMAN (TABLE)
// ======================================
async function loadPeminjaman() {
    const tbody = document.getElementById("peminjaman-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    const data = await fetchData("peminjaman");

    data.forEach((p, i) => {

          // 🎨 Badge status
        let statusBadge = "";
        if (p.status === "dipinjam") {
            statusBadge = `<span class="badge bg-warning">Dipinjam</span>`;
        } else if (p.status === "dikembalikan") {
            statusBadge = `<span class="badge bg-success">Dikembalikan</span>`;
        }

        tbody.innerHTML += `
        <tr>
            <td>${i + 1}</td>
            <td>${p.user}</td>
            <td>${p.buku}</td>
            <td>${p.jumlah}</td>
            <td>${p.tgl_pinjam}</td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-sm btn-warning"
                    onclick="editPeminjaman(
                        ${p.id},
                        ${p.user_id},
                        ${p.buku_id},
                        ${p.jumlah},
                        '${p.tgl_pinjam}',
                        '${p.status}'
                    )">
                    Edit
                </button>
                <button class="btn btn-danger btn-sm"
                    onclick="deletePeminjaman(${p.id})">
                    Hapus
                </button>
            </td>
        </tr>
        `;
    });
}

// ======================================
// BUKA MODAL TAMBAH PEMINJAMAN
// ======================================
function openPeminjamanModal() {
    resetFormPeminjaman();
    loadUserDropdownPeminjaman();
    loadBukuDropdownPeminjaman();

    const modalEl = document.getElementById("peminjamanModal");
    if (!modalEl) return;

    new bootstrap.Modal(modalEl).show();
}

// ======================================
// CREATE PEMINJAMAN
// ======================================
async function savePeminjaman() {
    const user = document.getElementById("user").value;
    const buku = document.getElementById("buku").value;
    const jumlah = document.getElementById("jumlah").value;

    if (!user || !buku || !jumlah) {
        alert("Semua field wajib diisi!");
        return;
    }

    const payload = {
        user_id: parseInt(user),
        buku_id: parseInt(buku),
        jumlah: parseInt(jumlah)
    };

    const res = await fetch(`${API_URL}/peminjaman/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        const err = await res.json();
        alert("Gagal menyimpan:\n" + JSON.stringify(err));
        return;
    }

    bootstrap.Modal.getInstance(
        document.getElementById("peminjamanModal")
    ).hide();

    loadPeminjaman();
}

// ==========================
// EDIT PEMINJAMAN
// ==========================
function editPeminjaman(id, userId, bukuId, jumlah, tgl_pinjam, status) {
    selectedPeminjamanId = id;

    loadUserDropdownPeminjaman();
    loadBukuDropdownPeminjaman();

    setTimeout(() => {
        document.getElementById("user").value = userId;
        document.getElementById("buku").value = bukuId;
    }, 200);

    document.getElementById("jumlah").value = jumlah;
    document.getElementById("tanggal_pinjam").value = tgl_pinjam;
    document.getElementById("status").value = status;

    new bootstrap.Modal(
        document.getElementById("peminjamanModal")
    ).show();
}

// ==========================
// SAVE (CREATE / UPDATE) PEMINJAMAN
// ==========================
async function savePeminjaman() {
    const payload = {
        user_id: document.getElementById("user").value,
        buku_id: document.getElementById("buku").value,
        jumlah: document.getElementById("jumlah").value,
        tgl_pinjam: document.getElementById("tanggal_pinjam").value,
        status: document.getElementById("status").value
    };

    let url = `${API_URL}/peminjaman/`;
    let method = "POST";

    // 🔑 JIKA EDIT → PUT
    if (selectedPeminjamanId) {
        url = `${API_URL}/peminjaman/${selectedPeminjamanId}/`;
        method = "PUT";
    }

    const res = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        const err = await res.json();
        alert(JSON.stringify(err));
        return;
    }

    resetFormPeminjaman();

    bootstrap.Modal.getInstance(
        document.getElementById("peminjamanModal")
    ).hide();

    loadPeminjaman();
}


// ======================================
// DELETE PEMINJAMAN
// ======================================
async function deletePeminjaman(id) {
    if (!confirm("Hapus data peminjaman ini?")) return;

    await fetch(`${API_URL}/peminjaman/${id}/`, {
        method: "DELETE"
    });

    loadPeminjaman();
}

// ======================================
// RESET FORM
// ======================================
function resetFormPeminjaman() {
    selectedPeminjamanId = null;

    const user = document.getElementById("user");
    const buku = document.getElementById("buku");
    const jumlah = document.getElementById("jumlah");

    if (user) user.value = "";
    if (buku) buku.value = "";
    if (jumlah) jumlah.value = "";
}

 // Ambil data user dari localStorage
    const userData = JSON.parse(localStorage.getItem('user'));
    
    if(userData && userData.nama){
        document.getElementById('userName').innerText = userData.nama;
    } else {
        document.getElementById('userName').innerText = 'Admin';
    }

    // Ambil tombol logout
    const logoutBtn = document.getElementById('logoutBtn');

    logoutBtn.addEventListener('click', () => {
        // Hapus token dan data user
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');

        // Redirect ke halaman signin
        window.location.href = '../signin.html'; // sesuaikan path ke file login
    });


// ==========================
// AUTO LOAD
// ==========================
document.addEventListener("DOMContentLoaded", () => {
    loadUser();
    loadKategori();
    loadKategoriDropdown();
    loadBuku();
    loadPeminjaman();
});
