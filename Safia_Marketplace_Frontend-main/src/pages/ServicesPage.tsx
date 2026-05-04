import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import ServicesGrid from '../components/ServicesGrid';
import PageHeader from '../components/PageHeader';
import PageSection from '../components/PageSection';
import Breadcrumb from '../components/Breadcrumb';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { Sparkles, TrendingUp, Users, Wrench } from 'lucide-react';

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    try {
      const data = await api.services.list();
      setServices(data || []);
    } catch (error) {
      console.error('Error loading services:', error);
      setServices([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Layout currentPath="/services">
        <LoadingState message="Loading services..." fullScreen />
      </Layout>
    );
  }

  return (
    <Layout currentPath="/services">
      <div className="space-y-12">
        <Breadcrumb items={[{ label: 'Apps & Services' }]} />

        <PageHeader
          title="Apps & Services"
          subtitle="Digital solutions and professional services to help your business grow online"
          gradient
          icon={<Wrench size={48} />}
        />

        <PageSection title="" subtitle="">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                <Sparkles size={24} />
              </div>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Professional Quality</h3>
              <p className="text-gray-600 text-sm">
                All services delivered by experienced professionals with proven track records
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center text-green-600 mb-4">
                <TrendingUp size={24} />
              </div>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Growth Focused</h3>
              <p className="text-gray-600 text-sm">
                Services designed to increase your visibility, sales, and customer satisfaction
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                <Users size={24} />
              </div>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Dedicated Support</h3>
              <p className="text-gray-600 text-sm">
                Ongoing support and maintenance to ensure your digital assets stay optimized
              </p>
            </div>
          </div>
        </PageSection>

        <PageSection
          title="All Services"
          subtitle="Browse our complete range of digital services and solutions"
        >
          {services.length === 0 ? (
            <EmptyState
              icon={<Wrench size={48} />}
              title="No services available"
              description="Check back soon for new digital services and solutions for your business."
            />
          ) : (
            <ServicesGrid services={services} showAll={true} />
          )}
        </PageSection>

        <section className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Need a Custom Solution?
            </h2>
            <p className="text-gray-600 mb-6">
              We can create tailored packages that combine multiple services to meet your specific business needs.
            </p>
            <button className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
              Contact Us for Custom Quote
            </button>
          </div>
        </section>

        <section className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose Our Services?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Fast Delivery</h4>
                <p className="text-gray-600 text-sm">Most services delivered within 7-14 days</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Transparent Pricing</h4>
                <p className="text-gray-600 text-sm">No hidden fees, clear project scopes</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Training Included</h4>
                <p className="text-gray-600 text-sm">Learn to manage your digital assets independently</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Ongoing Support</h4>
                <p className="text-gray-600 text-sm">Technical support packages available for all services</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
