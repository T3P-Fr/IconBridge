/*
Recupere l'etat complet expose par le serveur local.
@returns {Promise<object>} Etat applicatif pret a etre rendu.
*/
export async function fetchState() {
    const response = await fetch("/api/state");
    if (!response.ok) {
        throw new Error("Etat IconBridge indisponible.");
    }

    return response.json();
}

/*
Lance une action serveur en gardant le front ignorant des scripts PowerShell.
@param {string} actionName Identifiant de l'action API.
@param {object} payload Donnees optionnelles, par exemple la selection.
@returns {Promise<object>} Resultat normalise par le serveur.
*/
export async function runServerAction(actionName, payload = {}) {
    const response = await fetch(`/api/actions/${actionName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`Action impossible : ${actionName}`);
    }

    return response.json();
}

/*
Demande au serveur d'ouvrir un chemin de configuration dans l'explorateur Windows.
@param {string} targetPath Chemin a reveler (doit faire partie des chemins de config).
@returns {Promise<object>} Resultat de l'ouverture.
*/
export async function revealPath(targetPath) {
    const response = await fetch("/api/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: targetPath })
    });

    if (!response.ok) {
        throw new Error("Ouverture impossible.");
    }

    return response.json();
}

/*
Demande au serveur d'ouvrir le selecteur de dossier natif de Windows.
@returns {Promise<{ok:boolean, path?:string, cancelled?:boolean}>} Dossier choisi ou annulation.
*/
export async function pickWatchedFolder() {
    const response = await fetch("/api/settings/pick-folder", { method: "POST" });
    if (!response.ok) {
        throw new Error("Selection de dossier impossible.");
    }

    return response.json();
}

/*
Demande au serveur d'ouvrir le selecteur de programme natif (boite "Ouvrir" .exe).
@returns {Promise<{ok:boolean, path?:string, cancelled?:boolean}>} Programme choisi ou annulation.
*/
export async function pickProgram() {
    const response = await fetch("/api/settings/pick-program", { method: "POST" });
    if (!response.ok) {
        throw new Error("Selection de programme impossible.");
    }

    return response.json();
}

/*
Definit (ou reinitialise) le programme d'ouverture de plusieurs extensions.
@param {string[]} extensions Extensions concernees.
@param {string|null} program Chemin du programme, ou null pour revenir a VS Code.
@returns {Promise<object>} Resultat de l'enregistrement.
*/
export async function setOpenCommand(extensions, program) {
    const response = await fetch("/api/settings/open-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extensions, program })
    });

    if (!response.ok) {
        throw new Error("Enregistrement du programme impossible.");
    }

    return response.json();
}

/*
Enregistre les racines surveillees depuis la page Parametres.
@param {string[]} roots Chemins saisis par l'utilisateur.
@returns {Promise<object>} Reponse de sauvegarde.
*/
export async function saveWatchedRoots(roots) {
    const response = await fetch("/api/settings/roots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roots })
    });

    if (!response.ok) {
        throw new Error("Enregistrement des racines impossible.");
    }

    return response.json();
}

/*
Vide entierement le journal d'activite cote serveur.
@returns {Promise<object>} Resultat de l'operation.
*/
export async function clearJournal() {
    const response = await fetch("/api/journal/clear", { method: "POST" });

    if (!response.ok) {
        throw new Error("Vidage du journal impossible.");
    }

    return response.json();
}
