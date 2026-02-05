import { useEffect, useRef } from 'react';

interface UseUnsavedChangesProps {
    isDirty: boolean;
    onSaveDraft?: () => void | Promise<void>;
}

export const useUnsavedChanges = ({ isDirty }: UseUnsavedChangesProps) => {
    const isDirtyRef = useRef(isDirty);

    // Keep the ref in sync with the prop
    useEffect(() => {
        isDirtyRef.current = isDirty;
    }, [isDirty]);

    // Browser-level protection (Refresh/Close Tab)
    // This is the most reliable way to warn users about unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirtyRef.current) {
                e.preventDefault();
                e.returnValue = ''; // Trigger browser native popup
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    // Note: In-app navigation protection (useBlocker) requires React Router's 
    // createBrowserRouter with RouterProvider. Since this app uses BrowserRouter,
    // we only have browser-level protection via beforeunload.
    // 
    // For full in-app navigation protection, the app would need to migrate to
    // createBrowserRouter. For now, local drafts are auto-saved via useFormPersistence.
};
