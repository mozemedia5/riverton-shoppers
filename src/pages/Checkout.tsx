import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cartService, orderService, settingsService } from '@/firebase/services';
import type { Cart, Settings } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { 
  CreditCard, 
  Truck, 
  MapPin, 
  Phone, 
  User,
  Check,
  Shield,
  Wallet
} from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  const [formData, setFormData] = useState({
    name: userData?.name || '',
    email: userData?.email || '',
    phone: userData?.phone || '',
    address: '',
    city: '',
    notes: ''
  });
  
  const [paymentMethod, setPaymentMethod] = useState<'flutterwave' | 'cash_on_delivery'>('cash_on_delivery');
  const [networkProvider, setNetworkProvider] = useState<'mtn' | 'airtel' | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (userData) {
        const [cartData, settingsData] = await Promise.all([
          cartService.getByUserId(userData.id),
          settingsService.get()
        ]);
        setCart(cartData);
        setSettings(settingsData);
        setIsLoading(false);
      }
    };
    fetchData();
  }, [userData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handlePlaceOrder = async () => {
    if (!userData || !cart || cart.items.length === 0) return;

    if (!formData.name || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsPlacingOrder(true);
    try {
      // Calculate pickup date (3 days from now)
      const pickupDate = new Date();
      pickupDate.setDate(pickupDate.getDate() + 3);

      const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const deliveryFee = subtotal >= (settings?.freeDeliveryThreshold || 50) ? 0 : (settings?.deliveryFee || 5.99);
      const total = subtotal + deliveryFee;

      const orderData = {
        userId: userData.id,
        userName: formData.name,
        userEmail: formData.email,
        userPhone: formData.phone,
        items: cart.items,
        subtotal,
        deliveryFee,
        total,
        paymentMethod,
        paymentStatus: 'pending' as const,
        networkProvider,
        status: 'pending' as const,
        pickupDate: pickupDate as any,
        notes: formData.notes
      };

      const orderId = await orderService.create(orderData);
      
      // Clear cart
      await cartService.clear(userData.id);

      toast.success('Order placed successfully!');
      
      if (paymentMethod === 'flutterwave') {
        // Redirect to Flutterwave payment
        toast.info('Redirecting to payment...');
        // In production, integrate Flutterwave here
      }
      
      navigate(`/order/${orderId}`);
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <Button onClick={() => navigate('/products')} className="bg-emerald-600 hover:bg-emerald-700">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal >= (settings?.freeDeliveryThreshold || 50) ? 0 : (settings?.deliveryFee || 5.99);
  const total = subtotal + deliveryFee;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-2xl font-bold mb-6">Checkout</h1>
        
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Form */}
          <div className="space-y-6">
            {/* Contact Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-emerald-600" />
                  Contact Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                        required
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Information */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  Delivery Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="address">Delivery Address</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter your delivery address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter your city"
                    />
                  </div>
                  <div>
                    <Label htmlFor="notes">Order Notes (Optional)</Label>
                    <textarea
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Any special instructions..."
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  Payment Method
                </h2>
                <RadioGroup 
                  value={paymentMethod} 
                  onValueChange={(value) => setPaymentMethod(value as 'flutterwave' | 'cash_on_delivery')}
                  className="space-y-3"
                >
                  <div className={`flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                    paymentMethod === 'cash_on_delivery' ? 'border-emerald-600 bg-emerald-50' : 'hover:bg-gray-50'
                  }`}>
                    <RadioGroupItem value="cash_on_delivery" id="cod" />
                    <Label htmlFor="cod" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Wallet className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">Pay on Delivery</p>
                          <p className="text-sm text-gray-500">Pay when you receive your order</p>
                        </div>
                      </div>
                    </Label>
                  </div>

                  <div className={`flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                    paymentMethod === 'flutterwave' ? 'border-emerald-600 bg-emerald-50' : 'hover:bg-gray-50'
                  }`}>
                    <RadioGroupItem value="flutterwave" id="flutterwave" />
                    <Label htmlFor="flutterwave" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">Pay Now (Flutterwave)</p>
                          <p className="text-sm text-gray-500">Secure online payment</p>
                        </div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>

                {paymentMethod === 'flutterwave' && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <Label className="mb-2 block">Select Network Provider</Label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setNetworkProvider('mtn')}
                        className={`flex-1 p-3 border rounded-lg text-center transition-colors ${
                          networkProvider === 'mtn' ? 'border-emerald-600 bg-emerald-50' : 'hover:bg-gray-100'
                        }`}
                      >
                        <div className="font-bold text-yellow-600">MTN</div>
                        <div className="text-xs text-gray-500">Mobile Money</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNetworkProvider('airtel')}
                        className={`flex-1 p-3 border rounded-lg text-center transition-colors ${
                          networkProvider === 'airtel' ? 'border-emerald-600 bg-emerald-50' : 'hover:bg-gray-100'
                        }`}
                      >
                        <div className="font-bold text-red-600">Airtel</div>
                        <div className="text-xs text-gray-500">Mobile Money</div>
                      </button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary */}
          <div>
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                
                {/* Items */}
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={item.productId} className="flex justify-between items-center py-2 border-b">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={item.image || '/placeholder-product.jpg'}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-sm line-clamp-1">{item.name}</p>
                          <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-emerald-600">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Pickup Info */}
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <div className="flex items-start gap-2">
                    <Truck className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Estimated Pickup Date</p>
                      <p className="text-sm text-gray-600">
                        {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <Button 
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder || (paymentMethod === 'flutterwave' && !networkProvider)}
                >
                  {isPlacingOrder ? 'Placing Order...' : `Place Order - $${total.toFixed(2)}`}
                </Button>

                <div className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-500">
                  <Shield className="w-4 h-4" />
                  <span>Secure checkout</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
