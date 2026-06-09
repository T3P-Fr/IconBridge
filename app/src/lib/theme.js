/*
Liste blanche des variables que l'application peut injecter dans :root.
Elle evite de transformer une donnee serveur en style arbitraire.
*/
const accentVariables = {
    "--accent": "color",
    "--accent-text": "text",
    "--accent-soft": "soft",
    "--accent-border": "border"
};

/*
Applique la couleur d'accent Windows sur les variables CSS globales.
@param {{color?:string,text?:string,soft?:string,border?:string,available?:boolean}|null} accent Theme d'accent expose par le serveur.
@returns {void}
*/
export function applyAccentTheme(accent) {
    if (!accent || typeof document === "undefined") {
        return;
    }

    const root = document.documentElement;

    for (const [cssVariable, accentKey] of Object.entries(accentVariables)) {
        const value = accent[accentKey];
        if (typeof value === "string" && value.trim().length > 0) {
            root.style.setProperty(cssVariable, value);
        }
    }

    root.dataset.accentSource = accent.available ? "windows" : "fallback";
}
