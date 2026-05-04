import { ReactNode, useState } from 'react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Image,
  Wrench,
  Truck,
  Users,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Store,
  User
} from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
  currentPage: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  roles: ('super_admin' | 'marketplace_admin' | 'supplier_admin')[];
}

const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    href: '/admin/dashboard',
    roles: ['super_admin', 'marketplace_admin', 'supplier_admin']
  },
  {
    id: 'users',
    label: 'Admin Users',
    icon: <Users className="w-5 h-5" />,
    href: '/admin/users',
    roles: ['super_admin']
  },
  {
    id: 'products',
    label: 'Products',
    icon: <Package className="w-5 h-5" />,
    href: '/admin/products',
    roles: ['super_admin', 'marketplace_admin']
  },
  {
    id: 'categories',
    label: 'Categories',
    icon: <FolderTree className="w-5 h-5" />,
    href: '/admin/categories',
    roles: ['super_admin', 'marketplace_admin']
  },
  {
    id: 'banners',
    label: 'Banners',
    icon: <Image className="w-5 h-5" />,
    href: '/admin/banners',
    roles: ['super_admin', 'marketplace_admin']
  },
  {
    id: 'services',
    label: 'Services',
    icon: <Wrench className="w-5 h-5" />,
    href: '/admin/services',
    roles: ['super_admin', 'marketplace_admin']
  },
  {
    id: 'suppliers',
    label: 'Suppliers',
    icon: <Truck className="w-5 h-5" />,
    href: '/admin/suppliers',
    roles: ['super_admin', 'marketplace_admin', 'supplier_admin']
  }
];

const roleLabels = {
  super_admin: { label: 'Super Admin', color: 'bg-red-500', icon: <Shield className="w-4 h-4" /> },
  marketplace_admin: { label: 'Marketplace Admin', color: 'bg-blue-500', icon: <Store className="w-4 h-4" /> },
  supplier_admin: { label: 'Supplier Admin', color: 'bg-green-500', icon: <User className="w-4 h-4" /> }
};

export default function AdminLayout({ children, currentPage }: AdminLayoutProps) {
  const { adminUser, logout, isAuthenticated } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated || !adminUser) {
    window.location.href = '/admin';
    return null;
  }

  const filteredNavItems = navItems.filter(item =>
    item.roles.includes(adminUser.admin_role)
  );

  const roleInfo = roleLabels[adminUser.admin_role];

  const handleLogout = () => {
    logout();
    window.location.href = '/admin';
  };

  const navigateTo = (href: string) => {
    window.location.href = href;
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-slate-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/10 ring-1 ring-white/20 flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/Photo/admin-logo.svg"
                alt="Codestore Marketplace logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white leading-tight truncate">
                Codestore Marketplace
              </p>
              <span className="mt-1 inline-flex items-center rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-100">
                Admin Panel
              </span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white rounded-md p-1"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-slate-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {adminUser.full_name || adminUser.email.split('@')[0]}
              </p>
              <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs text-white ${roleInfo.color}`}>
                {roleInfo.icon}
                <span>{roleInfo.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {filteredNavItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.href)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
                {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-red-600/20 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 flex items-center px-4 lg:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
          >
            <Menu className="w-6 h-6 text-slate-600" />
          </button>

          <div className="ml-auto flex items-center gap-4">
            <button
              onClick={() => window.location.href = '/'}
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              View Site
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
