import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowLeft, CreditCard, Truck, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/landing/Footer';
import { useSEO } from '@/hooks/useSEO';

const Checkout = () => {
    useSEO({
        title: 'Checkout - A27 Global Services',
        description: 'Complete your purchase securely.',
    });

    const { cartItems, totalAmount, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // 1: Shipping, 2: Payment (Simulated), 3: Success
    const [orderNumber, setOrderNumber] = useState('');
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zip_code: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/ecommerce/checkout', {
                shipping_address: `${formData.address}, ${formData.city}, ${formData.state}, ${formData.zip_code}`,
                phone: formData.phone,
                payment_method: 'bank_transfer', // Default for now
            });

            setOrderNumber(response.data.order.order_number);
            setStep(3);
            clearCart();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Checkout failed. Please check your stock or try again.');
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0 && step !== 3) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center text-muted-foreground mb-6">
                        <ShoppingBag className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-heading font-black mb-4">Your bag is empty</h2>
                    <p className="text-muted-foreground mb-8 max-w-md">
                        There's nothing to checkout. Head back to our marketplace to find something exceptional.
                    </p>
                    <Button onClick={() => navigate('/services/ecommerce')} className="h-14 px-8 rounded-full text-lg">
                        Back to Marketplace
                    </Button>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            
            <main className="flex-1 container mx-auto max-w-6xl px-4 md:px-16 pt-32 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left Column: Form / Success */}
                    <div className="lg:col-span-7">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="shipping"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8"
                                >
                                    <div>
                                        <button 
                                            onClick={() => navigate('/services/ecommerce')}
                                            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-6 group"
                                        >
                                            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                                            Back to Marketplace
                                        </button>
                                        <h1 className="text-4xl font-heading font-black tracking-tight">Shipping Information</h1>
                                        <p className="text-muted-foreground mt-2">Where should we deliver your curated items?</p>
                                    </div>

                                    {error && (
                                        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3 text-destructive">
                                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                            <p className="text-sm font-medium">{error}</p>
                                        </div>
                                    )}

                                    <form onSubmit={handleCheckout} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="full_name">Full Name</Label>
                                                <Input 
                                                    id="full_name" 
                                                    placeholder="John Doe" 
                                                    required 
                                                    className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                    value={formData.full_name}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="email">Email Address</Label>
                                                <Input 
                                                    id="email" 
                                                    type="email" 
                                                    placeholder="john@example.com" 
                                                    required 
                                                    className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone Number</Label>
                                            <Input 
                                                id="phone" 
                                                placeholder="+234 ..." 
                                                required 
                                                className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="address">Delivery Address</Label>
                                            <Input 
                                                id="address" 
                                                placeholder="Street Address, Apartment, etc." 
                                                required 
                                                className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="city">City</Label>
                                                <Input 
                                                    id="city" 
                                                    required 
                                                    className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                    value={formData.city}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="state">State</Label>
                                                <Input 
                                                    id="state" 
                                                    required 
                                                    className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                    value={formData.state}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                            <div className="space-y-2 col-span-2 md:col-span-1">
                                                <Label htmlFor="zip_code">Zip Code</Label>
                                                <Input 
                                                    id="zip_code" 
                                                    required 
                                                    className="h-12 rounded-xl bg-secondary/20 border-border/50"
                                                    value={formData.zip_code}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        </div>

                                        <Button 
                                            type="submit" 
                                            className="w-full h-14 rounded-full text-lg font-bold shadow-xl shadow-primary/20"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                'Continue to Payment'
                                            )}
                                        </Button>
                                    </form>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center py-20 text-center space-y-6"
                                >
                                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                                        <CheckCircle2 className="w-12 h-12" />
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-heading font-black">Order Placed!</h1>
                                    <p className="text-xl text-muted-foreground max-w-md">
                                        Thank you for your purchase. We've received your order <span className="text-foreground font-bold font-mono">#{orderNumber}</span>.
                                    </p>
                                    <div className="pt-8 flex flex-col sm:flex-row gap-4">
                                        <Button 
                                            onClick={() => navigate('/dashboard')}
                                            variant="outline"
                                            className="h-12 px-8 rounded-full"
                                        >
                                            View My Orders
                                        </Button>
                                        <Button 
                                            onClick={() => navigate('/services/ecommerce')}
                                            className="h-12 px-8 rounded-full"
                                        >
                                            Continue Shopping
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Right Column: Order Summary */}
                    {step !== 3 && (
                        <div className="lg:col-span-5">
                            <div className="bg-secondary/10 border border-border/50 rounded-3xl p-8 sticky top-32">
                                <h2 className="text-2xl font-heading font-bold mb-8">Order Summary</h2>
                                
                                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="flex gap-4">
                                            <div className="w-16 h-16 rounded-xl overflow-hidden bg-secondary/30 shrink-0">
                                                <img 
                                                    src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80'} 
                                                    alt={item.product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 flex flex-col justify-center">
                                                <h4 className="font-semibold text-sm line-clamp-1">{item.product.name}</h4>
                                                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                                            </div>
                                            <div className="text-sm font-bold flex items-center">
                                                {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(item.product.price * item.quantity)}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <Separator className="my-8 bg-border/20" />

                                <div className="space-y-4">
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Subtotal</span>
                                        <span>{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(totalAmount)}</span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Shipping</span>
                                        <span className="text-primary font-medium tracking-wider uppercase text-xs">Calculated at completion</span>
                                    </div>
                                    <Separator className="my-4 bg-border/20" />
                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total</span>
                                        <span className="text-primary">{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(totalAmount)}</span>
                                    </div>
                                </div>

                                <div className="mt-8 p-4 bg-primary/5 rounded-2xl flex items-center gap-4 border border-primary/10">
                                    <Truck className="w-5 h-5 text-primary" />
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        <span className="text-foreground font-semibold block">Free Standard Shipping</span>
                                        Your items will be dispatched within 24-48 hours.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Checkout;
