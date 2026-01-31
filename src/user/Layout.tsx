import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cartService } from '@/firebase/services';
import type { Cart } from '@/types';
import { 
  Home, 
  ShoppingBag, 
  ShoppingCart, 
  User, 
  Menu, 
  X, 
  Search,
  MessageCircle,
  Bell,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';

export default function UserLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, userData, logout } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated && userData) {
      const unsubscribe = cartService.subscribe(userData.id, setCart);
      return () => unsubscribe();
    }
  }, [isAuthenticated, userData]);

  const cartItemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/categories', icon: ShoppingBag, label: 'Categories' },
    { path: '/cart', icon: ShoppingCart, label: 'Cart', badge: cartItemCount },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  const categoryLinks = [
    { name: 'Electronics', path: '/products?category=electronics' },
    { name: 'Fashion', path: '/products?category=fashion' },
    { name: 'Home & Garden', path: '/products?category=home' },
    { name: 'Sports', path: '/products?category=sports' },
    { name: 'Beauty', path: '/products?category=beauty' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Liverton</span>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate(`/search?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                  }
                }}
              />
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            <Link to="/products" className="text-sm font-medium text-gray-600 hover:text-emerald-600">
              Products
            </Link>
            <Link to="/categories" className="text-sm font-medium text-gray-600 hover:text-emerald-600">
              Categories
            </Link>
            <Link to="/about" className="text-sm font-medium text-gray-600 hover:text-emerald-600">
              About
            </Link>
            <Link to="/contact" className="text-sm font-medium text-gray-600 hover:text-emerald-600">
              Contact
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Mobile Search */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => navigate('/search')}
            >
              <Search className="w-5 h-5" />
            </Button>

            {isAuthenticated ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  onClick={() => navigate('/messages')}
                >
                  <MessageCircle className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  onClick={() => navigate('/notifications')}
                >
                  <Bell className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  onClick={() => navigate('/cart')}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartItemCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-emerald-600">
                      {cartItemCount}
                    </Badge>
                  )}
                </Button>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Button variant="ghost" onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button onClick={() => navigate('/register')} className="bg-emerald-600 hover:bg-emerald-700">
                  Register
                </Button>
              </div>
            )}

            {/* Mobile Menu */}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-lg font-semibold">Menu</span>
                  </div>
                  
                  <nav className="flex-1 py-4">
                    <ul className="space-y-2">
                      <li>
                        <Link
                          to="/"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                        >
                          <Home className="w-5 h-5" />
                          <span>Home</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/products"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                        >
                          <ShoppingBag className="w-5 h-5" />
                          <span>Products</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/categories"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                        >
                          <Menu className="w-5 h-5" />
                          <span>Categories</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/about"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                        >
                          <User className="w-5 h-5" />
                          <span>About Us</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/contact"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                        >
                          <MessageCircle className="w-5 h-5" />
                          <span>Contact</span>
                        </Link>
                      </li>
                    </ul>

                    {isAuthenticated ? (
                      <div className="mt-6 pt-6 border-t">
                        <p className="px-4 text-sm font-medium text-gray-500 mb-2">My Account</p>
                        <ul className="space-y-2">
                          <li>
                            <Link
                              to="/profile"
                              onClick={() => setIsMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                            >
                              <User className="w-5 h-5" />
                              <span>Profile</span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/orders"
                              onClick={() => setIsMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100"
                            >
                              <ShoppingBag className="w-5 h-5" />
                              <span>My Orders</span>
                            </Link>
                          </li>
                          <li>
                            <button
                              onClick={() => {
                                handleLogout();
                                setIsMenuOpen(false);
                              }}
                              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 w-full text-left text-red-600"
                            >
                              <LogOut className="w-5 h-5" />
                              <span>Logout</span>
                            </button>
                          </li>
                        </ul>
                      </div>
                    ) : (
                      <div className="mt-6 pt-6 border-t space-y-2">
                        <Button 
                          className="w-full bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => {
                            navigate('/login');
                            setIsMenuOpen(false);
                          }}
                        >
                          Login
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => {
                            navigate('/register');
                            setIsMenuOpen(false);
                          }}
                        >
                          Register
                        </Button>
                      </div>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t md:hidden z-50">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                isActive(item.path) ? 'text-emerald-600' : 'text-gray-500'
              }`}
            >
              <div className="relative">
                <item.icon className="w-5 h-5" />
                {item.badge && item.badge > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 bg-emerald-600 text-[10px]">
                    {item.badge}
                  </Badge>
                )}
              </div>
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
