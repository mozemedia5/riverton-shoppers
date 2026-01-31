import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoryService, productService } from '@/firebase/services';
import type { Category, Product } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<Record<string, Product[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allCategories = await categoryService.getAll();
        setCategories(allCategories);

        // Fetch sample products for each category
        const productsMap: Record<string, Product[]> = {};
        for (const category of allCategories.slice(0, 6)) {
          const products = await productService.getByCategory(category.id);
          productsMap[category.id] = products.slice(0, 4);
        }
        setCategoryProducts(productsMap);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Categories</h1>
        <p className="text-gray-600 mb-8">Browse products by category</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <Link key={category.id} to={`/products?category=${category.id}`}>
              <Card className="group overflow-hidden hover:shadow-lg transition-shadow h-full">
                <CardContent className="p-0">
                  {/* Category Image */}
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img
                      src={category.image || '/placeholder-category.jpg'}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <h2 className="text-xl font-bold">{category.name}</h2>
                      <p className="text-sm opacity-90">{category.productCount} products</p>
                    </div>
                  </div>

                  {/* Sample Products */}
                  {categoryProducts[category.id]?.length > 0 && (
                    <div className="p-4">
                      <p className="text-sm text-gray-500 mb-3">Popular in {category.name}</p>
                      <div className="flex gap-2">
                        {categoryProducts[category.id].map((product) => (
                          <div 
                            key={product.id} 
                            className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0"
                          >
                            <img
                              src={product.images[0] || '/placeholder-product.jpg'}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
