import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TimePickerProps {
    time: string; // HH:mm format
    setTime: (time: string) => void;
    placeholder?: string;
    className?: string;
}

export function TimePicker({ time, setTime, placeholder = "Select time", className }: TimePickerProps) {
    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"));
    const minutes = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

    const [selectedHour, selectedMinute] = time ? time.split(":") : ["09", "00"];

    const handleHourSelect = (hour: string) => {
        setTime(`${hour}:${selectedMinute}`);
    };

    const handleMinuteSelect = (minute: string) => {
        setTime(`${selectedHour}:${minute}`);
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className={cn(
                        "w-full justify-start text-left font-normal h-10 bg-muted/10 border-border/50 hover:bg-muted/20 hover:border-border transition-all",
                        !time && "text-muted-foreground",
                        className
                    )}
                >
                    <Clock className="mr-2 h-4 w-4 text-primary" />
                    {time ? time : <span>{placeholder}</span>}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[180px] p-0 border-primary/20 bg-card/95 backdrop-blur-sm" align="start">
                <div className="flex h-64">
                    <ScrollArea className="flex-1 border-r border-border/50">
                        <div className="p-1 space-y-1">
                            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest p-2 pb-1 text-center">Hour</div>
                            {hours.map((hour) => (
                                <Button
                                    key={hour}
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        "w-full font-mono text-sm",
                                        selectedHour === hour && "bg-primary/20 text-primary font-bold hover:bg-primary/30"
                                    )}
                                    onClick={() => handleHourSelect(hour)}
                                >
                                    {hour}
                                </Button>
                            ))}
                        </div>
                    </ScrollArea>
                    <ScrollArea className="flex-1">
                        <div className="p-1 space-y-1">
                            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest p-2 pb-1 text-center">Min</div>
                            {minutes.map((minute) => (
                                <Button
                                    key={minute}
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        "w-full font-mono text-sm",
                                        selectedMinute === minute && "bg-primary/20 text-primary font-bold hover:bg-primary/30"
                                    )}
                                    onClick={() => handleMinuteSelect(minute)}
                                >
                                    {minute}
                                </Button>
                            ))}
                        </div>
                    </ScrollArea>
                </div>
            </PopoverContent>
        </Popover>
    );
}
