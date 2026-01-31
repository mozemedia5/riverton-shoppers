import { useState, useEffect } from 'react';
import { aboutUsService } from '@/firebase/services';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ShoppingBag, 
  Truck, 
  Shield, 
  Headphones,
  Users,
  Award,
  TrendingUp
} from 'lucide-react';

export default function About() {
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAboutUs = async () => {
      try {
        const aboutData = await aboutUsService.get();
        setContent(aboutData?.content || defaultContent);
      } catch (error) {
        console.error('Error fetching about us:', error);
        setContent(defaultContent);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAboutUs();
  }, []);

  const defaultContent = `
    <h2>Welcome to Liverton Market</h2>
    <p>Your trusted online marketplace for quality products at unbeatable prices. 
    We connect buyers with the best sellers to provide an exceptional shopping experience.</p>
  `;

  const stats = [
    { icon: Users, value: '50K+', label: 'Happy Customers' },
    { icon: ShoppingBag, value: '100K+', label: 'Products Sold' },
    { icon: Award, value: '99%', label: 'Satisfaction Rate' },
    { icon: TrendingUp, value: '5+', label: 'Years of Service' },
  ];

  const values = [
    {
      icon: ShoppingBag,
      title: 'Quality Products',
      description: 'We carefully curate our product selection to ensure only the best quality items reach our customers.'
    },
    {
      icon: Truck,
      title: 'Fast Delivery',
      description: 'Our efficient logistics network ensures your orders reach you quickly and safely.'
    },
    {
      icon: Shield,
      title: 'Secure Shopping',
      description: 'Shop with confidence knowing your data and transactions are protected.'
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      description: 'Our dedicated support team is always ready to help you with any questions or concerns.'
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-64 mb-8" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-emerald-600 text-white py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">About Liverton Market</h1>
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
            Your trusted partner for quality products and exceptional shopping experiences
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 -mt-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <stat.icon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-600">{stat.value}</p>
                  <p className="text-gray-600 text-sm">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Content */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <div 
            className="prose prose-emerald max-w-none"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
      </section>

      {/* Our Values */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Our Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <Card key={value.title} className="text-center h-full">
                <CardContent className="p-6">
                  <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                  <p className="text-gray-600 text-sm">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to Start Shopping?</h2>
          <p className="text-gray-400 mb-6 max-w-xl mx-auto">
            Join thousands of satisfied customers and discover amazing products at great prices.
          </p>
          <a 
            href="/products"
            className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-8 py-3 rounded-lg transition-colors"
          >
            Browse Products
          </a>
        </div>
      </section>
    </div>
  );
}
