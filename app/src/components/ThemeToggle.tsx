import type { ThemeMode } from "../types";
import { Icon } from "../lib/icons";
import { useI18n } from "../i18n/I18nProvider";

type ThemeToggleProps = {
    mode: ThemeMode;
    onChange: (mode: ThemeMode) => void;
};

/*
Selecteur de theme a trois etats : Auto (suit le systeme), Clair, Sombre.
"Auto" est le defaut et laisse prefers-color-scheme decider ; les deux autres forcent.
@param {ThemeToggleProps} props Mode courant et gestionnaire de changement.
@returns {JSX.Element} Controle segmente du theme.
*/
export function ThemeToggle({ mode, onChange }: ThemeToggleProps) {
    const { t } = useI18n();

    // Trois options : clef de mode, icone et libelle accessible.
    const options: { value: ThemeMode; icon: string; label: string }[] = [
        { value: "auto", icon: "world", label: t("theme.auto") },
        { value: "light", icon: "sun", label: t("theme.light") },
        { value: "dark", icon: "moon", label: t("theme.dark") }
    ];

    return (
        <div className="theme-toggle" role="group" aria-label={t("theme.label")}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    className={`theme-toggle-option ${mode === option.value ? "active" : ""}`.trim()}
                    onClick={() => onChange(option.value)}
                    title={option.label}
                    aria-label={option.label}
                    aria-pressed={mode === option.value}
                >
                    <Icon name={option.icon} />
                </button>
            ))}
        </div>
    );
}
