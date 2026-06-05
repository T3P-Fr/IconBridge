import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const appDirectory = path.dirname(__filename);
const projectRoot = path.resolve(appDirectory, "..");
const publicDirectory = path.join(appDirectory, "public");
const port = Number(process.env.ICONBRIDGE_PORT || process.env.PORT || 4173);

const contentTypes = new Map([
    [".html", "text/html; charset=utf-8"],
    [".css", "text/css; charset=utf-8"],
    [".js", "text/javascript; charset=utf-8"],
    [".json", "application/json; charset=utf-8"],
    [".svg", "image/svg+xml"],
    [".ico", "image/x-icon"]
]);

/**
 * Lit une liste texte en ignorant les lignes vides et les commentaires.
 * @param {string} relativePath Chemin relatif depuis la racine du projet.
 * @returns {Promise<string[]>} Valeurs utiles preservees dans l'ordre du fichier.
 */
async function readListFile(relativePath) {
    const filePath = path.join(projectRoot, relativePath);
    const content = await readFile(filePath, "utf8");

    return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith("#"));
}

/**
 * Lit les racines surveillees avec repli sur la racine du projet.
 * @returns {Promise<string[]>} Chemins absolus que l'application peut scanner.
 */
async function readWatchedRoots() {
    const configuredRoots = await readListFile("config/iconbridge-roots.txt").catch(() => []);
    const roots = configuredRoots.length > 0 ? configuredRoots : [projectRoot];
    return roots.map((root) => path.resolve(root));
}

/**
 * Charge le mapping central utilise par les scripts PowerShell.
 * @returns {Promise<object>} Mapping JSON parse.
 */
async function readMapping() {
    const content = await readFile(path.join(projectRoot, "windows-icon-mapping.json"), "utf8");
    return JSON.parse(content);
}

/**
 * Execute une commande PowerShell sans bloquer l'interface sur stdin.
 * @param {string[]} args Arguments transmis a pwsh.
 * @returns {Promise<{code:number|null, stdout:string, stderr:string}>} Resultat complet de la commande.
 */
function runPowerShell(args) {
    return new Promise((resolve) => {
        const child = spawn("pwsh", args, {
            cwd: projectRoot,
            windowsHide: true
        });

        let stdout = "";
        let stderr = "";

        child.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });

        child.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });

        child.on("close", (code) => {
            resolve({ code, stdout: stdout.trim(), stderr: stderr.trim() });
        });

        child.on("error", (error) => {
            resolve({ code: 1, stdout: "", stderr: error.message });
        });
    });
}

/**
 * Detecte l'etat de la tache planifiee du watcher sans supposer qu'elle existe.
 * @returns {Promise<{state:string, label:string}>} Etat lisible pour le tableau de bord.
 */
async function getWatcherState() {
    const command = "$task = Get-ScheduledTask -TaskName 'IconBridgeFolderIconWatcher' -ErrorAction SilentlyContinue; if ($null -eq $task) { 'absent' } else { $task.State }";
    const result = await runPowerShell(["-NoProfile", "-Command", command]);
    const rawState = result.stdout.trim().toLowerCase();

    if (rawState === "running") {
        return { state: "ok", label: "Actif" };
    }

    if (rawState === "ready") {
        return { state: "warning", label: "Pret, non lance" };
    }

    if (rawState === "absent" || result.code !== 0) {
        return { state: "warning", label: "Non installe" };
    }

    return { state: "warning", label: result.stdout.trim() || "Inconnu" };
}

/**
 * Transforme un chemin d'icone local en URL servie par l'application.
 * @param {string} iconPath Chemin absolu venant du mapping.
 * @returns {string} URL relative exploitable dans le navigateur.
 */
function toIconUrl(iconPath) {
    const iconName = path.basename(iconPath || "default_file.ico");
    return `/icons/${encodeURIComponent(iconName)}`;
}

/**
 * Produit un libelle humain court a partir d'une extension.
 * @param {string} extension Extension avec point.
 * @returns {string} Nom affiche dans la table.
 */
function getExtensionLabel(extension) {
    const labels = new Map([
        [".tsx", "React TypeScript"],
        [".jsx", "React JavaScript"],
        [".ts", "TypeScript"],
        [".js", "JavaScript"],
        [".go", "Go"],
        [".svelte", "Svelte"],
        [".vue", "Vue"],
        [".py", "Python"],
        [".css", "CSS"],
        [".scss", "SCSS"],
        [".json", "JSON"],
        [".md", "Markdown"]
    ]);

    return labels.get(extension) || extension.replace(".", "").toUpperCase();
}

/**
 * Construit l'etat applicatif depuis les fichiers de configuration et Windows.
 * @returns {Promise<object>} Donnees consommees par le front.
 */
async function buildState() {
    const [mapping, extensionList, folderList, watchedRoots, watcher] = await Promise.all([
        readMapping(),
        readListFile("config/programming-extensions.txt"),
        readListFile("config/programming-folder-names.txt"),
        readWatchedRoots(),
        getWatcherState()
    ]);

    const fileExtensions = mapping.fileExtensions || {};
    const roots = await Promise.all(watchedRoots.map(async (root) => {
        return { path: root, folders: await countKnownFolders(root, folderList), activity: "A l'instant", state: existsSync(root) ? "Actif" : "Introuvable" };
    }));

    const extensions = extensionList.map((extension) => {
        const iconPath = fileExtensions[extension] || "";
        const progId = `VSCodeIcons_${extension.slice(1).replace(/[^a-zA-Z0-9]/g, "_")}`;
        const hasTsConflict = extension === ".ts";

        return {
            extension,
            label: getExtensionLabel(extension),
            iconUrl: toIconUrl(iconPath),
            iconPath,
            progId,
            status: hasTsConflict ? "Attention" : "OK",
            statusKind: hasTsConflict ? "warning" : "ok",
            detail: hasTsConflict ? "Conflit Windows video possible" : "Association dediee"
        };
    });

    return {
        projectRoot,
        counts: {
            extensions: extensionList.length,
            folders: folderList.length,
            roots: roots.length
        },
        system: [
            { icon: "code", title: "Extensions programmation", value: "OK", detail: `${extensionList.length} appliquees`, kind: "ok" },
            { icon: "eye", title: "Watcher dossiers", value: watcher.label, detail: "Surveillance en temps reel", kind: watcher.state },
            { icon: "alert", title: "Cache Explorer", value: "Attention", detail: "Rafraichissement parfois necessaire", kind: "warning" },
            { icon: "restore", title: "Rollback", value: "OK", detail: "Scripts de restauration disponibles", kind: "ok" }
        ],
        roots,
        extensions,
        folders: folderList.map((name) => ({ name, iconUrl: `/icons/${encodeURIComponent(getFolderIconName(name))}` })),
        activity: [
            { kind: "folder", message: "Interface locale initialisee", time: new Date().toLocaleTimeString("fr-FR") },
            { kind: "code", message: `Mapping charge : ${extensionList.length} extensions programmation`, time: new Date().toLocaleTimeString("fr-FR") },
            { kind: "alert", message: "Le .ts reste signale comme conflit Windows connu", time: new Date().toLocaleTimeString("fr-FR") }
        ]
    };
}

/**
 * Associe un nom de dossier courant a une icone VSCode Icons probable.
 * @param {string} folderName Nom de dossier a presenter.
 * @returns {string} Nom de fichier ico.
 */
function getFolderIconName(folderName) {
    const aliases = new Map([
        [".github", "folder_type_github.ico"],
        [".vscode", "folder_type_vscode.ico"],
        ["src", "folder_type_src.ico"],
        ["source", "folder_type_src.ico"],
        ["components", "folder_type_component.ico"],
        ["config", "folder_type_config.ico"],
        ["scripts", "folder_type_script.ico"],
        ["styles", "folder_type_style.ico"],
        ["test", "folder_type_test.ico"],
        ["tests", "folder_type_test.ico"],
        ["node_modules", "folder_type_node.ico"]
    ]);

    return aliases.get(folderName.toLowerCase()) || `folder_type_${folderName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.ico`;
}

/**
 * Compte les dossiers connus sous une racine avec une profondeur volontairement limitee.
 * @param {string} root Racine a scanner.
 * @param {string[]} knownNames Noms suivis par IconBridge.
 * @returns {Promise<number>} Nombre de dossiers reconnus.
 */
async function countKnownFolders(root, knownNames) {
    const knownSet = new Set(knownNames.map((name) => name.toLowerCase()));
    let count = 0;

    async function visit(directory, depth) {
        if (depth > 2) {
            return;
        }

        let entries = [];
        try {
            entries = await readdir(directory, { withFileTypes: true });
        } catch {
            return;
        }

        for (const entry of entries) {
            if (!entry.isDirectory() || [".git", ".hg", ".svn"].includes(entry.name.toLowerCase())) {
                continue;
            }

            if (knownSet.has(entry.name.toLowerCase())) {
                count += 1;
            }

            await visit(path.join(directory, entry.name), depth + 1);
        }
    }

    await visit(root, 0);
    return count;
}

/**
 * Envoie une reponse JSON uniforme.
 * @param {import("node:http").ServerResponse} response Reponse HTTP.
 * @param {number} statusCode Code HTTP.
 * @param {object} payload Corps JSON.
 */
function sendJson(response, statusCode, payload) {
    response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(payload));
}

/**
 * Lit le corps JSON optionnel d'une requete.
 * @param {import("node:http").IncomingMessage} request Requete HTTP.
 * @returns {Promise<object>} Payload parse ou objet vide.
 */
function readJsonBody(request) {
    return new Promise((resolve) => {
        let body = "";
        request.on("data", (chunk) => {
            body += chunk.toString();
        });
        request.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch {
                resolve({});
            }
        });
    });
}

/**
 * Lance une action metier en reutilisant les scripts existants comme source de verite.
 * @param {string} actionName Nom d'action venant du front.
 * @returns {Promise<object>} Resultat serialisable.
 */
async function runAction(actionName, payload = {}) {
    const actions = {
        "apply-icons": ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Apply-FileTypeIcons.ps1"), "-Apply", "-ResetUserChoice", "-ConfirmationText", "OUI"],
        "repair-cache": ["-NoProfile", "-Command", "ie4uinit.exe -show; Stop-Process -Name explorer -Force; Start-Process explorer.exe"],
        "uninstall-agent": ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Uninstall-FolderIconWatcher.ps1"), "-ConfirmationText", "OUI"]
    };

    if (actionName === "scan-folders") {
        const roots = await readWatchedRoots();
        const results = [];

        for (const root of roots) {
            // Chaque racine garde sa confirmation script afin de ne jamais ecrire silencieusement.
            const result = await runPowerShell(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Apply-FolderIcons.ps1"), "-Root", root, "-Apply", "-ConfirmationText", "OUI"]);
            results.push({ root, ...result });
        }

        return {
            ok: results.every((result) => result.code === 0),
            message: "Scan des racines termine.",
            output: results.map((result) => `[${result.root}]\n${[result.stdout, result.stderr].filter(Boolean).join("\n")}`).join("\n\n")
        };
    }

    if (actionName === "install-agent") {
        const roots = await readWatchedRoots();
        const result = await runPowerShell(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Install-FolderIconWatcher.ps1"), "-Roots", ...roots, "-RunNow", "-ConfirmationText", "OUI"]);
        return {
            ok: result.code === 0,
            message: result.code === 0 ? "Agent installe." : "Installation de l'agent terminee avec erreur.",
            output: [result.stdout, result.stderr].filter(Boolean).join("\n")
        };
    }

    if (!actions[actionName]) {
        return { ok: false, message: "Action inconnue." };
    }

    const args = [...actions[actionName]];
    if (actionName === "apply-icons" && Array.isArray(payload.extensions) && payload.extensions.length > 0) {
        // Le script sait filtrer par extension ; on evite ainsi de promettre une selection fictive.
        args.push("-Extensions", ...payload.extensions);
    }

    const result = await runPowerShell(args);
    return {
        ok: result.code === 0,
        message: result.code === 0 ? "Action terminee." : "Action terminee avec erreur.",
        output: [result.stdout, result.stderr].filter(Boolean).join("\n")
    };
}

/**
 * Sert les fichiers statiques de l'application et du dossier icons.
 * @param {URL} url URL normalisee.
 * @param {import("node:http").ServerResponse} response Reponse HTTP.
 */
async function serveStatic(url, response) {
    const isIconRequest = url.pathname.startsWith("/icons/");
    const baseDirectory = isIconRequest ? path.join(projectRoot, "icons") : publicDirectory;
    const requestedPath = isIconRequest ? decodeURIComponent(url.pathname.replace("/icons/", "")) : decodeURIComponent(url.pathname.slice(1) || "index.html");
    const filePath = path.resolve(baseDirectory, requestedPath);

    if (!filePath.startsWith(baseDirectory)) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
    }

    const fallbackPath = isIconRequest ? path.join(projectRoot, "icons", "default_folder.ico") : path.join(publicDirectory, "index.html");
    const finalPath = existsSync(filePath) ? filePath : fallbackPath;
    const fileStat = await stat(finalPath);

    if (!fileStat.isFile()) {
        response.writeHead(404);
        response.end("Not found");
        return;
    }

    const extension = path.extname(finalPath).toLowerCase();
    response.writeHead(200, { "Content-Type": contentTypes.get(extension) || "application/octet-stream" });
    response.end(await readFile(finalPath));
}

const server = createServer(async (request, response) => {
    const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

    try {
        if (request.method === "GET" && url.pathname === "/api/state") {
            sendJson(response, 200, await buildState());
            return;
        }

        if (request.method === "POST" && url.pathname.startsWith("/api/actions/")) {
            const payload = await readJsonBody(request);
            const actionName = url.pathname.replace("/api/actions/", "");
            sendJson(response, 200, await runAction(actionName, payload));
            return;
        }

        await serveStatic(url, response);
    } catch (error) {
        sendJson(response, 500, { ok: false, message: error.message });
    }
});

server.listen(port, () => {
    console.log(`IconBridge local app: http://localhost:${port}`);
});
