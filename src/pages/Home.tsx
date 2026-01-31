import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService, announcementService } from '@/firebase/services';
import type { Product, Announcement } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ShoppingBag, 
  Truck, 
  Shield, 
  Headphones, 
  ArrowRight, 
  Star,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentBanner, setCurrentBanner] = useState(0);

  const banners = [
    {
      title: 'Summer Sale',
      subtitle: 'Up to 50% off on selected items',
      cta: 'Shop Now',
      link: '/products',
      bg: 'bg-gradient-to-r from-emerald-500 to-teal-600'
    },
    {
      title: 'New Arrivals',
      subtitle: 'Discover the latest trends',
      cta: 'Explore',
      link: '/products',
      bg: 'bg-gradient-to-r from-purple-500 to-indigo-600'
    },
    {
      title: 'Free Delivery',
      subtitle: 'On orders over $50',
      cta: 'Learn More',
      link: '/about',
      bg: 'bg-gradient-to-r from-orange-500 to-red-600'
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featured, allProducts, publishedAnnouncements] = await Promise.all([
          productService.getFeatured(),
          productService.getAll(true),
          announcementService.getPublished()
        ]);
        
        setFeaturedProducts(featured);
        setNewArrivals(allProducts.slice(0, 8));
        setAnnouncements(publishedAnnouncements.slice(0, 3));
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const nextBanner = () => setCurrentBanner((prev) => (prev + 1) % banners.length);
  const prevBanner = () => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);

  const categories = [
    { name: 'Electronics', icon: '📱', color: 'bg-blue-100' },
    { name: 'Fashion', icon: '👕', color: 'bg-pink-100' },
    { name: 'Home', icon: '🏠', color: 'bg-green-100' },
    { name: 'Sports', icon: '⚽', color: 'bg-orange-100' },
    { name: 'Beauty', icon: '💄', color: 'bg-purple-100' },
    { name: 'Books', icon: '📚', color: 'bg-yellow-100' },
  ];

  const features = [
    { icon: Truck, title: 'Free Delivery', description: 'On orders over $50' },
    { icon: Shield, title: 'Secure Payment', description: '100% secure checkout' },
    { icon: Headphones, title: '24/7 Support', description: 'Always here to help' },
    { icon: ShoppingBag, title: 'Easy Returns', description: '30-day return policy' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Banner Carousel */}
      <section className="relative h-[400px] md:h-[500px] overflow-hidden">
        {banners.map((banner, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-500 ${
              index === currentBanner ? 'opacity-100' : 'opacity-0'
            } ${banner.bg}`}
          >
            <div className="container mx-auto px-4 h-full flex items-center">
              <div className="max-w-xl text-white">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">{banner.title}</h1>
                <p className="text-lg md:text-xl mb-6 opacity-90">{banner.subtitle}</p>
                <Link to={banner.link}>
                  <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                    {banner.cta}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
        
        {/* Banner Controls */}
        <button
          onClick={prevBanner}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/30"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextBanner}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/30"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        
        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentBanner ? 'w-6 bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Announcements */}
      {announcements.length > 0 && (
        <section className="bg-emerald-50 py-3">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-4 overflow-x-auto">
              <span className="text-sm font-semibold text-emerald-700 whitespace-nowrap">Latest:</span>
              {announcements.map((announcement) => (
                <Link
                  key={announcement.id}
                  to="/about"
                  className="text-sm text-emerald-800 hover:underline whitespace-nowrap"
                >
                  {announcement.title}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Shop by Category</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${category.name.toLowerCase()}`}
                className="flex flex-col items-center group"
              >
                <div className={`w-16 h-16 md:w-20 md:h-20 ${category.color} rounded-2xl flex items-center justify-center text-3xl md:text-4xl mb-3 group-hover:scale-110 transition-transform`}>
                  {category.icon}
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-600">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Featured Products</h2>
            <Link to="/products" className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-48" />
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">New Arrivals</h2>
            <Link to="/products" className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-48" />
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="flex flex-col items-center text-center">
                <div className="w-14 h-14 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/product/${product.id}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <img
            src={product.images[0] || '/placeholder-product.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
          {product.originalPrice && (
            <Badge className="absolute top-2 left-2 bg-red-500">
              Sale
            </Badge>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <Badge className="absolute top-2 right-2 bg-orange-500">
              Low Stock
            </Badge>
          )}
          {product.stock === 0 && (
            <Badge className="absolute top-2 right-2 bg-gray-500">
              Out of Stock
            </Badge>
          )}
        </div>
        <CardContent className="p-3 md:p-4">
          <h3 className="font-medium text-gray-900 line-clamp-1 mb-1">{product.name}</h3>
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-gray-600">{product.rating}</span>
            <span className="text-sm text-gray-400">({product.reviewsCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-emerald-600">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
