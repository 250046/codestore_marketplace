import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Breadcrumb from '../components/Breadcrumb';
import LoadingState from '../components/LoadingState';
import { useAuth } from '../contexts/AuthContext';
import { api, getImageUrl } from '../lib/api';
import { User, Package, LogOut, Mail, Calendar } from 'lucide-react';

export default function AccountPage() {
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const profilePictureUrl = user?.profile_picture ? getImageUrl(user.profile_picture) : '';
  const displayName = user?.full_name || user?.email?.split('@')[0] || 'User';

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    loadOrders();
  }, [isAuthenticated, authLoading]);

  async function loadOrders() {
    try {
      const ordersData = await api.orders.getAll();
      setOrders(ordersData);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || !user || loading) {
    return (
      <Layout>
        <LoadingState message="Loading account..." fullScreen />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <Breadcrumb items={[{ label: 'My Account' }]} />

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              {profilePictureUrl ? (
                <img
                  src={profilePictureUrl}
                  alt={displayName}
                  className="w-20 h-20 rounded-full"
                />
              ) : (
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                  <User size={40} className="text-blue-600" />
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {displayName}
                </h1>
                <div className="flex items-center space-x-2 mt-2">
                  <Mail size={16} className="text-gray-500" />
                  <p className="text-gray-600">{user.email}</p>
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <Package className="text-blue-600 mb-3" size={32} />
            <h3 className="font-bold text-2xl text-gray-900">{orders.length}</h3>
            <p className="text-gray-600">Total Orders</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <Calendar className="text-green-600 mb-3" size={32} />
            <h3 className="font-bold text-2xl text-gray-900">
              {orders.filter((o: any) => o.status === 'pending').length}
            </h3>
            <p className="text-gray-600">Pending Orders</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <Package className="text-purple-600 mb-3" size={32} />
            <h3 className="font-bold text-2xl text-gray-900">
              {orders.filter((o: any) => o.status === 'delivered').length}
            </h3>
            <p className="text-gray-600">Completed Orders</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Orders</h2>

          {orders.length === 0 ? (
            <div className="text-center py-12">
              <Package size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No orders yet</p>
              <a
                href="/catalog"
                className="inline-block mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Start Shopping
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order: any) => (
                <div
                  key={order.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">Order #{order.id}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">
                        {(order.total_amount / 1000).toLocaleString()}k UZS
                      </p>
                      <span
                        className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'delivered'
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{order.items?.length || 0} items</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
