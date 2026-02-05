import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Palette, Home, Building2, Lightbulb, CheckCircle2,
    Loader2, Calendar, Clock, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useDesign, DesignPackage } from "@/hooks/useDesign";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const packageIcons: Record<string, React.ReactNode> = {
    consultation: <Lightbulb size={24} />,
    room: <Home size={24} />,
    full_home: <Palette size={24} />,
    commercial: <Building2 size={24} />,
};

const Design = () => {
    const { user } = useAuth();
    const {
        packages,
        roomTypes,
        stylePreferences,
        isLoading,
        fetchPackages,
        bookDesign,
        formatPrice
    } = useDesign();

    const [step, setStep] = useState(1);
    const [selectedPackage, setSelectedPackage] = useState<DesignPackage | null>(null);
    const [roomType, setRoomType] = useState("");
    const [style, setStyle] = useState("");
    const [address, setAddress] = useState(user?.profile?.address || "");
    const [city, setCity] = useState(user?.profile?.city || "");
    const [state, setState] = useState(user?.profile?.state || "");
    const [preferredDate, setPreferredDate] = useState("");
    const [budgetRange, setBudgetRange] = useState("");
    const [notes, setNotes] = useState("");
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        fetchPackages();
    }, [fetchPackages]);

    const handleSelectPackage = (pkg: DesignPackage) => {
        setSelectedPackage(pkg);
        setStep(2);
    };

    const handleDetailsNext = () => {
        if (!style) {
            toast.error("Please select a style preference");
            return;
        }
        if (selectedPackage?.id === 'room' && !roomType) {
            toast.error("Please select a room type");
            return;
        }
        setStep(3);
    };

    const handleBook = async () => {
        if (!selectedPackage || !address || !city || !state || !preferredDate) {
            toast.error("Please fill in all required fields");
            return;
        }

        setIsBooking(true);
        const result = await bookDesign({
            package: selectedPackage.id,
            room_type: roomType || undefined,
            style_preference: style,
            address,
            city,
            state,
            preferred_date: preferredDate,
            budget_range: budgetRange || undefined,
            notes: notes || undefined,
        });

        setIsBooking(false);

        if (result.success) {
            toast.success("Design project booked!");
            setStep(4);
        } else {
            if (result.action === 'complete_profile') {
                toast.error("Please complete your profile first");
            } else if (result.required) {
                toast.error(`Insufficient balance. You need ${formatPrice(result.required)}`);
            } else {
                toast.error(result.error || "Booking failed");
            }
        }
    };

    // Get minimum date (tomorrow)
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);
    const minDateStr = minDate.toISOString().split('T')[0];

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    {/* Header */}
                    <div>
                        <h1 className="font-heading text-2xl font-bold">Interior Design Services</h1>
                        <p className="text-muted-foreground">Transform your space with professional design</p>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center gap-2">
                        {[1, 2, 3, 4].map((s) => (
                            <div key={s} className="flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                                    }`}>
                                    {step > s ? <CheckCircle2 size={16} /> : s}
                                </div>
                                {s < 4 && (
                                    <div className={`w-12 h-0.5 ${step > s ? 'bg-primary' : 'bg-border'}`} />
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Step 1: Select Package */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <h2 className="font-semibold text-lg">Choose Your Package</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {packages.map((pkg: DesignPackage) => (
                                    <motion.button
                                        key={pkg.id}
                                        whileHover={{ scale: 1.02 }}
                                        onClick={() => handleSelectPackage(pkg)}
                                        className="text-left p-5 bg-card border border-border rounded-xl hover:border-primary/50 transition-colors"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                                {packageIcons[pkg.id] || <Palette size={24} />}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{pkg.name}</h3>
                                                <p className="text-sm text-muted-foreground mb-2">{pkg.description}</p>
                                                <p className="text-xl font-bold text-primary">{formatPrice(pkg.price)}</p>
                                                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                    <Clock size={12} />
                                                    {pkg.duration}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-border">
                                            <p className="text-xs text-muted-foreground mb-2">Includes:</p>
                                            <ul className="space-y-1">
                                                {pkg.includes.slice(0, 4).map((item, i) => (
                                                    <li key={i} className="text-xs flex items-center gap-2">
                                                        <CheckCircle2 size={12} className="text-green-500" />
                                                        {item}
                                                    </li>
                                                ))}
                                                {pkg.includes.length > 4 && (
                                                    <li className="text-xs text-muted-foreground">
                                                        +{pkg.includes.length - 4} more
                                                    </li>
                                                )}
                                            </ul>
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 2: Style & Room Selection */}
                    {step === 2 && selectedPackage && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="font-semibold text-lg">Design Preferences</h2>
                                <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                            </div>

                            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        {packageIcons[selectedPackage.id]}
                                    </div>
                                    <div>
                                        <h3 className="font-medium">{selectedPackage.name}</h3>
                                        <p className="text-sm text-primary font-semibold">{formatPrice(selectedPackage.price)}</p>
                                    </div>
                                </div>

                                {selectedPackage.id === 'room' && (
                                    <div>
                                        <Label>Room Type *</Label>
                                        <Select value={roomType} onValueChange={setRoomType}>
                                            <SelectTrigger className="bg-secondary">
                                                <SelectValue placeholder="Select room" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(roomTypes).map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>{label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                <div>
                                    <Label>Style Preference *</Label>
                                    <Select value={style} onValueChange={setStyle}>
                                        <SelectTrigger className="bg-secondary">
                                            <SelectValue placeholder="Select style" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(stylePreferences).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label>Preferred Start Date *</Label>
                                    <Input
                                        type="date"
                                        value={preferredDate}
                                        onChange={(e) => setPreferredDate(e.target.value)}
                                        min={minDateStr}
                                        className="bg-secondary"
                                    />
                                </div>

                                <div>
                                    <Label>Budget Range (optional)</Label>
                                    <Select value={budgetRange} onValueChange={setBudgetRange}>
                                        <SelectTrigger className="bg-secondary">
                                            <SelectValue placeholder="Select budget" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="under_500k">Under ₦500,000</SelectItem>
                                            <SelectItem value="500k_1m">₦500,000 - ₦1,000,000</SelectItem>
                                            <SelectItem value="1m_3m">₦1,000,000 - ₦3,000,000</SelectItem>
                                            <SelectItem value="3m_5m">₦3,000,000 - ₦5,000,000</SelectItem>
                                            <SelectItem value="over_5m">Over ₦5,000,000</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button
                                    className="w-full mt-4"
                                    variant="premium"
                                    onClick={handleDetailsNext}
                                >
                                    Continue <ArrowRight size={16} className="ml-2" />
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Address & Confirm */}
                    {step === 3 && selectedPackage && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="font-semibold text-lg">Project Location & Notes</h2>
                                <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
                            </div>

                            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <Label>Address *</Label>
                                        <Input
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Project location address"
                                            className="bg-secondary"
                                        />
                                    </div>
                                    <div>
                                        <Label>City *</Label>
                                        <Input
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="City"
                                            className="bg-secondary"
                                        />
                                    </div>
                                    <div>
                                        <Label>State *</Label>
                                        <Input
                                            value={state}
                                            onChange={(e) => setState(e.target.value)}
                                            placeholder="State"
                                            className="bg-secondary"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label>Additional Notes (optional)</Label>
                                    <Textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Describe your vision, specific requirements, or any inspiration you have..."
                                        className="bg-secondary min-h-[100px]"
                                    />
                                </div>

                                {/* Summary */}
                                <div className="mt-4 p-4 bg-secondary rounded-lg space-y-2">
                                    <h4 className="font-medium">Booking Summary</h4>
                                    <div className="text-sm space-y-1 text-muted-foreground">
                                        <div className="flex justify-between">
                                            <span>Package:</span>
                                            <span className="text-foreground">{selectedPackage.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Style:</span>
                                            <span className="text-foreground">{stylePreferences[style]}</span>
                                        </div>
                                        {roomType && (
                                            <div className="flex justify-between">
                                                <span>Room:</span>
                                                <span className="text-foreground">{roomTypes[roomType]}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span>Start Date:</span>
                                            <span className="text-foreground">{preferredDate}</span>
                                        </div>
                                        <div className="flex justify-between font-semibold text-foreground pt-2 border-t border-border mt-2">
                                            <span>Total:</span>
                                            <span className="text-primary">{formatPrice(selectedPackage.price)}</span>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    className="w-full"
                                    variant="premium"
                                    onClick={handleBook}
                                    disabled={isBooking || !address || !city || !state}
                                >
                                    {isBooking ? (
                                        <span className="flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Processing...
                                        </span>
                                    ) : (
                                        `Pay ${formatPrice(selectedPackage.price)} & Book`
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Confirmation */}
                    {step === 4 && (
                        <div className="text-center py-12">
                            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center">
                                <CheckCircle2 className="w-10 h-10 text-green-500" />
                            </div>
                            <h2 className="font-heading text-2xl font-bold mb-2">Project Booked!</h2>
                            <p className="text-muted-foreground mb-6">
                                Your design project has been scheduled. A designer will contact you within 24 hours to discuss your vision.
                            </p>
                            <div className="flex gap-3 justify-center">
                                <Button variant="outline" onClick={() => window.location.href = "/dashboard/design/projects"}>
                                    View My Projects
                                </Button>
                                <Button onClick={() => { setStep(1); setSelectedPackage(null); }}>
                                    Book Another
                                </Button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </DashboardLayout>
    );
};

export default Design;
