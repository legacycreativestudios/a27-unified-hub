import React from 'react';
import { ShoppingBag, X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
    const { cartItems, updateQuantity, removeFromCart, totalAmount, itemCount } = useCart();

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
        }).format(price);
    };

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="w-full sm:max-w-md flex flex-col p-0 border-l border-border/50 bg-background/95 backdrop-blur-xl">
                <SheetHeader className="p-6 border-b border-border/10">
                    <div className="flex items-center justify-between">
                        <SheetTitle className="text-2xl font-heading font-bold flex items-center gap-3">
                            <ShoppingBag className="w-6 h-6 text-primary" />
                            Your Bag
                            {itemCount > 0 && (
                                <span className="text-sm font-normal text-muted-foreground ml-2">
                                    ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                                </span>
                            )}
                        </SheetTitle>
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-hidden">
                    <ScrollArea className="h-full px-6">
                        {cartItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                                <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center text-muted-foreground mb-4">
                                    <ShoppingBag className="w-10 h-10" />
                                </div>
                                <h3 className="text-xl font-heading font-semibold">Your bag is empty</h3>
                                <p className="text-muted-foreground max-w-[250px]">
                                    Looks like you haven't added anything to your cart yet.
                                </p>
                                <Button 
                                    onClick={onClose} 
                                    variant="outline" 
                                    className="rounded-full px-8 h-12 mt-4"
                                >
                                    Start Shopping
                                </Button>
                            </div>
                        ) : (
                            <div className="py-6 space-y-6">
                                <AnimatePresence mode="popLayout">
                                    {cartItems.map((item) => (
                                        <motion.div
                                            key={item.id}
                                            layout
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="flex gap-4 group"
                                        >
                                            <div className="w-24 h-24 rounded-xl overflow-hidden bg-secondary/20 flex-shrink-0 border border-border/10">
                                                <img 
                                                    src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'} 
                                                    alt={item.product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between py-1">
                                                <div>
                                                    <div className="flex justify-between items-start">
                                                        <h4 className="font-semibold text-foreground line-clamp-1 pr-4">
                                                            {item.product.name}
                                                        </h4>
                                                        <button 
                                                            onClick={() => removeFromCart(item.id)}
                                                            className="text-muted-foreground hover:text-destructive transition-colors p-1"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <p className="text-sm font-medium text-primary mt-1">
                                                        {formatPrice(item.product.price)}
                                                    </p>
                                                </div>
                                                <div className="flex items-center justify-between mt-4">
                                                    <div className="flex items-center border border-border/50 rounded-full bg-secondary/10 p-1">
                                                        <button 
                                                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                                            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-background transition-colors"
                                                        >
                                                            <Minus className="w-3 h-3" />
                                                        </button>
                                                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                                        <button 
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-background transition-colors"
                                                        >
                                                            <Plus className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                    <p className="font-bold text-foreground">
                                                        {formatPrice(item.product.price * item.quantity)}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </ScrollArea>
                </div>

                {cartItems.length > 0 && (
                    <SheetFooter className="p-6 border-t border-border/10 bg-secondary/5">
                        <div className="w-full space-y-4">
                            <div className="flex items-center justify-between text-lg font-bold">
                                <span>Subtotal</span>
                                <span>{formatPrice(totalAmount)}</span>
                            </div>
                            <p className="text-xs text-muted-foreground text-center">
                                Shipping and taxes calculated at checkout.
                            </p>
                            <Button className="w-full h-14 rounded-full text-lg font-bold group shadow-xl shadow-primary/10" asChild>
                                <Link to="/services/checkout" onClick={onClose}>
                                    Checkout Now
                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                            <Button 
                                variant="ghost" 
                                onClick={onClose}
                                className="w-full h-10 rounded-full text-muted-foreground"
                            >
                                Continue Shopping
                            </Button>
                        </div>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    );
};

export default CartDrawer;
