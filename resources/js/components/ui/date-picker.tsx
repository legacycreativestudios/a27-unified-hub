import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
    date?: string;
    setDate: (date: string) => void;
    placeholder?: string;
    className?: string;
    minDate?: Date;
}

export function DatePicker({ date, setDate, placeholder = "Pick a date", className, minDate }: DatePickerProps) {
    const selectedDate = date ? new Date(date) : undefined;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className={cn(
                        "w-full justify-start text-left font-normal h-10 bg-muted/10 border-border/50 hover:bg-muted/20 hover:border-border transition-all",
                        !date && "text-muted-foreground",
                        className
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                    {selectedDate ? format(selectedDate, "PPP") : <span>{placeholder}</span>}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-primary/20 bg-card/95 backdrop-blur-sm" align="start">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(d) => d && setDate(format(d, "yyyy-MM-dd"))}
                    initialFocus
                    disabled={minDate ? (date) => date < minDate : undefined}
                    className="p-3"
                />
            </PopoverContent>
        </Popover>
    );
}
