import { HydraCollection, Product } from '@/types/product';
import ProductList from '@/components/ProductList';

async function getProducts(): Promise<HydraCollection<Product>> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  try {
    const response = await fetch(`${apiUrl}/api/products`, {
      headers: {
        Accept: 'application/ld+json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      // Return empty collection if API is not available
      return {
        '@context': '/api/contexts/Product',
        '@id': '/api/products',
        '@type': 'hydra:Collection',
        'hydra:totalItems': 0,
        'hydra:member': [],
      };
    }

    return response.json();
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return {
      '@context': '/api/contexts/Product',
      '@id': '/api/products',
      '@type': 'hydra:Collection',
      'hydra:totalItems': 0,
      'hydra:member': [],
    };
  }
}

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Symfony + Next.js POC
              </h1>
              <p className="text-gray-500 mt-1">
                API Platform with Mercure Realtime
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <a
                href="http://localhost:8000/api"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-800"
              >
                API Docs
              </a>
              <span className="text-gray-300">|</span>
              <a
                href="http://localhost:9090/.well-known/mercure"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-800"
              >
                Mercure Hub
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <ProductList initialProducts={products} />
        </div>

        <div className="mt-8 px-4 sm:px-0">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Features Demonstrated</h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-green-500">&#10003;</span>
                <span>
                  <strong>API Platform</strong> - RESTful API with JSON-LD/Hydra
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">&#10003;</span>
                <span>
                  <strong>CRUD Operations</strong> - Create, Read, Update, Delete
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">&#10003;</span>
                <span>
                  <strong>Mercure</strong> - Realtime updates via SSE
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">&#10003;</span>
                <span>
                  <strong>Validation</strong> - Server-side with Symfony Validator
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">&#10003;</span>
                <span>
                  <strong>Next.js App Router</strong> - Server Components + Client
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500">&#10003;</span>
                <span>
                  <strong>Docker</strong> - Full containerized development
                </span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <footer className="bg-white mt-8 border-t">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
          Symfony API Platform + Next.js + Mercure Demo
        </div>
      </footer>
    </div>
  );
}
