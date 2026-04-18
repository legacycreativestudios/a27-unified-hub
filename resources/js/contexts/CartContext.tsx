import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

interface Product {
    id: number;
    name: string;
    slug: string;
    price: number;
    images?: string[];
}

interface CartItem {
    id: number;
    product_id: number;
    quantity: number;
    product: Product;
}

interface CartContextType {
    cartItems: CartItem[];
    addToCart: (product: Product, quantity?: number) => Promise<void>;
    updateQuantity: (cartItemId: number, quantity: number) => Promise<void>;
    removeFromCart: (cartItemId: number) => Promise<void>;
    clearCart: () => void;
    totalAmount: number;
    itemCount: number;
    isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

import { useSettings } from '@/hooks/useSettings';

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const { settings: featureSettings, loading: settingsLoading } = useSettings('features');
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const isEcommerceEnabled = () => {
        if (user && (user.role === 'admin' || user.role === 'staff')) return true; // Admins and Staff bypass
        if (settingsLoading) return false; // Wait for settings to load
        const setting = featureSettings.find(s => s.key === 'enable_ecommerce');
        return setting ? setting.value === "1" : true;
    };

    const fetchCart = async () => {
        if (!user || !isEcommerceEnabled()) {
            if (cartItems.length > 0) {
                setCartItems([]);
            }
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.get('/ecommerce/cart');
            setCartItems(response.data);
        } catch (error) {
            console.error('Failed to fetch cart:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, [user, featureSettings]);

    const addToCart = async (product: Product, quantity: number = 1) => {
        if (!user) {
            toast.error('Please login to add items to cart');
            return;
        }

        try {
            const existingItem = cartItems.find(item => item.product_id === product.id);
            const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;
            
            const response = await axios.post('/ecommerce/cart', {
                product_id: product.id,
                quantity: newQuantity
            });

            if (existingItem) {
                setCartItems(cartItems.map(item => 
                    item.product_id === product.id ? response.data.cart_item : item
                ));
            } else {
                setCartItems([...cartItems, response.data.cart_item]);
            }
            
            toast.success(`${product.name} added to cart`);
        } catch (error) {
            toast.error('Failed to add item to cart');
        }
    };

    const updateQuantity = async (cartItemId: number, quantity: number) => {
        const item = cartItems.find(i => i.id === cartItemId);
        if (!item) return;

        try {
            const response = await axios.post('/ecommerce/cart', {
                product_id: item.product_id,
                quantity: quantity
            });

            setCartItems(cartItems.map(i => 
                i.id === cartItemId ? response.data.cart_item : i
            ));
        } catch (error) {
            toast.error('Failed to update quantity');
        }
    };

    const removeFromCart = async (cartItemId: number) => {
        try {
            await axios.delete(`/ecommerce/cart/${cartItemId}`);
            setCartItems(cartItems.filter(item => item.id !== cartItemId));
            toast.info('Item removed from cart');
        } catch (error) {
            toast.error('Failed to remove item');
        }
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const totalAmount = cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            totalAmount,
            itemCount,
            isLoading
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
