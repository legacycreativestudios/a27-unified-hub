import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

// Configure NProgress
NProgress.configure({
    showSpinner: false,
    trickleSpeed: 200,
    minimum: 0.08
});

export const LoadingSpinner = () => {
    useEffect(() => {
        NProgress.start();
        return () => {
            NProgress.done();
        };
    }, []);

    return (
        <div className="flex w-full items-center justify-center p-8 min-h-[200px]">
            <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-10 w-10 animate-spin text-primary/60 outline-none" />
                <p className="text-xs text-muted-foreground/60 animate-pulse font-medium">Loading...</p>
            </div>
        </div>
    );
};
