// ============================================================================
// Lanceur de developpement IconBridge.
// Demarre ensemble le serveur d'API (server.mjs, port 4173) et Vite (port 5173),
// pour que le proxy /api du front trouve toujours sa cible. Sans cela, ouvrir
// l'app en dev laisse les pages bloquees sur l'ecran de chargement (l'appel
// /api/state echoue car aucun serveur n'ecoute derriere le proxy).
// ============================================================================
import { spawn } from "node:child_process";

// On reutilise le meme interpreteur Node que celui qui lance ce script.
const node = process.execPath;

/*
Demarre un processus enfant en heritant des flux d'E/S (logs visibles dans le terminal).
@param {string} command Commande a executer.
@param {string[]} args Arguments de la commande.
@param {string} label Etiquette lisible utilisee pour les messages d'arret.
@returns {import("node:child_process").ChildProcess} Processus lance.
*/
function start(command, args, label) {
    // shell:true pour resoudre "npx" (script .cmd) sous Windows.
    const child = spawn(command, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) => {
        // Si un des deux processus meurt, on arrete l'autre pour ne pas laisser de zombie.
        console.log(`\n[dev] ${label} s'est arrete (code ${code}). Fermeture du second processus.`);
        shutdown();
    });
    return child;
}

// Serveur d'API local (sert aussi /icons) ; Vite proxifie /api et /icons vers lui.
const server = start(node, ["server.mjs"], "server.mjs");

// Serveur de developpement Vite (rechargement a chaud du front).
const web = start("npx", ["vite", "--host", "127.0.0.1"], "vite");

/*
Arrete proprement les deux processus enfants puis quitte.
*/
function shutdown() {
    server.kill();
    web.kill();
    process.exit(0);
}

// Ctrl+C : on transmet l'arret aux deux enfants.
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
