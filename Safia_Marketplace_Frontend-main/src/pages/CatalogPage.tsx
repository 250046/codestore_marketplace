import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import Breadcrumb from '../components/Breadcrumb';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import PageSection from '../components/PageSection';
import { SlidersHorizontal, Grid, List, Package, X } from 'lucide-react';

export default function CatalogPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('popular');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [selectedCategory, sortBy, inStockOnly]);

  async function loadCategories() {
    try {
      const data = await api.categories.list();
      if (data && data.length > 0) {
        setCategories(data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

  async function loadProducts() {
    setLoading(true);
    try {
      const params: any = {
        sort_by: sortBy,
      };
      if (selectedCategory) {
        params.category_id = selectedCategory;
      }
      if (inStockOnly) {
        params.in_stock_only = true;
      }

      const data = await api.products.list(params);
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  const applyPriceFilter = () => {
    loadProducts();
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setPriceRange({ min: '', max: '' });
    setInStockOnly(false);
    setSortBy('popular');
  };

  const hasActiveFilters = selectedCategory || priceRange.min || priceRange.max || inStockOnly;

  const filteredProducts = products.filter((product: any) => {
    const price = typeof product.price === 'number' ? product.price : parseFloat(product.price);
    if (isNaN(price)) return true;

    const minPrice = priceRange.min ? parseFloat(priceRange.min) : 0;
    const maxPrice = priceRange.max ? parseFloat(priceRange.max) : Infinity;

    return price >= minPrice && price <= maxPrice;
  });

  const selectedCategoryName = categories.find((cat: any) => cat.id === selectedCategory)?.name;

  return (
    <Layout currentPath="/catalog">
      <div className="space-y-8">
        <Breadcrumb items={[{ label: 'Product Catalog' }]} />

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-2">
            <Package className="text-blue-600" size={32} />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Product Catalog</h1>
          </div>
          <p className="text-base md:text-xl text-gray-600">
            Discover everything your business needs in one place
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 lg:sticky lg:top-24">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <SlidersHorizontal size={20} className="text-blue-600" />
                  <h3 className="font-bold text-lg text-gray-900">Filters</h3>
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
                  >
                    <X size={16} />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-sm text-gray-900 mb-3">Categories</h4>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedCategory === null
                          ? 'bg-blue-50 text-blue-600 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      All Products
                    </button>
                    {categories.map((category: any) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          selectedCategory === category.id
                            ? 'bg-blue-50 text-blue-600 font-medium'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-sm text-gray-900 mb-3">Price Range (UZS)</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">Minimum</label>
                      <input
                        type="number"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">Maximum</label>
                      <input
                        type="number"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="10000000"
                      />
                    </div>
                    <button
                      onClick={applyPriceFilter}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Apply Price Filter
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-sm text-gray-900 mb-3">Availability</h4>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">
                      In Stock Only
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">
                    {selectedCategoryName || 'All Products'}
                  </h2>
                  <p className="text-gray-600">
                    {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="flex items-center space-x-2 bg-gray-50 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      title="Grid view"
                    >
                      <Grid size={18} />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'list'
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      title="List view"
                    >
                      <List size={18} />
                    </button>
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full sm:w-auto px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <LoadingState message="Loading products..." />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                icon={<Package size={48} />}
                title="No products found"
                description="Try adjusting your filters or browse all products to find what you're looking for."
                action={{
                  label: 'Clear Filters',
                  href: '/catalog'
                }}
              />
            ) : (
              <PageSection title="" subtitle="">
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                      : 'space-y-4'
                  }
                >
                  {filteredProducts.map((product: any) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </PageSection>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
