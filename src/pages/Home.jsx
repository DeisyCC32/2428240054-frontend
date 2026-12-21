import { useEffect, useState } from 'react'
import api from '../api/axios'

function Home() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function getData() {
      try {
        const response = await api.get('/kamar-kos')

        setData(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Gagal mengambil data kamar kos'
        )
      } finally {
        setLoading(false)
      }
    }

    getData()
  }, [])

  return (
    <section>
      <h1>Selamat Datang</h1>
      <p>Aplikasi Sistem Informasi Rumah Kos</p>

      <h2>Daftar Kamar Kos</h2>

      {loading && <p>Memuat data kamar kos...</p>}

      {error && (
        <p className="error">
          Gagal mengambil data API: {error}
        </p>
      )}

      {!loading && !error && data.length === 0 && (
        <p>Belum ada data kamar kos.</p>
      )}

      <div className="data-container">
        {data.map((item) => (
          <div className="data-card" key={item._id}>
            <h3>{item.nama}</h3>

            <p>Kode Kamar: {item.kodeKamar}</p>

            <p>
              Harga Bulanan: Rp
              {Number(item.hargaBulanan).toLocaleString('id-ID')}
            </p>

            <p>Status: {item.status}</p>

            <p>
              Kamar Mandi: {item.fasilitas?.kamarMandi || '-'}
            </p>

            <p>
              Pendingin: {item.fasilitas?.pendingin || '-'}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Home
