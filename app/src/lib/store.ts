/*
Couche de persistance locale, volontairement minimale et portable.
Elle stocke les preferences utilisateur (accent, vue, selections, stats anterieures)
en JSON sous un espace de noms unique. localStorage fonctionne aussi bien dans le
navigateur que dans la future webview Tauri ; cette abstraction permettra, le moment
venu, de basculer vers un store Tauri sans toucher au reste de l'application.
*/
const namespace = "iconbridge";

/*
Lit une valeur persistee et la parse, avec repli si absente ou illisible.
@param {string} key Clef logique (sans prefixe).
@param {T} fallback Valeur par defaut.
@returns {T} Valeur stockee ou repli.
*/
export function loadState<T>(key: string, fallback: T): T {
    if (typeof localStorage === "undefined") {
        return fallback;
    }

    try {
        const raw = localStorage.getItem(`${namespace}.${key}`);
        return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
        return fallback;
    }
}

/*
Ecrit une valeur persistee en JSON.
@param {string} key Clef logique (sans prefixe).
@param {T} value Valeur a conserver.
@returns {void}
*/
export function saveState<T>(key: string, value: T): void {
    if (typeof localStorage === "undefined") {
        return;
    }

    try {
        localStorage.setItem(`${namespace}.${key}`, JSON.stringify(value));
    } catch {
        // Quota plein ou stockage indisponible : on ignore, la persistance reste best-effort.
    }
}

/*
Supprime une valeur persistee (utilise par les boutons "reinitialiser").
@param {string} key Clef logique (sans prefixe).
@returns {void}
*/
export function clearState(key: string): void {
    if (typeof localStorage === "undefined") {
        return;
    }

    try {
        localStorage.removeItem(`${namespace}.${key}`);
    } catch {
        // Sans effet si le stockage est indisponible.
    }
}
