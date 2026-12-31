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

function EventsByClub() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/events`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setEvents);
  }, [token]);

  if (events.length === 0) return <p className="text-gray-500">No events upcoming</p>;

  const byClub = {};
  events.forEach((e) => {
    (e.clubs || []).forEach((club) => {
      if (!byClub[club]) byClub[club] = [];
      byClub[club].push(e);
    });
  });

  return (
    <div className="flex flex-col gap-4">
      {Object.entries(byClub).map(([club, clubEvents]) => (
        <div key={club}>
          <h3 className="font-bold text-lg">{club}</h3>
          <ul className="flex flex-col gap-1">
            {clubEvents.map((e) => (
              <li key={e.id} className="border rounded p-2">{e.name} — {e.fest}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function WalletPanel() {
  const { token } = useAuth();
  const [balance, setBalance] = useState(0);
  const [topupAmount, setTopupAmount] = useState('');
  const [denomination, setDenomination] = useState('');
  const [quantity, setQuantity] = useState('');
  const [lastPurchase, setLastPurchase] = useState(null);
  const [collectedCoupons, setCollectedCoupons] = useState(null);

  async function refreshBalance() {
    const res = await fetch(`${API_URL}/wallet`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setBalance(data.balance ?? 0);
  }

  useEffect(() => { refreshBalance(); }, [token]);

  async function handleTopup(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/wallet/topup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ amount: Number(topupAmount) }),
    });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    setBalance(data.balance);
    setTopupAmount('');
  }

  async function handlePurchase(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/coupons/purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ items: [{ denomination: Number(denomination), quantity: Number(quantity) }] }),
    });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    setLastPurchase(data);
    setCollectedCoupons(null);
    refreshBalance();
  }

  async function handleCollect() {
    const res = await fetch(`${API_URL}/coupons/purchase/${lastPurchase.id}/collect`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    setCollectedCoupons(data.coupons);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-bold text-lg">Fest Card Balance: ₹{balance}</h3>
        <form onSubmit={handleTopup} className="flex gap-2 mt-2">
          <input type="number" placeholder="Amount" value={topupAmount} onChange={(e) => setTopupAmount(e.target.value)} className="border p-2 rounded w-32" />
          <button type="submit" className="bg-blue-500 text-white px-3 py-2 rounded">Top Up</button>
        </form>
      </div>
      <div>
        <h3 className="font-bold text-lg">Buy Coupons</h3>
        <form onSubmit={handlePurchase} className="flex gap-2 mt-2">
          <input type="number" placeholder="Denomination" value={denomination} onChange={(e) => setDenomination(e.target.value)} className="border p-2 rounded w-32" />
          <input type="number" placeholder="Quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="border p-2 rounded w-24" />
          <button type="submit" className="bg-blue-500 text-white px-3 py-2 rounded">Purchase</button>
        </form>
      </div>
      {lastPurchase && !collectedCoupons && (
        <div className="border rounded p-3">
          <p>Purchase pending collection.</p>
          <button onClick={handleCollect} className="bg-green-500 text-white px-3 py-2 rounded mt-2">Collect at counter</button>
        </div>
      )}
      {collectedCoupons && (
        <div className="border rounded p-3">
          <p className="font-bold">Your Coupons:</p>
          <ul className="flex flex-col gap-1 mt-1">
            {collectedCoupons.map((c) => (
              <li key={c.id} className="font-mono text-sm bg-gray-100 p-2 rounded">₹{c.denomination} — {c.id}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function VendorRedeem() {
  const { token } = useAuth();
  const [couponId, setCouponId] = useState('');
  const [result, setResult] = useState(null);

  async function handleRedeem(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/coupons/${couponId}/redeem`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setResult({ ok: res.ok, data });
  }

  return (
    <div>
      <h3 className="font-bold text-lg">Redeem a Coupon</h3>
      <form onSubmit={handleRedeem} className="flex gap-2 mt-2">
        <input type="text" placeholder="Coupon ID (scanned)" value={couponId} onChange={(e) => setCouponId(e.target.value)} className="border p-2 rounded flex-1" />
        <button type="submit" className="bg-blue-500 text-white px-3 py-2 rounded">Redeem</button>
      </form>
      {result && (
        <p className={`mt-2 ${result.ok ? 'text-green-600' : 'text-red-600'}`}>
          {result.ok ? `Success: ₹${result.data.denomination}` : result.data.error}
        </p>
      )}
    </div>
  );
}

function AdminStats() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setStats);
  }, [token]);

  if (!stats) return <p>Loading...</p>;

  const cards = [
    { label: 'Pending Approvals', value: stats.pendingBookings },
    { label: 'Approved Bookings', value: stats.approvedBookings },
    { label: 'Total Sales', value: `₹${stats.totalSales}` },
    { label: 'Footfall', value: stats.footfall },
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="border rounded p-4 text-center">
          <p className="text-2xl font-bold">{c.value}</p>
          <p className="text-gray-500">{c.label}</p>
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const canChangeTheme = user?.permissions?.includes('manage_all');
  const [section, setSection] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const canBook = ['admin','fob','vendor','sponsor'].includes(user?.role)
  const canUseWallet = user?.permissions?.includes('use_fest_card');
  const canRedeem = user?.role === 'vendor';
  const navItems = [
    { key: 'events', label: 'Events', show: true },
    { key: 'bookings', label: 'Bookings', show: canBook },
    { key: 'theme', label: 'Theme Settings', show: canChangeTheme },
    { key: 'redeem', label: 'Redeem Coupon', show: canRedeem },
    { key: 'admin', label: 'Admin Overview', show: user?.role === 'admin' },
    { key: 'wallet', label: 'Wallet', show: canUseWallet },
  ];

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="flex min-h-screen">
      {sidebarOpen && (
        <aside
          className="w-56 flex flex-col p-4 gap-2 relative"
          style={{ backgroundColor: 'var(--secondary-color)', color: 'var(--secondary-text-color)' }}
        >
          <div className="relative mb-4">
            <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 font-bold w-full text-left">
              <span className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center">
                {user?.name?.[0] ?? '?'}
              </span>
              {user?.name}
            </button>
            {menuOpen && (
              <div className="absolute top-full left-0 mt-1 bg-white text-black rounded shadow-md p-2 w-full z-10">
                <p className="text-sm text-gray-500 px-2">{user?.role}</p>
                <button onClick={handleLogout} className="w-full text-left px-2 py-1 hover:bg-gray-100 rounded">
                  Log out
                </button>
              </div>
            )}
          </div>

          {navItems.filter((n) => n.show).map((n) => (
            <button
              key={n.key}
              onClick={() => setSection(n.key)}
              className={`text-left px-3 py-2 rounded ${section === n.key ? 'bg-black/20' : 'hover:bg-black/10'}`}
            >
              {n.label}
            </button>
          ))}
        </aside>
      )}

      <main className="flex-1 flex flex-col">
        <button onClick={() => setSidebarOpen((v) => !v)} className="self-start m-2 px-2 py-1 bg-gray-800 text-white rounded">
          {sidebarOpen ? '◀' : '▶'}
        </button>
        <div className="flex-1 p-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-md min-h-[200px]">
          {section === 'home' && null}
          {section === 'events' && <EventsByClub />}
          {section === 'bookings' && <BookingList />}
          {section === 'theme' && (
            <div className="max-w-sm">
              <h3 className="font-bold text-lg mb-2">Change Theme</h3>
              <ThemeSwitcher />
            </div>
          )}
          {section === 'admin' && <AdminStats />}
          {section === 'wallet' && <WalletPanel />}
          {section === 'redeem' && <VendorRedeem />}

        </div>
        </div>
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
