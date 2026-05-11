import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getProducts, createProduct, getOverview } from '../../utils/api';
import { Plus, Package, CheckCircle2, AlertTriangle, Clock, X, Wheat, Send } from 'lucide-react';

const antimicrobials = ['Oxytetracycline','Tetracycline','Amoxicillin','Penicillin G','Enrofloxacin','Ciprofloxacin','Sulfadiazine','Sulfamethazine','Gentamicin','Streptomycin','Colistin','Tylosin','Erythromycin','Doxycycline','Neomycin','Trimethoprim'];
const animalTypes = ['cattle','buffalo','goat','sheep','poultry','pig','fish'];
const productTypes = ['milk','meat','eggs','poultry_meat','fish','honey'];
const regions = ['Punjab','Haryana','Rajasthan','Gujarat','Maharashtra','Karnataka','Tamil Nadu','Uttar Pradesh','Madhya Pradesh','West Bengal'];

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ animalType: 'cattle', productType: 'milk', antimicrobialUsed: 'Oxytetracycline', dosage: '', dateOfAdministration: '', withdrawalPeriod: 14, region: regions[0] });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [prodRes, overRes] = await Promise.all([getProducts(), getOverview()]);
      setProducts(prodRes.data.products);
      setStats(overRes.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createProduct(form);
      setShowForm(false);
      setForm({ animalType: 'cattle', productType: 'milk', antimicrobialUsed: 'Oxytetracycline', dosage: '', dateOfAdministration: '', withdrawalPeriod: 14, region: regions[0] });
      fetchData();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const set = (k, v) => setForm({ ...form, [k]: v });

  const statCards = [
    { label: 'My Products', value: products.length, icon: Package, color: 'from-blue-500 to-blue-600' },
    { label: 'Safe', value: products.filter(p => p.safetyStatus === 'safe').length, icon: CheckCircle2, color: 'from-green-500 to-green-600' },
    { label: 'Unsafe', value: products.filter(p => p.safetyStatus === 'unsafe').length, icon: AlertTriangle, color: 'from-red-500 to-red-600' },
    { label: 'Pending', value: products.filter(p => p.safetyStatus === 'pending').length, icon: Clock, color: 'from-yellow-500 to-yellow-600' }
  ];

  if (loading) return <div className="flex items-center justify-center h-96"><span className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user?.name} 👋</h1>
          <p className="text-slate-500 dark:text-slate-400">Farmer Dashboard — Manage your livestock products</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><Plus className="w-5 h-5" /> New Product</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
              <s.icon className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Products list */}
      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-bold">My Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                {['Product ID','Animal','Product','Antimicrobial','MRL Result','Threshold','Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {products.map(p => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3 font-mono font-semibold text-xs">{p.productId}</td>
                  <td className="px-4 py-3 capitalize">{p.animalType}</td>
                  <td className="px-4 py-3 capitalize">{p.productType?.replace('_', ' ')}</td>
                  <td className="px-4 py-3">{p.antimicrobialUsed}</td>
                  <td className="px-4 py-3">{p.labResultMRL !== null ? `${p.labResultMRL} µg/kg` : '—'}</td>
                  <td className="px-4 py-3">{p.safeMRLThreshold} µg/kg</td>
                  <td className="px-4 py-3">
                    {p.safetyStatus === 'safe' && <span className="safe-badge"><CheckCircle2 className="w-3.5 h-3.5" /> Safe</span>}
                    {p.safetyStatus === 'unsafe' && <span className="unsafe-badge"><AlertTriangle className="w-3.5 h-3.5" /> Blocked</span>}
                    {p.safetyStatus === 'pending' && <span className="pending-badge"><Clock className="w-3.5 h-3.5" /> Pending</span>}
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No products yet. Click "New Product" to add one.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Product Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2"><Wheat className="w-5 h-5 text-primary-500" /> Register New Product</h2>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold mb-1">Animal Type</label><select value={form.animalType} onChange={e => set('animalType', e.target.value)} className="input-field">{animalTypes.map(a => <option key={a} value={a}>{a}</option>)}</select></div>
                <div><label className="block text-sm font-semibold mb-1">Product Type</label><select value={form.productType} onChange={e => set('productType', e.target.value)} className="input-field">{productTypes.map(p => <option key={p} value={p}>{p.replace('_',' ')}</option>)}</select></div>
              </div>
              <div><label className="block text-sm font-semibold mb-1">Antimicrobial Used</label><select value={form.antimicrobialUsed} onChange={e => set('antimicrobialUsed', e.target.value)} className="input-field">{antimicrobials.map(a => <option key={a} value={a}>{a}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold mb-1">Dosage</label><input type="text" required value={form.dosage} onChange={e => set('dosage', e.target.value)} className="input-field" placeholder="e.g. 5.0 mg/kg" /></div>
                <div><label className="block text-sm font-semibold mb-1">Withdrawal (days)</label><input type="number" required value={form.withdrawalPeriod} onChange={e => set('withdrawalPeriod', e.target.value)} className="input-field" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold mb-1">Date of Administration</label><input type="date" required value={form.dateOfAdministration} onChange={e => set('dateOfAdministration', e.target.value)} className="input-field" /></div>
                <div><label className="block text-sm font-semibold mb-1">Region</label><select value={form.region} onChange={e => set('region', e.target.value)} className="input-field">{regions.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
              </div>
              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2"><Send className="w-5 h-5" /> Submit Product</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
