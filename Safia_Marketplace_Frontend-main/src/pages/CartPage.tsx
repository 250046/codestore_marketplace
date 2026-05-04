import { useEffect } from 'react';
import Layout from '../components/Layout';
import Breadcrumb from '../components/Breadcrumb';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, Minus, Plus, X, Trash2 } from 'lucide-react';
import { getImageUrl } from '../lib/api';

export default function CartPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { cart, loading, updateQuantity, removeItem, clearCart, refreshCart } = useCart();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = '/login';
    }
  }, [isAuthenticated, authLoading]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    }
  }, [isAuthenticated]);

  if (loading || authLoading) {
    return (
      <Layout currentPath="/cart">
        <LoadingState message="Loading cart..." fullScreen />
      </Layout>
    );
  }

  const formatPrice = (price: number) => {
    const priceInThousands = price / 1000;
    return `${priceInThousands.toLocaleString('en-US')}k`;
  };

  if (!cart || cart.items.length === 0) {
    return (
      <Layout currentPath="/cart">
        <div className="space-y-8">
          <Breadcrumb items={[{ label: 'Shopping Cart' }]} />
          <EmptyState
            icon={<ShoppingCart size={48} />}
            title="Your cart is empty"
            description="Start adding some products to your cart to see them here"
            action={{
              label: 'Browse Products',
              href: '/catalog'
            }}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout currentPath="/cart">
      <div className="space-y-8">
        <Breadcrumb items={[{ label: 'Shopping Cart' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
                  <p className="text-gray-600 mt-1">{cart.total_items} items</p>
                </div>
                <button
                  onClick={clearCart}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                  <span className="text-sm font-medium">Clear Cart</span>
                </button>
              </div>

              <div className="divide-y divide-gray-200">
                {cart.items.map((item: any) => (
                  <div key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {item.product_image ? (
                        <img
                          src={getImageUrl(item.product_image)}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart size={32} className="text-gray-400" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {item.product_name}
                      </h3>
                      <p className="text-lg font-bold text-gray-900">
                        {formatPrice(item.product_price)} UZS
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-start sm:space-x-3 w-full sm:w-auto">
                      <div className="flex items-center border border-gray-200 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 hover:bg-gray-50 transition-colors"
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={16} />
                        </button>
                        <span className="px-4 py-2 font-medium min-w-[3rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 hover:bg-gray-50 transition-colors"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <div className="text-right sm:min-w-[8rem]">
                      <p className="text-lg font-bold text-gray-900">
                        {formatPrice(item.product_price * item.quantity)} UZS
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:sticky lg:top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Subtotal ({cart.total_items} items)</span>
                  <span className="font-medium">{formatPrice(cart.total_amount)} UZS</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Delivery</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {formatPrice(cart.total_amount)} UZS
                    </span>
                  </div>
                </div>
              </div>

              <a
                href="/checkout"
                className="block w-full px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-center"
              >
                Proceed to Checkout
              </a>

              <a
                href="/catalog"
                className="block w-full px-6 py-3 mt-3 text-blue-600 hover:bg-blue-50 font-medium rounded-lg transition-colors text-center"
              >
                Continue Shopping
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
