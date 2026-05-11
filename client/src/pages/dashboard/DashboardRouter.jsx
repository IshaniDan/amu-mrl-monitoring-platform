import { useAuth } from '../../context/AuthContext';
import FarmerDashboard from './FarmerDashboard';
import LabDashboard from './LabDashboard';
import AuthorityDashboard from './AuthorityDashboard';
import AdminDashboard from './AdminDashboard';

export default function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return null;
  switch (user.role) {
    case 'farmer': return <FarmerDashboard />;
    case 'lab': return <LabDashboard />;
    case 'authority': return <AuthorityDashboard />;
    case 'admin': return <AdminDashboard />;
    default: return <FarmerDashboard />;
  }
}
