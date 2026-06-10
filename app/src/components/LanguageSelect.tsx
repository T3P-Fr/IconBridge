import { useI18n } from "../i18n/I18nProvider";
import { Icon } from "../lib/icons";

/*
Selecteur de langue de la barre laterale.
S'appuie entierement sur le contexte i18n : la liste des langues et la langue active
viennent du provider, et le choix est persiste dans localStorage par celui-ci.
@returns {JSX.Element} Champ de selection de langue.
*/
export function LanguageSelect() {
    const { language, languages, setLanguage, t } = useI18n();

    return (
        <label className="language-select" title={t("common.language")}>
            <Icon name="world" className="language-select-icon" />
            <select
                className="language-select-field"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label={t("common.language")}
            >
                {languages.map((item) => (
                    <option key={item.code} value={item.code}>
                        {item.nativeName}
                    </option>
                ))}
            </select>
        </label>
    );
}
