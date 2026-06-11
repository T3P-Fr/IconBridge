import { createContext, useContext, useMemo, useState } from "react";
import { messages, supportedLanguages } from "./locales";

const I18nContext = createContext(null);
const storageKey = "iconbridge.language";

/*
Detecte la langue la plus pertinente sans imposer le francais si l'utilisateur
a deja configure son navigateur autrement.
@returns {string} Code de langue supporte.
*/
function detectInitialLanguage() {
    const storedLanguage = localStorage.getItem(storageKey);
    if (storedLanguage && messages[storedLanguage]) {
        return storedLanguage;
    }

    const browserLanguage = navigator.language?.slice(0, 2).toLowerCase();
    return messages[browserLanguage] ? browserLanguage : "fr";
}

/*
Lit une cle profonde dans le dictionnaire courant.
@param {object} source Dictionnaire cible.
@param {string} key Chemin separe par des points.
@returns {string|undefined} Texte trouve.
*/
function readMessage(source, key) {
    return key.split(".").reduce((current, segment) => current?.[segment], source);
}

/*
Remplace les variables {name} par leurs valeurs lisibles.
@param {string} template Texte source.
@param {object} values Variables d'interpolation.
@returns {string} Texte final.
*/
function interpolate(template, values = {}) {
    return String(template).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? `{${name}}`);
}

/*
Fournit la traduction et le formatage localise a toute l'application.
@param {{children:React.ReactNode}} props Contenu React.
@returns {JSX.Element} Provider i18n.
*/
export function I18nProvider({ children }) {
    const [language, setLanguageState] = useState(detectInitialLanguage);

    /*
    Change la langue et la conserve pour les prochaines ouvertures.
    @param {string} nextLanguage Code supporte.
    */
    function setLanguage(nextLanguage) {
        const safeLanguage = messages[nextLanguage] ? nextLanguage : "fr";
        localStorage.setItem(storageKey, safeLanguage);
        setLanguageState(safeLanguage);
    }

    /*
    Reinitialise la langue sur celle de l'utilisateur (navigateur), en oubliant le choix
    manuel persiste. L'app suit alors a nouveau la langue du systeme.
    */
    function resetLanguage() {
        localStorage.removeItem(storageKey);
        const browserLanguage = navigator.language?.slice(0, 2).toLowerCase();
        setLanguageState(messages[browserLanguage] ? browserLanguage : "fr");
    }

    const value = useMemo(() => {
        const currentMessages = messages[language] || messages.fr;

        return {
            language,
            languages: supportedLanguages,
            setLanguage,
            resetLanguage,
            /*
            Traduit une cle avec fallback lisible sur la cle elle-meme.
            @param {string} key Cle i18n.
            @param {object} values Variables d'interpolation.
            @returns {string} Texte traduit.
            */
            t(key, values = {}) {
                const template = readMessage(currentMessages, key) ?? readMessage(messages.fr, key) ?? key;
                return interpolate(template, values);
            },
            /*
            Formate les dates selon la langue active, sans imposer un format francais.
            @param {string|Date} value Date serialisee ou objet Date.
            @returns {string} Date lisible.
            */
            formatDate(value) {
                return new Intl.DateTimeFormat(language, {
                    dateStyle: "short",
                    timeStyle: "medium"
                }).format(new Date(value));
            }
        };
    }, [language]);

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/*
Acces court aux outils de traduction.
@returns {object} API i18n.
*/
export function useI18n() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error("useI18n doit etre utilise dans I18nProvider.");
    }

    return context;
}
