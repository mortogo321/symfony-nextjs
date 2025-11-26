'use client';

import { useState, useCallback, useEffect } from 'react';
import { Product, ProductFormData, HydraCollection } from '@/types/product';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '@/lib/api';
import { useMercure } from '@/hooks/useMercure';
import ProductForm from './ProductForm';

interface ProductListProps {
  initialProducts: HydraCollection<Product>;
}

export default function ProductList({ initialProducts }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts['hydra:member']);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Mercure realtime subscription
  useMercure<Product>(
    'http://localhost:8000/api/products/{id}',
    useCallback((message) => {
      const productId = message['@id'];

      if (message['@type'] === 'Product') {
        setProducts((prev) => {
          const existingIndex = prev.findIndex(
            (p) => `/api/products/${p.id}` === productId
          );

          if (existingIndex >= 0) {
            // Update existing product
            const updated = [...prev];
            updated[existingIndex] = message.data as Product;
            return updated;
          } else if (message.data) {
            // New product
            return [...prev, message.data as Product];
          }
          return prev;
        });

        setNotification('Product updated in realtime!');
        setTimeout(() => setNotification(null), 3000);
      }
    }, [])
  );

  // Refresh products periodically for demo
  useEffect(() => {
    const refreshProducts = async () => {
      try {
        const data = await fetchProducts();
        setProducts(data['hydra:member']);
      } catch (error) {
        console.error('Failed to refresh products:', error);
      }
    };

    const interval = setInterval(refreshProducts, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (data: ProductFormData) => {
    await createProduct(data);
    const updated = await fetchProducts();
    setProducts(updated['hydra:member']);
    setShowCreateForm(false);
    setNotification('Product created successfully!');
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUpdate = async (data: ProductFormData) => {
    if (!editingProduct) return;
    await updateProduct(editingProduct.id, data);
    const updated = await fetchProducts();
    setProducts(updated['hydra:member']);
    setEditingProduct(null);
    setNotification('Product updated successfully!');
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setNotification('Product deleted successfully!');
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {notification && (
        <div className="fixed top-4 right-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded shadow-lg z-50 animate-pulse">
          {notification}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Products</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
        >
          {showCreateForm ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Create New Product</h3>
          <ProductForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {editingProduct && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Edit Product</h3>
          <ProductForm
            product={editingProduct}
            onSubmit={handleUpdate}
            onCancel={() => setEditingProduct(null)}
          />
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                  No products yet. Create your first product!
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                    {product.description && (
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {product.description}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      {product.category || 'Uncategorized'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${parseFloat(product.price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`text-sm ${
                        product.stock > 10
                          ? 'text-green-600'
                          : product.stock > 0
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}
                    >
                      {product.stock} units
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => setEditingProduct(product)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="text-sm text-gray-500 text-center">
        <p>
          Total: {products.length} products |
          Connected to Mercure for realtime updates
        </p>
      </div>
    </div>
  );
}
