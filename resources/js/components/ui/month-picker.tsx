import * as React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { format, addYears, subYears, setMonth, getYear, getMonth, isAfter, startOfMonth } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface MonthPickerProps {
    value?: string; // YYYY-MM
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    max?: string; // YYYY-MM
    disabled?: boolean;
}

const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

export const MonthPicker = React.forwardRef<HTMLButtonElement, MonthPickerProps>(
    ({ value, onChange, placeholder = "Select month", className, max, disabled }, ref) => {
        const [open, setOpen] = React.useState(false);
        const [viewDate, setViewDate] = React.useState(
            value ? new Date(value + "-01") : new Date()
        );

        const currentYear = getYear(viewDate);
        const selectedDate = value ? new Date(value + "-01") : null;
        const selectedYear = selectedDate ? getYear(selectedDate) : null;
        const selectedMonth = selectedDate ? getMonth(selectedDate) : null;

        const maxDate = max ? startOfMonth(new Date(max + "-01")) : null;

        const handlePrevYear = () => setViewDate(subYears(viewDate, 1));
        const handleNextYear = () => {
            const nextYearDate = addYears(viewDate, 1);
            if (maxDate && isAfter(startOfMonth(nextYearDate), maxDate)) {
                // Don't allow navigating to a year that is entirely in the future relative to max
                if (getYear(nextYearDate) > getYear(maxDate)) return;
            }
            setViewDate(nextYearDate);
        };

        const handleMonthSelect = (monthIndex: number) => {
            const date = setMonth(new Date(currentYear, 0, 1), monthIndex);
            const formatted = format(date, "yyyy-MM");
            onChange(formatted);
            setOpen(false);
        };

        const isMonthDisabled = (monthIndex: number) => {
            if (!maxDate) return false;
            const monthDate = startOfMonth(new Date(currentYear, monthIndex, 1));
            return isAfter(monthDate, maxDate);
        };

        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        ref={ref}
                        variant={"outline"}
                        disabled={disabled}
                        className={cn(
                            "w-full justify-start text-left font-normal h-10 px-3 py-2 bg-background border-input",
                            !value && "text-muted-foreground",
                            className
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                        {value ? format(new Date(value + "-01"), "MMM yyyy") : placeholder}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3" align="start">
                    <div className="flex items-center justify-between mb-4">
                        <Button
                            variant="outline"
                            className="h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
                            onClick={handlePrevYear}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="text-sm font-medium">{currentYear}</div>
                        <Button
                            variant="outline"
                            className="h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
                            onClick={handleNextYear}
                            disabled={maxDate && currentYear >= getYear(maxDate)}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {months.map((month, index) => {
                            const isSelected = selectedYear === currentYear && selectedMonth === index;
                            const isDisabled = isMonthDisabled(index);

                            return (
                                <Button
                                    key={month}
                                    variant={isSelected ? "default" : "ghost"}
                                    size="sm"
                                    className={cn(
                                        "h-9 w-full font-normal",
                                        isSelected && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                                        isDisabled && "opacity-20 cursor-not-allowed hover:bg-transparent"
                                    )}
                                    disabled={isDisabled}
                                    onClick={() => handleMonthSelect(index)}
                                >
                                    {month}
                                </Button>
                            );
                        })}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-[10px] h-8 px-2"
                            onClick={() => {
                                onChange("");
                                setOpen(false);
                            }}
                        >
                            Clear
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-[10px] h-8 px-2 text-primary"
                            onClick={() => {
                                const now = new Date();
                                if (!isMonthDisabled(getMonth(now))) {
                                    handleMonthSelect(getMonth(now));
                                } else if (maxDate) {
                                    handleMonthSelect(getMonth(maxDate));
                                }
                            }}
                        >
                            This month
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>
        );
    }
);

MonthPicker.displayName = "MonthPicker";
