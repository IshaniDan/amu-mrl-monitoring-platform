import { useState, useEffect } from 'react';
import { getAlerts, markAlertRead, markAllAlertsRead } from '../utils/api';
import { Bell, AlertTriangle, CheckCircle2, Clock, ShieldAlert, Check, CheckCheck } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchAlerts(); }, []);

  const fetchAlerts = async () => {
    try {
      const { data } = await getAlerts();
      setAlerts(data.alerts);
      setUnreadCount(data.unreadCount);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleRead = async (id) => {
    try { await markAlertRead(id); fetchAlerts(); } catch (e) { console.error(e); }
  };

  const handleReadAll = async () => {
    try { await markAllAlertsRead(); fetchAlerts(); } catch (e) { console.error(e); }
  };

  const filtered = alerts.filter(a => {
    if (filter === 'unread') return !a.isRead;
    if (filter === 'critical') return a.severity === 'critical';
    return true;
  });

  const severityColors = {
    critical: 'border-red-500 bg-red-50 dark:bg-red-900/10',
    high: 'border-orange-500 bg-orange-50 dark:bg-orange-900/10',
    medium: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10',
    low: 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
  };

  const severityIcons = {
    critical: <ShieldAlert className="w-5 h-5 text-red-500" />,
    high: <AlertTriangle className="w-5 h-5 text-orange-500" />,
    medium: <Bell className="w-5 h-5 text-yellow-500" />,
    low: <CheckCircle2 className="w-5 h-5 text-blue-500" />
  };

  if (loading) return <div className="flex items-center justify-center h-96"><span className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="w-7 h-7 text-primary-500" /> Alerts & Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400">{unreadCount} unread alert{unreadCount !== 1 ? 's' : ''}</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleReadAll} className="btn-outline flex items-center gap-2 text-sm"><CheckCheck className="w-4 h-4" /> Mark All Read</button>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        {['all', 'unread', 'critical'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)} {f === 'unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((alert, i) => (
          <div key={alert._id} className={`glass-card p-4 border-l-4 ${severityColors[alert.severity]} ${!alert.isRead ? 'ring-1 ring-primary-200 dark:ring-primary-800' : 'opacity-75'} animate-slide-up`}
            style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start gap-3">
              {severityIcons[alert.severity]}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase text-slate-500">{alert.type?.replace('_', ' ')}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${alert.severity === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : alert.severity === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>{alert.severity}</span>
                  {!alert.isRead && <span className="w-2 h-2 bg-primary-500 rounded-full" />}
                </div>
                <p className="text-sm font-medium leading-relaxed">{alert.message}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                  <span>{new Date(alert.createdAt).toLocaleString()}</span>
                  {alert.region && <span>📍 {alert.region}</span>}
                </div>
              </div>
              {!alert.isRead && (
                <button onClick={() => handleRead(alert._id)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex-shrink-0" title="Mark as read">
                  <Check className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No alerts to display</p>
          </div>
        )}
      </div>
    </div>
  );
}
