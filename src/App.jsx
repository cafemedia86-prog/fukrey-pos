import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { OutletProvider, useOutlet } from './context/OutletContext';
import { LayoutGrid, ShoppingBag, Settings, BarChart3, Menu as MenuIcon, Store, Plus, CheckCircle2, RefreshCw, Loader2, Shield, LogOut, Edit2, Save, Trash2, Pencil, Search, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { POSTerminal } from './components/POS/POSTerminal';
import { setApiUrl, api } from './services/api';

const AdminLogin = () => {
  const { login, isAdmin } = useOutlet();
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAdmin) {
      navigate('/menu');
    }
  }, [isAdmin, navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (login(loginData.username, loginData.password)) {
      const from = location.state?.from?.pathname || "/menu";
      navigate(from, { replace: true });
    } else {
      alert('Invalid Credentials!');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
            <Shield className="text-primary" size={32} />
          </div>
          <h2 className="text-2xl font-bold gradient-text text-center font-black uppercase tracking-tighter">Fukrey Admin</h2>
          <p className="text-text-muted text-sm mt-2 text-center opacity-80 uppercase font-bold tracking-widest text-[10px]">Security Gateway</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-text-muted uppercase tracking-widest px-1">Access ID</label>
            <input
              type="text"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-primary transition-all font-bold"
              value={loginData.username}
              onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-text-muted uppercase tracking-widest px-1">Passkey</label>
            <input
              type="password"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-primary transition-all font-bold"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary w-full py-5 text-sm font-black mt-2 uppercase tracking-widest shadow-2xl">Authorize</button>
          <p className="text-[10px] text-text-muted text-center pt-4 font-bold opacity-40 italic">System Default: admin • fukrey123</p>
        </form>
      </motion.div>
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { isAdmin } = useOutlet();
  const location = useLocation();

  if (!isAdmin) {
    return <AdminLogin />;
  }

  return children;
};

const MenuManager = () => {
  const { outlets } = useOutlet();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('connecting');

  const [formData, setFormData] = useState({
    name: '',
    category: 'Starter',
    price: '',
    outlet: 'Global'
  });

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setIsLoading(true);
    setStatus('syncing');
    setError(null);
    try {
      const res = await api.getMenu();
      if (res && res.error) {
        setError(res.error);
        setStatus('error');
      } else if (res && Array.isArray(res)) {
        setItems(res.filter(item => item && (item.name || item.id)));
        setStatus('online');
      } else {
        setStatus('offline');
      }
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    setIsLoading(true);
    let res;
    if (editingItem) {
      res = await api.updateMenu({ ...formData, id: editingItem.id, price: parseFloat(formData.price) });
    } else {
      res = await api.addMenu({
        ...formData,
        id: Date.now(),
        price: parseFloat(formData.price)
      });
    }

    if (res.success) {
      alert(editingItem ? 'Updated Successfully!' : 'Added Successfully!');
      setFormData({ name: '', category: 'Starter', price: '', outlet: 'Global' });
      setEditingItem(null);
      fetchMenu();
    } else {
      alert('Error: ' + res.error);
    }
    setIsLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    setIsLoading(true);
    const res = await api.deleteMenu(id);
    if (res.success) fetchMenu();
    setIsLoading(false);
  };

  const startEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price,
      outlet: item.outlet || 'Global'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black gradient-text uppercase tracking-tighter leading-none">Global Menu</h1>
          <p className="text-text-muted mt-2 font-bold uppercase tracking-widest text-[11px] opacity-60">Inventory & Pricing Control</p>
        </div>

        <div className={`px-4 py-2 rounded-2xl flex items-center gap-3 border ${status === 'online' ? 'bg-success/10 border-success/20 text-success' :
            status === 'syncing' ? 'bg-primary/10 border-primary/20 text-primary' :
              'bg-danger/10 border-danger/20 text-danger'
          }`}>
          {status === 'online' ? <Wifi size={18} /> : status === 'syncing' ? <RefreshCw size={18} className="animate-spin" /> : <WifiOff size={18} />}
          <span className="text-[10px] font-black uppercase tracking-[2px]">
            Sheets Status: {status}
          </span>
        </div>
      </header>

      {error && (
        <div className="bg-danger/10 border border-danger/10 text-danger px-6 py-4 rounded-3xl flex items-center gap-4 transition-all hover:bg-danger/20">
          <AlertCircle size={24} strokeWidth={3} />
          <div>
            <p className="font-black uppercase tracking-widest text-[10px] underline decoration-2 underline-offset-4 mb-1">CORS or Network Blocked</p>
            <p className="text-sm font-bold opacity-90">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6 sticky top-24 shadow-2xl border-white/5">
            <h2 className="text-xl font-black flex items-center gap-3 mb-2 uppercase tracking-tight">
              {editingItem ? <Edit2 size={24} className="text-primary" strokeWidth={3} /> : <Plus size={24} className="text-primary" strokeWidth={3} />}
              {editingItem ? 'Edit Entry' : 'Manual Entry'}
            </h2>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[9px] text-text-muted uppercase font-black tracking-[3px] ml-1">Item Title</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-primary font-black uppercase text-sm tracking-tight transition-all placeholder:opacity-20"
                  placeholder="CHICKEN BIRYANI"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[9px] text-text-muted uppercase font-black tracking-[3px] ml-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-primary font-black uppercase text-xs"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Main">Main Course</option>
                    <option value="Sides">Sides</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Dessert">Dessert</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] text-text-muted uppercase font-black tracking-[3px] ml-1">Price</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-black text-xs">₹</span>
                    <input
                      type="number"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl pl-8 pr-4 py-4 text-white focus:outline-none focus:border-primary font-black text-sm"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] text-text-muted uppercase font-black tracking-[3px] ml-1">Deployment Station</label>
                <select
                  value={formData.outlet}
                  onChange={(e) => setFormData({ ...formData, outlet: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-primary font-black uppercase text-xs"
                >
                  <option value="Global">All Stations (Global)</option>
                  {outlets.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-5 font-black uppercase tracking-[3px] text-xs shadow-primary/20">
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : (editingItem ? <Save size={20} /> : <CheckCircle2 size={20} />)}
                  {editingItem ? 'Finalize Edit' : 'Add to Cloud'}
                </button>
                {editingItem && (
                  <button type="button" onClick={() => { setEditingItem(null); setFormData({ name: '', category: 'Starter', price: '', outlet: 'Global' }); }} className="btn-secondary font-black uppercase tracking-widest text-[9px] px-5">Reset</button>
                )}
              </div>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center px-4 py-2">
            <h2 className="text-xs font-black uppercase tracking-[4px] text-text-muted">Cloud Records</h2>
            <button onClick={fetchMenu} className="group hover:text-primary transition-all">
              <RefreshCw size={16} className={`${isLoading ? 'animate-spin text-primary' : 'text-text-muted opacity-40 group-hover:opacity-100'}`} />
            </button>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode='popLayout'>
              {items.length === 0 && !isLoading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-24 flex flex-col items-center gap-6 text-center border-dashed border-white/5">
                  <div className="w-20 h-20 rounded-full bg-white/[0.02] flex items-center justify-center">
                    <MenuIcon size={40} className="opacity-10" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-widest">No Cloud Data</h3>
                    <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest opacity-40 mt-2">The Google Sheet is currently sterile or disconnected.</p>
                  </div>
                </motion.div>
              ) : (
                items.map((item, idx) => (
                  <motion.div key={item.id || idx} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 flex gap-6 items-center group border-white/5 hover:border-primary/20 hover:bg-primary/[0.02] transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center font-black text-primary text-xs shadow-inner">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <p className="font-extrabold truncate text-white uppercase text-lg tracking-tight">{item.name}</p>
                        <span className="text-[8px] font-black uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">{item.outlet || 'Global'}</span>
                      </div>
                      <div className="flex gap-4 mt-2">
                        <span className="text-[9px] text-text-muted uppercase font-black tracking-widest flex items-center gap-1.5 opacity-60">
                          <LayoutGrid size={10} /> {item.category}
                        </span>
                        <span className="text-[9px] text-success uppercase font-black tracking-widest flex items-center gap-1.5 opacity-80">
                          <Wifi size={10} /> ₹{item.price}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
                      <button onClick={() => startEdit(item)} className="w-10 h-10 flex items-center justify-center hover:bg-primary/20 rounded-xl text-primary transition-colors border border-primary/10"><Pencil size={18} /></button>
                      <button onClick={() => handleDelete(item.id)} className="w-10 h-10 flex items-center justify-center hover:bg-danger/20 rounded-xl text-danger transition-colors border border-danger/10"><Trash2 size={18} /></button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => <div className="p-8 md:p-12"><h1 className="text-4xl font-black mb-4 gradient-text uppercase tracking-tighter leading-none">Intelligence Hub</h1><div className="glass-card p-24 text-center text-text-muted font-black tracking-[4px] uppercase text-xs opacity-20 border-dashed">Revenue analytics engine offline.</div></div>;

const OutletManager = () => {
  const { outlets, addOutlet } = useOutlet();
  const [newName, setNewName] = useState('');
  const [apiUrl, setApiUrlState] = useState(localStorage.getItem('gas_api_url') || 'https://script.google.com/macros/s/AKfycbxf8AGGrKtoFKjgi8jX-rjnAaly_m4mZ23RS8Ki_RmFM1ohm1Ss3GSYKwwYy55V2akp/exec');

  const handleSaveApi = () => {
    setApiUrl(apiUrl);
    alert('SYSTEM: API Link successfully integrated into local memory.');
  };

  const handleTestConnection = async () => {
    try {
      const res = await fetch(`${apiUrl}${apiUrl.includes('?') ? '&' : '?'}action=test`);
      const text = await res.text();
      alert('HANDSHAKE SUCCESS: Google Sheet is responding. Message: ' + text);
    } catch (e) {
      alert('CRITICAL ERROR: Connection rejected. Check if your Script is deployed as "Anyone".');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-5xl font-black gradient-text uppercase tracking-tighter leading-none">Core Setup</h1>
        <p className="text-text-muted mt-2 font-bold uppercase tracking-widest text-[11px] opacity-60">System Configuration & Network Mapping</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <section className="glass-card p-8 shadow-2xl">
            <h2 className="text-xl font-black mb-6 flex items-center gap-3 uppercase tracking-tight"><Settings size={28} className="text-primary" /> Cloud Link</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] text-text-muted uppercase font-black tracking-[4px] ml-1">Apps Script Endpoint</label>
                <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-5 text-xs focus:border-primary outline-none font-bold text-primary" value={apiUrl} onChange={(e) => setApiUrlState(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button className="btn-primary py-4 font-black uppercase tracking-widest text-xs" onClick={handleSaveApi}>Save Config</button>
                <button className="btn-secondary py-4 font-black uppercase tracking-widest text-xs" onClick={handleTestConnection}>Test Ping</button>
              </div>
            </div>
          </section>

          <section className="glass-card p-8 shadow-2xl">
            <h2 className="text-xl font-black mb-6 flex items-center gap-3 uppercase tracking-tight"><Store size={28} className="text-primary" strokeWidth={2.5} /> Active Hubs</h2>
            <div className="flex gap-2 mb-8">
              <input type="text" className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm outline-none font-bold uppercase tracking-tighter" placeholder="New Outlet Name" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <button className="btn-primary px-8 py-4 font-black uppercase tracking-widest text-xs" onClick={() => { if (newName) { addOutlet(newName); setNewName(''); } }}>Provision</button>
            </div>
            <div className="space-y-4">
              {outlets.map(o => (
                <div key={o} className="bg-white/5 p-5 rounded-2xl flex justify-between items-center border border-white/5 group hover:border-primary/20 transition-all shadow-inner">
                  <span className="font-black text-xs uppercase tracking-widest">{o}</span>
                  <span className="text-success flex items-center gap-2 text-[9px] font-black tracking-widest"><CheckCircle2 size={14} strokeWidth={3} /> ACTIVE</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="glass-card p-10 border-primary/10 flex flex-col justify-between bg-gradient-to-br from-white/[0.03] to-transparent">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-8">Integration Guide</h2>
            <div className="space-y-8 font-black uppercase tracking-[2px] text-[10px] leading-relaxed">
              <div className="flex gap-6 group">
                <span className="text-primary text-2xl opacity-20 group-hover:opacity-100 transition-opacity">01</span>
                <p className="text-text-muted mt-1 leading-normal">Open Google Sheet > Extensions > Apps Script > Paste Backend Code.</p>
              </div>
              <div className="flex gap-6 group">
                <span className="text-primary text-2xl opacity-20 group-hover:opacity-100 transition-opacity">02</span>
                <p className="text-text-muted mt-1 leading-normal">Deploy > New Deployment > Web App > Execute as ME > Access: ANYONE.</p>
              </div>
              <div className="flex gap-6 group">
                <span className="text-primary text-2xl opacity-20 group-hover:opacity-100 transition-opacity">03</span>
                <p className="text-text-muted mt-1 leading-normal">Copy the Web App URL and paste it into the "Cloud Link" field on this page.</p>
              </div>
              <div className="flex gap-6 group">
                <span className="text-primary text-2xl opacity-20 group-hover:opacity-100 transition-opacity">04</span>
                <p className="text-text-muted mt-1 leading-normal">Press "Save Config" and "Test Ping" to verify the encrypted handshake.</p>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/5 flex justify-between items-end">
            <div className="text-[10px] text-text-muted font-black tracking-widest opacity-20 uppercase">
              System Hash: 0X8FUKREY
            </div>
            <div className="px-3 py-1 bg-white/5 rounded text-[8px] font-black opacity-40">
              STABLE V7.2
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const Navbar = () => {
  const { selectedOutlet, setSelectedOutlet, outlets, isAdmin, logout } = useOutlet();
  const [showOutletPicker, setShowOutletPicker] = useState(false);

  return (
    <>
      <nav className="glass-card m-2 md:m-4 px-4 py-3 md:px-8 md:py-5 flex items-center justify-between sticky top-2 md:top-4 z-50 border-white/5 shadow-2xl">
        <div className="flex items-center gap-4 md:gap-12">
          <Link to="/" className="text-xl md:text-3xl font-black tracking-tighter flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/40 group overflow-hidden">
              <ShoppingBag size={24} className="text-white group-hover:scale-110 transition-all duration-500" strokeWidth={2.5} />
            </div>
            <span className="gradient-text uppercase hidden sm:block font-black tracking-widest">Fukrey</span>
          </Link>

          <div className="hidden lg:flex items-center gap-10 text-[10px] font-black uppercase tracking-[3px]">
            <Link to="/" className="hover:text-primary transition-all flex items-center gap-3 hover:-translate-y-0.5"><LayoutGrid size={18} /> POS</Link>
            <Link to="/menu" className="hover:text-primary transition-all flex items-center gap-3 hover:-translate-y-0.5"><MenuIcon size={18} /> Menu</Link>
            <Link to="/reports" className="hover:text-primary transition-all flex items-center gap-3 hover:-translate-y-0.5"><BarChart3 size={18} /> Analytics</Link>
            <Link to="/settings" className="hover:text-primary transition-all flex items-center gap-3 hover:-translate-y-0.5"><Settings size={18} /> Config</Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <button onClick={() => setShowOutletPicker(!showOutletPicker)} className="glass-card px-4 py-2 md:px-6 md:py-3 flex items-center gap-4 hover:bg-white/10 transition-all shadow-inner border-white/5 group">
              <Store size={20} className="text-primary group-hover:rotate-12 transition-transform" strokeWidth={2.5} />
              <div className="text-left hidden sm:block">
                <p className="text-[7px] text-text-muted uppercase font-black tracking-[3px] leading-none mb-1.5 opacity-40">Station</p>
                <p className="text-xs font-black truncate max-w-[100px] text-white uppercase tracking-tight">{selectedOutlet}</p>
              </div>
            </button>
            <AnimatePresence>
              {showOutletPicker && (
                <motion.div initial={{ opacity: 0, y: 15, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: 0.9 }} className="absolute right-0 mt-4 w-64 glass-card p-2 shadow-[0_30px_60px_rgba(0,0,0,0.5)] z-50 overflow-hidden border border-white/10 backdrop-blur-3xl">
                  {outlets.map(o => <button key={o} onClick={() => { setSelectedOutlet(o); setShowOutletPicker(false); }} className={`w-full text-left px-5 py-4 rounded-xl text-[10px] mb-1 font-black uppercase tracking-[2px] transition-all ${selectedOutlet === o ? 'bg-primary text-white shadow-xl shadow-primary/30' : 'hover:bg-white/5 text-text-muted hover:text-white'}`}>{o}</button>)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!isAdmin ? (
            <Link to="/login" className="bg-primary/10 text-primary px-4 py-3 md:px-6 md:py-3.5 rounded-2xl flex items-center gap-3 hover:bg-primary/20 transition-all text-[10px] font-black uppercase tracking-[3px] shadow-lg shadow-black/20 border border-primary/20">
              <Shield size={20} strokeWidth={2.5} />
              <span className="hidden md:inline">Access</span>
            </Link>
          ) : (
            <button onClick={logout} className="bg-danger/10 text-danger px-4 py-3 md:px-6 md:py-3.5 rounded-2xl flex items-center gap-3 hover:bg-danger/20 transition-all text-[10px] font-black uppercase tracking-[3px] shadow-lg shadow-black/20 border border-danger/20">
              <LogOut size={20} strokeWidth={2.5} />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Nav Bar */}
      <div className="lg:hidden fixed bottom-6 left-6 right-6 glass-card px-8 py-5 flex justify-around items-center z-50 shadow-[0_20px_50px_rgba(0,0,0,0.4)] border border-white/10 backdrop-blur-2xl">
        <Link to="/" className="flex flex-col items-center gap-2 text-text-muted hover:text-primary transition-all"><LayoutGrid size={24} /><span className="text-[8px] font-black uppercase tracking-[2px]">Pos</span></Link>
        <Link to="/menu" className="flex flex-col items-center gap-2 text-text-muted hover:text-primary transition-all"><MenuIcon size={24} /><span className="text-[8px] font-black uppercase tracking-[2px]">Menu</span></Link>
        <Link to="/reports" className="flex flex-col items-center gap-2 text-text-muted hover:text-primary transition-all"><BarChart3 size={24} /><span className="text-[8px] font-black uppercase tracking-[2px]">Stats</span></Link>
        <Link to="/settings" className="flex flex-col items-center gap-2 text-text-muted hover:text-primary transition-all"><Settings size={24} /><span className="text-[8px] font-black uppercase tracking-[2px]">Setup</span></Link>
      </div>
    </>
  );
};

function App() {
  return (
    <Router>
      <OutletProvider>
        <div className="min-h-screen flex flex-col bg-bg-dark text-white selection:bg-primary/40 font-sans tracking-tight">
          <Navbar />
          <main className="flex-1 pb-32 lg:pb-0 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<POSTerminal />} />
              <Route path="/login" element={<AdminLogin />} />
              <Route path="/menu" element={<ProtectedRoute><MenuManager /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><OutletManager /></ProtectedRoute>} />
            </Routes>
          </main>
        </div>
      </OutletProvider>
    </Router>
  );
}

export default App;
