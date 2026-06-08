/**
 * Taxonomie commune aux fichiers et aux dossiers.
 * Les familles vides restent visibles pour preparer l'extension future du mapping.
 */
export const filterGroups = [
    {
        id: "development",
        label: "Developpement",
        keys: ["development:languages", "development:web", "development:frameworks", "development:scripts", "development:config", "development:tests", "development:packages", "development:markup"]
    },
    {
        id: "office",
        label: "Bureautique",
        keys: ["office:documents", "office:spreadsheets", "office:presentations", "office:pdf", "office:notes", "office:archives"]
    },
    {
        id: "artistic",
        label: "Artistique",
        keys: ["artistic:images", "artistic:design", "artistic:threeD", "artistic:audio", "artistic:video", "artistic:fonts"]
    },
    {
        id: "folders",
        label: "Dossiers",
        keys: ["folders:project", "folders:source", "folders:assets", "folders:tests", "folders:build", "folders:config", "folders:infra", "folders:docs"]
    },
    {
        id: "data",
        label: "Data",
        keys: ["data:databases", "data:queries", "data:tabular", "data:analytics", "data:logs"]
    },
    {
        id: "devops",
        label: "DevOps",
        keys: ["devops:docker", "devops:kubernetes", "devops:cicd", "devops:cloud", "devops:terraform", "devops:servers"]
    },
    {
        id: "ai",
        label: "IA",
        keys: ["ai:notebooks", "ai:models", "ai:datasets", "ai:prompts", "ai:embeddings"]
    },
    {
        id: "risk",
        label: "A risque",
        keys: ["risk:executables", "risk:system", "risk:registry", "risk:installers", "risk:sensitiveScripts"]
    }
];

export const filterLabels = new Map([
    ["development:languages", "Langages"],
    ["development:web", "Web"],
    ["development:frameworks", "Frameworks"],
    ["development:scripts", "Scripts"],
    ["development:config", "Config"],
    ["development:tests", "Tests"],
    ["development:packages", "Packages"],
    ["development:markup", "Markup"],
    ["office:documents", "Documents"],
    ["office:spreadsheets", "Tableurs"],
    ["office:presentations", "Presentations"],
    ["office:pdf", "PDF"],
    ["office:notes", "Notes"],
    ["office:archives", "Archives"],
    ["artistic:images", "Images"],
    ["artistic:design", "Design"],
    ["artistic:threeD", "3D"],
    ["artistic:audio", "Audio"],
    ["artistic:video", "Video"],
    ["artistic:fonts", "Fonts"],
    ["folders:project", "Projet"],
    ["folders:source", "Source"],
    ["folders:assets", "Assets"],
    ["folders:tests", "Tests"],
    ["folders:build", "Build"],
    ["folders:config", "Config"],
    ["folders:infra", "Infra"],
    ["folders:docs", "Docs"],
    ["data:databases", "Bases"],
    ["data:queries", "Requetes"],
    ["data:tabular", "Tabulaire"],
    ["data:analytics", "Analytique"],
    ["data:logs", "Logs"],
    ["devops:docker", "Docker"],
    ["devops:kubernetes", "Kubernetes"],
    ["devops:cicd", "CI/CD"],
    ["devops:cloud", "Cloud"],
    ["devops:terraform", "Terraform"],
    ["devops:servers", "Serveurs"],
    ["ai:notebooks", "Notebooks"],
    ["ai:models", "Modeles"],
    ["ai:datasets", "Datasets"],
    ["ai:prompts", "Prompts"],
    ["ai:embeddings", "Embeddings"],
    ["risk:executables", "Executables"],
    ["risk:system", "Systeme"],
    ["risk:registry", "Registre"],
    ["risk:installers", "Installateurs"],
    ["risk:sensitiveScripts", "Scripts sensibles"]
]);

const extensionMap = new Map([
    ["development:languages", [".c", ".cc", ".clj", ".cljs", ".coffee", ".cpp", ".cs", ".dart", ".fs", ".fsx", ".go", ".h", ".hpp", ".java", ".jl", ".kt", ".kts", ".lua", ".php", ".py", ".r", ".rb", ".rs", ".swift", ".zig"]],
    ["development:web", [".astro", ".css", ".html", ".less", ".sass", ".scss", ".svelte", ".vue"]],
    ["development:frameworks", [".jsx", ".tsx"]],
    ["development:scripts", [".bash", ".bat", ".cmd", ".ps1", ".sh"]],
    ["development:config", [".cmake", ".env", ".ini", ".json", ".jsonc", ".toml", ".yaml", ".yml"]],
    ["development:tests", [".spec.js", ".test.js", ".spec.ts", ".test.ts"]],
    ["development:packages", [".cjs", ".lock", ".mjs"]],
    ["development:markup", [".graphql", ".gql", ".md", ".mdx", ".xml"]],
    ["office:documents", [".doc", ".docx", ".odt", ".rtf", ".txt"]],
    ["office:spreadsheets", [".csv", ".ods", ".xls", ".xlsx"]],
    ["office:presentations", [".odp", ".ppt", ".pptx"]],
    ["office:pdf", [".pdf"]],
    ["office:notes", [".one", ".xmind"]],
    ["office:archives", [".7z", ".rar", ".zip"]],
    ["artistic:images", [".bmp", ".gif", ".ico", ".jpeg", ".jpg", ".png", ".svg", ".tiff", ".webp"]],
    ["artistic:design", [".afdesign", ".afphoto", ".ai", ".fig", ".psb", ".psd", ".sketch", ".xd"]],
    ["artistic:threeD", [".blend", ".fbx", ".glb", ".gltf", ".obj"]],
    ["artistic:audio", [".flac", ".mp3", ".ogg", ".wav"]],
    ["artistic:video", [".avi", ".mov", ".mp4", ".webm"]],
    ["artistic:fonts", [".otf", ".ttf", ".woff", ".woff2"]],
    ["data:databases", [".db", ".sqlite", ".sqlite3"]],
    ["data:queries", [".sql"]],
    ["data:tabular", [".csv", ".tsv"]],
    ["data:analytics", [".avro", ".jsonl", ".ndjson", ".parquet"]],
    ["data:logs", [".log"]],
    ["devops:docker", [".dockerignore"]],
    ["devops:kubernetes", [".yaml", ".yml"]],
    ["devops:cicd", [".yaml", ".yml"]],
    ["devops:cloud", [".yaml", ".yml"]],
    ["devops:terraform", [".hcl", ".tf", ".tfvars"]],
    ["devops:servers", [".conf", ".service"]],
    ["ai:notebooks", [".ipynb"]],
    ["ai:models", [".gguf", ".onnx", ".pt", ".safetensors"]],
    ["ai:datasets", [".csv", ".jsonl", ".parquet"]],
    ["ai:prompts", [".prompt", ".prompty"]],
    ["ai:embeddings", [".npy", ".vec"]],
    ["risk:executables", [".com", ".exe"]],
    ["risk:system", [".dll", ".sys"]],
    ["risk:registry", [".reg"]],
    ["risk:installers", [".msi", ".msix"]],
    ["risk:sensitiveScripts", [".bat", ".cmd", ".ps1", ".sh"]]
]);

const folderMap = new Map([
    ["folders:project", ["app", "client", "modules", "server", "shared"]],
    ["folders:source", ["api", "components", "controllers", "hooks", "lib", "middleware", "models", "pages", "routes", "services", "source", "src", "types", "typings", "utils", "views"]],
    ["folders:assets", ["assets", "css", "fonts", "icons", "images", "public", "static", "styles"]],
    ["folders:tests", ["coverage", "e2e", "mock", "stories", "test", "tests"]],
    ["folders:build", ["bin", "build", "dist"]],
    ["folders:config", [".vscode", "config"]],
    ["folders:infra", [".github", "docker", "graphql", "migrations"]],
    ["folders:docs", ["docs", "logs", "package", "plugins", "scripts", "tools"]]
]);

/**
 * Transforme l'etat serveur en ressources homogenes pour la table React.
 * @param {object} data Etat serveur.
 * @returns {{files:object[], folders:object[]}} Ressources normalisees.
 */
export function buildResources(data) {
    return {
        files: (data.extensions || []).map((item) => ({
            id: item.extension,
            kind: "file",
            name: item.extension,
            label: item.label,
            iconUrl: item.iconUrl,
            status: item.status,
            statusKind: item.statusKind,
            detail: item.detail,
            technicalId: item.progId,
            searchText: `${item.extension} ${item.label} ${item.progId}`.toLowerCase()
        })),
        folders: (data.folders || []).map((item) => ({
            id: item.name,
            kind: "folder",
            name: item.name,
            label: "Nom de dossier reconnu",
            iconUrl: item.iconUrl,
            status: "OK",
            statusKind: "ok",
            detail: "desktop.ini dedie",
            technicalId: item.name,
            searchText: item.name.toLowerCase()
        }))
    };
}

/**
 * Retourne les filtres rattaches a une ressource.
 * @param {object} resource Ressource normalisee.
 * @returns {string[]} Cles de filtres.
 */
export function getResourceFilterKeys(resource) {
    const sourceMap = resource.kind === "folder" ? folderMap : extensionMap;
    const value = resource.id.toLowerCase();
    const keys = [];

    for (const [filterKey, values] of sourceMap.entries()) {
        if (values.includes(value)) {
            keys.push(filterKey);
        }
    }

    return keys;
}

/**
 * Compte les ressources visibles par sous-filtre.
 * @param {object[]} resources Ressources a compter.
 * @returns {Map<string, number>} Compteurs par cle de filtre.
 */
export function countFilters(resources) {
    const counts = new Map();

    for (const resource of resources) {
        for (const filterKey of getResourceFilterKeys(resource)) {
            counts.set(filterKey, (counts.get(filterKey) || 0) + 1);
        }
    }

    return counts;
}

/**
 * Convertit le champ avance en tokens explicites.
 * @param {string} value Texte separe par antislash, virgules ou espaces.
 * @returns {Set<string>} Tokens normalises.
 */
export function parseAdvancedTokens(value) {
    return new Set(
        String(value || "")
            .split(/[\\,\n\r\t ]+/)
            .map((token) => token.trim().toLowerCase())
            .filter(Boolean)
    );
}

/**
 * Applique recherche, accordéon et champ avance a une liste homogene.
 * @param {object[]} resources Ressources candidates.
 * @param {{query:string, selectedFilterKeys:Set<string>, advancedText:string, useAdvanced:boolean}} filters Etat des filtres.
 * @returns {object[]} Ressources visibles.
 */
export function filterResources(resources, filters) {
    const query = filters.query.trim().toLowerCase();
    const advancedTokens = parseAdvancedTokens(filters.advancedText);

    return resources.filter((resource) => {
        if (query && !resource.searchText.includes(query)) {
            return false;
        }

        if (filters.useAdvanced) {
            return advancedTokens.has(resource.id.toLowerCase());
        }

        if (filters.selectedFilterKeys.size === 0) {
            return true;
        }

        const resourceKeys = getResourceFilterKeys(resource);
        return resourceKeys.some((filterKey) => filters.selectedFilterKeys.has(filterKey));
    });
}
