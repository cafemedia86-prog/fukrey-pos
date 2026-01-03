import React, { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Minus, Trash2, CheckCircle2, Loader2, User, Phone, LayoutGrid, Search, AlertCircle, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../services/api';
import { useOutlet } from '../../context/OutletContext';

const MOCK_ITEMS = [
    { id: 'm1', name: 'Butter Chicken', category: 'Main', price: 350 },
    { id: 'm2', name: 'Paneer Tikka', category: 'Starter', price: 280 },
    { id: 'm3', name: 'Garlic Naan', category: 'Sides', price: 60 },
    { id: 'm4', name: 'Mango Lassi', category: 'Beverage', price: 120 },
    { id: 'm5', name: 'Dal Makhani', category: 'Main', price: 240 },
    { id: 'm6', name: 'Veg Biryani', category: 'Main', price: 320 },
];

export const POSTerminal = () => {
    const { selectedOutlet } = useOutlet();
    const [menu, setMenu] = useState(MOCK_ITEMS);
    const [cart, setCart] = useState([]);
    const [category, setCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isLoadingMenu, setIsLoadingMenu] = useState(true);
    const [activeTab, setActiveTab] = useState('menu');
    const [error, setError] = useState(null);
    const [isUsingMock, setIsUsingMock] = useState(false);

    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');

    useEffect(() => {
        const fetchMenu = async () => {
            setIsLoadingMenu(true);
            setError(null);
            try {
                const res = await api.getMenu(selectedOutlet);

                if (res && res.error) {
                    setError(res.error);
                    setMenu(MOCK_ITEMS);
                    setIsUsingMock(true);
                } else if (res && Array.isArray(res)) {
                    // Filter out truly empty rows
                    const data = res.filter(item => item && (item.name || item['item name'] || item.id || item['item id']));

                    if (data.length > 0) {
                        // Normalize the data (Map "Item Name" to "name", etc.)
                        const normalized = data.map(item => ({
                            id: item.id || item['item id'] || Date.now() + Math.random(),
                            name: item.name || item['item name'] || "Unnamed Item",
                            category: item.category || "Uncategorized",
                            price: parseFloat(item.price) || 0,
                            outlet: item.outlet || "Global"
                        }));
                        setMenu(normalized);
                        setIsUsingMock(false);
                    } else {
                        setMenu(MOCK_ITEMS);
                        setIsUsingMock(true);
                    }
                }
            } catch (err) {
                console.error("Fetch error", err);
                setError(err.message);
                setMenu(MOCK_ITEMS);
                setIsUsingMock(true);
            }
            setIsLoadingMenu(false);
        };
        fetchMenu();
    }, [selectedOutlet]);

    const categories = ['All', ...new Set(menu.map(i => i.category || 'Other'))];

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...prev, { ...item, qty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setCart(prev => prev.map(i => {
            if (i.id === id) {
                const newQty = Math.max(0, i.qty + delta);
                return { ...i, qty: newQty };
            }
            return i;
        }).filter(i => i.qty > 0));
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setIsProcessing(true);
        const saleData = {
            outlet: selectedOutlet,
            items: cart,
            total: (total * 1.05).toFixed(2),
            paymentMethod: 'Cash',
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            timestamp: new Date().toISOString()
        };

        const res = await api.recordSale(saleData);
        setIsProcessing(false);

        if (res.success) {
            alert('Sale Recorded Successfully!');
            setCart([]);
            setCustomerName('');
            setCustomerPhone('');
            setActiveTab('menu');
        } else {
            alert('Error: ' + res.error);
        }
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    const filteredItems = menu.filter(item => {
        const itemName = (item.name || "").toLowerCase();
        const itemCat = (item.category || "").toLowerCase();
        const query = searchQuery.toLowerCase();

        const matchesCategory = category === 'All' || item.category === category;
        const matchesSearch = itemName.includes(query) || itemCat.includes(query);

        return matchesCategory && matchesSearch;
    });

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] md:h-[calc(100vh-120px)] md:flex-row gap-6 p-4 md:p-6 overflow-hidden bg-bg-dark">
            {/* Mobile Tab Toggle */}
            <div className="flex md:hidden glass-card p-1 gap-1 mb-2">
                <button onClick={() => setActiveTab('menu')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${activeTab === 'menu' ? 'bg-primary text-white shadow-lg' : 'text-text-muted hover:bg-white/5'}`}>
                    <LayoutGrid size={18} /> <span className="font-bold">Menu</span>
                </button>
                <button onClick={() => setActiveTab('cart')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all relative ${activeTab === 'cart' ? 'bg-primary text-white shadow-lg' : 'text-text-muted hover:bg-white/5'}`}>
                    <ShoppingBag size={18} /> <span className="font-bold">Cart</span>
                    {cart.length > 0 && <span className="absolute -top-1 -right-1 w-6 h-6 bg-secondary text-white text-[10px] flex items-center justify-center rounded-full border-2 border-bg-dark font-black">{cart.length}</span>}
                </button>
            </div>

            {/* Menu Area */}
            <div className={`${activeTab === 'menu' ? 'flex' : 'hidden md:flex'} flex-1 flex flex-col gap-4 overflow-hidden`}>
                {/* Mode Indicator */}
                {!isLoadingMenu && (
                    <div className={`px-4 py-1.5 rounded-full flex items-center gap-2 self-start text-[9px] font-black uppercase tracking-widest ${isUsingMock ? 'bg-warning/10 text-warning border border-warning/20' : 'bg-success/10 text-success border border-success/20'}`}>
                        {isUsingMock ? <AlertCircle size={10} /> : <Wifi size={10} />}
                        {isUsingMock ? 'Local Fallback Active' : 'Connected to Cloud'}
                    </div>
                )}

                {/* Search and Filters */}
                <div className="flex flex-col gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search dishes..."
                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-primary transition-all text-lg shadow-inner"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {categories.map(c => (
                            <button key={c} onClick={() => setCategory(c)} className={`px-6 py-2 rounded-xl whitespace-nowrap transition-all font-bold uppercase tracking-wider text-xs ${category === c ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'glass-card text-text-muted hover:bg-white/10'}`}>
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Items Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-20 md:pb-0 scrollbar-hide">
                    {isLoadingMenu && isUsingMock ? (
                        <div className="col-span-full h-64 flex flex-col items-center justify-center text-text-muted gap-4">
                            <Loader2 className="animate-spin text-primary" size={48} />
                            <p className="animate-pulse font-bold tracking-widest uppercase text-xs">Accessing Fukrey Cloud...</p>
                        </div>
                    ) : (filteredItems.length === 0 ? (
                        <div className="col-span-full h-64 flex flex-col items-center justify-center text-text-muted gap-4 glass-card border-dashed border-white/10">
                            <Search size={48} className="opacity-10" />
                            <p className="font-bold uppercase tracking-widest text-xs">No matching dishes found</p>
                        </div>
                    ) : (
                        filteredItems.map(item => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => addToCart(item)}
                                className="glass-card p-5 group cursor-pointer border border-white/5 hover:border-primary/40 hover:bg-white/[0.08] transition-all flex flex-col justify-between h-44 shadow-lg active:shadow-none"
                            >
                                <div className="space-y-2">
                                    <div className="flex justify-between items-start">
                                        <span className="text-[9px] text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase font-black tracking-widest">{item.category}</span>
                                    </div>
                                    <h3 className="font-black text-white text-lg md:text-xl leading-tight line-clamp-3 uppercase tracking-tighter">
                                        {item.name}
                                    </h3>
                                </div>
                                <div className="flex justify-between items-center bg-black/40 -mx-5 -mb-5 px-5 py-4 rounded-b-2xl mt-4 border-t border-white/5">
                                    <span className="text-xl font-black text-white tracking-tighter">₹{item.price}</span>
                                    <div className="bg-primary text-white p-2.5 rounded-xl shadow-lg ring-4 ring-primary/10 group-hover:scale-110 transition-transform">
                                        <Plus size={20} strokeWidth={4} />
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ))}
                </div>
            </div>

            {/* Cart Area */}
            <div className={`${activeTab === 'cart' ? 'flex' : 'hidden md:flex'} w-full md:w-[420px] flex flex-col glass-card overflow-hidden h-full shadow-2xl`}>
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                    <h2 className="text-xl font-black flex items-center gap-2 uppercase tracking-tight">
                        <ShoppingBag size={24} className="text-primary" />
                        Live Order
                    </h2>
                    <span className="bg-primary text-white text-[10px] px-2 py-1 rounded-lg font-black">{cart.length} ITEMS</span>
                </div>

                <div className="px-6 py-5 border-b border-white/5 space-y-3 bg-black/10">
                    <div className="relative group">
                        <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors" />
                        <input type="text" placeholder="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-primary transition-all font-medium" />
                    </div>
                    <div className="relative group">
                        <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors" />
                        <input type="tel" placeholder="Phone Number" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-primary transition-all font-medium" />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scrollbar-hide">
                    <AnimatePresence mode='popLayout'>
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-text-muted gap-4 opacity-50 py-10">
                                <Search size={64} className="opacity-5 stroke-1" />
                                <p className="font-bold text-sm tracking-widest uppercase">Cart is empty</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <motion.div key={item.id} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-black text-white text-sm truncate uppercase tracking-tight">{item.name}</p>
                                        <p className="text-xs text-primary font-black mt-0.5">₹{item.price}</p>
                                    </div>
                                    <div className="flex items-center gap-3 bg-black/60 rounded-xl p-1.5 border border-white/5">
                                        <button onClick={() => updateQty(item.id, -1)} className="p-1.5 hover:text-primary transition-colors text-text-muted hover:bg-white/5 rounded-lg"><Minus size={16} /></button>
                                        <span className="w-6 text-center text-sm font-black">{item.qty}</span>
                                        <button onClick={() => updateQty(item.id, 1)} className="p-1.5 hover:text-primary transition-colors text-text-muted hover:bg-white/5 rounded-lg"><Plus size={16} /></button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>

                <div className="p-6 bg-black/80 border-t border-white/10 space-y-4 shadow-2xl">
                    <div className="space-y-3">
                        <div className="flex justify-between text-text-muted font-bold text-[10px] tracking-widest uppercase">
                            <span>Subtotal</span>
                            <span className="text-white">₹{total.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-text-muted font-bold text-[10px] tracking-widest uppercase">
                            <span>GST (5.0%)</span>
                            <span className="text-white">₹{(total * 0.05).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-2xl font-black border-t border-white/10 pt-4">
                            <span className="gradient-text uppercase tracking-tighter">Grand Total</span>
                            <span className="text-primary font-black">₹{(total * 1.05).toLocaleString()}</span>
                        </div>
                    </div>

                    <button disabled={cart.length === 0 || isProcessing} onClick={handleCheckout} className={`btn-primary w-full py-5 text-xl font-black tracking-widest uppercase ${(cart.length === 0 || isProcessing) ? 'opacity-30 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-95 shadow-2xl shadow-primary/40'}`}>
                        {isProcessing ? <Loader2 size={24} className="animate-spin" /> : <div className="flex items-center gap-3"><CheckCircle2 size={24} strokeWidth={4} /> <span>Complete Sale</span></div>}
                    </button>
                </div>
            </div>
        </div>
    );
};
