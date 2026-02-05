import { Moon, Sun } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "@/components/ThemeProvider"

export function ThemeToggle({ className, vertical = false }: { className?: string; vertical?: boolean }) {
    const { theme, setTheme } = useTheme()

    const toggleTheme = (checked: boolean) => {
        setTheme(checked ? "dark" : "light")
    }

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <Sun className="h-4 w-4 text-muted-foreground" />
            <Switch
                checked={theme === "dark"}
                onCheckedChange={toggleTheme}
                aria-label="Toggle theme"
                className={`data-[state=checked]:bg-primary ${vertical ? "-rotate-90" : ""}`}
            />
            <Moon className="h-4 w-4 text-muted-foreground" />
        </div>
    )
}
