import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, X, Image as ImageIcon, Plus } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import MediaPickerModal from "@/components/media/MediaPickerModal";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from "@/components/ui/accordion";
import { MediaItem } from "@/types/media";

const AdminCreateProperty = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(isEdit);

    // UI States
    const [isFeaturedPickerOpen, setIsFeaturedPickerOpen] = useState(false);
    const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        property_type: "",
        listing_type: "sale",
        price: "",
        bedrooms: "",
        bathrooms: "",
        address: "",
        city: "",
        state: "",
        status: "available",
        is_featured: false,
        featured_image: null as string | null,
        images: [] as string[],
    });

    useEffect(() => {
        if (isEdit) {
            fetchProperty();
        }
    }, [id]);

    const fetchProperty = async () => {
        try {
            const response = await axios.get(`/admin/real-estate/properties/${id}`);
            const data = response.data;

            setFormData({
                title: data.title || "",
                description: data.description || "",
                property_type: data.property_type || "",
                listing_type: data.listing_type || "sale",
                price: data.price?.toString() || "",
                bedrooms: data.bedrooms?.toString() || "",
                bathrooms: data.bathrooms?.toString() || "",
                address: data.address || "",
                city: data.city || "",
                state: data.state || "",
                status: data.status || "available",
                is_featured: data.is_featured || false,
                featured_image: data.images?.[0] || null,
                images: data.images ? data.images.slice(1) : [],
            });
        } catch (error) {
            console.error("Failed to fetch property:", error);
            toast.error("Failed to load property details");
        } finally {
            setIsFetching(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDescriptionChange = (value: string) => {
        setFormData(prev => ({ ...prev, description: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSwitchChange = (checked: boolean) => {
        setFormData(prev => ({ ...prev, is_featured: checked }));
    };

    const handleMediaSelect = (selected: MediaItem | MediaItem[]) => {
        if (isFeaturedPickerOpen) {
            const item = selected as MediaItem;
            setFormData(prev => ({ ...prev, featured_image: item.path }));
        } else if (isGalleryPickerOpen) {
            const items = selected as MediaItem[];
            setFormData(prev => ({
                ...prev,
                images: [...prev.images, ...items.map(i => i.path)]
            }));
        }
    };

    const handleRemoveImage = (indexToRemove: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleRemoveFeaturedImage = () => {
        setFormData(prev => ({
            ...prev,
            featured_image: null
        }));
    };

    const handleSubmit = async (e: React.FormEvent, statusOverride?: string) => {
        if (e) e.preventDefault();
        setIsLoading(true);
        try {
            const finalStatus = statusOverride || formData.status;
            const isDraft = finalStatus === 'draft';

            // Combine featured image and gallery images
            const finalImages = formData.featured_image
                ? [formData.featured_image, ...formData.images]
                : formData.images;

            // Manual Validation
            if (!formData.title.trim()) {
                toast.error("Property title is required");
                setIsLoading(false);
                return;
            }

            if (!isDraft) {
                // Validation for non-drafts (Publishing)
                const requiredFields = [
                    { key: 'property_type', label: 'Property Type' },
                    { key: 'listing_type', label: 'Listing Type' },
                    { key: 'price', label: 'Price' },
                    { key: 'bedrooms', label: 'Bedrooms' },
                    { key: 'bathrooms', label: 'Bathrooms' },
                    { key: 'address', label: 'Full Address' },
                    { key: 'city', label: 'City' },
                    { key: 'state', label: 'State' },
                ];

                for (const field of requiredFields) {
                    if (!formData[field.key as keyof typeof formData]) {
                        toast.error(`${field.label} is required to publish`);
                        setIsLoading(false);
                        return;
                    }
                }

                if (!formData.featured_image) {
                    toast.error("Featured image is required to publish");
                    setIsLoading(false);
                    return;
                }
            }

            const payload = {
                ...formData,
                status: finalStatus,
                images: finalImages,
                price: formData.price ? parseFloat(formData.price) : 0,
                bedrooms: parseInt(formData.bedrooms) || 0,
                bathrooms: parseInt(formData.bathrooms) || 0,
            };

            if (isEdit) {
                await axios.put(`/admin/real-estate/properties/${id}`, payload);
                toast.success("Property updated successfully");
            } else {
                await axios.post('/admin/real-estate/properties', payload);
                toast.success("Property listed successfully");
            }
            navigate('/dashboard/admin/real-estate/properties');
        } catch (error: any) {
            console.error("Failed to save property:", error);
            toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} property`);
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[400px]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" asChild className="shrink-0">
                            <Link to="/dashboard/admin/real-estate/properties">
                                <ArrowLeft className="w-4 h-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold">{isEdit ? 'Edit Property' : 'List New Property'}</h1>
                            <p className="text-xs md:text-sm text-muted-foreground">{isEdit ? 'Update property details' : 'Add a new property to the portfolio'}</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
                    <Accordion type="multiple" defaultValue={["basic", "specs", "media"]} className="space-y-4">
                        {/* Basic Info */}
                        <AccordionItem value="basic" className="border-none shadow-none">
                            <AccordionTrigger className="hover:no-underline py-4">
                                <span className="text-lg font-semibold">Basic Information</span>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2 pb-6 space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Property Title</Label>
                                    <Input
                                        id="title"
                                        name="title"
                                        placeholder="e.g. Modern Luxury Villa in Lekki"
                                        value={formData.title}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="listing_type">Listing Type</Label>
                                        <Select
                                            value={formData.listing_type}
                                            onValueChange={(val) => handleSelectChange('listing_type', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="sale">For Sale</SelectItem>
                                                <SelectItem value="rent">For Rent</SelectItem>
                                                <SelectItem value="short_let">Short Let</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="property_type">Property Type</Label>
                                        <Select
                                            value={formData.property_type}
                                            onValueChange={(val) => handleSelectChange('property_type', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="apartment">Apartment</SelectItem>
                                                <SelectItem value="house">House</SelectItem>
                                                <SelectItem value="land">Land</SelectItem>
                                                <SelectItem value="commercial">Commercial</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="price">Price (NGN)</Label>
                                    <Input
                                        id="price"
                                        name="price"
                                        type="number"
                                        placeholder="0.00"
                                        value={formData.price}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="description">Description</Label>
                                    <RichTextEditor
                                        value={formData.description}
                                        onChange={handleDescriptionChange}
                                        placeholder="Detailed description of the property..."
                                        className="min-h-[300px]"
                                    />
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        {/* Features & Location */}
                        <AccordionItem value="specs" className="border-none shadow-none">
                            <AccordionTrigger className="hover:no-underline py-4">
                                <span className="text-lg font-semibold">Specs & Location</span>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2 pb-6 space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="bedrooms">Bedrooms</Label>
                                        <Input
                                            id="bedrooms"
                                            name="bedrooms"
                                            type="number"
                                            min="0"
                                            value={formData.bedrooms}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="bathrooms">Bathrooms</Label>
                                        <Input
                                            id="bathrooms"
                                            name="bathrooms"
                                            type="number"
                                            min="0"
                                            value={formData.bathrooms}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="address">Full Address</Label>
                                    <Input
                                        id="address"
                                        name="address"
                                        placeholder="123 Street Name"
                                        value={formData.address}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="city">City/Area</Label>
                                        <Input
                                            id="city"
                                            name="city"
                                            placeholder="e.g. Lekki Phase 1"
                                            value={formData.city}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="state">State</Label>
                                        <Input
                                            id="state"
                                            name="state"
                                            placeholder="e.g. Lagos"
                                            value={formData.state}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <Switch
                                        id="is_featured"
                                        checked={formData.is_featured}
                                        onCheckedChange={handleSwitchChange}
                                    />
                                    <Label htmlFor="is_featured" className="cursor-pointer">Mark as Featured Property</Label>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        {/* Media Section */}
                        <AccordionItem value="media" className="border-none shadow-none">
                            <AccordionTrigger className="hover:no-underline py-4">
                                <span className="text-lg font-semibold">Property Media</span>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2 pb-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                    {/* Featured Image */}
                                    <div className="bg-muted/20 border-2 border-dashed rounded-xl p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-sm font-medium">Featured Image</Label>
                                            {formData.featured_image && (
                                                <Button variant="ghost" size="sm" onClick={handleRemoveFeaturedImage} className="h-7 text-xs text-red-500 hover:text-red-600 px-2">
                                                    Remove
                                                </Button>
                                            )}
                                        </div>

                                        {!formData.featured_image ? (
                                            <button
                                                type="button"
                                                onClick={() => setIsFeaturedPickerOpen(true)}
                                                className="w-full aspect-video rounded-lg border flex flex-col items-center justify-center gap-2 hover:bg-background transition-colors"
                                            >
                                                <div className="p-2 rounded-full bg-primary/10">
                                                    <ImageIcon className="w-5 h-5 text-primary" />
                                                </div>
                                                <span className="text-sm text-muted-foreground">Select Main Image</span>
                                            </button>
                                        ) : (
                                            <div className="relative group aspect-video bg-muted rounded-lg overflow-hidden border">
                                                <img
                                                    src={`/storage/${formData.featured_image}`}
                                                    alt="Featured"
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <Button variant="secondary" size="sm" type="button" onClick={() => setIsFeaturedPickerOpen(true)}>
                                                        Change
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                        <p className="text-xs text-muted-foreground text-center">Main thumbnail for search results</p>
                                    </div>

                                    {/* Gallery */}
                                    <div className="bg-muted/20 border-2 border-dashed rounded-xl p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-sm font-medium">Property Gallery</Label>
                                            <span className="text-xs text-muted-foreground">{formData.images.length} items</span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2">
                                            {formData.images.map((path, index) => (
                                                <div key={index} className="relative group aspect-square bg-muted rounded-lg overflow-hidden border">
                                                    <img
                                                        src={`/storage/${path}`}
                                                        alt={`Gallery ${index}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(index)}
                                                        className="absolute top-1 right-1 bg-red-500/80 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                onClick={() => setIsGalleryPickerOpen(true)}
                                                className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 hover:bg-background transition-colors"
                                            >
                                                <Plus className="w-4 h-4 text-primary" />
                                                <span className="text-[10px] text-muted-foreground">Add</span>
                                            </button>
                                        </div>
                                        <p className="text-xs text-muted-foreground text-center">Additional interior/exterior photos</p>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>

                    {/* Sticky Mobile Footer / Static Desktop Footer */}
                    <div className="sticky bottom-0 -mx-4 px-4 py-4 mt-8 border-t bg-background/95 backdrop-blur-sm z-30 md:static md:border-none md:bg-transparent md:backdrop-blur-none md:p-0 md:m-0 md:mt-10">
                        <div className="max-w-5xl mx-auto flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
                            <Button variant="ghost" type="button" onClick={() => navigate(-1)} className="text-muted-foreground w-full sm:w-auto">
                                Cancel
                            </Button>
                            <div className="flex flex-row gap-3 w-full sm:w-auto">
                                {!isEdit && (
                                    <Button
                                        variant="outline"
                                        type="button"
                                        disabled={isLoading}
                                        onClick={() => handleSubmit(null as any, 'draft')}
                                        className="flex-1 sm:flex-none"
                                    >
                                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Draft
                                    </Button>
                                )}
                                <Button type="submit" disabled={isLoading} className="flex-1 sm:flex-none sm:px-8">
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {isEdit ? 'Update' : 'Publish'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* Media Pickers */}
            <MediaPickerModal
                open={isFeaturedPickerOpen}
                onOpenChange={setIsFeaturedPickerOpen}
                onSelect={(selected) => handleMediaSelect(selected)}
                collection="properties"
                accept="images"
            />
            <MediaPickerModal
                open={isGalleryPickerOpen}
                onOpenChange={setIsGalleryPickerOpen}
                onSelect={(selected) => handleMediaSelect(selected)}
                collection="properties"
                accept="images"
                multiple
            />
        </DashboardLayout>
    );
};

export default AdminCreateProperty;
