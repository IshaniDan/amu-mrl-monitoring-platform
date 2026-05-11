import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getProducts, verifyProduct, getOverview } from '../../utils/api';
import { Shield, CheckCircle2, AlertTriangle, Clock, Eye, Search, ShieldCheck, ShieldAlert } from 'lucide-react';

export default function AuthorityDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [prodRes, overRes] = await Promise.all([getProducts({ limit: 100 }), getOverview()]);
      setProducts(prodRes.data.products);
      setStats(overRes.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleVerify = async (id) => {
    try {
      await verifyProduct(id);
      fetchData();
      setDetail(null);
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const filtered = products.filter(p => {
    if (filter === 'safe') return p.safetyStatus === 'safe';
    if (filter === 'unsafe') return p.safetyStatus === 'unsafe';
    if (filter === 'pending') return p.safetyStatus === 'pending';
    return true;
  }).filter(p => !search || p.productId.toLowerCase().includes(search.toLowerCase()) || p.farmerName.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="flex items-center justify-center h-96"><span className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Authority Dashboard 🛡️</h1>
        <p className="text-slate-500 dark:text-slate-400">Welcome, {user?.name} — Review and verify product safety</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Products', value: stats.totalProducts || 0, icon: Shield, color: 'from-purple-500 to-purple-600' },
          { label: 'Safe for Market', value: stats.safeProducts || 0, icon: CheckCircle2, color: 'from-green-500 to-green-600' },
          { label: 'Blocked', value: stats.unsafeProducts || 0, icon: AlertTriangle, color: 'from-red-500 to-red-600' },
          { label: 'Compliance Rate', value: `${stats.complianceRate || 0}%`, icon: ShieldCheck, color: 'from-blue-500 to-blue-600' }
        ].map((s, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}><s.icon className="w-6 h-6 text-white" /></div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Unsafe products warning banner */}
      {(stats.unsafeProducts || 0) > 0 && (
        <div className="mb-6 p-4 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-2xl flex items-center gap-3 animate-fade-in">
          <ShieldAlert className="w-8 h-8 text-danger-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-danger-700 dark:text-danger-400">{stats.unsafeProducts} Unsafe Products Detected</p>
            <p className="text-sm text-danger-600 dark:text-danger-300">These products are BLOCKED from entering the market. Immediate review recommended.</p>
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-2">
            {['all','safe','unsafe','pending'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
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
              <tr>{['Product ID','Farmer','Region','Antimicrobial','MRL Result','Threshold','Safety %','Status','Actions'].map(h => <th key={h} className="px-4 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filtered.map(p => (
                <tr key={p._id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${p.safetyStatus === 'unsafe' ? 'bg-red-50/50 dark:bg-red-900/10' : ''}`}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{p.productId}</td>
                  <td className="px-4 py-3">{p.farmerName}</td>
                  <td className="px-4 py-3">{p.region}</td>
                  <td className="px-4 py-3">{p.antimicrobialUsed}</td>
                  <td className="px-4 py-3">{p.labResultMRL !== null ? `${p.labResultMRL} µg/kg` : '—'}</td>
                  <td className="px-4 py-3">{p.safeMRLThreshold} µg/kg</td>
                  <td className="px-4 py-3">
                    {p.safetyPercentage !== null ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${p.safetyStatus === 'safe' ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${Math.min(p.safetyPercentage, 100)}%` }} />
                        </div>
                        <span className="text-xs font-semibold">{p.safetyPercentage}%</span>
                      </div>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {p.safetyStatus === 'safe' && <span className="safe-badge"><CheckCircle2 className="w-3.5 h-3.5" /> Safe</span>}
                    {p.safetyStatus === 'unsafe' && <span className="unsafe-badge"><AlertTriangle className="w-3.5 h-3.5" /> Blocked</span>}
                    {p.safetyStatus === 'pending' && <span className="pending-badge"><Clock className="w-3.5 h-3.5" /> Pending</span>}
                  </td>
                  <td className="px-4 py-3 flex gap-1">
                    <button onClick={() => setDetail(p)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700" title="View details"><Eye className="w-4 h-4" /></button>
                    {p.safetyStatus !== 'pending' && !p.verifiedBy && (
                      <button onClick={() => handleVerify(p._id)} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg text-xs font-semibold hover:bg-purple-200">Verify</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setDetail(null)}>
          <div className="glass-card w-full max-w-lg p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{detail.productId}</h2>
              <span className={detail.safetyStatus === 'safe' ? 'safe-badge' : detail.safetyStatus === 'unsafe' ? 'unsafe-badge' : 'pending-badge'}>
                {detail.safetyStatus === 'safe' ? '✓ SAFE FOR MARKET' : detail.safetyStatus === 'unsafe' ? '✗ BLOCKED / UNSAFE' : '⏳ PENDING'}
              </span>
            </div>
            <div className="space-y-2 text-sm">
              {Object.entries({ Farmer: detail.farmerName, Animal: detail.animalType, Product: detail.productType, Antimicrobial: detail.antimicrobialUsed, Dosage: detail.dosage, Region: detail.region, 'Lab Result': detail.labResultMRL !== null ? `${detail.labResultMRL} µg/kg` : 'Pending', 'Safe MRL': `${detail.safeMRLThreshold} µg/kg`, 'Safety %': detail.safetyPercentage !== null ? `${detail.safetyPercentage}%` : 'N/A' }).map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700"><span className="font-semibold text-slate-500">{k}</span><span className="font-medium">{v}</span></div>
              ))}
            </div>
            <button onClick={() => setDetail(null)} className="mt-4 btn-outline w-full">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
