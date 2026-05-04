import { useState, useEffect } from 'react';
import { api, getImageUrl } from '../lib/api';
import Layout from '../components/Layout';
import LoadingState from '../components/LoadingState';
import {
  Factory,
  Building2,
  Star,
  ArrowRight,
  CheckCircle2,
  Package,
  Truck,
  Shield,
  BadgeCheck,
  Users,
  Handshake,
  TrendingDown
} from 'lucide-react';

interface Supplier {
  id: number;
  company_name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  location: string | null;
  is_verified: boolean;
  total_products: number;
  rating_average: number;
  rating_count: number;
  industries: string[] | null;
}

const defaultIndustries = [
  'All Industries',
  'Textile & Fabrics',
  'Tech Equipment',
  'KIOSK Screens',
  'Food & Beverage',
  'Restaurant Supplies',
  'Commercial Equipment',
  'POS Systems',
];

const supplierTypes = [
  { id: 'all', label: 'All Suppliers' },
  { id: 'safia', label: 'Codestore Direct' },
  { id: 'partners', label: 'Partner Suppliers' },
];

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries');
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadSuppliers();
  }, []);

  async function loadSuppliers() {
    try {
      const data = await api.suppliers.list();
      setSuppliers(data);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    } finally {
      setLoading(false);
    }
  }

  // Build dynamic industry list from loaded suppliers
  const allIndustries = new Set<string>();
  suppliers.forEach(s => s.industries?.forEach(i => allIndustries.add(i)));
  const industries = ['All Industries', ...Array.from(allIndustries).sort()];

  const filteredSuppliers = suppliers.filter((supplier) => {
    const isSafiaDirect = supplier.slug === 'safia-direct';
    const matchesIndustry = selectedIndustry === 'All Industries' ||
      (supplier.industries || []).includes(selectedIndustry);
    const matchesType = selectedType === 'all' ||
      (selectedType === 'safia' && isSafiaDirect) ||
      (selectedType === 'partners' && !isSafiaDirect);
    const matchesSearch = !searchQuery ||
      supplier.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (supplier.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesType && matchesSearch;
  });

  if (loading) {
    return (
      <Layout currentPath="/suppliers">
        <LoadingState message="Loading suppliers..." fullScreen />
      </Layout>
    );
  }

  return (
    <Layout currentPath="/suppliers">
      <div className="space-y-10">
        {/* Hero Section */}
        <section className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80')] opacity-10 bg-cover bg-center" />
          <div className="relative px-8 py-12 md:py-16">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-4">
                <Factory className="w-8 h-8" />
                <span className="text-emerald-200 font-medium">B2B Supplier Network</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Wholesale B2B Solutions
              </h1>
              <p className="text-xl text-emerald-100 mb-8 max-w-2xl">
                Direct from manufacturers at unbeatable prices. Connect with verified suppliers and save 15-30% on bulk orders for your business.
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="/suppliers/safia-direct"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-emerald-700 font-semibold rounded-lg hover:bg-emerald-50 transition-colors"
                >
                  <Factory size={20} />
                  Shop Codestore Direct
                </a>
                <a
                  href="/become-supplier"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500/30 text-white font-semibold rounded-lg hover:bg-emerald-500/40 transition-colors border border-emerald-400/30"
                >
                  <Handshake size={20} />
                  Become a Supplier
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Value Propositions */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
              <TrendingDown className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">15-30% Savings</h3>
            <p className="text-sm text-gray-600">Factory-direct pricing means significant savings on every order</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <BadgeCheck className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Verified Suppliers</h3>
            <p className="text-sm text-gray-600">All partners are manually verified for quality and reliability</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Secure Payments</h3>
            <p className="text-sm text-gray-600">Codestore handles all payments for your protection</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
              <Truck className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Fast Delivery</h3>
            <p className="text-sm text-gray-600">Quick shipping across Tashkent, Samarkand, and Bukhara</p>
          </div>
        </section>

        {/* Main Content */}
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className="w-72 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-4">Filters</h3>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <input
                  type="text"
                  placeholder="Search suppliers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Supplier Type */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Supplier Type</label>
                <div className="space-y-2">
                  {supplierTypes.map((type) => (
                    <label key={type.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="supplierType"
                        checked={selectedType === type.id}
                        onChange={() => setSelectedType(type.id)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm text-gray-700">{type.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Industry Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {industries.map((industry) => (
                    <label key={industry} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="industry"
                        checked={selectedIndustry === industry}
                        onChange={() => setSelectedIndustry(industry)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm text-gray-700">{industry}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reset Filters */}
              <button
                onClick={() => {
                  setSelectedIndustry('All Industries');
                  setSelectedType('all');
                  setSearchQuery('');
                }}
                className="w-full py-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Reset Filters
              </button>
            </div>
          </aside>

          {/* Supplier Cards */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {filteredSuppliers.length} Supplier{filteredSuppliers.length !== 1 ? 's' : ''} Available
              </h2>
            </div>

            <div className="space-y-6">
              {filteredSuppliers.map((supplier) => {
                const isSafiaDirect = supplier.slug === 'safia-direct';
                return (
                  <a
                    key={supplier.id}
                    href={`/suppliers/${supplier.slug}`}
                    className="group block bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden"
                  >
                    <div className="flex">
                      {/* Cover Image */}
                      <div className="w-64 h-48 flex-shrink-0 relative overflow-hidden">
                        {supplier.cover_image_url ? (
                          <img
                            src={getImageUrl(supplier.cover_image_url)}
                            alt={supplier.company_name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                            <Factory size={48} className="text-white/50" />
                          </div>
                        )}
                        {isSafiaDirect && (
                          <div className="absolute top-3 left-3 px-3 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-full flex items-center gap-1">
                            <Factory size={12} />
                            Official Store
                          </div>
                        )}
                        {!isSafiaDirect && supplier.is_verified && (
                          <div className="absolute top-3 left-3 px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full flex items-center gap-1">
                            <BadgeCheck size={12} />
                            Verified Partner
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {supplier.logo_url ? (
                              <img
                                src={getImageUrl(supplier.logo_url)}
                                alt={`${supplier.company_name} logo`}
                                className="w-12 h-12 rounded-lg object-contain"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Factory size={24} className="text-gray-400" />
                              </div>
                            )}
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                                {supplier.company_name}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                {supplier.location && <span>{supplier.location}</span>}
                              </div>
                            </div>
                          </div>
                          {supplier.rating_count > 0 && (
                            <div className="flex items-center gap-1 px-3 py-1 bg-yellow-50 rounded-full">
                              <Star size={14} className="text-yellow-500 fill-yellow-500" />
                              <span className="text-sm font-semibold text-yellow-700">{supplier.rating_average.toFixed(1)}</span>
                              <span className="text-sm text-yellow-600">({supplier.rating_count})</span>
                            </div>
                          )}
                        </div>

                        {supplier.description && (
                          <p className="text-gray-600 mb-4 line-clamp-2">{supplier.description}</p>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5 text-sm text-gray-600">
                              <Package size={16} className="text-gray-400" />
                              <span>{supplier.total_products.toLocaleString()} products</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {(supplier.industries || []).slice(0, 2).map((industry) => (
                                <span
                                  key={industry}
                                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                                >
                                  {industry}
                                </span>
                              ))}
                              {(supplier.industries || []).length > 2 && (
                                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                                  +{(supplier.industries || []).length - 2} more
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-emerald-600 font-medium group-hover:gap-3 transition-all">
                            <span>View Store</span>
                            <ArrowRight size={18} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Become a Supplier CTA */}
        <section className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-12 text-white">
          <div className="flex items-center justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-8 h-8" />
                <span className="text-blue-200 font-medium">For Businesses</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Are You a Supplier?
              </h2>
              <p className="text-xl text-blue-100 mb-6">
                Partner with Codestore Marketplace and reach thousands of B2B buyers across Uzbekistan. Get your own dashboard to manage products and orders.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Access to 1,000+ verified B2B buyers</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Free admin dashboard to manage products</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Codestore handles customer support and payments</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Marketing support and featured placements</span>
                </li>
              </ul>
              <a
                href="/become-supplier"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Users size={20} />
                Apply to Become a Supplier
                <ArrowRight size={18} />
              </a>
            </div>
            <div className="hidden lg:block">
              <div className="w-64 h-64 bg-blue-500/30 rounded-full flex items-center justify-center">
                <Handshake className="w-32 h-32 text-blue-200" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
