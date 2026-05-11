import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getProducts, submitLabResult } from '../../utils/api';
import { FlaskConical, CheckCircle2, AlertTriangle, Clock, X, Send, Search } from 'lucide-react';

export default function LabDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [labForm, setLabForm] = useState({ labResultMRL: '', notes: '' });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await getProducts({ limit: 100 });
      setProducts(data.products);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSubmitResult = async (e) => {
    e.preventDefault();
    try {
      const { data } = await submitLabResult(selected._id, { labResultMRL: parseFloat(labForm.labResultMRL), notes: labForm.notes });
      alert(data.validation.message);
      setSelected(null);
      setLabForm({ labResultMRL: '', notes: '' });
      fetchProducts();
    } catch (err) { alert(err.response?.data?.message || 'Error submitting result'); }
  };

  const filtered = products.filter(p => {
    if (filter === 'pending') return p.safetyStatus === 'pending';
    if (filter === 'tested') return p.safetyStatus !== 'pending';
    return true;
  }).filter(p => !search || p.productId.toLowerCase().includes(search.toLowerCase()) || p.farmerName.toLowerCase().includes(search.toLowerCase()));

  const pendingCount = products.filter(p => p.safetyStatus === 'pending').length;
  const testedCount = products.filter(p => p.safetyStatus !== 'pending').length;

  if (loading) return <div className="flex items-center justify-center h-96"><span className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Laboratory Dashboard 🔬</h1>
        <p className="text-slate-500 dark:text-slate-400">Welcome, {user?.name} — Submit residue test results</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'All Products', value: products.length, color: 'from-blue-500 to-blue-600', icon: FlaskConical },
          { label: 'Awaiting Test', value: pendingCount, color: 'from-yellow-500 to-yellow-600', icon: Clock },
          { label: 'Tested', value: testedCount, color: 'from-green-500 to-green-600', icon: CheckCircle2 }
        ].map((s, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}><s.icon className="w-6 h-6 text-white" /></div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-2">
            {['all','pending','tested'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                {f === 'all' ? 'All' : f === 'pending' ? `Pending (${pendingCount})` : `Tested (${testedCount})`}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="input-field pl-10 py-2 w-56" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>{['Product ID','Farmer','Animal','Product','Antimicrobial','MRL Threshold','Result','Status','Action'].map(h => <th key={h} className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filtered.map(p => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{p.productId}</td>
                  <td className="px-4 py-3">{p.farmerName}</td>
                  <td className="px-4 py-3 capitalize">{p.animalType}</td>
                  <td className="px-4 py-3 capitalize">{p.productType?.replace('_',' ')}</td>
                  <td className="px-4 py-3">{p.antimicrobialUsed}</td>
                  <td className="px-4 py-3">{p.safeMRLThreshold} µg/kg</td>
                  <td className="px-4 py-3">{p.labResultMRL !== null ? `${p.labResultMRL} µg/kg` : '—'}</td>
                  <td className="px-4 py-3">
                    {p.safetyStatus === 'safe' && <span className="safe-badge"><CheckCircle2 className="w-3.5 h-3.5" /> Safe</span>}
                    {p.safetyStatus === 'unsafe' && <span className="unsafe-badge"><AlertTriangle className="w-3.5 h-3.5" /> Blocked</span>}
                    {p.safetyStatus === 'pending' && <span className="pending-badge"><Clock className="w-3.5 h-3.5" /> Pending</span>}
                  </td>
                  <td className="px-4 py-3">
                    {p.safetyStatus === 'pending' && (
                      <button onClick={() => setSelected(p)} className="px-3 py-1.5 bg-secondary-100 dark:bg-secondary-900/30 text-secondary-600 rounded-lg text-xs font-semibold hover:bg-secondary-200 transition-colors">Submit Result</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Lab Result Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2"><FlaskConical className="w-5 h-5 text-blue-500" /> Submit Lab Result</h2>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 mb-6 text-sm space-y-1">
              <p><span className="font-semibold">Product:</span> {selected.productId}</p>
              <p><span className="font-semibold">Farmer:</span> {selected.farmerName}</p>
              <p><span className="font-semibold">Antimicrobial:</span> {selected.antimicrobialUsed}</p>
              <p><span className="font-semibold">Safe MRL Threshold:</span> <span className="text-primary-600 font-bold">{selected.safeMRLThreshold} µg/kg</span></p>
            </div>
            <form onSubmit={handleSubmitResult} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Residue Level (µg/kg)</label>
                <input type="number" step="0.01" required value={labForm.labResultMRL} onChange={e => setLabForm({...labForm, labResultMRL: e.target.value})} className="input-field" placeholder="Enter residue value" />
                {labForm.labResultMRL && (
                  <p className={`mt-1 text-xs font-semibold ${parseFloat(labForm.labResultMRL) <= selected.safeMRLThreshold ? 'text-green-600' : 'text-red-600'}`}>
                    {parseFloat(labForm.labResultMRL) <= selected.safeMRLThreshold ? '✓ Within safe MRL limit' : '✗ EXCEEDS safe MRL limit — product will be BLOCKED'}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Notes</label>
                <textarea value={labForm.notes} onChange={e => setLabForm({...labForm, notes: e.target.value})} className="input-field" rows={3} placeholder="Optional notes" />
              </div>
              <button type="submit" className="btn-secondary w-full flex items-center justify-center gap-2"><Send className="w-5 h-5" /> Submit Result</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
