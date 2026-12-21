
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.nama || !form.email || !form.password) {
      setError('Semua kolom wajib diisi');
      return;
    }

    if (form.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    try {
      setLoading(true);

      await api.post('/auth/register', form);

      alert('Registrasi berhasil. Silakan login.');
      navigate('/login');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registrasi gagal. Periksa koneksi backend.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-container">
      <h2>Register</h2>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Nama</label>
        <input
          name="nama"
          value={form.nama}
          onChange={handleChange}
          placeholder="Masukkan nama"
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Masukkan email"
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Minimal 6 karakter"
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Register'}
        </button>
      </form>

      <p>
        Sudah punya akun? <Link to="/login">Login di sini</Link>
      </p>
    </div>
  );
}

export default Register;
