


interface PillSelectorProps {
    options: { value: string; label: string }[];
    value: string | string[];
    onChange: (val: any) => void;
    multi?: boolean;
}

export const PillSelector = ({ options, value, onChange, multi = false }: PillSelectorProps) => {
    const handleSelect = (val: string) => {
        if (multi) {
            const current = Array.isArray(value) ? value : [];
            if (current.includes(val)) {
                onChange(current.filter(v => v !== val));
            } else {
                onChange([...current, val]);
            }
        } else {
            onChange(val);
        }
    };

    return (
        <div className="flex flex-wrap gap-2 pt-2">
            {options.map((opt) => {
                const isSelected = multi
                    ? (Array.isArray(value) && value.includes(opt.value))
                    : value === opt.value;

                return (
                    <div
                        key={opt.value}
                        onClick={() => handleSelect(opt.value)}
                        className={`
                            cursor-pointer px-4 py-1.5 rounded-full text-sm font-medium transition-all border select-none
                            ${isSelected
                                ? 'bg-primary/10 text-primary border-primary/20 font-semibold shadow-sm'
                                : 'bg-background hover:bg-muted/50 text-muted-foreground hover:text-foreground border-input'
                            }
                        `}
                    >
                        {opt.label}
                    </div>
                );
            })}
        </div>
    );
};
