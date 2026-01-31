import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/sonner';

// User Pages
import UserLayout from '@/user/Layout';
import Home from '@/pages/Home';
import Products from '@/pages/Products';
import ProductDetail from '@/pages/ProductDetail';
import Categories from '@/pages/Categories';
import Search from '@/pages/Search';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Cart from '@/pages/Cart';
import Checkout from '@/pages/Checkout';
import Profile from '@/pages/Profile';
import Orders from '@/pages/Orders';
import OrderDetails from '@/pages/OrderDetails';
import Messages from '@/pages/Messages';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';

// Protected Route Components
function UserProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, userData } = useAuth();
  
  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (userData?.isSuspended) return <Navigate to="/suspended" replace />;
  
  return <>{children}</>;
}

function UserPublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (isAuthenticated) return <Navigate to="/" replace />;
  
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* User Public Routes */}
      <Route path="/" element={<UserLayout />}> 
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="categories" element={<Categories />} />
        <Route path="search" element={<Search />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={
          <UserPublicRoute>
            <Login />
          </UserPublicRoute>
        } />
        <Route path="register" element={
          <UserPublicRoute>
            <Register />
          </UserPublicRoute>
        } />
        
        {/* User Protected Routes */}
        <Route path="cart" element={
          <UserProtectedRoute>
            <Cart />
          </UserProtectedRoute>
        } />
        <Route path="checkout" element={
          <UserProtectedRoute>
            <Checkout />
          </UserProtectedRoute>
        } />
        <Route path="profile" element={
          <UserProtectedRoute>
            <Profile />
          </UserProtectedRoute>
        } />
        <Route path="orders" element={
          <UserProtectedRoute>
            <Orders />
          </UserProtectedRoute>
        } />
        <Route path="order/:id" element={
          <UserProtectedRoute>
            <OrderDetails />
          </UserProtectedRoute>
        } />
        <Route path="messages" element={
          <UserProtectedRoute>
            <Messages />
          </UserProtectedRoute>
        } />
        <Route path="notifications" element={
          <UserProtectedRoute>
            <Notifications />
          </UserProtectedRoute>
        } />
        <Route path="settings" element={
          <UserProtectedRoute>
            <Settings />
          </UserProtectedRoute>
        } />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
