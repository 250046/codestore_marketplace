const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('admin_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    // On 401, clear token and redirect to login
    if (response.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
      throw new Error('Session expired. Redirecting to login...');
    }
    const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
    const detail = error.detail;
    if (Array.isArray(detail)) {
      // Pydantic validation errors
      const messages = detail.map((e: any) => `${e.loc?.join('.')}: ${e.msg}`).join(', ');
      throw new Error(messages || 'Validation error');
    }
    throw new Error(typeof detail === 'string' ? detail : 'Request failed');
  }
  return response.json();
}

export const api = {
  auth: {
    login: async (email: string) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      return handleResponse(response);
    },
    logout: () => {
      localStorage.removeItem('admin_token');
    }
  },

  // Products
  products: {
    list: async (params?: { category_id?: number; search?: string; is_active?: boolean }) => {
      const searchParams = new URLSearchParams();
      if (params?.category_id) searchParams.append('category_id', String(params.category_id));
      if (params?.search) searchParams.append('search', params.search);
      if (params?.is_active !== undefined) searchParams.append('is_active', String(params.is_active));

      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/?${searchParams}`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    get: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    create: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    update: async (id: number, data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    toggleFeatured: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}/featured`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    toggleActive: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/products/${id}/active`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    }
  },

  // Categories
  categories: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    get: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${id}`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    create: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    createWithImage: async (data: FormData) => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/with-image`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: data
      });
      return handleResponse(response);
    },
    update: async (id: number, data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    toggleHomepage: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/categories/${id}/homepage`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    }
  },

  // Banners
  banners: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    create: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    update: async (id: number, data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    toggleActive: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/banners/${id}/active`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    }
  },

  // Services
  services: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    create: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    update: async (id: number, data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/services/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    }
  },

  // Suppliers
  suppliers: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    get: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/${id}`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    create: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    update: async (id: number, data: any) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(response);
    },
    delete: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    toggleVerify: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/${id}/verify`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    },
    getAvailableUsers: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/suppliers/users/available`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    }
  },

  // Analytics
  analytics: {
    dashboard: async () => {
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/analytics/dashboard`, {
        headers: getAuthHeaders()
      });
      return handleResponse(response);
    }
  }
};
