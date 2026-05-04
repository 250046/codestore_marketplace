import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface AdminUser {
  id: number;
  email: string;
  full_name: string | null;
  admin_role: 'super_admin' | 'marketplace_admin' | 'supplier_admin';
  is_active: boolean;
  created_at: string;
  last_login: string | null;
}

interface AdminAuthContextType {
  adminUser: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isSuperAdmin: boolean;
  isMarketplaceAdmin: boolean;
  isSupplierAdmin: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

function getAdminAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('admin_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/me`, {
        headers: getAdminAuthHeaders()
      });

      if (response.ok) {
        const user = await response.json();
        setAdminUser(user);
      } else {
        localStorage.removeItem('admin_token');
        setAdminUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('admin_token');
      setAdminUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('admin_token', data.access_token);
        setAdminUser(data.user);
        return { success: true };
      } else {
        const error = await response.json();
        return { success: false, error: error.detail || 'Login failed' };
      }
    } catch (error) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setAdminUser(null);
  };

  const value: AdminAuthContextType = {
    adminUser,
    isLoading,
    isAuthenticated: !!adminUser,
    login,
    logout,
    isSuperAdmin: adminUser?.admin_role === 'super_admin',
    isMarketplaceAdmin: adminUser?.admin_role === 'marketplace_admin',
    isSupplierAdmin: adminUser?.admin_role === 'supplier_admin'
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}

// Admin API helper
export const adminApi = {
  getHeaders: getAdminAuthHeaders,

  // Admin Users Management (Super Admin only)
  users: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/users`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch users');
      return response.json();
    },

    create: async (data: { email: string; full_name?: string; admin_role: string }) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/users`, {
        method: 'POST',
        headers: getAdminAuthHeaders(),
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create user');
      }
      return response.json();
    },

    update: async (userId: number, data: { full_name?: string; admin_role?: string; is_active?: boolean }) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/users/${userId}`, {
        method: 'PUT',
        headers: getAdminAuthHeaders(),
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to update user');
      }
      return response.json();
    },

    delete: async (userId: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/users/${userId}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to delete user');
      }
      return response.json();
    },

    getRoles: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/roles`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch roles');
      return response.json();
    }
  },

  // Products
  products: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch products');
      return response.json();
    },

    create: async (data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to create product');
      return response.json();
    },

    update: async (id: number, data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}`, {
        method: 'PUT',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to update product');
      return response.json();
    },

    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete product');
      return response.json();
    }
  },

  // Categories
  categories: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },

    create: async (data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to create category');
      return response.json();
    },

    update: async (id: number, data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${id}`, {
        method: 'PUT',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to update category');
      return response.json();
    },

    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete category');
      return response.json();
    }
  },

  // Banners
  banners: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch banners');
      return response.json();
    },

    create: async (data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to create banner');
      return response.json();
    },

    update: async (id: number, data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/${id}`, {
        method: 'PUT',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to update banner');
      return response.json();
    },

    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/${id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete banner');
      return response.json();
    }
  },

  // Services
  services: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch services');
      return response.json();
    },

    create: async (data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to create service');
      return response.json();
    },

    update: async (id: number, data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/${id}`, {
        method: 'PUT',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to update service');
      return response.json();
    },

    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/${id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete service');
      return response.json();
    }
  },

  // Suppliers
  suppliers: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch suppliers');
      return response.json();
    },

    create: async (data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to create supplier');
      return response.json();
    },

    update: async (id: number, data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/${id}`, {
        method: 'PUT',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      if (!response.ok) throw new Error('Failed to update supplier');
      return response.json();
    },

    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/${id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete supplier');
      return response.json();
    }
  },

  // Analytics
  analytics: {
    getDashboard: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/analytics/dashboard`, {
        headers: getAdminAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    }
  }
};
