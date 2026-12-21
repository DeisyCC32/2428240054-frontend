
import { useState } from 'react';
import api from '../api/axios';

const initialForm = {
  nama: '',
  email: '',
  telepon: '',
  alamat: {
    jalan: '',
    kota: '',
  },
};

function FormData() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === 'jalan' || name === 'kota') {
      setForm((previous) => ({
        ...previous,
        alamat: {
          ...previous.alamat,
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

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setMessage('');

    if (
      !form.nama.trim() ||
      !form.email.trim() ||
      !form.telepon.trim() ||
      !form.alamat.jalan.trim() ||
      !form.alamat.kota.trim()
    ) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Format email tidak valid.');
      return;
    }

    if (!/^[0-9+\-\s]{8,15}$/.test(form.telepon)) {
      setError('Nomor telepon harus berisi 8–15 angka.');
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/data-pengguna', form);

      setMessage(
        response.data.message || 'Data berhasil disimpan.'
      );

      setForm(initialForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal menyimpan data. Silakan coba kembali.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-container">
      <h2>Form Data Pengguna</h2>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label>Nama Lengkap *</label>
        <input
          name="nama"
          value={form.nama}
          onChange={handleChange}
          placeholder="Masukkan nama lengkap"
          required
        />

        <label>Email *</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="nama@email.com"
          required
        />

        <label>Nomor Telepon *</label>
        <input
          type="tel"
          name="telepon"
          value={form.telepon}
          onChange={handleChange}
          placeholder="Contoh: 081234567890"
          required
        />

        <label>Alamat Jalan *</label>
        <input
          name="jalan"
          value={form.alamat.jalan}
          onChange={handleChange}
          placeholder="Nama jalan dan nomor rumah"
          required
        />

        <label>Kota *</label>
        <input
          name="kota"
          value={form.alamat.kota}
          onChange={handleChange}
          placeholder="Masukkan kota"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Menyimpan...' : 'Simpan Data'}
        </button>
      </form>
    </div>
  );
}

export default FormData;
