import { useEffect, useState } from "react";
import { ShoppingBag, ArrowRight, Briefcase, Building, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";
import JobCard from "@/components/jobs/JobCard";
import { PropertyCard } from "@/components/real-estate/PropertyCard";
import ProductCard from "@/components/ecommerce/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useJobs, Job } from "@/hooks/useJobs";
import { useProperties, Property } from "@/hooks/useProperties";

import { useSettings } from "@/hooks/useSettings";

const DiscoveryFeed = () => {
    const { settings: featureSettings, loading: settingsLoading } = useSettings('features');
    const { settings: designSettings } = useSettings('design');
    
    const isModuleEnabled = (moduleKey: string) => {
        if (settingsLoading) return false;
        const setting = featureSettings.find(s => s.key === moduleKey);
        return setting ? setting.value === "1" : true;
    };

    const recruitmentEnabled = isModuleEnabled('enable_recruitment');
    const realEstateEnabled = isModuleEnabled('enable_real_estate');
    const ecommerceEnabled = isModuleEnabled('enable_ecommerce');
    const cleaningEnabled = isModuleEnabled('enable_cleaning');
    const designEnabled = isModuleEnabled('enable_interior_design');

    const servicesConfig = designSettings.find(s => s.key === 'services_config')?.value;
    const parsedServices = servicesConfig ? (typeof servicesConfig === 'string' ? JSON.parse(servicesConfig) : servicesConfig) : [];

    const { 
        jobs, 
        fetchJobs, 
        isLoading: jobsLoading 
    } = useJobs({ enabled: recruitmentEnabled });

    const { 
        featured: properties, 
        fetchFeatured: fetchProperties, 
        isLoading: propsLoading,
        formatPrice,
        getPropertyTypeLabel
    } = useProperties({ enabled: realEstateEnabled });

    const [products, setProducts] = useState<any[]>([]);
    const [productsLoading, setProductsLoading] = useState(true);

    const fetchProducts = async () => {
        if (!ecommerceEnabled) {
            setProductsLoading(false);
            return;
        }
        setProductsLoading(true);
        try {
            const res = await axios.get('/ecommerce/products?per_page=5');
            setProducts(res.data.data || res.data || []);
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setProductsLoading(false);
        }
    };

    useEffect(() => {
        if (recruitmentEnabled) fetchJobs({ sort: 'latest' }, 1);
        if (realEstateEnabled) fetchProperties();
        if (ecommerceEnabled) fetchProducts();
    }, [recruitmentEnabled, realEstateEnabled, ecommerceEnabled]);


    return (
        <section id="services" className="pt-0 pb-24 bg-background relative overflow-hidden">
            <div className="container mx-auto px-4 md:px-16 relative z-10">

                <div className="space-y-24">
                    {/* Jobs Section */}
                    {recruitmentEnabled && (
                        <div>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-plum/10 text-plum shadow-inner">
                                        <Briefcase className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-heading font-medium tracking-tight">Latest Job Posts</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" className="text-muted-foreground hover:text-plum text-xs sm:text-sm px-2 sm:px-4" asChild>
                                        <Link to="/jobs">
                                            View All Jobs <ArrowRight className="ml-1 sm:ml-2 w-3 h-3 sm:w-4 h-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {jobsLoading ? (
                                    [1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)
                                ) : jobs.length > 0 ? (
                                    jobs.slice(0, 5).map((job: Job) => (
                                        <div key={job.id}>
                                            <JobCard job={job} layout="grid" />
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full p-12 text-center rounded-3xl border border-dashed border-border bg-secondary/10 backdrop-blur-sm">
                                        <p className="text-lg text-muted-foreground">No active job listings at the moment.</p>
                                        <Button variant="link" asChild className="mt-4 text-plum font-semibold text-lg">
                                            <Link to="/jobs">Visit Job Board</Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Properties Section */}
                    {realEstateEnabled && (
                        <div>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary shadow-inner">
                                        <Building className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-heading font-medium tracking-tight">Featured Properties</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" className="text-muted-foreground hover:text-primary text-xs sm:text-sm px-2 sm:px-4" asChild>
                                        <Link to="/real-estate/properties">
                                            View All Properties <ArrowRight className="ml-1 sm:ml-2 w-3 h-3 sm:w-4 h-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {propsLoading ? (
                                    [1, 2, 3].map(i => <Skeleton key={i} className="h-[400px] w-full rounded-2xl" />)
                                ) : properties.length > 0 ? (
                                    properties.slice(0, 3).map((prop: Property) => (
                                        <div key={prop.id}>
                                            <PropertyCard 
                                                property={prop} 
                                                linkPrefix="/real-estate/properties"
                                                formatPrice={formatPrice}
                                                getPropertyTypeLabel={getPropertyTypeLabel}
                                            />
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full p-12 text-center rounded-3xl border border-dashed border-border bg-secondary/10 backdrop-blur-sm">
                                        <p className="text-lg text-muted-foreground">No available properties at the moment.</p>
                                        <Button variant="link" asChild className="mt-4 text-primary font-semibold text-lg">
                                            <Link to="/real-estate/properties">View Catalog</Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Ecommerce Section */}
                    {ecommerceEnabled && (
                        <div>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500 shadow-inner">
                                        <ShoppingBag className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-heading font-medium tracking-tight">Marketplace</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" className="text-muted-foreground hover:text-blue-500 text-xs sm:text-sm px-2 sm:px-4" asChild>
                                        <Link to="/services/ecommerce">
                                            Browse Marketplace <ArrowRight className="ml-1 sm:ml-2 w-3 h-3 sm:w-4 h-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-4">
                                {productsLoading ? (
                                    [1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)
                                ) : products.length > 0 ? (
                                    products.slice(0, 5).map((product: any) => (
                                        <div key={product.id}>
                                            <ProductCard product={product} />
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full p-12 text-center rounded-3xl border border-dashed border-border bg-secondary/10 backdrop-blur-sm">
                                        <p className="text-lg text-muted-foreground">No featured products available at the moment.</p>
                                        <Button variant="link" asChild className="mt-4 text-blue-500 font-semibold text-lg">
                                            <Link to="/services/ecommerce">Visit Store</Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Services Highlights (Dynamic / Fallback) */}
                <div className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {parsedServices.length > 0 ? (
                        parsedServices.map((service: any) => (
                            <Link key={service.id} to={service.link || "#"} className="group">
                                <div className="p-8 rounded-3xl bg-secondary/30 border border-border/50 hover:border-plum/30 hover:bg-plum/5 transition-all duration-300 h-full">
                                    <div className="w-10 h-10 text-plum mb-6 group-hover:scale-110 transition-transform flex items-center justify-center">
                                         <Sparkles className="w-8 h-8" />
                                    </div>
                                    <h4 className="text-xl font-heading font-medium mb-2">{service.title}</h4>
                                    <p className="text-sm text-muted-foreground">{service.description}</p>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <>
                            {cleaningEnabled && (
                                <Link to="/services/cleaning" className="group">
                                    <div className="p-8 rounded-3xl bg-secondary/30 border border-border/50 hover:border-plum/30 hover:bg-plum/5 transition-all duration-300 h-full">
                                        <div className="w-10 h-10 text-plum mb-6 group-hover:scale-110 transition-transform">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
                                        </div>
                                        <h4 className="text-xl font-heading font-medium mb-2">Cleaning</h4>
                                        <p className="text-sm text-muted-foreground">Professional maintenance for premium spaces.</p>
                                    </div>
                                </Link>
                            )}
                            {designEnabled && (
                                <Link to="/services/interior-design" className="group">
                                    <div className="p-8 rounded-3xl bg-secondary/30 border border-border/50 hover:border-plum/30 hover:bg-plum/5 transition-all duration-300 h-full">
                                        <div className="w-10 h-10 text-plum mb-6 group-hover:scale-110 transition-transform">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 5 5"/><path d="m8.5 8.5 1 1"/></svg>
                                        </div>
                                        <h4 className="text-xl font-heading font-medium mb-2">Design</h4>
                                        <p className="text-sm text-muted-foreground">Atmospheric engineering & lifestyle curation.</p>
                                    </div>
                                </Link>
                            )}
                            <Link to="/register" className="group col-span-1 md:col-span-2 lg:col-span-2">
                                <div className="p-8 rounded-3xl bg-primary text-primary-foreground border border-primary/20 hover:bg-primary/90 transition-all duration-300 h-full relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10">
                                        <Briefcase className="w-32 h-32" />
                                    </div>
                                    <h4 className="text-2xl font-heading font-medium mb-2">Join the Ecosystem</h4>
                                    <p className="text-primary-foreground/80 max-w-md">Find your next role within our curated network of premium clients and projects.</p>
                                    <div className="mt-6 flex items-center font-medium">
                                        Get Started Now <ArrowRight className="ml-2 w-5 h-5" />
                                    </div>
                                </div>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};

export default DiscoveryFeed;
