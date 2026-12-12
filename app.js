/* ==========================================================
   KOST PUTRI KHADIJAH — APP.JS (Interactive UI & Booking Engine)
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
    loadKatalogKamar();
    setupEventListeners();
});

let allKamarData = [];

async function loadKatalogKamar() {
    const grid = document.getElementById('kamarGrid');
    const loading = document.getElementById('loadingKamar');

    try {
        allKamarData = await window.AppDB.list('kamar');
        loading.style.display = 'none';

        renderKamarCards(allKamarData);
    } catch (error) {
        console.error('Gagal memuat data kamar:', error);
        loading.innerHTML = '<p class="text-danger">Gagal memuat data kamar. Silakan refresh halaman.</p>';
    }
}

function renderKamarCards(data) {
    const grid = document.getElementById('kamarGrid');
    grid.innerHTML = '';

    if (data.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;"><p>Tidak ada kamar yang sesuai dengan kriteria.</p></div>';
        return;
    }

    data.forEach(kamar => {
        const isTersedia = kamar.status === 'Tersedia';
        const fasilitasArr = kamar.fasilitas ? kamar.fasilitas.split(',') : [];

        const card = document.createElement('div');
        card.className = 'kamar-card animate-up';
        card.innerHTML = `
            <div class="kamar-image-wrapper">
                <img src="${kamar.foto_url || 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80'}" alt="Kamar ${kamar.nomor_kamar}">
                <span class="kamar-tipe-badge">${kamar.tipe}</span>
                <span class="kamar-status-badge ${isTersedia ? 'status-tersedia' : 'status-terisi'}">${kamar.status}</span>
            </div>
            <div class="kamar-content">
                <div class="kamar-title-row">
                    <h3>Kamar ${kamar.nomor_kamar}</h3>
                    <div class="kamar-price">Rp ${Number(kamar.harga).toLocaleString('id-ID')} <span>/ bulan</span></div>
                </div>
                <p class="kamar-desc">${kamar.deskripsi}</p>
                <div class="kamar-facilities">
                    ${fasilitasArr.map(f => `<span class="facility-tag"><i class="fa-solid fa-check"></i> ${f.trim()}</span>`).join('')}
                </div>
                ${isTersedia ? `<button class="btn btn-primary btn-block" onclick="openBookingModal('${kamar.nomor_kamar}', ${kamar.harga})"><i class="fa-solid fa-calendar-check"></i> Booking Kamar Ini</button>` : `<button class="btn btn-outline btn-block" disabled style="background:#f1f5f9; color:#94a3b8; border-color:#e2e8f0; cursor:not-allowed;">Kamar Terisi</button>`}
            </div>
        `;
        grid.appendChild(card);
    });
}

function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const keyword = e.target.value.toLowerCase();
            const filtered = allKamarData.filter(k => 
                k.nomor_kamar.toLowerCase().includes(keyword) ||
                k.tipe.toLowerCase().includes(keyword) ||
                k.fasilitas.toLowerCase().includes(keyword) ||
                k.deskripsi.toLowerCase().includes(keyword)
            );
            renderKamarCards(filtered);
        });
    }

    // Filter Chips
    const chips = document.querySelectorAll('.chip');
    chips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            chips.forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');

            const filter = e.target.getAttribute('data-filter');
            if (filter === 'all') {
                renderKamarCards(allKamarData);
            } else {
                const filtered = allKamarData.filter(k => k.tipe === filter);
                renderKamarCards(filtered);
            }
        });
    });

    // Booking Form Calculation
    const durasiSelect = document.getElementById('durasiBulan');
    if (durasiSelect) {
        durasiSelect.addEventListener('change', updateCalculation);
    }

    // Modal Close
    const modal = document.getElementById('bookingModal');
    const closeModalBtn = document.getElementById('closeModal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));
    }
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    // Booking Form Submit
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('submitBookingBtn');
            submitBtn.innerText = 'Mengirim...';
            submitBtn.disabled = true;

            const nomorKamar = document.getElementById('modalNomorKamar').value;
            const hargaBulanan = Number(document.getElementById('modalHargaKamar').value);
            const durasi = Number(document.getElementById('durasiBulan').value);
            
            let diskonPersen = 0;
            if (durasi >= 12) diskonPersen = 0.15;
            else if (durasi >= 6) diskonPersen = 0.10;
            else if (durasi >= 3) diskonPersen = 0.05;

            const total = (hargaBulanan * durasi) * (1 - diskonPersen);

            const bookingData = {
                nama_pemesan: document.getElementById('namaPemesan').value,
                whatsapp: document.getElementById('whatsappPemesan').value,
                kamar_dipesan: nomorKamar,
                tanggal_mulai: document.getElementById('tanggalMulai').value,
                durasi_bulan: durasi,
                total_biaya: total,
                status_booking: 'Pending'
            };

            try {
                await window.AppDB.create('booking', bookingData);
                modal.classList.remove('active');
                showToast('Booking Berhasil!', 'Permintaan Anda telah tercatat. Pengelola akan segera menghubungi Anda via WhatsApp.');
                bookingForm.reset();
            } catch (err) {
                console.error(err);
                alert('Terjadi kesalahan saat menyimpan booking. Silakan coba lagi.');
            } finally {
                submitBtn.innerText = 'Kirim Permintaan Booking';
                submitBtn.disabled = false;
            }
        });
    }
}

function openBookingModal(nomorKamar, harga) {
    const modal = document.getElementById('bookingModal');
    document.getElementById('modalNomorKamar').value = nomorKamar;
    document.getElementById('modalHargaKamar').value = harga;
    
    document.getElementById('selectedRoomInfo').innerHTML = `
        <div>
            <h4 style="color: var(--emerald-900); font-weight:700;">Kamar Terpilih: Nomor ${nomorKamar}</h4>
            <p style="color: var(--slate); font-size: 0.9rem;">Harga: Rp ${harga.toLocaleString('id-ID')} / bulan</p>
        </div>
        <div style="font-size: 1.5rem; color: var(--emerald-700);"><i class="fa-solid fa-door-open"></i></div>
    `;

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('tanggalMulai').min = today;
    document.getElementById('tanggalMulai').value = today;
    document.getElementById('durasiBulan').value = '1';

    updateCalculation();
    modal.classList.add('active');
}

function updateCalculation() {
    const harga = Number(document.getElementById('modalHargaKamar').value) || 0;
    const durasi = Number(document.getElementById('durasiBulan').value) || 1;

    let diskonPersen = 0;
    let labelDurasi = `${durasi} Bulan`;

    if (durasi >= 12) {
        diskonPersen = 0.15;
        labelDurasi = '12 Bulan / 1 Tahun (Diskon 15%)';
    } else if (durasi >= 6) {
        diskonPersen = 0.10;
        labelDurasi = '6 Bulan (Diskon 10%)';
    } else if (durasi >= 3) {
        diskonPersen = 0.05;
        labelDurasi = '3 Bulan (Diskon 5%)';
    }

    const subtotal = harga * durasi;
    const diskonNominal = subtotal * diskonPersen;
    const total = subtotal - diskonNominal;

    document.getElementById('calcHargaBulanan').innerText = `Rp ${harga.toLocaleString('id-ID')}`;
    document.getElementById('calcDurasi').innerText = labelDurasi;
    document.getElementById('calcDiskon').innerText = `- Rp ${diskonNominal.toLocaleString('id-ID')} (${diskonPersen * 100}%)`;
    document.getElementById('calcTotal').innerText = `Rp ${total.toLocaleString('id-ID')}`;
}

function showToast(title, message) {
    const toast = document.getElementById('toastNotification');
    document.getElementById('toastTitle').innerText = title;
    document.getElementById('toastMessage').innerText = message;
    toast.classList.add('active');
    setTimeout(() => toast.classList.remove('active'), 4000);
}
