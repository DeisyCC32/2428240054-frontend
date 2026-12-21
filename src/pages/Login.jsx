
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function Login({ onLogin }) {
  const [form, setForm] = useState({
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

    if (!form.email || !form.password) {
      setError('Email dan password wajib diisi');
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/auth/login', form);

      // Simpan token dan informasi pengguna
      localStorage.setItem('token', response.data.token);
      localStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      );

      // Beritahu App.jsx bahwa login berhasil
      onLogin(response.data.token);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Login gagal. Periksa email dan password.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-container">
      <h2>Login</h2>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Email</label>

        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Masukkan email"
          required
        />

        <label>Password</label>

        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Masukkan password"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Login'}
        </button>
      </form>

      <p>
        Belum punya akun? <Link to="/register">Register di sini</Link>
      </p>
    </div>
  );
}

export default Login;
