import { Moon, Sun } from "lucide-react";
import useThemeStore from "../store/themeStore";
import useThemeStore from "./store/themeStore";

function ThemeToggle() {
    
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
        document.documentElement.setAttribute(
            "data-bs-theme",
            theme
        );
    }, [theme]);
    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
            {theme === "light"
                ? <Moon size={18} />
                : <Sun size={18} />
            }
        </button>
    );
}

export default ThemeToggle;