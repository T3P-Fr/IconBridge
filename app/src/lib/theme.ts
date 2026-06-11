/*
Liste blanche des variables que l'application peut injecter dans :root.
Elle evite de transformer une donnee serveur en style arbitraire.
*/
const accentVariables = {
    "--system-accent": "color",
    "--system-accent-text": "text"
    // soft / border ne sont volontairement plus poses ici : ils sont derives en CSS
    // via color-mix(in oklab, ...) a partir de --system-accent (source unique).
};

/*
Expose une couleur d'accent systeme dans des variables dediees sans recolorer tout le theme.
Les surfaces neutres restent pilotees par le theme clair/sombre ; seul l'accent change ici.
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

    root.dataset.accentSource = accent.available ? "system" : "fallback";
}

/*
Convertit une couleur CSS (#rgb, #rrggbb ou rgb()/rgba()) en composantes RGB 0-255.
@param {string} value Couleur CSS brute.
@returns {[number,number,number]|null} Triplet RGB, ou null si non reconnu.
*/
function parseColor(value: string): [number, number, number] | null {
    const raw = value.trim();

    // Notation hexadecimale (#abc ou #aabbcc).
    if (raw.startsWith("#")) {
        let hex = raw.slice(1);
        if (hex.length === 3) {
            hex = hex.split("").map((char) => char + char).join("");
        }
        if (hex.length !== 6) {
            return null;
        }
        const value16 = Number.parseInt(hex, 16);
        return [(value16 >> 16) & 255, (value16 >> 8) & 255, value16 & 255];
    }

    // Notation fonctionnelle rgb()/rgba() : on extrait les trois premiers nombres.
    const numbers = raw.match(/\d+(?:\.\d+)?/g);
    if (numbers && numbers.length >= 3) {
        return [Number(numbers[0]), Number(numbers[1]), Number(numbers[2])];
    }

    return null;
}

/*
Luminance relative d'une composante (formule WCAG, espace lineaire).
@param {number} channel Composante 0-255.
@returns {number} Luminance lineaire 0-1.
*/
function channelLuminance(channel: number): number {
    const ratio = channel / 255;
    return ratio <= 0.03928 ? ratio / 12.92 : Math.pow((ratio + 0.055) / 1.055, 2.4);
}

/*
Choisit noir ou blanc selon le meilleur contraste WCAG avec une couleur de fond.
@param {[number,number,number]} rgb Couleur de fond.
@returns {string} "#ffffff" ou "#0a0a0b".
*/
function contrastText([red, green, blue]: [number, number, number]): string {
    const luminance = 0.2126 * channelLuminance(red) + 0.7152 * channelLuminance(green) + 0.0722 * channelLuminance(blue);
    // Ratio de contraste face au blanc (L=1) et au noir (L=0), on garde le plus eleve.
    const contrastWithWhite = 1.05 / (luminance + 0.05);
    const contrastWithBlack = (luminance + 0.05) / 0.05;
    return contrastWithWhite >= contrastWithBlack ? "#ffffff" : "#0a0a0b";
}

/*
Derive le texte de contraste a partir de la couleur d'accent systeme.
A appeler des que --system-accent est defini (ou modifie) : calcule --system-accent-text,
la couleur de texte (noir/blanc) la plus lisible sur l'accent. La graine elle-meme
(--system-accent) n'a pas besoin d'etre reecrite : elle est deja posee dans :root.
@param {string} [accentValue] Accent explicite ; sinon lit --system-accent.
@returns {void}
*/
export function applySystemAccent(accentValue?: string): void {
    if (typeof document === "undefined") {
        return;
    }

    const root = document.documentElement;
    // Source : la valeur fournie, sinon la variable CSS deja posee dans :root.
    const source = (accentValue || getComputedStyle(root).getPropertyValue("--system-accent")).trim();
    const rgb = parseColor(source);
    if (!rgb) {
        return;
    }

    root.style.setProperty("--system-accent-text", contrastText(rgb));
}

/*
Gestion du mode de theme choisi par l'utilisateur.
"auto" laisse prefers-color-scheme decider ; "light"/"dark" forcent via [data-theme].
La preference est conservee pour les ouvertures suivantes.
*/
const themeStorageKey = "iconbridge.theme";
type ThemeChoice = "auto" | "light" | "dark";

/*
Lit le mode de theme persiste, avec repli sur "auto" (suit le systeme).
@returns {"auto"|"light"|"dark"} Mode courant.
*/
export function readThemeMode(): ThemeChoice {
    if (typeof localStorage === "undefined") {
        return "auto";
    }

    const stored = localStorage.getItem(themeStorageKey);
    return stored === "light" || stored === "dark" ? stored : "auto";
}

/*
Applique un mode de theme : pose ou retire l'attribut data-theme sur la racine,
persiste le choix, puis recalcule le texte de contraste de l'accent.
@param {"auto"|"light"|"dark"} mode Mode souhaite.
@returns {void}
*/
export function applyThemeMode(mode: ThemeChoice): void {
    if (typeof document === "undefined") {
        return;
    }

    const root = document.documentElement;
    if (mode === "auto") {
        // En auto, on retire la surcharge : le media query reprend la main.
        delete root.dataset.theme;
    } else {
        root.dataset.theme = mode;
    }

    if (typeof localStorage !== "undefined") {
        localStorage.setItem(themeStorageKey, mode);
    }

    // Le passage clair/sombre ne change pas l'accent, mais on rafraichit son texte par surete.
    applySystemAccent();
}

/*
Convertit une couleur CSS en hexadecimal #rrggbb (pour alimenter un <input type=color>).
@param {string} value Couleur CSS (#rgb, #rrggbb ou rgb()).
@returns {string} Hex normalise, ou chaine vide si non reconnu.
*/
export function toHex(value: string): string {
    const rgb = parseColor(value);
    if (!rgb) {
        return "";
    }

    return "#" + rgb.map((channel) => Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, "0")).join("");
}

/*
Lit l'accent courant (couleur + texte) tel qu'applique sur :root, en hexadecimal.
@returns {{color:string, text:string}} Couleurs actuelles, pretes pour les pickers.
*/
export function currentAccent(): { color: string; text: string } {
    if (typeof document === "undefined") {
        return { color: "#727b58", text: "#0a0a0b" };
    }

    const styles = getComputedStyle(document.documentElement);
    return {
        color: toHex(styles.getPropertyValue("--system-accent").trim()) || "#727b58",
        text: toHex(styles.getPropertyValue("--system-accent-text").trim()) || "#0a0a0b"
    };
}

/*
Applique un accent personnalise sur :root.
Si seule la couleur est fournie, le texte de contraste est recalcule automatiquement ;
si le texte est fourni, il est pose tel quel (choix manuel de l'utilisateur).
@param {string} [color] Nouvelle couleur d'accent.
@param {string} [text] Nouvelle couleur de texte sur l'accent.
@returns {{color:string, text:string}} Accent effectivement applique.
*/
export function applyAccent(color?: string, text?: string): { color: string; text: string } {
    if (typeof document === "undefined") {
        return currentAccent();
    }

    const root = document.documentElement;
    if (color) {
        root.style.setProperty("--system-accent", color);
    }

    if (text) {
        root.style.setProperty("--system-accent-text", text);
    } else if (color) {
        // Pas de texte impose : on derive un noir/blanc lisible sur la nouvelle couleur.
        applySystemAccent(color);
    }

    return currentAccent();
}

/*
Calcule le ratio de contraste WCAG entre deux couleurs (pour afficher la lisibilite).
@param {string} colorA Premiere couleur CSS.
@param {string} colorB Seconde couleur CSS.
@returns {number} Ratio de contraste (1 a 21), 0 si une couleur est invalide.
*/
export function contrastRatio(colorA: string, colorB: string): number {
    const rgbA = parseColor(colorA);
    const rgbB = parseColor(colorB);
    if (!rgbA || !rgbB) {
        return 0;
    }

    const luminance = ([red, green, blue]: [number, number, number]) =>
        0.2126 * channelLuminance(red) + 0.7152 * channelLuminance(green) + 0.0722 * channelLuminance(blue);

    const lumA = luminance(rgbA);
    const lumB = luminance(rgbB);
    const lighter = Math.max(lumA, lumB);
    const darker = Math.min(lumA, lumB);
    return (lighter + 0.05) / (darker + 0.05);
}
