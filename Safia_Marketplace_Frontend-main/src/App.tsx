import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CategoryCatalogPage from './pages/CategoryCatalogPage';
import ServicesPage from './pages/ServicesPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import AccountPage from './pages/AccountPage';
import CartPage from './pages/CartPage';
import SafiaCampusPage from './pages/SafiaCampusPage';
import SuppliersPage from './pages/SuppliersPage';
import AuthErrorPage from './pages/AuthErrorPage';

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminBannersPage from './pages/admin/AdminBannersPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminSuppliersPage from './pages/admin/AdminSuppliersPage';
import AdminCallbackPage from './pages/admin/AdminCallbackPage';

function App() {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';

  // Check if this is an admin route
  if (normalizedPath.startsWith('/admin')) {
    return (
      <AdminAuthProvider>
        <AdminRoutes path={normalizedPath} />
      </AdminAuthProvider>
    );
  }

  return (
    <AuthProvider>
      <CartProvider>
        <AppRoutes path={normalizedPath} />
      </CartProvider>
    </AuthProvider>
  );
}

function AdminRoutes({ path }: { path: string }) {
  // Admin OAuth callback
  if (path === '/admin/callback') {
    return <AdminCallbackPage />;
  }

  // Admin login
  if (path === '/admin' || path === '/admin/login') {
    return <AdminLoginPage />;
  }

  // Admin dashboard
  if (path === '/admin/dashboard') {
    return <AdminDashboardPage />;
  }

  // Admin users management (Super Admin only)
  if (path === '/admin/users') {
    return <AdminUsersPage />;
  }

  // Admin products
  if (path === '/admin/products') {
    return <AdminProductsPage />;
  }

  // Admin categories
  if (path === '/admin/categories') {
    return <AdminCategoriesPage />;
  }

  // Admin banners
  if (path === '/admin/banners') {
    return <AdminBannersPage />;
  }

  // Admin services
  if (path === '/admin/services') {
    return <AdminServicesPage />;
  }

  // Admin suppliers
  if (path === '/admin/suppliers') {
    return <AdminSuppliersPage />;
  }

  // Default to login for unknown admin routes
  return <AdminLoginPage />;
}

function AppRoutes({ path }: { path: string }) {
  // Auth routes
  if (path === '/login') {
    return <LoginPage />;
  }

  if (path === '/auth/callback') {
    return <AuthCallbackPage />;
  }

  if (path === '/auth/error') {
    return <AuthErrorPage />;
  }

  if (path === '/account') {
    return <AccountPage />;
  }

  if (path === '/cart') {
    return <CartPage />;
  }

  // Catalog routes
  if (path.startsWith('/catalog/') && path !== '/catalog') {
    const slug = path.split('/')[2] ?? '';
    return <CategoryCatalogPage slug={slug} />;
  }

  if (path === '/catalog') {
    return <CatalogPage />;
  }

  // Safia Campus
  if (path === '/campus') {
    return <SafiaCampusPage />;
  }

  // Suppliers
  if (path === '/suppliers') {
    return <SuppliersPage />;
  }

  // Other routes
  if (path === '/services') {
    return <ServicesPage />;
  }

  if (path.startsWith('/product/')) {
    const slug = path.split('/')[2] ?? '';
    return <ProductDetailPage slug={slug} />;
  }

  return <HomePage />;
}

export default App;
