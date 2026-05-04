import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import {
  Package,
  FolderTree,
  Image,
  Briefcase,
  Users,
  ShoppingCart,
  TrendingUp
} from 'lucide-react';

interface DashboardStats {
  products: { total: number; active: number; featured: number; inactive: number };
  categories: { total: number; active: number; inactive: number };
  banners: { total: number; active: number; inactive: number };
  services: { total: number; active: number; inactive: number };
  suppliers: { total: number; verified: number; active: number; pending_verification: number };
  users: { total: number; admins: number; suppliers: number; regular: number };
  orders: { total: number; pending: number; total_revenue: number };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await api.analytics.dashboard();
      setStats(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Products',
      value: stats?.products.total || 0,
      subtitle: `${stats?.products.active || 0} active, ${stats?.products.featured || 0} featured`,
      icon: Package,
      color: 'bg-blue-500'
    },
    {
      title: 'Categories',
      value: stats?.categories.total || 0,
      subtitle: `${stats?.categories.active || 0} active`,
      icon: FolderTree,
      color: 'bg-green-500'
    },
    {
      title: 'Banners',
      value: stats?.banners.total || 0,
      subtitle: `${stats?.banners.active || 0} active`,
      icon: Image,
      color: 'bg-purple-500'
    },
    {
      title: 'Services',
      value: stats?.services.total || 0,
      subtitle: `${stats?.services.active || 0} active`,
      icon: Briefcase,
      color: 'bg-orange-500'
    },
    {
      title: 'Suppliers',
      value: stats?.suppliers.total || 0,
      subtitle: `${stats?.suppliers.verified || 0} verified`,
      icon: Users,
      color: 'bg-indigo-500'
    },
    {
      title: 'Total Orders',
      value: stats?.orders.total || 0,
      subtitle: `${stats?.orders.pending || 0} pending`,
      icon: ShoppingCart,
      color: 'bg-pink-500'
    },
    {
      title: 'Total Users',
      value: stats?.users.total || 0,
      subtitle: `${stats?.users.admins || 0} admins, ${stats?.users.suppliers || 0} suppliers`,
      icon: Users,
      color: 'bg-teal-500'
    },
    {
      title: 'Total Revenue',
      value: `${(stats?.orders.total_revenue || 0).toLocaleString()} UZS`,
      subtitle: 'All time revenue',
      icon: TrendingUp,
      color: 'bg-emerald-500'
    }
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to Codestore Marketplace Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                <p className="text-xs text-gray-400 mt-1">{card.subtitle}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <a
            href="/products"
            className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition"
          >
            <Package className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-blue-900">Add Product</span>
          </a>
          <a
            href="/categories"
            className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition"
          >
            <FolderTree className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-green-900">Add Category</span>
          </a>
          <a
            href="/banners"
            className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition"
          >
            <Image className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-purple-900">Add Banner</span>
          </a>
          <a
            href="/suppliers"
            className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition"
          >
            <Users className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-orange-900">Add Supplier</span>
          </a>
        </div>
      </div>
    </div>
  );
}
