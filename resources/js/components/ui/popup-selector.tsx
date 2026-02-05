import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, X, Check } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Option {
    value: string;
    label: string;
}

interface PopupSelectorProps {
    options: Option[];
    value: string | string[];
    onChange: (val: any) => void;
    multi?: boolean;
    placeholder?: string;
    title?: string;
    searchable?: boolean;
}

export const PopupSelector = ({
    options,
    value,
    onChange,
    multi = false,
    placeholder = "Select...",
    title = "Select Options",
    searchable = true,
}: PopupSelectorProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [tempSelection, setTempSelection] = useState<string[]>([]);

    // Initialize temp selection when opening
    const handleOpen = () => {
        if (multi) {
            setTempSelection(Array.isArray(value) ? value : []);
        }
        setSearch('');
        setIsOpen(true);
    };

    // Handle selection
    const handleSelect = (val: string) => {
        if (multi) {
            setTempSelection(prev =>
                prev.includes(val)
                    ? prev.filter(v => v !== val)
                    : [...prev, val]
            );
        } else {
            onChange(val);
            setIsOpen(false);
        }
    };

    // Confirm multi-selection
    const handleConfirm = () => {
        onChange(tempSelection);
        setIsOpen(false);
    };

    // Remove a selected item
    const handleRemove = (val: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (multi) {
            const current = Array.isArray(value) ? value : [];
            onChange(current.filter(v => v !== val));
        }
    };

    // Filter options by search
    const filteredOptions = options.filter(opt =>
        opt.label.toLowerCase().includes(search.toLowerCase())
    );

    // Get selected labels for display
    const getSelectedLabels = () => {
        const selected = Array.isArray(value) ? value : (value ? [value] : []);
        return selected.map(v => options.find(o => o.value === v)?.label || v);
    };

    const selectedLabels = getSelectedLabels();
    const isSelected = (val: string) =>
        multi
            ? tempSelection.includes(val)
            : value === val;

    // Instruction text based on mode
    const instructionText = multi
        ? "Click to select multiple options. Click again to deselect."
        : "Click to select one option.";

    return (
        <>
            {/* Trigger Button */}
            <div
                onClick={handleOpen}
                className="flex items-center justify-between w-full min-h-[42px] px-3 py-2 border rounded-md bg-background hover:bg-muted/50 cursor-pointer transition-colors"
            >
                <div className="flex flex-wrap gap-1.5 flex-1">
                    {selectedLabels.length > 0 ? (
                        multi ? (
                            selectedLabels.map((label, i) => (
                                <Badge
                                    key={i}
                                    variant="secondary"
                                    className="gap-1 pr-1"
                                >
                                    {label}
                                    <X
                                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                                        onClick={(e) => handleRemove(Array.isArray(value) ? value[i] : value, e)}
                                    />
                                </Badge>
                            ))
                        ) : (
                            <span className="text-sm">{selectedLabels[0]}</span>
                        )
                    ) : (
                        <span className="text-sm text-muted-foreground">{placeholder}</span>
                    )}
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
            </div>

            {/* Popup Dialog */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            {instructionText}
                        </DialogDescription>
                    </DialogHeader>

                    {searchable && (
                        <Input
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="mb-2"
                        />
                    )}

                    <ScrollArea className="h-[300px] pr-3">
                        <div className="space-y-1">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((opt) => (
                                    <div
                                        key={opt.value}
                                        onClick={() => handleSelect(opt.value)}
                                        className={`
                                            flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors
                                            ${isSelected(opt.value)
                                                ? 'bg-primary/10 text-primary border border-primary/20'
                                                : 'hover:bg-muted/50 border border-transparent'
                                            }
                                        `}
                                    >
                                        <span className="text-sm">{opt.label}</span>
                                        {isSelected(opt.value) && (
                                            <Check className="h-4 w-4 text-primary" />
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 text-muted-foreground text-sm">
                                    No options found
                                </div>
                            )}
                        </div>
                    </ScrollArea>

                    {multi && (
                        <DialogFooter className="mt-4">
                            <Button variant="outline" onClick={() => setIsOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleConfirm}>
                                Confirm ({tempSelection.length} selected)
                            </Button>
                        </DialogFooter>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
};
