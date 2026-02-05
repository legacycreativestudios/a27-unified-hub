import { useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';

export const useFormPersistence = (key: string, form: UseFormReturn<any>) => {
    // Generate a unique key for storage
    const storageKey = `form_draft_${key}`;

    // Load draft on mount
    useEffect(() => {
        const savedDraft = localStorage.getItem(storageKey);
        if (savedDraft) {
            try {
                const parsedDraft = JSON.parse(savedDraft);

                // Only restore if the draft has content
                // Check against default values or empty state logic if needed
                if (Object.keys(parsedDraft).length > 0) {

                    // We can ask the user or just restore. 
                    // Given the user said "automatically", we restore silently or with a "Draft Restored" toast.
                    // But if they have manually entered something before effect runs (unlikely on mount), we should be careful.
                    // For now, simple restore:
                    form.reset(parsedDraft);
                    toast.info("Draft restored from your last session.");
                }
            } catch (error) {
                console.error("Failed to parse draft:", error);
                localStorage.removeItem(storageKey);
            }
        }
    }, []);

    // Save changes to local storage (debounced)
    useEffect(() => {
        const subscription = form.watch((value) => {
            const handler = setTimeout(() => {
                localStorage.setItem(storageKey, JSON.stringify(value));
            }, 1000); // 1-second debounce

            return () => clearTimeout(handler);
        });
        return () => subscription.unsubscribe();
    }, [form.watch, storageKey]);

    const clearDraft = () => {
        localStorage.removeItem(storageKey);
    };

    return { clearDraft };
};
