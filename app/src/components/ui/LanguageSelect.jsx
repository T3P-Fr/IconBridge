import { useI18n } from "../../i18n/I18nProvider.jsx";

/**
 * Selecteur de langue compact place dans la sidebar.
 * @returns {JSX.Element} Controle de langue.
 */
export function LanguageSelect() {
    const { language, languages, setLanguage, t } = useI18n();

    return (
        <label className="language-select">
            <span>{t("common.language")}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
                {languages.map((item) => (
                    <option key={item.code} value={item.code}>{item.nativeName}</option>
                ))}
            </select>
        </label>
    );
}
