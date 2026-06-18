import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const appDirectory = path.dirname(__filename);
const projectRoot = path.resolve(appDirectory, "..");
const buildDirectory = path.join(appDirectory, "dist");
const fallbackPublicDirectory = path.join(appDirectory, "public");
const publicDirectory = existsSync(path.join(buildDirectory, "index.html")) ? buildDirectory : fallbackPublicDirectory;
const dataDirectory = path.join(appDirectory, "data");
const rollbackDirectory = path.join(dataDirectory, "rollback");
const activityLogPath = path.join(dataDirectory, "activity-log.json");
const latestRollbackPath = path.join(rollbackDirectory, "latest.json");
const selectedExtensionsPath = path.join(dataDirectory, "selected-extensions.txt");
const watchedRootsPath = path.join(projectRoot, "config", "iconbridge-roots.txt");
const openCommandsPath = path.join(projectRoot, "config", "open-commands.json");
const port = Number(process.env.ICONBRIDGE_PORT || process.env.PORT || 4173);

// Programme d'ouverture par defaut : VS Code (memes valeurs que Apply-FileTypeIcons.ps1).
const defaultOpenProgram = "C:\\Program Files\\Microsoft VS Code\\Code.exe";

const contentTypes = new Map([
    [".html", "text/html; charset=utf-8"],
    [".css", "text/css; charset=utf-8"],
    [".js", "text/javascript; charset=utf-8"],
    [".json", "application/json; charset=utf-8"],
    [".png", "image/png"],
    [".svg", "image/svg+xml"],
    [".ico", "image/x-icon"]
]);

/*
Lit une liste texte en ignorant les lignes vides et les commentaires.
@param {string} relativePath Chemin relatif depuis la racine du projet.
@returns {Promise<string[]>} Valeurs utiles preservees dans l'ordre du fichier.
*/
async function readListFile(relativePath) {
    const filePath = path.join(projectRoot, relativePath);
    const content = await readFile(filePath, "utf8");

    return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith("#"));
}

/*
Lit les racines surveillees avec repli sur la racine du projet.
@returns {Promise<string[]>} Chemins absolus que l'application peut scanner.
*/
async function readWatchedRoots() {
    const configuredRoots = await readListFile("config/iconbridge-roots.txt").catch(() => []);
    const roots = configuredRoots.length > 0 ? configuredRoots : [projectRoot];
    return roots.map((root) => path.resolve(root));
}

/*
Enregistre les racines suivies depuis la page Parametres.
Le fichier garde des commentaires afin de rester lisible hors interface.
@param {string[]} roots Racines absolues ou relatives saisies dans l'interface.
@returns {Promise<string[]>} Racines normalisees et conservees.
*/
async function writeWatchedRoots(roots) {
    const uniqueRoots = [...new Set(
        roots
            .map((root) => String(root || "").trim())
            .filter((root) => root.length > 0)
            .map((root) => path.resolve(root))
    )];

    const nextRoots = uniqueRoots.length > 0 ? uniqueRoots : [projectRoot];
    const content = [
        "# Racines surveillees par l'interface locale et l'agent de dossiers.",
        "# Une racine par ligne. Les lignes vides et les commentaires sont ignores.",
        ...nextRoots
    ].join("\r\n") + "\r\n";

    await writeFile(watchedRootsPath, content, "utf8");
    await appendActivity({
        kind: "settings",
        message: "Racines surveillees mises a jour",
        detail: countLabel(nextRoots.length, "racine")
    });

    return nextRoots;
}

/*
Ouvre le selecteur de dossier natif de Windows et renvoie le chemin choisi.
On passe par Shell.Application (BrowseForFolder), qui affiche le dialogue Explorer
standard ; la console pwsh reste masquee (windowsHide), seul le dialogue apparait.
@returns {Promise<{ok:boolean, path?:string, cancelled?:boolean}>} Chemin retenu ou annulation.
*/
async function pickFolderDialog() {
    const command = "$f = (New-Object -ComObject Shell.Application).BrowseForFolder(0, 'IconBridge : choisir un dossier a surveiller', 0); if ($f -and $f.Self) { $f.Self.Path }";
    // BrowseForFolder (COM Shell) EXIGE un thread STA : on passe par Windows PowerShell -STA
    // (comme le selecteur de programme). pwsh demarre en MTA par defaut, ce qui faisait echouer le dialogue.
    const result = await runProcess("powershell.exe", ["-NoProfile", "-STA", "-Command", command]);
    const selectedPath = result.stdout.trim();

    if (!selectedPath) {
        // Aucune sortie : l'utilisateur a annule le dialogue.
        return { ok: true, cancelled: true };
    }

    return { ok: true, path: selectedPath };
}

/*
Lit la table des programmes d'ouverture choisis par extension.
@returns {Promise<object>} Map { ".ext": "chemin\\programme.exe" }, vide par defaut.
*/
async function readOpenCommands() {
    const map = await readJsonFile(openCommandsPath, {});
    return map && typeof map === "object" ? map : {};
}

/*
Ecrit la table des programmes d'ouverture par extension.
@param {object} map Map extension -> chemin de programme.
@returns {Promise<void>} Termine lorsque le fichier est ecrit.
*/
async function writeOpenCommands(map) {
    await mkdir(path.dirname(openCommandsPath), { recursive: true });
    await writeFile(openCommandsPath, JSON.stringify(map, null, 4), "utf8");
}

/*
Definit (ou retire) le programme d'ouverture de plusieurs extensions.
Un programme vide / null retire l'override : l'extension repasse sur VS Code.
La modification n'est ecrite dans le registre qu'a la prochaine application.
@param {string[]} extensions Extensions concernees (avec le point).
@param {string|null} program Chemin du programme, ou null/"" pour reinitialiser.
@returns {Promise<{ok:boolean, program:string|null}>} Resultat serialisable.
*/
async function setOpenCommand(extensions, program) {
    const targets = Array.isArray(extensions) ? extensions.filter((value) => typeof value === "string" && value.length > 0) : [];
    if (targets.length === 0) {
        return { ok: false, message: "Aucune extension selectionnee." };
    }

    const map = await readOpenCommands();
    const trimmedProgram = String(program || "").trim();

    for (const extension of targets) {
        if (trimmedProgram) {
            map[extension] = trimmedProgram;
        } else {
            delete map[extension];
        }
    }

    await writeOpenCommands(map);
    await appendActivity({
        kind: "code",
        message: trimmedProgram ? "Programme d'ouverture defini" : "Programme d'ouverture reinitialise",
        detail: `${targets.join(", ")}${trimmedProgram ? ` -> ${friendlyProgramName(trimmedProgram)}` : ""}`
    });

    return { ok: true, program: trimmedProgram || null };
}

/*
Produit un nom de programme lisible a partir d'un chemin d'executable.
@param {string} program Chemin du programme (ou vide pour le defaut).
@returns {string} Nom court (ex. "VS Code", "Obsidian").
*/
function friendlyProgramName(program) {
    if (!program || /[\\/]code\.exe$/i.test(program)) {
        return "VS Code";
    }

    return path.basename(program).replace(/\.exe$/i, "");
}

/*
Ouvre la boite de dialogue native "Ouvrir" filtree sur les executables et renvoie
le programme choisi. On passe par Windows PowerShell en STA (OpenFileDialog WinForms
exige un thread STA) ; la console reste masquee, seul le dialogue apparait.
@returns {Promise<{ok:boolean, path?:string, cancelled?:boolean}>} Programme retenu ou annulation.
*/
async function pickProgramDialog() {
    const command = [
        "Add-Type -AssemblyName System.Windows.Forms;",
        "$dlg = New-Object System.Windows.Forms.OpenFileDialog;",
        "$dlg.Filter = 'Programmes (*.exe)|*.exe|Tous les fichiers (*.*)|*.*';",
        "$dlg.Title = 'IconBridge : choisir un programme';",
        "if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { $dlg.FileName }"
    ].join(" ");

    const result = await runProcess("powershell.exe", ["-NoProfile", "-STA", "-Command", command]);
    const selectedPath = result.stdout.trim();

    if (!selectedPath) {
        return { ok: true, cancelled: true };
    }

    return { ok: true, path: selectedPath };
}

/*
Charge le mapping central utilise par les scripts PowerShell.
@returns {Promise<object>} Mapping JSON parse.
*/
async function readMapping() {
    const content = await readFile(path.join(projectRoot, "windows-icon-mapping.json"), "utf8");
    return JSON.parse(content);
}

/*
Lit le journal d'activite persistant cree par les actions de l'interface.
@returns {Promise<Array<{kind:string,message:string,time:string,detail?:string}>>} Entrees recentes.
*/
async function readActivityLog() {
    try {
        const content = await readFile(activityLogPath, "utf8");
        const entries = JSON.parse(content);
        return Array.isArray(entries) ? entries : [];
    } catch {
        return [];
    }
}

/*
Horodatage lisible date + heure pour le journal (ex. "25/12/2026 - 22:11:55").
@returns {string} Date et heure locales formatees.
*/
function activityTime() {
    const now = new Date();
    return `${now.toLocaleDateString("fr-FR")} - ${now.toLocaleTimeString("fr-FR")}`;
}

/*
Formate un compte avec son mot au singulier ou pluriel (ex. "1 racine", "3 racines").
@param {number} count Nombre d'elements.
@param {string} word Mot au singulier.
@returns {string} Libelle accorde en nombre.
*/
function countLabel(count, word) {
    return `${count} ${word}${count > 1 ? "s" : ""}`;
}

/*
Ajoute une entree au journal sans laisser le fichier grossir indefiniment.
@param {{kind:string,message:string,detail?:string}} entry Entree metier a conserver.
@returns {Promise<void>} Termine lorsque le fichier est ecrit.
*/
async function appendActivity(entry) {
    const entries = await readActivityLog();
    const nextEntries = [
        {
            ...entry,
            time: activityTime(),
            createdAt: new Date().toISOString()
        },
        ...entries
    ].slice(0, 80);

    await mkdir(dataDirectory, { recursive: true });
    await writeFile(activityLogPath, JSON.stringify(nextEntries, null, 4), "utf8");
}

/*
Vide entierement le journal d'activite (remet le fichier a une liste vide).
@returns {Promise<{ok:boolean,message:string}>} Resultat de l'operation.
*/
async function clearActivityLog() {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(activityLogPath, JSON.stringify([], null, 4), "utf8");
    return { ok: true, message: "Journal vide." };
}

/*
Execute une commande PowerShell sans bloquer l'interface sur stdin.
@param {string[]} args Arguments transmis a pwsh.
@returns {Promise<{code:number|null, stdout:string, stderr:string}>} Resultat complet de la commande.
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

/*
Execute un processus Windows generique, utile pour reg.exe et attrib.exe.
@param {string} command Executable a lancer.
@param {string[]} args Arguments transmis sans interpolation shell.
@returns {Promise<{code:number|null, stdout:string, stderr:string}>} Resultat complet.
*/
function runProcess(command, args) {
    return new Promise((resolve) => {
        const child = spawn(command, args, {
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

/*
Lit un fichier JSON si disponible.
@param {string} filePath Chemin du fichier a lire.
@param {object|null} fallback Valeur retournee si le fichier n'existe pas.
@returns {Promise<object|null>} Objet JSON ou fallback.
*/
async function readJsonFile(filePath, fallback = null) {
    try {
        return JSON.parse(await readFile(filePath, "utf8"));
    } catch {
        return fallback;
    }
}

/*
Convertit une extension en ProgID IconBridge stable.
@param {string} extension Extension avec point.
@returns {string} ProgID dedie.
*/
function getProgIdForExtension(extension) {
    return `VSCodeIcons_${extension.replace(/^\./, "").replace(/[^a-zA-Z0-9_]/g, "_")}`;
}

/*
Nettoie un segment de nom de fichier pour les exports rollback.
@param {string} value Valeur brute.
@returns {string} Nom de fichier sur.
*/
function safeFileSegment(value) {
    return value.replace(/[^a-zA-Z0-9_.-]+/g, "_").replace(/^\.+/, "");
}

/*
Retourne vrai si une cle registre existe.
@param {string} registryKey Cle au format reg.exe, par exemple HKCU\Software\Classes\.tsx.
@returns {Promise<boolean>} Existence de la cle.
*/
async function registryKeyExists(registryKey) {
    const result = await runProcess("reg.exe", ["query", registryKey]);
    return result.code === 0;
}

/*
Lit une valeur registre sans modifier Windows.
@param {string} registryKey Cle au format reg.exe.
@param {string|null} valueName Nom de valeur, ou null pour la valeur par defaut.
@returns {Promise<string|null>} Valeur trouvee ou null.
*/
async function readRegistryValue(registryKey, valueName = null) {
    const args = valueName ? ["query", registryKey, "/v", valueName] : ["query", registryKey, "/ve"];
    const result = await runProcess("reg.exe", args);
    if (result.code !== 0) {
        return null;
    }

    const valueLine = result.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => /\sREG_\w+\s/i.test(line));

    const valueMatch = valueLine?.match(/\sREG_\w+\s+(.+)$/i);
    return valueMatch ? valueMatch[1].trim() : null;
}

/*
Convertit une valeur REG_DWORD Windows en nombre exploitable.
Windows renvoie souvent les couleurs sous forme 0xffbbggrr, pas en #rrggbb.
@param {string|null} value Valeur brute renvoyee par reg.exe.
@returns {number|null} Entier 32 bits ou null si la valeur est absente.
*/
function parseRegistryDword(value) {
    const match = String(value || "").match(/0x([0-9a-f]+)/i);
    return match ? Number.parseInt(match[1], 16) >>> 0 : null;
}

/*
Transforme une couleur Windows en canaux RGB lisibles par CSS.
@param {number} value Entier REG_DWORD.
@param {"abgr"|"argb"} order Ordre des octets utilise par la cle Windows.
@returns {{red:number,green:number,blue:number,alpha:number}} Couleur normalisee.
*/
function dwordToRgb(value, order = "abgr") {
    if (order === "argb") {
        return {
            red: (value >>> 16) & 255,
            green: (value >>> 8) & 255,
            blue: value & 255,
            alpha: (value >>> 24) & 255
        };
    }

    return {
        red: value & 255,
        green: (value >>> 8) & 255,
        blue: (value >>> 16) & 255,
        alpha: (value >>> 24) & 255
    };
}

/*
Construit un code hexadecimal CSS depuis des canaux RGB.
@param {{red:number,green:number,blue:number}} color Couleur normalisee.
@returns {string} Couleur CSS #rrggbb.
*/
function toHexColor(color) {
    return `#${[color.red, color.green, color.blue].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

/*
Choisit une couleur de texte contrastante pour les boutons et badges accentues.
@param {{red:number,green:number,blue:number}} color Couleur d'accent.
@returns {string} Couleur lisible sur l'accent.
*/
function getAccentTextColor(color) {
    const [red, green, blue] = [color.red, color.green, color.blue].map((channel) => {
        const normalized = channel / 255;
        return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;

    return luminance > 0.46 ? "#101820" : "#ffffff";
}

/*
Prepare les variables CSS qui seront injectees dans :root par le front.
@param {object} options Couleur Windows deja lue et source associee.
@returns {object} Theme d'accent serialisable pour React.
*/
function buildAccentTheme({ rawValue, source, order = "abgr", available = true }) {
    const dword = parseRegistryDword(rawValue);
    const rgb = dword === null ? { red: 47, green: 155, blue: 255, alpha: 255 } : dwordToRgb(dword, order);
    const rgbText = `${rgb.red}, ${rgb.green}, ${rgb.blue}`;

    return {
        available,
        source,
        rawValue,
        color: toHexColor(rgb),
        rgb: rgbText,
        text: getAccentTextColor(rgb),
        soft: `rgba(${rgbText}, 0.18)`,
        border: `rgba(${rgbText}, 0.42)`
    };
}

/*
Prepare un vrai bloc :root CSS avec les valeurs calculees cote serveur.
Cela evite de livrer le mot-cle CSS AccentColor dans la feuille finale.
@param {object} accent Couleur d'accent normalisee.
@returns {string} Declaration CSS injectable dans le HTML.
*/
function buildAccentRootCss(accent) {
    // On n'injecte que la graine et son texte de contraste : --system-accent-soft et
    // --system-accent-border sont derives en CSS via color-mix, donc inutile (et nuisible)
    // de les figer ici sous peine d'ecraser la derivation.
    const variables = {
        "--system-accent": accent.color,
        "--system-accent-text": accent.text
    };

    const declarations = Object.entries(variables)
        .map(([name, value]) => `    ${name}: ${value};`)
        .join("\n");

    return `:root {\n${declarations}\n}`;
}

/*
Injecte les variables d'accent Windows dans le HTML servi.
@param {string} html Document HTML source.
@returns {Promise<string>} HTML enrichi avec un :root concret.
*/
async function injectAccentRootCss(html) {
    const accent = await getWindowsAccentTheme();
    const style = `<style id="iconbridge-windows-accent">\n${buildAccentRootCss(accent)}\n</style>`;

    return html.includes("</head>")
        ? html.replace("</head>", `${style}\n</head>`)
        : `${style}\n${html}`;
}

/*
Lit la couleur d'accent Windows sans modifier le registre.
@returns {Promise<object>} Variables d'accent applicables au :root CSS.
*/
async function getWindowsAccentTheme() {
    const candidates = [
        {
            key: "HKCU\\Software\\Microsoft\\Windows\\DWM",
            valueName: "AccentColor",
            order: "abgr",
            label: "HKCU\\Software\\Microsoft\\Windows\\DWM\\AccentColor"
        },
        {
            key: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Accent",
            valueName: "AccentColorMenu",
            order: "abgr",
            label: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Accent\\AccentColorMenu"
        },
        {
            key: "HKCU\\Software\\Microsoft\\Windows\\DWM",
            valueName: "ColorizationColor",
            order: "argb",
            label: "HKCU\\Software\\Microsoft\\Windows\\DWM\\ColorizationColor"
        }
    ];

    for (const candidate of candidates) {
        const rawValue = await readRegistryValue(candidate.key, candidate.valueName);
        if (parseRegistryDword(rawValue) !== null) {
            return buildAccentTheme({
                rawValue,
                source: candidate.label,
                order: candidate.order,
                available: true
            });
        }
    }

    return buildAccentTheme({
        rawValue: "0x00ff9b2f",
        source: "Fallback IconBridge",
        order: "abgr",
        available: false
    });
}

/*
Execute un mapping async avec une limite de concurrence pour eviter de lancer
trop de processus reg.exe en meme temps.
@param {Array} values Valeurs a traiter.
@param {number} limit Nombre de taches simultanees.
@param {Function} mapper Fonction async.
@returns {Promise<Array>} Resultats ordonnes.
*/
async function mapWithConcurrency(values, limit, mapper) {
    const results = new Array(values.length);
    let cursor = 0;

    async function worker() {
        while (cursor < values.length) {
            const index = cursor;
            cursor += 1;
            results[index] = await mapper(values[index], index);
        }
    }

    await Promise.all(Array.from({ length: Math.min(limit, values.length) }, worker));
    return results;
}

/*
Lit l'etat reel d'une association d'extension IconBridge.
@param {string} extension Extension avec point.
@param {string} expectedProgId ProgID attendu.
@param {string} expectedIconPath Chemin d'icone attendu.
@returns {Promise<object>} Diagnostic registre non destructif.
*/
async function getExtensionRegistryStatus(extension, expectedProgId, expectedIconPath) {
    const extensionKey = `HKCU\\Software\\Classes\\${extension}`;
    const progIdKey = `HKCU\\Software\\Classes\\${expectedProgId}`;
    const userChoiceKey = `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\FileExts\\${extension}\\UserChoice`;
    const hklmExtensionKey = `HKLM\\Software\\Classes\\${extension}`;

    const [extensionDefault, defaultIcon, openCommand, userChoiceExists, userChoiceProgId, hklmDefault] = await Promise.all([
        readRegistryValue(extensionKey),
        readRegistryValue(`${progIdKey}\\DefaultIcon`),
        readRegistryValue(`${progIdKey}\\shell\\open\\command`),
        registryKeyExists(userChoiceKey),
        readRegistryValue(userChoiceKey, "ProgId"),
        readRegistryValue(hklmExtensionKey)
    ]);

    const normalizedIcon = (defaultIcon || "").replace(/^"|"$/g, "").toLowerCase();
    const normalizedExpectedIcon = (expectedIconPath || "").toLowerCase();
    const hasExpectedProgId = extensionDefault === expectedProgId;
    const hasExpectedIcon = normalizedExpectedIcon.length > 0 && normalizedIcon.includes(normalizedExpectedIcon);
    const hasOpenCommand = /code\.(cmd|exe)/i.test(openCommand || "");

    if (userChoiceExists) {
        return {
            statusCode: "userChoiceConflict",
            statusKind: "warning",
            detailCode: "userChoiceConflict",
            registry: { extensionDefault, defaultIcon, openCommand, userChoiceProgId, hklmDefault }
        };
    }

    if (hasExpectedProgId && hasExpectedIcon && hasOpenCommand) {
        return {
            statusCode: "applied",
            statusKind: "ok",
            detailCode: "dedicatedProgIdActive",
            registry: { extensionDefault, defaultIcon, openCommand, userChoiceProgId, hklmDefault }
        };
    }

    if (hasExpectedProgId) {
        return {
            statusCode: "partial",
            statusKind: "warning",
            detailCode: "progIdIncomplete",
            registry: { extensionDefault, defaultIcon, openCommand, userChoiceProgId, hklmDefault }
        };
    }

    if (hklmDefault && extension === ".ts") {
        return {
            statusCode: "systemConflict",
            statusKind: "warning",
            detailCode: "systemAssociationConflict",
            registry: { extensionDefault, defaultIcon, openCommand, userChoiceProgId, hklmDefault }
        };
    }

    return {
        statusCode: "missing",
        statusKind: "neutral",
        detailCode: "registryAssociationMissing",
        registry: { extensionDefault, defaultIcon, openCommand, userChoiceProgId, hklmDefault }
    };
}

/*
Exporte une cle registre dans un fichier .reg si elle existe.
@param {string} registryKey Cle au format reg.exe.
@param {string} filePath Fichier .reg cible.
@returns {Promise<{key:string, existed:boolean, file:string|null}>} Descripteur rollback.
*/
async function exportRegistryKey(registryKey, filePath) {
    const existed = await registryKeyExists(registryKey);
    if (!existed) {
        return { key: registryKey, existed: false, file: null };
    }

    await mkdir(path.dirname(filePath), { recursive: true });
    const result = await runProcess("reg.exe", ["export", registryKey, filePath, "/y"]);
    if (result.code !== 0) {
        throw new Error(`Export registre impossible pour ${registryKey} : ${result.stderr || result.stdout}`);
    }

    return { key: registryKey, existed: true, file: filePath };
}

/*
Capture les cles registre qui peuvent etre modifiees par Apply-FileTypeIcons.ps1.
@param {string[]} extensions Extensions concernees par l'action.
@param {string} snapshotDirectory Dossier de sauvegarde.
@returns {Promise<object[]>} Snapshots par extension.
*/
async function captureRegistrySnapshot(extensions, snapshotDirectory) {
    const snapshots = [];

    for (const extension of extensions) {
        const progId = getProgIdForExtension(extension);
        const filePrefix = safeFileSegment(extension);
        const keys = [
            { role: "extension", key: `HKCU\\Software\\Classes\\${extension}` },
            { role: "progId", key: `HKCU\\Software\\Classes\\${progId}` },
            { role: "systemAssociation", key: `HKCU\\Software\\Classes\\SystemFileAssociations\\${extension}` },
            { role: "userChoice", key: `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\FileExts\\${extension}\\UserChoice` }
        ];

        const exportedKeys = [];
        for (const item of keys) {
            const filePath = path.join(snapshotDirectory, `${filePrefix}-${item.role}.reg`);
            exportedKeys.push({ role: item.role, ...(await exportRegistryKey(item.key, filePath)) });
        }

        snapshots.push({ extension, progId, keys: exportedKeys });
    }

    return snapshots;
}

/*
Scanne les dossiers cibles actuels pour sauvegarder leurs desktop.ini avant ecriture.
@param {string[]} roots Racines surveillees.
@param {string[]} folderNames Noms de dossiers pris en charge.
@returns {Promise<object[]>} Etat desktop.ini avant application.
*/
async function captureFolderSnapshot(roots, folderNames) {
    const knownNames = new Set(folderNames.map((name) => name.toLowerCase()));
    const snapshots = [];

    async function visit(directory) {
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

            const folderPath = path.join(directory, entry.name);
            if (knownNames.has(entry.name.toLowerCase())) {
                const desktopIniPath = path.join(folderPath, "desktop.ini");
                let content = null;
                let existed = false;

                try {
                    content = await readFile(desktopIniPath, "utf16le");
                    existed = true;
                } catch {
                    content = null;
                }

                snapshots.push({ path: folderPath, desktopIniPath, existed, content });
            }

            await visit(folderPath);
        }
    }

    for (const root of roots) {
        await visit(root);
    }

    return snapshots;
}

/*
Cree une sauvegarde rollback avant une action destructive.
@param {string} reason Action qui motive la sauvegarde.
@param {{extensions?:string[], includeRegistry?:boolean, includeFolders?:boolean}} options Perimetre a capturer.
@returns {Promise<object>} Snapshot complet.
*/
async function createRollbackSnapshot(reason, options = {}) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const snapshotDirectory = path.join(rollbackDirectory, timestamp);
    const extensionList = options.extensions?.length
        ? options.extensions
        : await readListFile("config/programming-extensions.txt");
    const roots = await readWatchedRoots();
    const folderNames = await readListFile("config/programming-folder-names.txt");

    await mkdir(snapshotDirectory, { recursive: true });

    const snapshot = {
        id: timestamp,
        reason,
        createdAt: new Date().toISOString(),
        directory: snapshotDirectory,
        registry: options.includeRegistry === false ? [] : await captureRegistrySnapshot(extensionList, snapshotDirectory),
        folders: options.includeFolders ? await captureFolderSnapshot(roots, folderNames) : [],
        roots
    };

    await writeFile(latestRollbackPath, JSON.stringify(snapshot, null, 4), "utf8");
    await appendActivity({
        kind: "restore",
        message: "Sauvegarde rollback creee",
        detail: reason
    });

    return snapshot;
}

/*
Restaure une cle registre exportee avant application.
@param {{key:string,existed:boolean,file:string|null}} keySnapshot Cle sauvegardee.
@returns {Promise<{ok:boolean,message:string}>} Resultat de restauration.
*/
async function restoreRegistryKey(keySnapshot) {
    await runProcess("reg.exe", ["delete", keySnapshot.key, "/f"]);

    if (!keySnapshot.existed || !keySnapshot.file) {
        return { ok: true, message: `Cle supprimee : ${keySnapshot.key}` };
    }

    const result = await runProcess("reg.exe", ["import", keySnapshot.file]);
    return {
        ok: result.code === 0,
        message: result.code === 0
            ? `Cle restauree : ${keySnapshot.key}`
            : `Restauration impossible : ${keySnapshot.key} - ${result.stderr || result.stdout}`
    };
}

/*
Restaure les desktop.ini sauvegardes.
@param {object[]} folderSnapshots Etat capture avant application.
@returns {Promise<string[]>} Messages de restauration.
*/
async function restoreFolderSnapshot(folderSnapshots) {
    const messages = [];

    for (const folder of folderSnapshots) {
        if (folder.existed) {
            await writeFile(folder.desktopIniPath, folder.content || "", "utf16le");
            await runProcess("attrib.exe", ["+h", "+s", folder.desktopIniPath]);
            await runProcess("attrib.exe", ["+r", folder.path]);
            messages.push(`desktop.ini restaure : ${folder.path}`);
        } else {
            await rm(folder.desktopIniPath, { force: true });
            messages.push(`desktop.ini supprime : ${folder.path}`);
        }
    }

    return messages;
}

/*
Restaure la derniere sauvegarde rollback.
@returns {Promise<object>} Resultat serialisable pour l'UI.
*/
async function restoreLatestRollback() {
    const snapshot = await readJsonFile(latestRollbackPath, null);
    if (!snapshot) {
        return { ok: false, message: "Aucune sauvegarde rollback disponible.", output: "" };
    }

    const registryMessages = [];
    for (const extensionSnapshot of snapshot.registry || []) {
        for (const keySnapshot of extensionSnapshot.keys || []) {
            const result = await restoreRegistryKey(keySnapshot);
            registryMessages.push(result.message);
        }
    }

    const folderMessages = await restoreFolderSnapshot(snapshot.folders || []);
    await appendActivity({
        kind: "restore",
        message: "Rollback restaure",
        detail: snapshot.reason
    });

    return {
        ok: true,
        message: "Derniere sauvegarde restauree.",
        output: [...registryMessages, ...folderMessages].join("\n")
    };
}

/*
Transforme la sortie texte du script extensions en objets affichables.
@param {string} output Sortie PowerShell brute.
@returns {object[]} Apercus d'extensions.
*/
function parseExtensionPreview(output) {
    const lines = output.split(/\r?\n/);
    const previews = [];
    let current = null;

    for (const line of lines) {
        const previewMatch = line.match(/^Apercu\s*:\s*(\.\S+)/);
        if (previewMatch) {
            current = {
                type: "extension",
                extension: previewMatch[1],
                action: "preparer",
                progId: "",
                iconPath: "",
                openCommand: "",
                status: "OK"
            };
            previews.push(current);
            continue;
        }

        if (!current) {
            continue;
        }

        const progIdMatch = line.match(/HKCU:\\Software\\Classes\\\.\w+\s*=\s*(.+)$/);
        if (progIdMatch) {
            current.progId = progIdMatch[1].trim();
        }

        const iconMatch = line.match(/DefaultIcon\s*=\s*"(.+\.ico)"/i);
        if (iconMatch && !current.iconPath) {
            current.iconPath = iconMatch[1].trim();
        }

        const commandMatch = line.match(/shell\\open\\command\s*=\s*(.+)$/i);
        if (commandMatch) {
            current.openCommand = commandMatch[1].trim();
        }

        const userChoiceMatch = line.match(/UserChoice serait supprime\s*:\s*(.+)$/i);
        if (userChoiceMatch) {
            current.status = "UserChoice a liberer";
            current.userChoice = userChoiceMatch[1].trim();
        }
    }

    return previews;
}

/*
Transforme la sortie texte du script dossiers en objets affichables.
@param {string} output Sortie PowerShell brute.
@returns {object[]} Apercus de dossiers.
*/
function parseFolderPreview(output) {
    return output
        .split(/\r?\n/)
        .map((line) => line.match(/^Apercu\s*:\s*(.+?)\s*->\s*(.+\.ico)$/i))
        .filter(Boolean)
        .map((match) => ({
            type: "folder",
            path: match[1].trim(),
            iconPath: match[2].trim(),
            action: "preparer desktop.ini",
            status: "OK"
        }));
}

/*
Ajoute une representation structuree aux reponses d'apercu.
@param {string} actionName Action executee.
@param {string} output Sortie brute.
@returns {object[]|null} Donnees parsees ou null.
*/
function parsePreview(actionName, output) {
    if (actionName === "preview-icons") {
        return parseExtensionPreview(output);
    }

    if (actionName === "preview-folders") {
        return parseFolderPreview(output);
    }

    return null;
}

/*
Detecte l'etat de la tache planifiee du watcher sans supposer qu'elle existe.
@returns {Promise<{state:string, label:string}>} Etat lisible pour le tableau de bord.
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

/*
Transforme un chemin d'icone local en URL servie par l'application.
@param {string} iconPath Chemin absolu venant du mapping.
@returns {string} URL relative exploitable dans le navigateur.
*/
function toIconUrl(iconPath) {
    const iconName = path.basename(iconPath || "default_file.ico");
    return `/icons/${encodeURIComponent(iconName)}`;
}

/*
Produit un libelle humain court a partir d'une extension.
@param {string} extension Extension avec point.
@returns {string} Nom affiche dans la table.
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

/*
Construit l'etat applicatif depuis les fichiers de configuration et Windows.
@returns {Promise<object>} Donnees consommees par le front.
*/
async function buildState() {
    const [mapping, extensionList, folderList, watchedRoots, watcher, activityLog, latestRollback, windowsAccent, openCommands] = await Promise.all([
        readMapping(),
        readListFile("config/programming-extensions.txt"),
        readListFile("config/programming-folder-names.txt"),
        readWatchedRoots(),
        getWatcherState(),
        readActivityLog(),
        readJsonFile(latestRollbackPath, null),
        getWindowsAccentTheme(),
        readOpenCommands()
    ]);

    const fileExtensions = mapping.fileExtensions || {};
    const roots = await Promise.all(watchedRoots.map(async (root) => {
        return { path: root, folders: await countKnownFolders(root, folderList), activity: "A l'instant", state: existsSync(root) ? "Actif" : "Introuvable" };
    }));

    const extensions = await mapWithConcurrency(extensionList, 8, async (extension) => {
        const iconPath = fileExtensions[extension] || "";
        const progId = `VSCodeIcons_${extension.slice(1).replace(/[^a-zA-Z0-9]/g, "_")}`;
        const registryStatus = await getExtensionRegistryStatus(extension, progId, iconPath);

        // Programme d'ouverture : override choisi par l'utilisateur, sinon VS Code.
        const overrideProgram = openCommands[extension];
        const program = overrideProgram || defaultOpenProgram;

        return {
            extension,
            label: getExtensionLabel(extension),
            iconUrl: toIconUrl(iconPath),
            iconPath,
            progId,
            status: registryStatus.statusCode,
            statusCode: registryStatus.statusCode,
            statusKind: registryStatus.statusKind,
            detail: registryStatus.detailCode,
            detailCode: registryStatus.detailCode,
            registry: registryStatus.registry,
            program,
            programName: friendlyProgramName(program),
            programCustom: Boolean(overrideProgram)
        };
    });
    const appliedExtensionCount = extensions.filter((extension) => extension.statusCode === "applied").length;
    const extensionIssueCount = extensions.length - appliedExtensionCount;

    return {
        projectRoot,
        configPaths: {
            mapping: path.join(projectRoot, "windows-icon-mapping.json"),
            extensions: path.join(projectRoot, "config", "programming-extensions.txt"),
            folders: path.join(projectRoot, "config", "programming-folder-names.txt"),
            roots: watchedRootsPath,
            log: activityLogPath
        },
        counts: {
            extensions: extensionList.length,
            folders: folderList.length,
            roots: roots.length,
            rollback: latestRollback ? 1 : 0
        },
        rollback: latestRollback ? {
            id: latestRollback.id,
            reason: latestRollback.reason,
            createdAt: latestRollback.createdAt,
            registryCount: (latestRollback.registry || []).length,
            folderCount: (latestRollback.folders || []).length
        } : null,
        appearance: {
            accent: windowsAccent
        },
        system: [
            {
                icon: "code",
                title: "Extensions programmation",
                value: extensionIssueCount === 0 ? "OK" : "Attention",
                detail: `${appliedExtensionCount}/${extensionList.length} appliquees`,
                kind: extensionIssueCount === 0 ? "ok" : "warning"
            },
            { icon: "eye", title: "Watcher dossiers", value: watcher.label, detail: "Surveillance en temps reel", kind: watcher.state },
            { icon: "alert", title: "Cache Explorer", value: "Attention", detail: "Rafraichissement parfois necessaire", kind: "warning" },
            { icon: "restore", title: "Rollback", value: latestRollback ? "Disponible" : "Absent", detail: latestRollback ? latestRollback.reason : "Aucune sauvegarde creee", kind: latestRollback ? "ok" : "warning" }
        ],
        roots,
        extensions,
        folders: folderList.map((name) => ({ name, iconUrl: `/icons/${encodeURIComponent(getFolderIconName(name))}` })),
        activityLog: activityLog,
        activity: activityLog.length > 0 ? activityLog.slice(0, 8) : [
            { kind: "folder", message: "Interface locale initialisee", time: activityTime(), createdAt: new Date().toISOString() },
            { kind: "code", message: `Mapping charge : ${countLabel(extensionList.length, "extension")} de programmation`, time: activityTime(), createdAt: new Date().toISOString() },
            { kind: "alert", message: "Le .ts reste signale comme conflit Windows connu", time: activityTime(), createdAt: new Date().toISOString() }
        ]
    };
}

/*
Associe un nom de dossier courant a une icone VSCode Icons probable.
@param {string} folderName Nom de dossier a presenter.
@returns {string} Nom de fichier ico.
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

/*
Compte les dossiers connus sous une racine avec une profondeur volontairement limitee.
@param {string} root Racine a scanner.
@param {string[]} knownNames Noms suivis par IconBridge.
@returns {Promise<number>} Nombre de dossiers reconnus.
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

/*
Envoie une reponse JSON uniforme.
@param {import("node:http").ServerResponse} response Reponse HTTP.
@param {number} statusCode Code HTTP.
@param {object} payload Corps JSON.
*/
function sendJson(response, statusCode, payload) {
    response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(payload));
}

/*
Lit le corps JSON optionnel d'une requete.
@param {import("node:http").IncomingMessage} request Requete HTTP.
@returns {Promise<object>} Payload parse ou objet vide.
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

/*
Lance une action metier en reutilisant les scripts existants comme source de verite.
@param {string} actionName Nom d'action venant du front.
@returns {Promise<object>} Resultat serialisable.
*/
async function runAction(actionName, payload = {}) {
    const actions = {
        "apply-icons": ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Apply-FileTypeIcons.ps1"), "-Apply", "-ResetUserChoice", "-ConfirmationText", "OUI", "-OpenCommandMapPath", openCommandsPath],
        "preview-icons": ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Apply-FileTypeIcons.ps1"), "-OpenCommandMapPath", openCommandsPath],
        "repair-cache": ["-NoProfile", "-Command", "ie4uinit.exe -show; Stop-Process -Name explorer -Force; Start-Process explorer.exe"],
        "uninstall-agent": ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Uninstall-FolderIconWatcher.ps1"), "-ConfirmationText", "OUI"]
    };

    if (actionName === "preview-folders") {
        const roots = await readWatchedRoots();
        const results = [];

        for (const root of roots) {
            // Le preview ne passe pas -Apply : il ne modifie donc aucun desktop.ini.
            const result = await runPowerShell(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Apply-FolderIcons.ps1"), "-Root", root]);
            results.push({ root, ...result });
        }

        const output = results.map((result) => `[${result.root}]\n${[result.stdout, result.stderr].filter(Boolean).join("\n")}`).join("\n\n");

        return {
            ok: results.every((result) => result.code === 0),
            message: "Apercu des dossiers termine.",
            output,
            preview: parsePreview(actionName, output)
        };
    }

    if (actionName === "scan-folders") {
        const roots = await readWatchedRoots();
        const results = [];

        await createRollbackSnapshot("Avant application des icones de dossiers", {
            includeRegistry: false,
            includeFolders: true
        });

        for (const root of roots) {
            // Chaque racine garde sa confirmation script afin de ne jamais ecrire silencieusement.
            const result = await runPowerShell(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Apply-FolderIcons.ps1"), "-Root", root, "-Apply", "-ConfirmationText", "OUI"]);
            results.push({ root, ...result });
        }

        const response = {
            ok: results.every((result) => result.code === 0),
            message: "Scan des racines termine.",
            output: results.map((result) => `[${result.root}]\n${[result.stdout, result.stderr].filter(Boolean).join("\n")}`).join("\n\n")
        };

        await appendActivity({
            kind: response.ok ? "folder" : "alert",
            message: response.ok ? "Scan des dossiers termine" : "Scan des dossiers termine avec erreur",
            detail: countLabel(roots.length, "racine")
        });

        return response;
    }

    if (actionName === "install-agent") {
        const roots = await readWatchedRoots();
        const result = await runPowerShell(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(projectRoot, "scripts", "Install-FolderIconWatcher.ps1"), "-Roots", ...roots, "-RunNow", "-ConfirmationText", "OUI"]);
        const response = {
            ok: result.code === 0,
            message: result.code === 0 ? "Agent installe." : "Installation de l'agent terminee avec erreur.",
            output: [result.stdout, result.stderr].filter(Boolean).join("\n")
        };

        await appendActivity({
            kind: response.ok ? "eye" : "alert",
            message: response.message,
            detail: countLabel(roots.length, "racine")
        });

        return response;
    }

    if (actionName === "restore-latest") {
        return await restoreLatestRollback();
    }

    if (!actions[actionName]) {
        await appendActivity({ kind: "alert", message: `Action inconnue : ${actionName}` });
        return { ok: false, message: "Action inconnue." };
    }

    const args = [...actions[actionName]];
    const selectedExtensions = Array.isArray(payload.extensions) ? payload.extensions : [];
    if ((actionName === "apply-icons" || actionName === "preview-icons") && selectedExtensions.length > 0) {
        /*
        On passe la selection par fichier plutot que par tableau CLI.
        C'est plus fiable avec PowerShell et les extensions qui commencent par un point.
        */
        await mkdir(dataDirectory, { recursive: true });
        await writeFile(selectedExtensionsPath, selectedExtensions.join("\r\n") + "\r\n", "utf8");
        args.push("-ExtensionListPath", selectedExtensionsPath);
    }

    if (actionName === "apply-icons") {
        await createRollbackSnapshot("Avant application des associations d'extensions", {
            extensions: selectedExtensions,
            includeRegistry: true,
            includeFolders: false
        });
    }

    const result = await runPowerShell(args);
    const response = {
        ok: result.code === 0,
        message: result.code === 0 ? "Action terminee." : "Action terminee avec erreur.",
        output: [result.stdout, result.stderr].filter(Boolean).join("\n")
    };

    const parsedPreview = parsePreview(actionName, response.output);
    if (parsedPreview) {
        response.preview = parsedPreview;
    }

    await appendActivity({
        kind: response.ok ? "code" : "alert",
        message: getActionLabel(actionName, response.ok),
        detail: selectedExtensions.length > 0
            ? `${countLabel(selectedExtensions.length, "extension")} : ${selectedExtensions.slice(0, 5).join(", ")}${selectedExtensions.length > 5 ? "…" : ""}`
            : "Perimetre complet"
    });

    return response;
}

/*
Produit un libelle journalise stable pour une action serveur.
@param {string} actionName Identifiant interne.
@param {boolean} ok Statut final de l'action.
@returns {string} Message court pour l'activite recente.
*/
function getActionLabel(actionName, ok) {
    const labels = new Map([
        ["apply-icons", "Associations d'extensions appliquees"],
        ["preview-icons", "Apercu des associations d'extensions"],
        ["repair-cache", "Cache Explorer repare"],
        ["uninstall-agent", "Agent de dossiers desinstalle"]
    ]);

    const label = labels.get(actionName) || actionName;
    return ok ? label : `${label} avec erreur`;
}

/*
Ouvre un chemin de configuration dans l'explorateur Windows, en le selectionnant.
Pour la securite, seuls les chemins reellement exposes par l'interface sont autorises :
on ne laisse jamais l'UI ouvrir un chemin arbitraire de la machine.
@param {string} targetPath Chemin demande par le front.
@returns {Promise<{ok:boolean, message?:string}>} Resultat de l'ouverture.
*/
async function revealInExplorer(targetPath) {
    const resolved = path.resolve(String(targetPath || ""));

    // Liste blanche : exactement les chemins listes dans configPaths cote /api/state.
    const allowed = new Set([
        path.join(projectRoot, "windows-icon-mapping.json"),
        path.join(projectRoot, "config", "programming-extensions.txt"),
        path.join(projectRoot, "config", "programming-folder-names.txt"),
        watchedRootsPath,
        activityLogPath,
        projectRoot
    ].map((entry) => path.resolve(entry).toLowerCase()));

    if (!allowed.has(resolved.toLowerCase())) {
        return { ok: false, message: "Chemin non autorise." };
    }

    if (!existsSync(resolved)) {
        return { ok: false, message: "Chemin introuvable." };
    }

    // explorer.exe /select, ouvre le dossier parent avec l'element mis en evidence.
    // Note : explorer renvoie souvent un code 1 meme en cas de succes, on ne s'y fie pas.
    return new Promise((resolve) => {
        const child = spawn("explorer.exe", [`/select,${resolved}`], { windowsHide: true });
        child.on("error", (error) => resolve({ ok: false, message: error.message }));
        child.on("close", () => resolve({ ok: true }));
    });
}

/*
Sert les fichiers statiques de l'application, des icones et des sources visuelles.
Le dossier source reste a la racine du projet pour garder les assets de design hors du build.
@param {URL} url URL normalisee.
@param {import("node:http").ServerResponse} response Reponse HTTP.
*/
async function serveStatic(url, response) {
    const isIconRequest = url.pathname.startsWith("/icons/");
    const isSourceRequest = url.pathname.startsWith("/source/");
    const baseDirectory = isIconRequest
        ? path.join(projectRoot, "icons")
        : isSourceRequest
            ? path.join(projectRoot, "source")
            : publicDirectory;
    const requestedPath = isIconRequest
        ? decodeURIComponent(url.pathname.replace("/icons/", ""))
        : isSourceRequest
            ? decodeURIComponent(url.pathname.replace("/source/", ""))
            : decodeURIComponent(url.pathname.slice(1) || "index.html");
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

    if (extension === ".html" && !isIconRequest) {
        response.end(await injectAccentRootCss(await readFile(finalPath, "utf8")));
        return;
    }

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

        if (request.method === "POST" && url.pathname === "/api/settings/roots") {
            const payload = await readJsonBody(request);
            const roots = Array.isArray(payload.roots) ? payload.roots : [];
            sendJson(response, 200, { ok: true, roots: await writeWatchedRoots(roots) });
            return;
        }

        if (request.method === "POST" && url.pathname === "/api/journal/clear") {
            sendJson(response, 200, await clearActivityLog());
            return;
        }

        if (request.method === "POST" && url.pathname === "/api/reveal") {
            const payload = await readJsonBody(request);
            sendJson(response, 200, await revealInExplorer(payload.path));
            return;
        }

        if (request.method === "POST" && url.pathname === "/api/settings/pick-folder") {
            sendJson(response, 200, await pickFolderDialog());
            return;
        }

        if (request.method === "POST" && url.pathname === "/api/settings/pick-program") {
            sendJson(response, 200, await pickProgramDialog());
            return;
        }

        if (request.method === "POST" && url.pathname === "/api/settings/open-command") {
            const payload = await readJsonBody(request);
            sendJson(response, 200, await setOpenCommand(payload.extensions, payload.program));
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
