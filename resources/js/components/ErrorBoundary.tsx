import { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw, Home } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 md:p-8 font-body">
          <div className="max-w-md w-full space-y-8 text-center p-8 rounded-[2rem] bg-card border border-border shadow-2xl relative overflow-hidden">
            {/* Ambient Glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-destructive/5 blur-[80px] rounded-full"></div>
            
            <div className="relative z-10 flex flex-col items-center gap-6">
              <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 relative group">
                <AlertCircle size={48} className="text-destructive animate-pulse" />
                <div className="absolute inset-0 bg-destructive/20 blur-xl opacity-0 group-hover:opacity-40 transition-opacity"></div>
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-heading font-bold tracking-tight text-foreground">
                  Something went wrong
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  The application encountered an unexpected error. This often happens due to browser extension interference or connection issues.
                </p>
                {this.state.error && (
                  <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/50 text-[10px] font-mono text-left overflow-auto max-h-32 text-muted-foreground">
                    {this.state.error.toString()}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
                <Button 
                  onClick={this.handleReset}
                  className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground hover:opacity-90 font-heading font-semibold"
                >
                  <RefreshCcw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
                <Button 
                  variant="outline"
                  asChild
                  className="flex-1 h-11 rounded-xl border-border hover:bg-muted font-heading font-semibold"
                >
                  <a href="/">
                    <Home className="mr-2 h-4 w-4" />
                    Home
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
