
import { useEffect, useState } from 'react';
import api from '../api/axios';

const initialForm = {
  kodeKamar: '',
  nama: '',
  hargaBulanan: '',
  status: 'tersedia',
  fasilitas: {
    kamarMandi: '',
    pendingin: '',
  },
  pemilikId: '',
};

function Dashboard() {
  const [user, setUser] = useState(null);
  const [kamar, setKamar] = useState([]);
  const [pemilik, setPemilik] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const savedUser = localStorage.getItem('user');

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setError('Data pengguna tidak valid. Silakan login kembali.');
      }
    }

    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError('');

      const [kamarResponse, pemilikResponse] = await Promise.all([
        api.get('/kamar-kos'),
        api.get('/pemilik'),
      ]);

      setKamar(kamarResponse.data);
      setPemilik(pemilikResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal mengambil data kamar atau pemilik.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === 'kamarMandi' || name === 'pendingin') {
      setForm((previous) => ({
        ...previous,
        fasilitas: {
          ...previous.fasilitas,
          [name]: value,
        },
      }));
    } else {
      setForm((previous) => ({
        ...previous,
        [name]: value,
      }));
    }
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function handleEdit(item) {
    setEditingId(item._id);

    setForm({
      kodeKamar: item.kodeKamar || '',
      nama: item.nama || '',
      hargaBulanan: item.hargaBulanan ?? '',
      status: item.status || 'tersedia',
      fasilitas: {
        kamarMandi: item.fasilitas?.kamarMandi || '',
        pendingin: item.fasilitas?.pendingin || '',
      },
      pemilikId: item.pemilikId?._id || item.pemilikId || '',
    });

    setMessage('');
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setMessage('');

    if (
      !form.kodeKamar.trim() ||
      !form.nama.trim() ||
      !form.hargaBulanan ||
      !form.pemilikId
    ) {
      setError('Semua kolom wajib yang ditandai harus diisi.');
      return;
    }

    if (Number(form.hargaBulanan) < 0) {
      setError('Harga bulanan tidak boleh negatif.');
      return;
    }

    const payload = {
      ...form,
      hargaBulanan: Number(form.hargaBulanan),
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/kamar-kos/${editingId}`, payload);
        setMessage('Data kamar kos berhasil diperbarui.');
      } else {
        await api.post('/kamar-kos', payload);
        setMessage('Kamar kos berhasil ditambahkan.');
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal menyimpan data kamar kos.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const yakin = window.confirm(
      'Apakah kamu yakin ingin menghapus kamar kos ini?'
    );

    if (!yakin) return;

    setError('');
    setMessage('');

    try {
      await api.delete(`/kamar-kos/${id}`);

      setMessage('Data kamar kos berhasil dihapus.');
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal menghapus kamar kos.'
      );
    }
  }

  return (
    <div>
      <h2>Dashboard</h2>

      {user && (
        <div className="card">
          <h3>Informasi Pengguna</h3>
          <p>Selamat datang, {user.nama}</p>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
        </div>
      )}

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <section className="form-container">
        <h2>
          {editingId ? 'Edit Kamar Kos' : 'Tambah Kamar Kos'}
        </h2>

        <form onSubmit={handleSubmit}>
          <label>Kode Kamar *</label>
          <input
            name="kodeKamar"
            value={form.kodeKamar}
            onChange={handleChange}
            placeholder="Contoh: KOS-001"
            required
          />

          <label>Nama Kamar *</label>
          <input
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Nama kamar"
            required
          />

          <label>Harga Bulanan *</label>
          <input
            type="number"
            name="hargaBulanan"
            value={form.hargaBulanan}
            onChange={handleChange}
            min="0"
            placeholder="Contoh: 1200000"
            required
          />

          <label>Status *</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            required
          >
            <option value="tersedia">Tersedia</option>
            <option value="terisi">Terisi</option>
          </select>

          <label>Kamar Mandi</label>
          <input
            name="kamarMandi"
            value={form.fasilitas.kamarMandi}
            onChange={handleChange}
            placeholder="Contoh: Dalam"
          />

          <label>Pendingin</label>
          <input
            name="pendingin"
            value={form.fasilitas.pendingin}
            onChange={handleChange}
            placeholder="Contoh: AC"
          />

          <label>Pemilik Kamar *</label>
          <select
            name="pemilikId"
            value={form.pemilikId}
            onChange={handleChange}
            required
          >
            <option value="">-- Pilih Pemilik --</option>

            {pemilik.map((item) => (
              <option key={item._id} value={item._id}>
                {item.nama} ({item.kode})
              </option>
            ))}
          </select>

          {pemilik.length === 0 && (
            <p className="error">
              Belum ada data pemilik. Tambahkan data pemilik terlebih dahulu.
            </p>
          )}

          <button type="submit" disabled={saving || pemilik.length === 0}>
            {saving
              ? 'Menyimpan...'
              : editingId
                ? 'Simpan Perubahan'
                : 'Tambah Kamar'}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-button"
              onClick={resetForm}
            >
              Batal Edit
            </button>
          )}
        </form>
      </section>

      <section>
        <h2>Daftar Kamar Kos</h2>

        {loading ? (
          <p>Memuat data kamar...</p>
        ) : kamar.length === 0 ? (
          <p>Belum ada data kamar kos.</p>
        ) : (
          kamar.map((item) => (
            <div className="card" key={item._id}>
              <h3>{item.nama}</h3>

              <p>Kode: {item.kodeKamar}</p>

              <p>
                Harga: Rp
                {Number(item.hargaBulanan).toLocaleString('id-ID')}
              </p>

              <p>Status: {item.status}</p>

              <p>
                Kamar Mandi: {item.fasilitas?.kamarMandi || '-'}
              </p>

              <p>
                Pendingin: {item.fasilitas?.pendingin || '-'}
              </p>

              <p>
                Pemilik: {item.pemilikId?.nama || 'Tidak tersedia'}
              </p>

              <div className="action-buttons">
                <button onClick={() => handleEdit(item)}>
                  Edit
                </button>

                {isAdmin && (
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(item._id)}
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Dashboard;
