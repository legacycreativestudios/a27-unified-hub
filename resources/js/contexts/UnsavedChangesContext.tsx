import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

interface UnsavedChangesContextType {
    isDirty: boolean;
    setIsDirty: (isDirty: boolean) => void;
    // For specific form identification if needed in the future
    formId: string | null;
    setFormId: (id: string | null) => void;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextType | undefined>(undefined);

export const UnsavedChangesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isDirty, setIsDirty] = useState(false);
    const [formId, setFormId] = useState<string | null>(null);

    // Browser-level protection (Refresh/Close Tab)
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = ''; // Trigger browser native popup
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    return (
        <UnsavedChangesContext.Provider value={{ isDirty, setIsDirty, formId, setFormId }}>
            {children}
        </UnsavedChangesContext.Provider>
    );
};

export const useUnsavedChangesContext = () => {
    const context = useContext(UnsavedChangesContext);
    if (context === undefined) {
        throw new Error('useUnsavedChangesContext must be used within an UnsavedChangesProvider');
    }
    return context;
};
