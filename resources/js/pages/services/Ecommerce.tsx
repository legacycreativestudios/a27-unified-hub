import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import axios from "axios";

import { useSEO } from "@/hooks/useSEO";
import ProductCard from "@/components/ecommerce/ProductCard";
import CartDrawer from "@/components/ecommerce/CartDrawer";
import { useCart } from "@/contexts/CartContext";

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

interface Category {
    id: number;
    name: string;
    slug: string;
}

const Ecommerce = () => {
    useSEO({
        title: 'Premium Marketplace - A27 Global Services',
        description: 'Explore our curated marketplace for high-end fashion, electronics, and lifestyle products.',
        canonicalPath: '/services/ecommerce',
    });

    const { itemCount } = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isCartOpen, setIsCartOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [productsRes, categoriesRes] = await Promise.all([
                axios.get('/ecommerce/products', {
                    params: {
                        category_slug: selectedCategory,
                        search: searchQuery
                    }
                }),
                axios.get('/ecommerce/categories')
            ]);
            setProducts(productsRes.data.data); // Pagination data
            setCategories(categoriesRes.data);
        } catch (error) {
            console.error("Error fetching ecommerce data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedCategory, searchQuery]);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            
            {/* Floating Cart Button (Mobile/Desktop) */}
            <motion.div 
                className="fixed bottom-8 right-8 z-50"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
            >
                <Button 
                    size="icon" 
                    className="w-16 h-16 rounded-full bg-primary shadow-2xl shadow-primary/40 relative group"
                    onClick={() => setIsCartOpen(true)}
                >
                    <ShoppingBag className="w-7 h-7" />
                    <AnimatePresence>
                        {itemCount > 0 && (
                            <motion.span 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground border-2 border-primary"
                            >
                                {itemCount}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Button>
            </motion.div>

            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

            {/* Hero Section */}
            <section className="relative pt-32 pb-12 md:pt-44 md:pb-20 px-4 md:px-16 overflow-hidden border-b border-border/10">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
                </div>

                <div className="container mx-auto max-w-7xl relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                        <div className="max-w-3xl">
                            <motion.span 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-primary font-bold tracking-widest text-xs uppercase mb-4 block"
                            >
                                A27 Curated Marketplace
                            </motion.span>
                            <motion.h1 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-5xl md:text-7xl font-heading font-black tracking-tight text-foreground leading-[1.1]"
                            >
                                Curating the <br /><span className="text-primary italic">Exceptional</span>.
                            </motion.h1>
                        </div>
                        <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="hidden md:block text-right max-w-sm"
                        >
                            <p className="text-muted-foreground text-lg leading-relaxed">
                                A meticulously curated selection of premium goods, blending high-end fashion with cutting-edge technology.
                            </p>
                        </motion.div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col md:flex-row gap-6 items-center justify-between py-8 border-y border-border/10">
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
                            <Button
                                variant={selectedCategory === null ? "default" : "secondary"}
                                className="rounded-full px-6 h-10 text-sm font-medium"
                                onClick={() => setSelectedCategory(null)}
                            >
                                All Products
                            </Button>
                            {categories.map((cat) => (
                                <Button
                                    key={cat.id}
                                    variant={selectedCategory === cat.slug ? "default" : "secondary"}
                                    className="rounded-full px-6 h-10 text-sm font-medium whitespace-nowrap"
                                    onClick={() => setSelectedCategory(cat.slug)}
                                >
                                    {cat.name}
                                </Button>
                            ))}
                        </div>

                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input 
                                type="text"
                                placeholder="Search our collection..."
                                className="w-full bg-secondary/30 border border-border/10 rounded-full h-12 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Products Grid */}
            <section className="py-20 px-4 md:px-16 flex-1 bg-background/50">
                <div className="container mx-auto max-w-7xl">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-96 space-y-4">
                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                            <p className="text-muted-foreground font-medium animate-pulse">Curating products...</p>
                        </div>
                    ) : products.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            <AnimatePresence mode="popLayout">
                                {products.map((product, index) => (
                                    <motion.div
                                        key={product.id}
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.5, delay: index * 0.05 }}
                                    >
                                        <ProductCard product={product} />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-96 text-center space-y-6">
                            <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center text-muted-foreground">
                                <Search className="w-10 h-10" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-heading font-bold mb-2">No items found</h3>
                                <p className="text-muted-foreground max-w-md mx-auto">
                                    We couldn't find any products matching your current filters. Try adjusting your search or category selection.
                                </p>
                            </div>
                            <Button 
                                variant="outline" 
                                className="rounded-full px-8 h-12"
                                onClick={() => {
                                    setSelectedCategory(null);
                                    setSearchQuery("");
                                }}
                            >
                                Clear All Filters
                            </Button>
                        </div>
                    )}
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Ecommerce;
