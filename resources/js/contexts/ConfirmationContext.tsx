import React, { createContext, useState, useCallback, useRef } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface ConfirmationOptions {
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    altText?: string;
    variant?: "default" | "destructive" | "outline";
    altVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost";
    defaultValue?: string;
    inputType?: "text" | "textarea";
    placeholder?: string;
}

interface ConfirmationContextType {
    confirm: (options: ConfirmationOptions) => Promise<boolean>;
    prompt: (options: ConfirmationOptions) => Promise<string | null>;
    alert: (options: ConfirmationOptions) => Promise<void>;
    dialog: (options: ConfirmationOptions) => Promise<'confirm' | 'alt' | 'cancel'>;
}

export const ConfirmationContext = createContext<ConfirmationContextType | undefined>(
    undefined
);

export const ConfirmationProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isPrompt, setIsPrompt] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [options, setOptions] = useState<ConfirmationOptions>({
        title: "",
        description: "",
    });

    // We can resolve with diverse types now
    const resolver = useRef<(value: any) => void>();

    const confirm = useCallback((newOptions: ConfirmationOptions) => {
        setOptions(newOptions);
        setIsPrompt(false);
        setIsOpen(true);
        return new Promise<boolean>((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    const prompt = useCallback((newOptions: ConfirmationOptions) => {
        setOptions(newOptions);
        setInputValue(newOptions.defaultValue || "");
        setIsPrompt(true);
        setIsOpen(true);
        return new Promise<string | null>((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    const alert = useCallback((newOptions: ConfirmationOptions) => {
        setOptions({ ...newOptions, cancelText: "" }); // No cancel for alert
        setIsPrompt(false);
        setIsOpen(true);
        return new Promise<void>((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    // New 3-way dialog
    const dialog = useCallback((newOptions: ConfirmationOptions) => {
        setOptions(newOptions);
        setIsPrompt(false);
        setIsOpen(true);
        return new Promise<'confirm' | 'alt' | 'cancel'>((resolve) => {
            resolver.current = resolve;
        });
    }, []);

    const handleConfirm = () => {
        setIsOpen(false);
        if (resolver.current) resolver.current(isPrompt ? inputValue : (options.altText ? 'confirm' : true));
    };

    const handleAlt = () => {
        setIsOpen(false);
        if (resolver.current) resolver.current('alt');
    };

    const handleCancel = () => {
        setIsOpen(false);
        if (resolver.current) resolver.current(isPrompt ? null : (options.altText ? 'cancel' : false));
    };

    return (
        <ConfirmationContext.Provider value={{ confirm, prompt, alert, dialog }}>
            {children}
            <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{options.title}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {options.description}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {isPrompt && (
                        <div className="py-2">
                            {options.inputType === "textarea" ? (
                                <Textarea
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder={options.placeholder}
                                    autoFocus
                                />
                            ) : (
                                <Input
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder={options.placeholder}
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleConfirm();
                                    }}
                                />
                            )}
                        </div>
                    )}

                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={handleCancel}>
                            {options.cancelText || "Cancel"}
                        </AlertDialogCancel>

                        {options.altText && (
                            <Button
                                variant={options.altVariant || "outline"}
                                onClick={handleAlt}
                            >
                                {options.altText}
                            </Button>
                        )}

                        <AlertDialogAction
                            onClick={handleConfirm}
                            className={
                                options.variant === "destructive"
                                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    : ""
                            }
                        >
                            {options.confirmText || (isPrompt ? "Submit" : "Confirm")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </ConfirmationContext.Provider>
    );
};
