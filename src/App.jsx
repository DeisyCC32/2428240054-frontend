
import { useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from 'react-router-dom';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FormData from './pages/FormData';

function App() {
  const navigate = useNavigate();

  const [token, setToken] = useState(
    localStorage.getItem('token')
  );

  function handleLogin(newToken) {
    setToken(newToken);
    navigate('/dashboard');
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    navigate('/login');
  }

  return (
    <div>
      <header className="navbar">
        <h2>Rumah Kos</h2>

        <nav>
          <Link to="/">Home</Link>

          {!token && <Link to="/register">Register</Link>}
          {!token && <Link to="/login">Login</Link>}

          {token && <Link to="/dashboard">Dashboard</Link>}
          {token && <Link to="/form-data">Form Data</Link>}

          {token && (
            <button onClick={logout}>Logout</button>
          )}
        </nav>
      </header>

      <main className="container">
        <div className="student-info">
          NPM: {import.meta.env.VITE_STUDENT_NIM}
        </div>

        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/register"
            element={token ? <Navigate to="/dashboard" /> : <Register />}
          />

          <Route
            path="/login"
            element={
              token ? <Navigate to="/dashboard" /> : (
                <Login onLogin={handleLogin} />
              )
            }
          />

          <Route
            path="/dashboard"
            element={token ? <Dashboard /> : <Navigate to="/login" />}
          />

          <Route
            path="/form-data"
            element={token ? <FormData /> : <Navigate to="/login" />}
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
