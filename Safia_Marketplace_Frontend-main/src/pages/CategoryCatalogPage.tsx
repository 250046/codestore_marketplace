import { useEffect, useState } from 'react';
import { api, getImageUrl } from '../lib/api';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import Breadcrumb from '../components/Breadcrumb';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import PageSection from '../components/PageSection';
import WebsitePreviewModal from '../components/WebsitePreviewModal';
import { Package, Globe } from 'lucide-react';

const IT_TECHNOLOGY_SLUG = 'it-technology';

interface CategoryCatalogPageProps {
  slug: string;
}

export default function CategoryCatalogPage({ slug }: CategoryCatalogPageProps) {
  const [category, setCategory] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Website preview modal state
  const [previewProduct, setPreviewProduct] = useState<any>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const isITCategory = slug === IT_TECHNOLOGY_SLUG;

  useEffect(() => {
    loadCategoryAndProducts();
  }, [slug]);

  async function loadCategoryAndProducts() {
    setLoading(true);
    try {
      const data = await api.categories.getBySlug(slug);
      setCategory(data);
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error:', error);
      setCategory(null);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  const handlePreviewClick = (product: any) => {
    setPreviewProduct(product);
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
  };

  if (loading) {
    return (
      <Layout currentPath="/catalog">
        <LoadingState message="Loading category..." fullScreen />
      </Layout>
    );
  }

  if (!category) {
    return (
      <Layout currentPath="/catalog">
        <div className="space-y-8">
          <Breadcrumb
            items={[
              { label: 'Product Catalog', href: '/catalog' },
              { label: 'Category Not Found' }
            ]}
          />
          <EmptyState
            icon={<Package size={48} />}
            title="Category not found"
            description="The category you're looking for doesn't exist or has been removed."
            action={{
              label: 'Browse All Products',
              href: '/catalog'
            }}
          />
        </div>
      </Layout>
    );
  }

  // Resolve the product image for the preview fallback
  const previewProductImage = previewProduct
    ? getImageUrl(
        previewProduct.image_url ||
        (Array.isArray(previewProduct.images) ? previewProduct.images[0] : '') ||
        ''
      )
    : undefined;

  return (
    <Layout currentPath="/catalog">
      <div className="space-y-8">
        <Breadcrumb
          items={[
            { label: 'Product Catalog', href: '/catalog' },
            { label: category.name }
          ]}
        />

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-2">
            {isITCategory ? (
              <Globe className="text-blue-600" size={32} />
            ) : (
              <Package className="text-blue-600" size={32} />
            )}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{category.name}</h1>
          </div>
          <p className="text-base md:text-xl text-gray-600">
            {isITCategory
              ? 'Explore startup digital products. Click any card to see a live preview of the website.'
              : category.description || `Explore our selection of ${category.name.toLowerCase()} products`
            }
          </p>
        </div>

        <PageSection
          title={isITCategory ? 'Digital Products' : `Products in ${category.name}`}
          subtitle={`${products.length} product${products.length !== 1 ? 's' : ''} available`}
          linkText="View all categories"
          linkHref="/catalog"
        >
          {products.length === 0 ? (
            <EmptyState
              icon={<Package size={48} />}
              title="No products yet"
              description={`We're currently adding products to the ${category.name} category. Check back soon!`}
              action={{
                label: 'Browse All Products',
                href: '/catalog'
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product: any) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPreviewClick={isITCategory ? handlePreviewClick : undefined}
                />
              ))}
            </div>
          )}
        </PageSection>

        {category.description && !isITCategory && (
          <section className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About {category.name}</h2>
            <p className="text-gray-700 leading-relaxed">{category.description}</p>
          </section>
        )}
      </div>

      {/* Website Preview Modal */}
      {previewProduct && (
        <WebsitePreviewModal
          isOpen={isPreviewOpen}
          onClose={handleClosePreview}
          websiteUrl={previewProduct.website_url || ''}
          productName={previewProduct.name}
          productImage={previewProductImage}
        />
      )}
    </Layout>
  );
}
