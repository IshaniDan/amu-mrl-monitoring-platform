import { useState, useEffect } from 'react';
import { getOverview, getAmuTrends, getByRegion, getByAntimicrobial, getByProductType, getRiskIndicators } from '../utils/api';
import { BarChart3, TrendingUp, AlertTriangle, MapPin, Pill, PieChart, Activity } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function Analytics() {
  const [overview, setOverview] = useState({});
  const [trends, setTrends] = useState([]);
  const [regions, setRegions] = useState([]);
  const [antimicrobials, setAntimicrobials] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [riskData, setRiskData] = useState({ highRiskFarmers: [], highRiskRegions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [o, t, r, a, pt, ri] = await Promise.all([
          getOverview(), getAmuTrends(), getByRegion(), getByAntimicrobial(), getByProductType(), getRiskIndicators()
        ]);
        setOverview(o.data); setTrends(t.data); setRegions(r.data); setAntimicrobials(a.data); setProductTypes(pt.data); setRiskData(ri.data);
      } catch (e) { console.error(e); }
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-96"><span className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, font: { family: 'Inter', size: 12 } } } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(0,0,0,0.05)' }, beginAtZero: true } } };
  const pieOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, font: { family: 'Inter', size: 12 } } } } };

  const trendData = {
    labels: trends.map(t => t.month),
    datasets: [
      { label: 'Safe', data: trends.map(t => t.safe), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)', fill: true, tension: 0.4 },
      { label: 'Unsafe', data: trends.map(t => t.unsafe), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', fill: true, tension: 0.4 },
      { label: 'Pending', data: trends.map(t => t.pending), borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', fill: true, tension: 0.4 }
    ]
  };

  const regionData = {
    labels: regions.map(r => r._id),
    datasets: [
      { label: 'Safe', data: regions.map(r => r.safe), backgroundColor: 'rgba(16,185,129,0.8)' },
      { label: 'Unsafe', data: regions.map(r => r.unsafe), backgroundColor: 'rgba(239,68,68,0.8)' }
    ]
  };

  const complianceData = {
    labels: ['Safe', 'Unsafe', 'Pending'],
    datasets: [{
      data: [overview.safeProducts || 0, overview.unsafeProducts || 0, overview.pendingProducts || 0],
      backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
      borderWidth: 0
    }]
  };

  const antimicrobialData = {
    labels: antimicrobials.slice(0, 10).map(a => a._id?.substring(0, 12)),
    datasets: [
      { label: 'Total Usage', data: antimicrobials.slice(0, 10).map(a => a.total), backgroundColor: 'rgba(59,130,246,0.8)' },
      { label: 'Violations', data: antimicrobials.slice(0, 10).map(a => a.violations), backgroundColor: 'rgba(239,68,68,0.8)' }
    ]
  };

  const productTypeData = {
    labels: productTypes.map(p => p._id?.replace('_', ' ')),
    datasets: [{
      data: productTypes.map(p => p.total),
      backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
      borderWidth: 0
    }]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="w-7 h-7 text-primary-500" /> Analytics & Intelligence</h1>
        <p className="text-slate-500 dark:text-slate-400">AMU trends, compliance rates, and risk indicators</p>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Compliance Rate', value: `${overview.complianceRate}%`, icon: TrendingUp, color: 'from-green-500 to-green-600', desc: 'Products meeting MRL' },
          { label: 'Total Monitored', value: overview.totalProducts, icon: BarChart3, color: 'from-blue-500 to-blue-600', desc: 'Livestock products' },
          { label: 'Active Alerts', value: overview.activeAlerts, icon: AlertTriangle, color: 'from-red-500 to-red-600', desc: 'Unresolved warnings' },
          { label: 'Registered Farms', value: overview.totalFarmers, icon: Activity, color: 'from-purple-500 to-purple-600', desc: 'Active farmers' }
        ].map((s, i) => (
          <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}><s.icon className="w-6 h-6 text-white" /></div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="text-xs text-slate-400">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary-500" /> AMU Safety Trends</h3>
          <div className="h-72"><Line data={trendData} options={chartOpts} /></div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><PieChart className="w-5 h-5 text-primary-500" /> Overall Compliance</h3>
          <div className="h-72"><Doughnut data={complianceData} options={pieOpts} /></div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary-500" /> Safety by Region</h3>
          <div className="h-72"><Bar data={regionData} options={chartOpts} /></div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Pill className="w-5 h-5 text-primary-500" /> Antimicrobial Violations</h3>
          <div className="h-72"><Bar data={antimicrobialData} options={chartOpts} /></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Products by Type</h3>
          <div className="h-64"><Pie data={productTypeData} options={pieOpts} /></div>
        </div>

        {/* Risk Indicators */}
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-500" /> High-Risk Farmers</h3>
          <div className="space-y-3">
            {riskData.highRiskFarmers.length > 0 ? riskData.highRiskFarmers.map((f, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-xl">
                <div><p className="font-semibold text-sm">{f._id}</p><p className="text-xs text-slate-500">{f.region}</p></div>
                <span className="unsafe-badge text-xs">{f.violations} violations</span>
              </div>
            )) : <p className="text-sm text-slate-400 text-center py-8">No high-risk farmers</p>}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-red-500" /> High-Risk Regions</h3>
          <div className="space-y-3">
            {riskData.highRiskRegions.length > 0 ? riskData.highRiskRegions.map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-xl">
                <div><p className="font-semibold text-sm">{r._id}</p><p className="text-xs text-slate-500">{r.total} products</p></div>
                <span className="unsafe-badge text-xs">{Math.round(r.violationRate * 100)}% violation</span>
              </div>
            )) : <p className="text-sm text-slate-400 text-center py-8">No high-risk regions</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
