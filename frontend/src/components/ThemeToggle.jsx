import { Moon, Sun } from "lucide-react";
import useThemeStore from "../store/themeStore";

function ThemeToggle() {
    const theme = useThemeStore((state) => state.theme);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        >
            {theme === "light"
                ? <Moon size={18} />
                : <Sun size={18} />
            }
        </button>
    );
}

export default ThemeToggle;