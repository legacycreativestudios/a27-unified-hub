import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Sparkles, Home, Building2, Construction, Truck, Clock,
    Calendar, MapPin, CheckCircle2, Loader2, AlertCircle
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
import { useCleaning, CleaningService, TimeSlot } from "@/hooks/useCleaning";
import { useAuth } from "@/contexts/AuthContext";

const serviceIcons: Record<string, React.ReactNode> = {
    regular: <Home size={24} />,
    deep: <Sparkles size={24} />,
    move: <Truck size={24} />,
    office: <Building2 size={24} />,
    post_construction: <Construction size={24} />,
};

const Cleaning = () => {
    const { user } = useAuth();
    const {
        services,
        isLoading,
        fetchPricing,
        calculatePrice,
        getAvailableSlots,
        createBooking,
        formatPrice
    } = useCleaning();

    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState<CleaningService | null>(null);
    const [duration, setDuration] = useState(3);
    const [date, setDate] = useState("");
    const [timeSlot, setTimeSlot] = useState("");
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [address, setAddress] = useState(user?.profile?.address || "");
    const [city, setCity] = useState(user?.profile?.city || "");
    const [state, setState] = useState(user?.profile?.state || "");
    const [notes, setNotes] = useState("");
    const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        fetchPricing();
    }, [fetchPricing]);

    useEffect(() => {
        if (selectedService && duration) {
            calculatePrice(selectedService.id, duration).then(result => {
                if (result) setCalculatedPrice(result.total_price);
            });
        }
    }, [selectedService, duration, calculatePrice]);

    useEffect(() => {
        if (date) {
            getAvailableSlots(date).then(setSlots);
        }
    }, [date, getAvailableSlots]);

    const handleSelectService = (service: CleaningService) => {
        setSelectedService(service);
        setDuration(service.min_hours);
        setStep(2);
    };

    const handleDateTimeNext = () => {
        if (!date || !timeSlot) {
            toast.error("Please select a date and time");
            return;
        }
        setStep(3);
    };

    const handleBook = async () => {
        if (!selectedService || !date || !timeSlot || !address || !city || !state) {
            toast.error("Please fill in all required fields");
            return;
        }

        setIsBooking(true);
        const result = await createBooking({
            service_type: selectedService.id,
            address,
            city,
            state,
            date,
            time_slot: timeSlot,
            duration_hours: duration,
            notes,
        });

        setIsBooking(false);

        if (result.success) {
            toast.success("Booking confirmed!");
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
        <div className="max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                {/* Header */}
                <div>
                    <h1 className="font-heading text-2xl font-bold">Book Cleaning Service</h1>
                    <p className="text-muted-foreground">Professional cleaning for homes & offices</p>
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

                {/* Step 1: Select Service */}
                {step === 1 && (
                    <div className="space-y-4">
                        <h2 className="font-semibold text-lg">Select Service Type</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {services.map((service: CleaningService) => (
                                <motion.button
                                    key={service.id}
                                    whileHover={{ scale: 1.02 }}
                                    onClick={() => handleSelectService(service)}
                                    className="text-left p-5 bg-card border border-border rounded-xl hover:border-primary/50 transition-colors"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                            {serviceIcons[service.id] || <Sparkles size={24} />}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold">{service.name}</h3>
                                            <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
                                            <p className="text-primary font-semibold">
                                                From {formatPrice(service.base_price)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Min {service.min_hours} hours • +{formatPrice(service.price_per_hour)}/hr extra
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {service.includes.slice(0, 3).map((item, i) => (
                                            <span key={i} className="text-xs bg-secondary px-2 py-0.5 rounded">
                                                {item}
                                            </span>
                                        ))}
                                        {service.includes.length > 3 && (
                                            <span className="text-xs text-muted-foreground">
                                                +{service.includes.length - 3} more
                                            </span>
                                        )}
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 2: Date & Time */}
                {step === 2 && selectedService && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-lg">Choose Date & Time</h2>
                            <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                        </div>

                        <div className="bg-card border border-border rounded-xl p-5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                    {serviceIcons[selectedService.id]}
                                </div>
                                <div>
                                    <h3 className="font-medium">{selectedService.name}</h3>
                                    <p className="text-sm text-muted-foreground">Selected service</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <Label>Duration (hours)</Label>
                                    <Select value={duration.toString()} onValueChange={(v) => setDuration(parseInt(v))}>
                                        <SelectTrigger className="bg-secondary">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Array.from({ length: 12 - selectedService.min_hours + 1 }, (_, i) => i + selectedService.min_hours).map((h) => (
                                                <SelectItem key={h} value={h.toString()}>{h} hours</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        min={minDateStr}
                                        className="bg-secondary"
                                    />
                                </div>

                                {date && (
                                    <div>
                                        <Label>Time Slot</Label>
                                        <div className="grid grid-cols-3 gap-2 mt-2">
                                            {slots.map((slot) => (
                                                <Button
                                                    key={slot.time}
                                                    type="button"
                                                    variant={timeSlot === slot.time ? "default" : "outline"}
                                                    disabled={!slot.available}
                                                    onClick={() => setTimeSlot(slot.time)}
                                                    className="text-sm"
                                                >
                                                    {slot.label}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {calculatedPrice && (
                                <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Total Price</span>
                                        <span className="text-2xl font-bold text-primary">{formatPrice(calculatedPrice)}</span>
                                    </div>
                                </div>
                            )}

                            <Button
                                className="w-full mt-4"
                                variant="premium"
                                onClick={handleDateTimeNext}
                                disabled={!date || !timeSlot}
                            >
                                Continue to Address
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 3: Address & Confirm */}
                {step === 3 && selectedService && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-lg">Confirm Details</h2>
                            <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
                        </div>

                        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <Label>Address *</Label>
                                    <Input
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="Street address"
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
                                <Label>Special Instructions (optional)</Label>
                                <Textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Any specific areas to focus on, access instructions, etc."
                                    className="bg-secondary"
                                />
                            </div>

                            {/* Summary */}
                            <div className="mt-4 p-4 bg-secondary rounded-lg space-y-2">
                                <h4 className="font-medium">Booking Summary</h4>
                                <div className="text-sm space-y-1 text-muted-foreground">
                                    <div className="flex justify-between">
                                        <span>Service:</span>
                                        <span className="text-foreground">{selectedService.name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Date:</span>
                                        <span className="text-foreground">{date}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Time:</span>
                                        <span className="text-foreground">{slots.find(s => s.time === timeSlot)?.label}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Duration:</span>
                                        <span className="text-foreground">{duration} hours</span>
                                    </div>
                                    <div className="flex justify-between font-semibold text-foreground pt-2 border-t border-border mt-2">
                                        <span>Total:</span>
                                        <span className="text-primary">{calculatedPrice ? formatPrice(calculatedPrice) : '—'}</span>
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
                                    `Pay ${calculatedPrice ? formatPrice(calculatedPrice) : ''} & Book`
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
                        <h2 className="font-heading text-2xl font-bold mb-2">Booking Confirmed!</h2>
                        <p className="text-muted-foreground mb-6">
                            Your cleaning service has been scheduled. We'll send you a reminder before the appointment.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button variant="outline" onClick={() => window.location.href = "/dashboard/cleaning/bookings"}>
                                View My Bookings
                            </Button>
                            <Button onClick={() => { setStep(1); setSelectedService(null); }}>
                                Book Another
                            </Button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Cleaning;
