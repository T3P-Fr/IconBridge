/*
Generateur d'icones Tabler pour IconBridge.
Telecharge le tracé officiel de chaque icone choisie et en fait un composant React
autonome (taille via `font-size`/`1em`, couleur via `currentColor`), puis genere
un index et un registre nom -> composant pour le kit.
Lancement : node scripts/generate-tabler-icons.mjs
*/
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "app", "src", "components", "svg");
const baseUrl = "https://raw.githubusercontent.com/tabler/tabler-icons/main/icons/outline";

/*
Jeu d'icones retenu pour l'app.
[ NomComposant, fichierTabler, [ clefs semantiques pour le registre ] ]
Les clefs alimentent Glyph/Icon (ex. icon="folder") et tolerent des synonymes.
*/
const ICONS = [
    ["Home", "home", ["home", "accueil"]],
    ["Folder", "folder", ["folder", "dossier"]],
    ["SearchFolder", "folder-search", ["folder-search", "search-folder"]],
    ["FolderPlus", "folder-plus", ["folder-plus", "add-folder"]],
    ["FolderCog", "folder-cog", ["folder-cog", "folder-settings"]],
    ["File", "file", ["file", "fichier"]],
    ["FileText", "file-text", ["file-text", "journal", "log"]],
    ["Files", "files", ["files"]],
    ["Icons", "icons", ["icons", "icon-package"]],
    ["Package", "package", ["package", "paquet"]],
    ["Scan", "scan", ["scan", "analyse"]],
    ["Refresh", "refresh", ["refresh", "reload"]],
    ["History", "history", ["history", "historique"]],
    ["ArrowBackUp", "arrow-back-up", ["restore", "undo", "arrow-back"]],
    ["Download", "download", ["download", "import"]],
    ["Upload", "upload", ["upload", "export"]],
    ["Settings", "settings", ["settings", "parametres"]],
    ["Tool", "tool", ["tool", "wrench", "maintenance"]],
    ["Adjustments", "adjustments", ["adjustments", "reglages"]],
    ["InfoCircle", "info-circle", ["info"]],
    ["AlertTriangle", "alert-triangle", ["alert", "warning"]],
    ["AlertCircle", "alert-circle", ["alert-circle", "error"]],
    ["CircleCheck", "circle-check", ["circle-check", "success", "ok"]],
    ["Eye", "eye", ["eye", "preview", "apercu"]],
    ["Check", "check", ["check", "valider"]],
    ["Plus", "plus", ["plus", "add"]],
    ["Minus", "minus", ["minus"]],
    ["Trash", "trash", ["trash", "delete", "supprimer"]],
    ["Edit", "edit", ["edit", "pencil", "modifier"]],
    ["Search", "search", ["search", "recherche"]],
    ["Filter", "filter", ["filter", "filtre"]],
    ["LayoutGrid", "layout-grid", ["layout-grid", "grid", "cards"]],
    ["LayoutList", "layout-list", ["layout-list", "list"]],
    ["DotsVertical", "dots-vertical", ["more", "dots-vertical"]],
    ["Dots", "dots", ["dots"]],
    ["Link", "link", ["link", "lien"]],
    ["ExternalLink", "external-link", ["external-link"]],
    ["ChevronRight", "chevron-right", ["chevron-right"]],
    ["ChevronDown", "chevron-down", ["chevron-down"]],
    ["X", "x", ["x", "close", "fermer"]],
    ["Palette", "palette", ["palette", "appearance", "theme"]],
    ["Photo", "photo", ["photo", "image"]],
    ["Copy", "copy", ["copy", "copier"]],
    ["PlayerPlay", "player-play", ["play", "run", "lancer"]],
    ["DeviceFloppy", "device-floppy", ["save", "sauvegarder"]],
    ["Shield", "shield", ["shield"]],
    ["ShieldCheck", "shield-check", ["shield-check"]],
    ["Sun", "sun", ["sun", "light"]],
    ["Moon", "moon", ["moon", "dark"]],
    ["World", "world", ["world", "language", "langue"]],
    ["Clipboard", "clipboard", ["clipboard", "presse-papier"]],
    ["Code", "code", ["code"]],
    ["Point", "point", ["point", "dot"]]
];

/*
Convertit les attributs SVG en attributs JSX (camelCase) pour React.
@param {string} markup Fragment SVG interne.
@returns {string} Fragment compatible JSX.
*/
function toJsxAttributes(markup) {
    return markup
        .replace(/stroke-width=/g, "strokeWidth=")
        .replace(/stroke-linecap=/g, "strokeLinecap=")
        .replace(/stroke-linejoin=/g, "strokeLinejoin=")
        .replace(/stroke-dasharray=/g, "strokeDasharray=")
        .replace(/fill-rule=/g, "fillRule=")
        .replace(/clip-rule=/g, "clipRule=");
}

/*
Extrait les formes internes d'un SVG Tabler et retire le rectangle de cadrage.
@param {string} svg Contenu SVG brut.
@returns {string} Formes internes indentees, pretes a injecter.
*/
function extractShapes(svg) {
    const inner = svg.slice(svg.indexOf(">", svg.indexOf("<svg")) + 1, svg.lastIndexOf("</svg>"));
    return inner
        .replace(/<path\s+stroke="none"\s+d="M0 0h24v24H0z"\s+fill="none"\s*\/>/g, "")
        .trim()
        .split(/\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `            ${toJsxAttributes(line)}`)
        .join("\n");
}

/*
Gabarit d'un composant icone autonome.
@param {string} name Nom du composant.
@param {string} file Nom du fichier Tabler d'origine.
@param {string} shapes Formes internes JSX.
@returns {string} Code source du composant.
*/
function componentSource(name, file, shapes) {
    return `import type { SVGProps } from "react";

/*
Icone "${file}" (Tabler Icons).
Couleur via \`currentColor\` (propriete CSS \`color\`), taille via \`1em\` (\`font-size\`).
Toute prop SVG (className, style, aria-label...) reste surchargeable.
@param {SVGProps<SVGSVGElement>} props Attributs SVG standard.
@returns {JSX.Element} Icone vectorielle.
*/
export function ${name}(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
${shapes}
        </svg>
    );
}
`;
}

async function main() {
    await mkdir(outDir, { recursive: true });

    const generated = [];
    const registryEntries = [];

    for (const [name, file, keys] of ICONS) {
        const response = await fetch(`${baseUrl}/${file}.svg`);
        if (!response.ok) {
            console.warn(`IGNORE ${file} (HTTP ${response.status})`);
            continue;
        }

        const svg = await response.text();
        const shapes = extractShapes(svg);
        await writeFile(join(outDir, `${name}.tsx`), componentSource(name, file, shapes), "utf8");

        generated.push([name]);
        for (const key of keys) {
            registryEntries.push([key, name]);
        }
        console.log(`OK ${name} <- ${file}`);
    }

    // Index : re-exports nommes + registre clef semantique -> composant.
    const exports = generated.map(([name]) => `export { ${name} } from "./${name}";`).join("\n");
    const imports = generated.map(([name]) => `import { ${name} } from "./${name}";`).join("\n");
    const registry = registryEntries.map(([key, name]) => `    "${key}": ${name},`).join("\n");

    const indexSource = `import type { ComponentType, SVGProps } from "react";
${imports}

/*
Registre des icones Tabler du kit.
Permet de resoudre une icone par sa clef semantique (ex. "folder", "save").
*/
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export const tablerIcons: Record<string, IconComponent> = {
${registry}
};

${exports}
`;

    await writeFile(join(outDir, "index.ts"), indexSource, "utf8");
    console.log(`\n${generated.length} icones generees + index.ts`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
