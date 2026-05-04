import { Search, ShoppingCart, User, MapPin, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { getImageUrl } from '../lib/api';

interface HeaderProps {
  onMobileMenuToggle?: () => void;
}

export default function Header({ onMobileMenuToggle }: HeaderProps) {
  const { user, isAuthenticated, loading, login } = useAuth();
  const { cart } = useCart();

  const cartItemCount = cart?.total_items || 0;
  const displayName = user?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';
  const profilePictureUrl = user?.profile_picture ? getImageUrl(user.profile_picture) : '';

  return (
    <header className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <div className="px-3 sm:px-4 lg:px-6 py-3">
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-6">
          <button
            type="button"
            onClick={onMobileMenuToggle}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-3 min-w-0">
            <a href="/" className="flex items-center space-x-2 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center flex-shrink-0">
                <img
                  src="/Photo/logo.svg"
                  alt="Codestore Marketplace logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight truncate">Codestore</h1>
                <p className="text-xs text-gray-500">Marketplace</p>
              </div>
            </a>

            <div className="hidden lg:flex items-center space-x-2 text-sm text-gray-600">
              <MapPin size={16} />
              <select className="bg-transparent border-none focus:outline-none cursor-pointer font-medium">
                <option>Tashkent</option>
                <option>Samarkand</option>
                <option>Bukhara</option>
              </select>
            </div>
          </div>

          <div className="hidden md:block flex-1 max-w-xl lg:max-w-2xl">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products, services..."
                className="w-full px-4 py-2.5 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>
          </div>

          <div className="ml-auto flex items-center space-x-2 sm:space-x-4 lg:space-x-6">
            <select className="hidden md:block text-sm border-none bg-transparent focus:outline-none cursor-pointer font-medium text-gray-700">
              <option>EN</option>
              <option>RU</option>
              <option>UZ</option>
            </select>

            <a
              href={isAuthenticated ? "/cart" : "/login"}
              className="relative hover:text-blue-600 transition-colors"
            >
              <ShoppingCart size={22} className="text-gray-700" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </a>

            {loading ? (
              <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
            ) : isAuthenticated ? (
              <a
                href="/account"
                className="flex items-center space-x-2 px-2.5 sm:px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
              >
                {profilePictureUrl ? (
                  <img
                    src={profilePictureUrl}
                    alt={user?.full_name || user?.email || 'User'}
                    className="w-7 h-7 rounded-full border border-blue-300"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {(user?.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                    </span>
                  </div>
                )}
                <span className="hidden sm:inline text-sm font-medium text-blue-700 max-w-24 truncate">
                  {displayName}
                </span>
              </a>
            ) : (
              <button
                onClick={login}
                className="flex items-center space-x-2 px-2.5 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <User size={18} />
                <span className="hidden sm:inline text-sm font-medium">Login</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 md:hidden">
          <div className="relative">
            <input
              type="text"
              placeholder="Search products, services..."
              className="w-full px-4 py-2.5 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          <div className="mt-2 flex items-center space-x-2 text-xs text-gray-600">
            <MapPin size={14} />
            <select className="bg-transparent border-none focus:outline-none cursor-pointer font-medium">
              <option>Tashkent</option>
              <option>Samarkand</option>
              <option>Bukhara</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
