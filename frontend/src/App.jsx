import { useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { API_URL } from './config';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';

import ThemeSwitcher from './ThemeSwitcher';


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

function BookingForm({ onCreated }) {
  const { token } = useAuth();
  const [bookables, setBookables] = useState([]);
  const [form, setForm] = useState({ bookableId: '', startTime: '', endTime: '', purpose: '', headcount: '', requirements: '' });

  useEffect(() => {
    fetch(`${API_URL}/bookables`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setBookables);
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    onCreated(data);
    setForm({ bookableId: '', startTime: '', endTime: '', purpose: '', headcount: '', requirements: '' });
  }

  return (
    <form onSubmit={handleSubmit} className="border rounded p-4 flex flex-col gap-2 mt-4">
      <h3 className="font-bold">Request a Booking</h3>
      <select value={form.bookableId} onChange={(e) => setForm({ ...form, bookableId: e.target.value })} required className="border p-2 rounded">
        <option value="">Select a resource</option>
        {bookables.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.resource_type})</option>)}
      </select>
      <input type="datetime-local" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required className="border p-2 rounded" />
      <input type="datetime-local" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required className="border p-2 rounded" />
      <input type="text" placeholder="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required className="border p-2 rounded" />
      <input type="number" placeholder="Headcount" value={form.headcount} onChange={(e) => setForm({ ...form, headcount: e.target.value })} className="border p-2 rounded" />
      <input type="text" placeholder="Requirements (e.g. mics, projector)" value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} className="border p-2 rounded" />
      <button type="submit" className="bg-blue-500 text-white rounded px-3 py-2">Submit Request</button>
    </form>
  );
}

function BookingList() {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const canApprove = user?.permissions?.includes('manage_all') || user?.permissions?.includes('manage_fest_events');

  useEffect(() => {
    fetch(`${API_URL}/bookings`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setBookings);
  }, [token]);

  async function handleDecision(id, decision) {
    const res = await fetch(`${API_URL}/bookings/${id}/${decision}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? data : b)));
  }

  return (
    <div className="mt-4">
      <h2 className="text-xl font-bold">Bookings</h2>
      <ul className="flex flex-col gap-2 mt-2">
        {bookings.map((b) => (
          <li key={b.id} className="border rounded p-3 flex justify-between items-center">
            <span>{b.purpose} — {b.status}</span>
            {canApprove && b.status === 'pending' && (
              <div className="flex gap-2">
                <button onClick={() => handleDecision(b.id, 'approve')} className="bg-green-500 text-white px-2 py-1 rounded">Approve</button>
                <button onClick={() => handleDecision(b.id, 'reject')} className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <BookingForm onCreated={(newBooking) => setBookings((prev) => [...prev, newBooking])} />
    </div>
  );
}

function EventsList() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/events`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setEvents);
  }, [token]);

  if (events.length === 0) {
    return <p className="text-gray-500">No events upcoming</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {events.map((e) => (
        <li key={e.id} className="border rounded p-3">
          <strong>{e.name}</strong> — {e.fest}
          <p className="text-sm text-gray-600">{e.description}</p>
        </li>
      ))}
    </ul>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const canChangeTheme = user?.permissions?.includes('manage_all');
  const [section, setSection] = useState('events');

  const navItems = [
    { key: 'events', label: 'Events', show: true },
    { key: 'bookings', label: 'Bookings', show: true },
    { key: 'theme', label: 'Theme Settings', show: canChangeTheme },
  ];

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 bg-gray-800 text-white flex flex-col p-4 gap-2">
        <h2 className="font-bold text-lg mb-4">{user?.name}</h2>
        {navItems.filter((n) => n.show).map((n) => (
          <button
            key={n.key}
            onClick={() => setSection(n.key)}
            className={`text-left px-3 py-2 rounded ${section === n.key ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
          >
            {n.label}
          </button>
        ))}
      </aside>
      <main className="flex-1 p-6">
        {section === 'events' && <EventsList />}
        {section === 'bookings' && <BookingList />}
        {section === 'theme' && <ThemeSwitcher />}
      </main>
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
