import { useState, useEffect } from 'react';
import { getOverview, getAdminUsers, getAdminStats, getProducts } from '../../utils/api';
import { Users, Package, CheckCircle2, AlertTriangle, Activity, Shield, TrendingUp, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [overRes, usersRes, adminRes] = await Promise.all([getOverview(), getAdminUsers(), getAdminStats()]);
        setStats(overRes.data);
        setUsers(usersRes.data);
        setRecentProducts(adminRes.data.recentProducts || []);
      } catch (e) { console.error(e); }
      setLoading(false);
    })();
  }, []);

  const roleColors = { farmer: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', lab: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', authority: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' };

  if (loading) return <div className="flex items-center justify-center h-96"><span className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" /></div>;

  const cards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'from-blue-500 to-blue-600' },
    { label: 'Safe Products', value: stats.safeProducts, icon: CheckCircle2, color: 'from-green-500 to-green-600' },
    { label: 'Unsafe Products', value: stats.unsafeProducts, icon: AlertTriangle, color: 'from-red-500 to-red-600' },
    { label: 'Compliance Rate', value: `${stats.complianceRate}%`, icon: TrendingUp, color: 'from-purple-500 to-purple-600' },
    { label: 'Total Farmers', value: stats.totalFarmers, icon: Users, color: 'from-orange-500 to-orange-600' },
    { label: 'Total Labs', value: stats.totalLabs, icon: Activity, color: 'from-cyan-500 to-cyan-600' },
    { label: 'Pending Tests', value: stats.pendingProducts, icon: BarChart3, color: 'from-yellow-500 to-yellow-600' },
    { label: 'Active Alerts', value: stats.activeAlerts, icon: Shield, color: 'from-pink-500 to-pink-600' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard ⚙️</h1>
          <p className="text-slate-500 dark:text-slate-400">Complete system overview and management</p>
        </div>
        <Link to="/analytics" className="btn-primary flex items-center gap-2"><BarChart3 className="w-5 h-5" /> Analytics</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((s, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}><s.icon className="w-6 h-6 text-white" /></div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Users Table */}
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="font-bold">Registered Users ({users.length})</h2>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0">
                <tr>{['Name','Email','Role','Region'].map(h => <th key={h} className="px-4 py-2 text-left font-semibold text-slate-600 dark:text-slate-300">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-2 font-medium">{u.name}</td>
                    <td className="px-4 py-2 text-xs">{u.email}</td>
                    <td className="px-4 py-2"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${roleColors[u.role]}`}>{u.role}</span></td>
                    <td className="px-4 py-2 text-xs">{u.region || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Products */}
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="font-bold">Recent Products</h2>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0">
                <tr>{['ID','Farmer','Product','Status'].map(h => <th key={h} className="px-4 py-2 text-left font-semibold text-slate-600 dark:text-slate-300">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {recentProducts.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-2 font-mono text-xs font-semibold">{p.productId}</td>
                    <td className="px-4 py-2">{p.farmerName}</td>
                    <td className="px-4 py-2 capitalize">{p.productType?.replace('_',' ')}</td>
                    <td className="px-4 py-2">
                      {p.safetyStatus === 'safe' && <span className="safe-badge text-xs"><CheckCircle2 className="w-3 h-3" /> Safe</span>}
                      {p.safetyStatus === 'unsafe' && <span className="unsafe-badge text-xs"><AlertTriangle className="w-3 h-3" /> Blocked</span>}
                      {p.safetyStatus === 'pending' && <span className="pending-badge text-xs">Pending</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
