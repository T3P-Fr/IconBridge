import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { Icon } from "../lib/icons";

/*
Selecteur de langue custom (non natif) du kit.
Un bouton declenche un menu deroulant stylise ; le choix vient du contexte i18n et
est persiste par celui-ci. Le menu se ferme au clic exterieur ou sur Echap.
@returns {JSX.Element} Menu de selection de langue.
*/
export function LanguageSelect() {
    const { language, languages, setLanguage, t } = useI18n();
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Langue active, pour afficher son nom natif sur le bouton.
    const current = languages.find((item) => item.code === language) || languages[0];

    /*
    Ferme le menu au clic en dehors du composant ou a la touche Echap.
    */
    useEffect(() => {
        if (!open) {
            return;
        }

        function onPointerDown(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    /*
    Selectionne une langue et referme le menu.
    @param {string} code Code de langue choisi.
    */
    function choose(code: string) {
        setLanguage(code);
        setOpen(false);
    }

    return (
        <div className="language-select" ref={containerRef}>
            <button
                type="button"
                className="language-trigger"
                onClick={() => setOpen((value) => !value)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={t("common.language")}
            >
                <Icon name="world" className="language-trigger-icon" />
                <span className="language-trigger-label">{current?.nativeName}</span>
                <Icon name={open ? "chevron-down" : "chevron-right"} className="language-trigger-chevron" />
            </button>

            {open ? (
                <ul className="language-menu" role="listbox" aria-label={t("common.language")}>
                    {languages.map((item) => (
                        <li key={item.code}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={item.code === language}
                                className={`language-option ${item.code === language ? "active" : ""}`.trim()}
                                onClick={() => choose(item.code)}
                            >
                                <span className="language-option-name">{item.nativeName}</span>
                                {item.code === language ? <Icon name="check" className="language-option-check" /> : null}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}
