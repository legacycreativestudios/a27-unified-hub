import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useMasterData } from "@/hooks/useMasterData";

interface SkillSelectorProps {
    value?: string[]; // Array of skill names or slugs
    onChange: (value: string[]) => void;
    max?: number;
}

export const SkillSelector = ({ value = [], onChange, max = 15 }: SkillSelectorProps) => {
    const [open, setOpen] = useState(false);
    const { data, loading } = useMasterData(['skills']);

    // Flatten skills if they are categorized, but our API returns a flat list with 'type' field
    const allSkills = useMemo(() => data['skills'] || [], [data]);

    const selectedSkills = value || [];

    const handleSelect = (currentValue: string) => {
        if (selectedSkills.includes(currentValue)) {
            onChange(selectedSkills.filter((s) => s !== currentValue));
        } else {
            if (selectedSkills.length >= max) return;
            onChange([...selectedSkills, currentValue]);
        }
    };

    const removeSkill = (skillToRemove: string) => {
        onChange(selectedSkills.filter((s) => s !== skillToRemove));
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
                {selectedSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm">
                        {skill}
                        <button
                            className="ml-2 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    removeSkill(skill);
                                }
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onClick={() => removeSkill(skill)}
                        >
                            <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                        </button>
                    </Badge>
                ))}
            </div>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between"
                        disabled={loading}
                    >
                        {loading ? "Loading skills..." : "Select skills..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Search skills..." />
                        <CommandList>
                            <CommandEmpty>No skill found.</CommandEmpty>
                            <CommandGroup>
                                {allSkills.map((skill) => (
                                    <CommandItem
                                        key={skill.id}
                                        value={skill.name}
                                        onSelect={() => handleSelect(skill.name)}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                selectedSkills.includes(skill.name) ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {skill.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            <div className="text-xs text-muted-foreground">
                Selected: {selectedSkills.length} / {max}
            </div>
        </div>
    );
};
