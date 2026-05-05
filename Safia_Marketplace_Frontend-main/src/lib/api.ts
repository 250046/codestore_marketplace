const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Resolves image URLs - prepends backend URL for uploaded images (paths starting with /static/)
 */
export function getImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/static/')) return `${API_BASE_URL}${url}`;
  return url;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function fetchJSON(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  auth: {
    loginWithGoogle: () => {
      window.location.href = `${API_BASE_URL}/api/auth/google/login`;
    },

    logout: async () => {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      localStorage.removeItem('access_token');
      return response.json();
    },

    getCurrentUser: async () => {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        const err = new Error('Not authenticated') as Error & { status?: number };
        err.status = response.status;
        throw err;
      }
      return response.json();
    }
  },

  // Public API endpoints for products, categories, services, banners
  products: {
    list: async (params?: {
      category_id?: number;
      is_featured?: boolean;
      search?: string;
      min_price?: number;
      max_price?: number;
      sort_by?: string;
      in_stock_only?: boolean;
      skip?: number;
      limit?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            searchParams.set(key, String(value));
          }
        });
      }
      const qs = searchParams.toString();
      return fetchJSON(`${API_BASE_URL}/api/v1/public/products/${qs ? `?${qs}` : ''}`);
    },

    featured: async (limit = 4) => {
      return fetchJSON(`${API_BASE_URL}/api/v1/public/products/featured?limit=${limit}`);
    },

    getBySlug: async (slug: string) => {
      return fetchJSON(`${API_BASE_URL}/api/v1/public/products/${slug}`);
    }
  },

  categories: {
    list: async (showOnHomepage?: boolean) => {
      const params = showOnHomepage !== undefined ? `?show_on_homepage=${showOnHomepage}` : '';
      return fetchJSON(`${API_BASE_URL}/api/v1/public/categories/${params}`);
    },

    getBySlug: async (slug: string) => {
      return fetchJSON(`${API_BASE_URL}/api/v1/public/categories/${slug}`);
    }
  },

  services: {
    list: async () => {
      return fetchJSON(`${API_BASE_URL}/api/v1/public/services/`);
    }
  },

  suppliers: {
    list: async (search?: string) => {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      return fetchJSON(`${API_BASE_URL}/api/v1/public/suppliers/${params}`);
    },

    getBySlug: async (slug: string) => {
      return fetchJSON(`${API_BASE_URL}/api/v1/public/suppliers/${slug}`);
    }
  },

  banners: {
    list: async (page = 'home') => {
      return fetchJSON(`${API_BASE_URL}/api/v1/public/banners/?page=${page}`);
    }
  },

  cart: {
    get: async () => {
      const response = await fetch(`${API_BASE_URL}/api/cart/`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch cart');
      return response.json();
    },

    add: async (item: { product_id: string; quantity: number; product_name: string; price: number; image_url?: string }) => {
      const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(item)
      });
      if (!response.ok) throw new Error('Failed to add to cart');
      return response.json();
    },

    update: async (itemId: number, quantity: number) => {
      const response = await fetch(`${API_BASE_URL}/api/cart/items/${itemId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ quantity })
      });
      if (!response.ok) throw new Error('Failed to update cart item');
      return response.json();
    },

    remove: async (itemId: number) => {
      const response = await fetch(`${API_BASE_URL}/api/cart/items/${itemId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to remove from cart');
      return response.json();
    },

    clear: async () => {
      const response = await fetch(`${API_BASE_URL}/api/cart/clear`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to clear cart');
      return response.json();
    }
  },

  orders: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/api/cart/orders`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch orders');
      return response.json();
    }
  }
};
