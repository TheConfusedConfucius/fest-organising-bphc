import { useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { API_URL } from './config';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import { BrowserRouter, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useTheme } from './context/ThemeContext';
import ThemeSwitcher from './ThemeSwitcher';

function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [tier, setTier] = useState('bronze');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
  e.preventDefault();
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role, tier: role === 'visitor' ? tier : undefined }),
  });
  const data = await res.json();
  if (!res.ok) { alert(data.error); return; }
  setSubmitted(true);
  }
  if (submitted) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-80 text-center">
        <h2 className="text-xl font-bold mb-2">Request submitted</h2>
        <p className="text-gray-600">An admin will review your account shortly. Try logging in once approved.</p>
      </div>
    </div>
  );
}

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-80 flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-800 text-center">Create Account</h1>
        <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required className="border p-2 rounded" />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="border p-2 rounded" />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="border p-2 rounded" />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="border p-2 rounded">
          <option value="student">Student</option>
          <option value="visitor">Visitor</option>
        </select>
        {role === 'visitor' && (
          <select value={tier} onChange={(e) => setTier(e.target.value)} className="border p-2 rounded">
            <option value="bronze">Bronze</option>
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
          </select>
        )}
        <button type="submit" className="bg-blue-500 text-white font-semibold rounded px-3 py-2">Sign Up</button>
        <p className="text-sm text-center text-gray-500">
          Already have an account? <Link to="/" className="text-blue-500">Log in</Link>
        </p>
      </form>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.error || 'Login failed'); return; }
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      alert('Could not reach server');
    }
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#1B1035' }}>
      <div
        className="hidden md:flex md:w-3/5 flex-col justify-center px-16 relative overflow-hidden"
        style={{ background: 'radial-gradient(circle at 20% 30%, rgba(255,61,129,0.35), transparent 50%), radial-gradient(circle at 80% 70%, rgba(255,184,0,0.25), transparent 50%)' }}
      >
        <h1
          className="text-6xl font-bold text-white leading-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Fest Organising BPHC<br />(A prototype by Eswar Sai Madhav)
        </h1>
        <p className="text-lg mt-6 max-w-md" style={{ color: '#C9BEDE' }}>
          Bookings, wallets, guest passes and admin oversight for every club and crew running BPHC's fests, in one place. This is a prototype for DADU Inductions by f20250106.
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm flex flex-col gap-4 bg-white/95 backdrop-blur-sm rounded-xl p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-gray-800" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Sign in
          </h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2"
            style={{ '--tw-ring-color': '#FF3D81' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2"
            style={{ '--tw-ring-color': '#FF3D81' }}
          />
          <button
            type="submit"
            className="text-white font-semibold rounded px-3 py-2 transition-colors"
            style={{ backgroundColor: '#FF3D81' }}
          >
            Sign in
          </button>
          <p className="text-sm text-center text-gray-500">
  New here? <Link to="/signup" className="text-blue-500">Create an account</Link>
</p>
        </form>
      </div>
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
              <li key={e.id} className="border rounded p-2">
                <strong>{e.name}</strong> — {e.fest}
                <p className="text-sm text-gray-600">{new Date(e.start_time).toLocaleString()} – {new Date(e.end_time).toLocaleString()}</p>
              </li>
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
  const [transactions, setTransactions] = useState([]);
  const [topupAmount, setTopupAmount] = useState('');
  const [paymentStep, setPaymentStep] = useState('idle'); // idle | confirming | processing
  const [denomination, setDenomination] = useState('');
  const [quantity, setQuantity] = useState('');
  const [lastPurchase, setLastPurchase] = useState(null);
  const [collectedCoupons, setCollectedCoupons] = useState(null);
  const [myCoupons, setMyCoupons] = useState([]);

  async function refreshAll() {
    const [balRes, txRes, couponsRes] = await Promise.all([
      fetch(`${API_URL}/wallet`, { headers: { Authorization: `Bearer ${token}` } }),
      fetch(`${API_URL}/wallet/transactions`, { headers: { Authorization: `Bearer ${token}` } }),
      fetch(`${API_URL}/coupons/mine`, { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    setBalance((await balRes.json()).balance ?? 0);
    setTransactions(await txRes.json());
    setMyCoupons(await couponsRes.json());
  }

  useEffect(() => { refreshAll(); }, [token]);

  async function confirmPayment() {
    setPaymentStep('processing');
    await new Promise((r) => setTimeout(r, 1200));
    const res = await fetch(`${API_URL}/wallet/topup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ amount: Number(topupAmount) }),
    });
    const data = await res.json();
    if (!res.ok) { alert(data.error); setPaymentStep('idle'); return; }
    setTopupAmount('');
    setPaymentStep('idle');
    refreshAll();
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
    refreshAll();
  }

  async function handleCollect() {
    const res = await fetch(`${API_URL}/coupons/purchase/${lastPurchase.id}/collect`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    setCollectedCoupons(data.coupons);
    refreshAll();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-bold text-lg">Fest Card Balance: ₹{balance}</h3>

        {paymentStep === 'idle' && (
          <form onSubmit={(e) => { e.preventDefault(); setPaymentStep('confirming'); }} className="flex gap-2 mt-2">
            <input type="number" placeholder="Amount" value={topupAmount} onChange={(e) => setTopupAmount(e.target.value)} required className="border p-2 rounded w-32" />
            <button type="submit" className="bg-blue-500 text-white px-3 py-2 rounded">Top Up</button>
          </form>
        )}

        {paymentStep === 'confirming' && (
          <div className="border rounded p-4 mt-2 bg-gray-50">
            <p className="font-semibold mb-2">Mock Payment Gateway</p>
            <p className="text-sm text-gray-600 mb-3">Simulated checkout — no real card or bank is contacted. Amount: ₹{topupAmount}</p>
            <div className="flex gap-2">
              <button onClick={confirmPayment} className="bg-green-500 text-white px-3 py-2 rounded">Confirm Payment</button>
              <button onClick={() => setPaymentStep('idle')} className="bg-gray-300 px-3 py-2 rounded">Cancel</button>
            </div>
          </div>
        )}

        {paymentStep === 'processing' && <p className="mt-2 text-gray-500">Processing payment...</p>}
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
        <div className="border rounded p-3 flex flex-col items-center gap-2">
          <p>Show this QR at the coupon collection counter:</p>
          <div className="bg-white p-3 rounded">
            <QRCodeSVG value={JSON.stringify({ transactionId: lastPurchase.id, items: lastPurchase.items })} size={150} />
          </div>
          <button onClick={handleCollect} className="bg-green-500 text-white px-3 py-2 rounded mt-2">Simulate: Staff scans QR (Collect)</button>
        </div>
      )}

      {collectedCoupons && (
        <div className="border rounded p-3">
          <p className="font-bold">Just Collected:</p>
          <ul className="flex flex-col gap-1 mt-1">
            {collectedCoupons.map((c) => (
              <li key={c.id} className="font-mono text-sm bg-gray-100 p-2 rounded">₹{c.denomination} — {c.id}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="font-bold text-lg">My Coupons</h3>
        {myCoupons.length === 0 ? (
          <p className="text-gray-500">No coupons yet</p>
        ) : (
          <ul className="flex flex-col gap-1 mt-1">
            {myCoupons.map((c) => (
              <li key={c.id} className="text-sm border rounded p-2 flex justify-between items-center">
                <span className="font-mono">₹{c.denomination}</span>
                <span className={`px-2 py-0.5 rounded text-xs ${c.status === 'redeemed' ? 'bg-gray-200 text-gray-600' : 'bg-green-100 text-green-700'}`}>
                  {c.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="font-bold text-lg">Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="text-gray-500">No transactions yet</p>
        ) : (
          <ul className="flex flex-col gap-1 mt-1">
            {transactions.map((t) => (
              <li key={t.id} className="text-sm border rounded p-2 flex justify-between">
                <span>{t.type === 'topup' ? 'Top-up' : t.type}</span>
                <span>₹{t.amount} — {new Date(t.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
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

function ProfilePanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setProfile);
  }, [token]);

  function handleLogout() {
    logout();
    navigate('/');
  }

  if (!profile) return <p>Loading...</p>;

  return (
    <div className="flex flex-col gap-3 max-w-sm">
      <h3 className="font-bold text-lg">My Profile</h3>
      <p><strong>Name:</strong> {profile.name}</p>
      <p><strong>Role:</strong> {profile.role}</p>
      {profile.studentId && <p><strong>Student ID:</strong> {profile.studentId}</p>}
      {profile.role === 'visitor' && (
        <>
          <p><strong>Visitor ID:</strong> {profile.visitorId}</p>
          <p><strong>Tier:</strong> {profile.tier}</p>
          <p><strong>Accommodation:</strong> {profile.accommodation ? `${profile.accommodation.building}, Room ${profile.accommodation.roomNumber}` : 'Not assigned'}</p>
          <div className="bg-white p-3 rounded inline-block">
            <QRCodeSVG value={JSON.stringify(profile.gateQR)} size={150} />
          </div>
          <p className="text-sm text-gray-500">Show this at the gate</p>
        </>
      )}
      {profile.role === 'sponsor' && (
        <>
          <p><strong>Company:</strong> {profile.company}</p>
          <p><strong>Contribution:</strong> ₹{profile.contribution}</p>
          <p><strong>Point of Contact:</strong> {profile.pointOfContact ? `${profile.pointOfContact.name} (${profile.pointOfContact.email})` : 'Not assigned'}</p>
        </>
      )}
      <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-2 rounded w-fit">Log Out</button>
    </div>
  );
}

function GuardCheckin() {
  const { token } = useAuth();
  const [personId, setPersonId] = useState('');
  const [result, setResult] = useState(null);

  async function handleCheckin(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/checkins`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ personId }),
    });
    const data = await res.json();
    setResult({ ok: res.ok, data });
  }

  return (
    <div>
      <h3 className="font-bold text-lg">Check In a Guest</h3>
      <form onSubmit={handleCheckin} className="flex gap-2 mt-2">
        <input type="text" placeholder="Scanned Visitor/Guest ID" value={personId} onChange={(e) => setPersonId(e.target.value)} className="border p-2 rounded flex-1" />
        <button type="submit" className="bg-blue-500 text-white px-3 py-2 rounded">Check In</button>
      </form>
      {result && (
        <p className={`mt-2 ${result.ok ? 'text-green-600' : 'text-red-600'}`}>
          {result.ok ? 'Checked in successfully' : result.data.error}
        </p>
      )}
    </div>
  );
}

/* 
Writing this comment so that I can see where Dashboard is.
Dashboard, panel, profile, mainframe, main, window.
I cannot even believe I made this big of a file and application.
*/

function Home() {
  const { user } = useAuth();
  const { theme } = useTheme();

  return (
    <div>
      <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
      <p className="text-gray-600 mt-1">
        You're signed in as {user?.role}{theme?.festName ? ` — browsing ${theme.festName}` : ''}.
      </p>
      <p className="text-gray-500 mt-4">Use the sidebar to check events, manage bookings, or view your Fest Card.</p>
    </div>
  );
}

function HelpDesk() {
  return (
    <div>
      <h3 className="font-bold text-lg">Helpdesk</h3>
      <p className="text-gray-600 mt-2">Having trouble with bookings, payments, or your pass? Reach out:</p>
      <ul className="mt-3 flex flex-col gap-1">
        <li><strong>Email:</strong> festhelp@fest.com</li>
        <li><strong>Phone:</strong> +91 number-here, No real number for prototype</li>
        <li><strong>In person:</strong> Helpdesk desk, C Block Room C-401</li>
      </ul>
    </div>
  );
}

function FeedbackForm() {
  const { token } = useAuth();
  const [category, setCategory] = useState('bug');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ category, message }),
    });
    if (res.ok) {
      setSubmitted(true);
      setMessage('');
    }
  }

  return (
    <div className="max-w-md">
      <h3 className="font-bold text-lg">Report a Bug / Give Feedback</h3>
      {submitted && <p className="text-green-600 mt-2">Thanks — your report was submitted.</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 mt-2">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="border p-2 rounded">
          <option value="bug">Bug</option>
          <option value="suggestion">Suggestion</option>
          <option value="other">Other</option>
        </select>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe the issue or suggestion"
          required
          rows={4}
          className="border p-2 rounded"
        />
        <button type="submit" className="bg-blue-500 text-white px-3 py-2 rounded">Submit</button>
      </form>
    </div>
  );
}

function FeedbackReview() {
  const { token } = useAuth();
  const [reports, setReports] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/feedback`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setReports);
  }, [token]);

  if (reports.length === 0) return <p className="text-gray-500">No reports yet</p>;

  return (
    <ul className="flex flex-col gap-2">
      {reports.map((r) => (
        <li key={r.id} className="border rounded p-3">
          <div className="flex justify-between text-sm text-gray-500">
            <span>{r.user_name} — {r.category}</span>
            <span>{new Date(r.created_at).toLocaleString()}</span>
          </div>
          <p className="mt-1">{r.message}</p>
        </li>
      ))}
    </ul>
  );
}

function PendingAccounts() {
  const { token } = useAuth();
  const [pending, setPending] = useState([]);

  async function refresh() {
    const res = await fetch(`${API_URL}/accounts/pending`, { headers: { Authorization: `Bearer ${token}` } });
    setPending(await res.json());
  }

  useEffect(() => { refresh(); }, [token]);

  async function handleDecision(id, decision) {
    await fetch(`${API_URL}/accounts/${id}/${decision}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    refresh();
  }

  if (pending.length === 0) return <p className="text-gray-500">No pending requests</p>;

  return (
    <ul className="flex flex-col gap-2">
      {pending.map((p) => (
        <li key={p.id} className="border rounded p-3 flex justify-between items-center">
          <span>{p.name} — {p.email} ({p.role}{p.role_profile?.tier ? `, ${p.role_profile.tier}` : ''})</span>
          <div className="flex gap-2">
            <button onClick={() => handleDecision(p.id, 'approve')} className="bg-green-500 text-white px-2 py-1 rounded">Approve</button>
            <button onClick={() => handleDecision(p.id, 'reject')} className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
          </div>
        </li>
      ))}
    </ul>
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
  const canCheckin = ['admin', 'fob'].includes(user?.role);

  const navItems = [
    { key: 'profile', label: 'My Profile', show: true },
    { key: 'events', label: 'Events', show: true },
    { key: 'bookings', label: 'Bookings', show: canBook },
    { key: 'wallet', label: 'Wallet', show: canUseWallet },
    { key: 'redeem', label: 'Redeem Coupon', show: canRedeem },
    { key: 'checkin', label: 'Guest Check-in', show: canCheckin },
    { key: 'theme', label: 'Theme Settings', show: canChangeTheme },
    { key: 'admin', label: 'Admin Overview', show: user?.role === 'admin' },
    { key: 'help', label: 'Helpdesk', show: true },
    { key: 'feedback', label: 'Report a Bug', show: true },
    { key: 'feedbackReview', label: 'Feedback Reports', show: user?.role === 'admin' },
    { key: 'pendingAccounts', label: 'Pending Signups', show: user?.role === 'admin' },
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
          {sidebarOpen ? '◧' : '◨'}
        </button>
        <div className="flex-1 p-6">
        <div
          className="backdrop-blur-sm rounded-lg p-6 shadow-md min-h-[200px]"
          style={{ backgroundColor: 'color-mix(in srgb, var(--secondary-color) 20%, white 80%)' }}
        >
          {section === 'home' && <Home />}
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
          {section === 'profile' && <ProfilePanel />}
          {section === 'checkin' && <GuardCheckin />}
          {section === 'pendingAccounts' && <PendingAccounts />}
          {section === 'help' && <HelpDesk />}
          {section === 'feedback' && <FeedbackForm />}
          {section === 'feedbackReview' && <FeedbackReview />}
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
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
