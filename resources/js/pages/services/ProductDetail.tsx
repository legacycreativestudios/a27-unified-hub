import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
    ShoppingBag, ArrowLeft, ChevronLeft, ChevronRight, 
    Star, ShieldCheck, Truck, RefreshCcw, 
    Plus, Minus, ShoppingCart, Share2, Heart
} from "lucide-react";
import axios from "axios";
import { useCart } from "@/contexts/CartContext";
import { useSEO, structuredData } from "@/hooks/useSEO";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import ProductCard from "@/components/ecommerce/ProductCard";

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

const ProductDetail = () => {
    const { slug } = useParams();
    const { addToCart } = useCart();
    
    const [product, setProduct] = useState<Product | null>(null);
    const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [imageIndex, setImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);

    useSEO({
        title: product ? `${product.name} — Premium Marketplace` : 'Product Details',
        description: product ? product.description.substring(0, 160) : 'View product details on A27 Global Services.',
        canonicalPath: slug ? `/services/ecommerce/product/${slug}` : undefined,
        structuredData: product ? structuredData.product({
            name: product.name,
            description: product.description,
            image: product.images?.[0],
            sku: `PROD-${product.id}`,
            brand: 'A27 Global',
            offers: {
                price: product.price,
                currency: 'NGN',
                availability: product.stock_quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
            }
        }) : undefined,
    });

    useEffect(() => {
        const fetchProduct = async () => {
            if (!slug) return;
            setLoading(true);
            try {
                const response = await axios.get(`/ecommerce/products/${slug}`);
                setProduct(response.data.product);
                setSimilarProducts(response.data.similar || []);
                setImageIndex(0);
            } catch (error) {
                console.error("Failed to fetch product:", error);
                toast.error("Product not found");
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [slug]);

    const handleAddToCart = async () => {
        if (!product) return;
        setIsAdding(true);
        try {
            await addToCart(product, quantity);
            toast.success(`${quantity} ${product.name} added to cart`);
        } catch (error) {
            toast.error("Failed to add to cart");
        } finally {
            setIsAdding(false);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            maximumFractionDigits: 0
        }).format(price);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Navbar />
                <div className="flex-1 pt-32 pb-16 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <Skeleton className="aspect-square rounded-[2.5rem]" />
                        <div className="space-y-6">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-12 w-3/4" />
                            <Skeleton className="h-8 w-1/4" />
                            <Skeleton className="h-32 w-full" />
                            <div className="flex gap-4">
                                <Skeleton className="h-14 w-32 rounded-2xl" />
                                <Skeleton className="h-14 flex-1 rounded-2xl" />
                            </div>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center mt-20">
                    <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-6">
                        <ShoppingBag className="w-12 h-12 text-muted-foreground/50" />
                    </div>
                    <h2 className="text-3xl font-bold font-heading mb-4">Product Not Found</h2>
                    <p className="text-muted-foreground max-w-md mb-8">
                        The requested masterpiece is currently unavailable or has been removed from our collection.
                    </p>
                    <Button asChild size="lg" className="rounded-full px-8">
                        <Link to="/services/ecommerce">Return to Marketplace</Link>
                    </Button>
                </div>
                <Footer />
            </div>
        );
    }

    const allImages = product.images && product.images.length > 0 
        ? product.images 
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=80'];

    return (
        <div className="min-h-screen bg-background flex flex-col selection:bg-primary/20">
            <Navbar />

            <main className="flex-1 pt-28 pb-32 md:pb-20">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    
                    {/* Breadcrumbs & Actions */}
                    <div className="flex justify-between items-center mb-8">
                        <Link to="/services/ecommerce" className="group flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                            Marketplace
                        </Link>
                        <div className="flex gap-3">
                            <Button variant="outline" size="icon" className="rounded-full border-border/50 hover:bg-secondary">
                                <Share2 size={18} />
                            </Button>
                            <Button variant="outline" size="icon" className="rounded-full border-border/50 hover:bg-secondary">
                                <Heart size={18} />
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                        
                        {/* Image Gallery */}
                        <div className="lg:col-span-7 space-y-6">
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="relative aspect-square rounded-[3rem] overflow-hidden bg-secondary/30 border border-border/50 shadow-2xl group"
                            >
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={imageIndex}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.6 }}
                                        src={allImages[imageIndex]}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </AnimatePresence>

                                {/* Gallery Navigation */}
                                {allImages.length > 1 && (
                                    <>
                                        <button 
                                            onClick={() => setImageIndex(prev => (prev > 0 ? prev - 1 : allImages.length - 1))}
                                            className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <ChevronLeft size={24} />
                                        </button>
                                        <button 
                                            onClick={() => setImageIndex(prev => (prev < allImages.length - 1 ? prev + 1 : 0))}
                                            className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <ChevronRight size={24} />
                                        </button>
                                    </>
                                )}

                                {/* Zoom Button Placeholder */}
                                <div className="absolute top-6 right-6 p-2 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 text-white/70">
                                    <Badge variant="outline" className="text-[10px] border-none text-white uppercase tracking-widest font-bold">
                                        Premium Build
                                    </Badge>
                                </div>
                            </motion.div>

                            {/* Thumbnails */}
                            {allImages.length > 1 && (
                                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                                    {allImages.map((img, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setImageIndex(idx)}
                                            className={`relative flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${imageIndex === idx ? 'border-primary ring-4 ring-primary/20 scale-90' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                        >
                                            <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="lg:col-span-5 flex flex-col justify-center">
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-8"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <Badge variant="outline" className="rounded-full bg-primary/5 text-primary border-primary/20 px-3 py-1 font-bold uppercase tracking-widest text-[10px]">
                                            {product.category?.name || 'Curated Goods'}
                                        </Badge>
                                        <div className="flex items-center gap-1 text-amber-500">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={12} fill={i < 4 ? "currentColor" : "none"} />
                                            ))}
                                            <span className="text-[10px] text-muted-foreground font-bold ml-1 uppercase">(4.9/5)</span>
                                        </div>
                                    </div>
                                    
                                    <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight leading-tight">
                                        {product.name}
                                    </h1>
                                    
                                    <div className="flex items-end gap-3 font-heading">
                                        <span className="text-4xl font-black text-primary tracking-tighter">
                                            {formatPrice(product.price)}
                                        </span>
                                        <span className="text-sm text-muted-foreground line-through mb-2 opacity-50">
                                            {formatPrice(product.price * 1.2)}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-6 bg-secondary/20 rounded-[2rem] border border-border/50 backdrop-blur-sm">
                                    <p className="text-muted-foreground leading-relaxed font-medium">
                                        {product.description}
                                    </p>
                                </div>

                                {/* Purchase Controls */}
                                <div className="space-y-6 pt-4">
                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center bg-secondary/40 border border-border/50 p-1 rounded-2xl">
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="rounded-xl h-10 w-10 hover:bg-background"
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            >
                                                <Minus size={14} />
                                            </Button>
                                            <span className="w-12 text-center font-bold font-mono text-lg">{quantity}</span>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="rounded-xl h-10 w-10 hover:bg-background"
                                                onClick={() => setQuantity(quantity + 1)}
                                            >
                                                <Plus size={14} />
                                            </Button>
                                        </div>
                                        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
                                            {product.stock_quantity > 0 
                                                ? `${product.stock_quantity} pieces available`
                                                : <span className="text-destructive">Sold Out</span>}
                                        </div>
                                    </div>

                                    <Button 
                                        className="w-full h-16 rounded-[1.5rem] text-lg font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all group"
                                        disabled={product.stock_quantity <= 0 || isAdding}
                                        onClick={handleAddToCart}
                                    >
                                        <ShoppingCart className="mr-3 h-5 w-5 group-hover:animate-bounce" />
                                        {isAdding ? "Securing Piece..." : "Add to Private Cart"}
                                    </Button>
                                </div>

                                {/* Trust Badges */}
                                <div className="grid grid-cols-2 gap-4 pt-4">
                                    <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                                        <ShieldCheck className="h-5 w-5 text-primary" />
                                        <span className="text-[10px] font-black uppercase tracking-wider">Authenticated</span>
                                    </div>
                                    <div className="flex items-center gap-3 p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                                        <Truck className="h-5 w-5 text-emerald-500" />
                                        <span className="text-[10px] font-black uppercase tracking-wider">Fast Delivery</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    {/* Additional Details */}
                    <div className="mt-28 grid grid-cols-1 md:grid-cols-3 gap-12 border-t border-border/50 pt-20">
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold font-heading">The Standard</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                                Every item in our marketplace undergoes a rigorous 27-point vetting process to ensure authenticity, quality, and performance.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold font-heading">Shipping & Logistics</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed font-medium flex items-start gap-2">
                                <Truck size={16} className="text-primary shrink-0 mt-0.5" />
                                Next-day delivery available for metro areas. Worldwide priority shipping for international curators.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold font-heading">A27 Guarantee</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed font-medium flex items-start gap-2">
                                <RefreshCcw size={16} className="text-primary shrink-0 mt-0.5" />
                                Not satisfied? Enjoy a 48-hour no-questions-asked return policy for all verified premium goods.
                            </p>
                        </div>
                    </div>

                    {/* Similar Products */}
                    {similarProducts.length > 0 && (
                        <div className="mt-40 space-y-12">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                                <div className="space-y-2">
                                    <h2 className="text-4xl font-heading font-black tracking-tight">Curation of <span className="text-primary italic">Excellence</span></h2>
                                    <p className="text-muted-foreground text-lg font-medium italic opacity-70">Inspired by your current selection within the {product.category?.name} archive.</p>
                                </div>
                                <Button variant="link" asChild className="p-0 h-auto font-black uppercase tracking-widest text-xs">
                                    <Link to="/services/ecommerce" className="flex items-center">
                                        View Collection <ChevronRight size={14} className="ml-1" />
                                    </Link>
                                </Button>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                                {similarProducts.map((sim) => (
                                    <ProductCard key={sim.id} product={sim} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Mobile Sticky CTA */}
            <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-4 bg-background/80 backdrop-blur-xl border-t border-border flex items-center justify-between animate-in slide-in-from-bottom duration-500">
                <div className="space-y-0.5">
                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground leading-none">Price</p>
                    <p className="text-xl font-black text-primary leading-none">{formatPrice(product.price)}</p>
                </div>
                <Button 
                    className="rounded-2xl px-8 h-12 font-bold shadow-lg shadow-primary/20"
                    disabled={product.stock_quantity <= 0 || isAdding}
                    onClick={handleAddToCart}
                >
                    <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                </Button>
            </div>

            <Footer />
        </div>
    );
};

export default ProductDetail;
