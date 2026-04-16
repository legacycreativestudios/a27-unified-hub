import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useCart } from '@/contexts/CartContext';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';

interface Product {
    id: number;
    name: string;
    slug: string;
    description: string;
    price: number;
    images?: string[];
    stock_quantity: number;
    category?: {
        name: string;
    };
}

interface ProductCardProps {
    product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { addToCart } = useCart();
    
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
        }).format(price);
    };

    const imageUrl = product.images && product.images.length > 0 
        ? product.images[0] 
        : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80';

    return (
        <Card className="group overflow-hidden border-border/50 bg-secondary/10 hover:bg-secondary/20 transition-all duration-500 rounded-2xl">
            <div className="relative aspect-square overflow-hidden">
                <Link to={`/services/ecommerce/product/${product.slug}`}>
                    <motion.img
                        src={imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        whileHover={{ scale: 1.05 }}
                    />
                </Link>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4">
                    <Button 
                        size="icon" 
                        variant="secondary" 
                        className="rounded-full w-12 h-12 bg-white/90 hover:bg-white text-primary hover:scale-110 transition-transform"
                        onClick={(e) => {
                            e.preventDefault();
                            addToCart(product);
                        }}
                        disabled={product.stock_quantity <= 0}
                    >
                        <ShoppingCart className="w-5 h-5" />
                    </Button>
                    <Button 
                        asChild
                        size="icon" 
                        variant="secondary" 
                        className="rounded-full w-12 h-12 bg-white/90 hover:bg-white text-primary hover:scale-110 transition-transform"
                    >
                        <Link to={`/services/ecommerce/product/${product.slug}`}>
                            <Eye className="w-5 h-5" />
                        </Link>
                    </Button>
                </div>
                {product.stock_quantity <= 0 && (
                    <div className="absolute top-4 left-4">
                        <Badge variant="destructive" className="rounded-full">Out of Stock</Badge>
                    </div>
                )}
                {product.category && (
                    <div className="absolute top-4 right-4">
                        <Badge variant="outline" className="rounded-full bg-background/80 backdrop-blur-sm border-none text-[10px] uppercase tracking-wider font-bold">
                            {product.category.name}
                        </Badge>
                    </div>
                )}
            </div>
            <CardContent className="p-5">
                <Link to={`/services/ecommerce/product/${product.slug}`}>
                    <h3 className="text-lg font-heading font-semibold text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1">
                        {product.name}
                    </h3>
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[40px]">
                    {product.description}
                </p>
                <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-foreground">
                        {formatPrice(product.price)}
                    </span>
                </div>
            </CardContent>
            <CardFooter className="px-5 pb-5 pt-0">
                <Button 
                    className="w-full rounded-full h-11 font-medium group-hover:bg-primary group-hover:text-primary-foreground transition-all"
                    variant="outline"
                    onClick={() => addToCart(product)}
                    disabled={product.stock_quantity <= 0}
                >
                    {product.stock_quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default ProductCard;
