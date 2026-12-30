import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { API_URL } from './config';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';


function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e) {
  e.preventDefault();
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || 'Login failed');
      return;
    }

    login(data.token, data.user);
    navigate('/dashboard');
  } catch (err) {
    console.error('Network error:', err);
    alert('Could not reach server');
  }
}

  return (
   <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-80 flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-gray-800 text-center">Login</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
	<input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <button
        type="submit"
        className="bg-blue-500 text-white font-semibold rounded px-3 py-2 hover:bg-blue-600 transition-colors"
      >
        Log In
      </button>
    </form>
  </div>
  );
}


import ThemeSwitcher from './ThemeSwitcher';
function Dashboard() {
  return (
  <div>
  <h1>Dashboard</h1>
  </div>

  );
 }

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
