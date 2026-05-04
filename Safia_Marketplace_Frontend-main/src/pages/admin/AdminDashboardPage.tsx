import { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  Package,
  FolderTree,
  Truck,
  Image,
  TrendingUp,
  ShoppingCart,
  Users,
  DollarSign
} from 'lucide-react';

interface DashboardStats {
  total_products: number;
  total_categories: number;
  total_suppliers: number;
  total_banners: number;
  total_orders?: number;
  total_revenue?: number;
}

export default function AdminDashboardPage() {
  const { adminUser, isSuperAdmin, isMarketplaceAdmin } = useAdminAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const token = localStorage.getItem('admin_token');

      const response = await fetch(`${API_BASE_URL}/api/v1/admin/analytics/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Total Products',
      value: stats?.total_products ?? 0,
      icon: <Package className="w-6 h-6" />,
      color: 'bg-blue-500',
      show: true
    },
    {
      label: 'Categories',
      value: stats?.total_categories ?? 0,
      icon: <FolderTree className="w-6 h-6" />,
      color: 'bg-green-500',
      show: true
    },
    {
      label: 'Suppliers',
      value: stats?.total_suppliers ?? 0,
      icon: <Truck className="w-6 h-6" />,
      color: 'bg-purple-500',
      show: true
    },
    {
      label: 'Banners',
      value: stats?.total_banners ?? 0,
      icon: <Image className="w-6 h-6" />,
      color: 'bg-orange-500',
      show: isSuperAdmin || isMarketplaceAdmin
    }
  ];

  return (
    <AdminLayout currentPage="dashboard">
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-1">
            Welcome back, {adminUser?.full_name || adminUser?.email.split('@')[0]}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards
            .filter(card => card.show)
            .map((card, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">{card.label}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {isLoading ? '...' : card.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center text-white`}>
                    {card.icon}
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {(isSuperAdmin || isMarketplaceAdmin) && (
              <>
                <button
                  onClick={() => window.location.href = '/admin/products'}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <Package className="w-8 h-8 text-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Manage Products</span>
                </button>
                <button
                  onClick={() => window.location.href = '/admin/categories'}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-green-500 hover:bg-green-50 transition-colors"
                >
                  <FolderTree className="w-8 h-8 text-green-500" />
                  <span className="text-sm font-medium text-slate-700">Manage Categories</span>
                </button>
                <button
                  onClick={() => window.location.href = '/admin/banners'}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-orange-500 hover:bg-orange-50 transition-colors"
                >
                  <Image className="w-8 h-8 text-orange-500" />
                  <span className="text-sm font-medium text-slate-700">Manage Banners</span>
                </button>
              </>
            )}
            <button
              onClick={() => window.location.href = '/admin/suppliers'}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <Truck className="w-8 h-8 text-purple-500" />
              <span className="text-sm font-medium text-slate-700">Manage Suppliers</span>
            </button>
            {isSuperAdmin && (
              <button
                onClick={() => window.location.href = '/admin/users'}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-colors"
              >
                <Users className="w-8 h-8 text-red-500" />
                <span className="text-sm font-medium text-slate-700">Manage Users</span>
              </button>
            )}
          </div>
        </div>

        {/* Role Info */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
          <h2 className="text-lg font-semibold mb-2">Your Access Level</h2>
          <p className="text-blue-100 mb-4">
            {isSuperAdmin && 'As a Super Admin, you have full access to all features including user management.'}
            {isMarketplaceAdmin && 'As a Marketplace Admin, you can manage products, categories, banners, and services.'}
            {!isSuperAdmin && !isMarketplaceAdmin && 'As a Supplier Admin, you can manage products in the suppliers section.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {isSuperAdmin && (
              <>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">User Management</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Products</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Categories</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Banners</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Services</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Suppliers</span>
              </>
            )}
            {isMarketplaceAdmin && (
              <>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Products</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Categories</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Banners</span>
                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Services</span>
              </>
            )}
            {!isSuperAdmin && !isMarketplaceAdmin && (
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm">Supplier Products</span>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
