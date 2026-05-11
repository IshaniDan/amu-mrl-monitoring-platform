import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useState, useEffect } from 'react';
import { getAlerts } from '../../utils/api';
import { Menu, X, Sun, Moon, Bell, LogOut, Shield, User, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      getAlerts({ unreadOnly: 'true' }).then(r => setAlertCount(r.data.unreadCount)).catch(() => {});
    }
  }, [isAuthenticated, location]);

  const handleLogout = () => { logout(); navigate('/'); };

  const roleColors = { farmer: 'text-green-500', lab: 'text-blue-500', authority: 'text-purple-500', admin: 'text-red-500' };
  const roleLabels = { farmer: 'Farmer', lab: 'Laboratory', authority: 'Authority', admin: 'Admin' };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/50 transition-shadow">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">AMU-MRL</span>
              <span className="block text-[10px] text-slate-500 dark:text-slate-400 -mt-1 font-medium">Monitoring Platform</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {!isAuthenticated ? (
              <>
                <NavLink to="/" current={location.pathname}>Home</NavLink>
                <NavLink to="/login" current={location.pathname}>Login</NavLink>
                <NavLink to="/register" current={location.pathname}>Register</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/dashboard" current={location.pathname}>Dashboard</NavLink>
                <NavLink to="/products" current={location.pathname}>Products</NavLink>
                <NavLink to="/analytics" current={location.pathname}>Analytics</NavLink>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Toggle theme">
              {dark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>

            {isAuthenticated && (
              <>
                <Link to="/alerts" className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <Bell className="w-5 h-5" />
                  {alertCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-bounce-slow">{alertCount}</span>
                  )}
                </Link>

                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <span className="hidden lg:block text-sm font-medium">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown className="w-4 h-4 hidden lg:block" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 glass-card p-2 animate-fade-in" onMouseLeave={() => setProfileOpen(false)}>
                      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700 mb-1">
                        <p className="font-semibold text-sm">{user?.name}</p>
                        <p className={`text-xs font-medium ${roleColors[user?.role]}`}>{roleLabels[user?.role]}</p>
                      </div>
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg transition-colors">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 animate-fade-in">
            {!isAuthenticated ? (
              <div className="flex flex-col gap-1">
                <MobileNavLink to="/" onClick={() => setMobileOpen(false)}>Home</MobileNavLink>
                <MobileNavLink to="/login" onClick={() => setMobileOpen(false)}>Login</MobileNavLink>
                <MobileNavLink to="/register" onClick={() => setMobileOpen(false)}>Register</MobileNavLink>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <MobileNavLink to="/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</MobileNavLink>
                <MobileNavLink to="/products" onClick={() => setMobileOpen(false)}>Products</MobileNavLink>
                <MobileNavLink to="/analytics" onClick={() => setMobileOpen(false)}>Analytics</MobileNavLink>
                <MobileNavLink to="/alerts" onClick={() => setMobileOpen(false)}>Alerts</MobileNavLink>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({ to, current, children }) {
  const active = current === to;
  return (
    <Link to={to} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${active ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
      {children}
    </Link>
  );
}

function MobileNavLink({ to, onClick, children }) {
  return <Link to={to} onClick={onClick} className="px-4 py-3 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">{children}</Link>;
}
