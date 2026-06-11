/*
Taxonomie commune aux fichiers et aux dossiers.
Les familles vides restent visibles pour preparer l'extension future du mapping.
*/
export const filterGroups = [
    {
        id: "development",
        labelKey: "filters.development",
        keys: ["development:languages", "development:web", "development:frameworks", "development:scripts", "development:config", "development:tests", "development:packages", "development:markup"]
    },
    {
        id: "office",
        labelKey: "filters.office",
        keys: ["office:documents", "office:spreadsheets", "office:presentations", "office:pdf", "office:notes", "office:archives"]
    },
    {
        id: "artistic",
        labelKey: "filters.artistic",
        keys: ["artistic:images", "artistic:design", "artistic:threeD", "artistic:audio", "artistic:video", "artistic:fonts"]
    },
    {
        id: "folders",
        labelKey: "filters.folders",
        keys: ["folders:project", "folders:source", "folders:assets", "folders:tests", "folders:build", "folders:config", "folders:infra", "folders:docs"]
    },
    {
        id: "data",
        labelKey: "filters.data",
        keys: ["data:databases", "data:queries", "data:tabular", "data:analytics", "data:logs"]
    },
    {
        id: "devops",
        labelKey: "filters.devops",
        keys: ["devops:docker", "devops:kubernetes", "devops:cicd", "devops:cloud", "devops:terraform", "devops:servers"]
    },
    {
        id: "ai",
        labelKey: "filters.ai",
        keys: ["ai:notebooks", "ai:models", "ai:datasets", "ai:prompts", "ai:embeddings"]
    },
    {
        id: "risk",
        labelKey: "filters.risk",
        keys: ["risk:executables", "risk:system", "risk:registry", "risk:installers", "risk:sensitiveScripts"]
    }
];

export const filterLabelKeys = new Map([
    ["development:languages", "filters.languages"],
    ["development:web", "filters.web"],
    ["development:frameworks", "filters.frameworks"],
    ["development:scripts", "filters.scripts"],
    ["development:config", "filters.config"],
    ["development:tests", "filters.tests"],
    ["development:packages", "filters.packages"],
    ["development:markup", "filters.markup"],
    ["office:documents", "filters.documents"],
    ["office:spreadsheets", "filters.spreadsheets"],
    ["office:presentations", "filters.presentations"],
    ["office:pdf", "filters.pdf"],
    ["office:notes", "filters.notes"],
    ["office:archives", "filters.archives"],
    ["artistic:images", "filters.images"],
    ["artistic:design", "filters.design"],
    ["artistic:threeD", "filters.threeD"],
    ["artistic:audio", "filters.audio"],
    ["artistic:video", "filters.video"],
    ["artistic:fonts", "filters.fonts"],
    ["folders:project", "filters.project"],
    ["folders:source", "filters.source"],
    ["folders:assets", "filters.assets"],
    ["folders:tests", "filters.tests"],
    ["folders:build", "filters.build"],
    ["folders:config", "filters.config"],
    ["folders:infra", "filters.infra"],
    ["folders:docs", "filters.docs"],
    ["data:databases", "filters.databases"],
    ["data:queries", "filters.queries"],
    ["data:tabular", "filters.tabular"],
    ["data:analytics", "filters.analytics"],
    ["data:logs", "filters.logs"],
    ["devops:docker", "filters.docker"],
    ["devops:kubernetes", "filters.kubernetes"],
    ["devops:cicd", "filters.cicd"],
    ["devops:cloud", "filters.cloud"],
    ["devops:terraform", "filters.terraform"],
    ["devops:servers", "filters.servers"],
    ["ai:notebooks", "filters.notebooks"],
    ["ai:models", "filters.models"],
    ["ai:datasets", "filters.datasets"],
    ["ai:prompts", "filters.prompts"],
    ["ai:embeddings", "filters.embeddings"],
    ["risk:executables", "filters.executables"],
    ["risk:system", "filters.system"],
    ["risk:registry", "filters.registry"],
    ["risk:installers", "filters.installers"],
    ["risk:sensitiveScripts", "filters.sensitiveScripts"]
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

/*
Transforme l'etat serveur en ressources homogenes pour la table React.
@param {object} data Etat serveur.
@returns {{files:object[], folders:object[]}} Ressources normalisees.
*/
export function buildResources(data, t = (key, _values?) => key) {
    return {
        files: (data.extensions || []).map((item) => {
            const statusCode = item.statusCode || item.status || "unknown";
            const detailCode = item.detailCode || item.detail || "registryStatusUnknown";

            const programName = item.programName || "VS Code";

            return {
                id: item.extension,
                kind: "file",
                name: item.extension,
                label: item.label,
                iconUrl: item.iconUrl,
                status: t(`extensionStatus.${statusCode}`),
                statusKind: item.statusKind,
                // Ligne secondaire : programme d'ouverture courant de l'extension.
                detail: t("resources.opensWith", { program: programName }),
                statusDetail: t(`extensionDetail.${detailCode}`),
                program: item.program,
                programName,
                programCustom: Boolean(item.programCustom),
                technicalId: item.progId,
                registry: item.registry,
                searchText: `${item.extension} ${item.label} ${item.progId} ${statusCode} ${programName}`.toLowerCase()
            };
        }),
        folders: (data.folders || []).map((item) => ({
            id: item.name,
            kind: "folder",
            name: item.name,
            label: t("resources.folderKnown"),
            iconUrl: item.iconUrl,
            status: t("common.ok"),
            statusKind: "ok",
            detail: t("resources.dedicatedDesktopIni"),
            technicalId: item.name,
            searchText: item.name.toLowerCase()
        }))
    };
}

/*
Retourne les filtres rattaches a une ressource.
@param {object} resource Ressource normalisee.
@returns {string[]} Cles de filtres.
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

/*
Compte les ressources visibles par sous-filtre.
@param {object[]} resources Ressources a compter.
@returns {Map<string, number>} Compteurs par cle de filtre.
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

/*
Convertit le champ avance en tokens explicites.
@param {string} value Texte separe par antislash, virgules ou espaces.
@returns {Set<string>} Tokens normalises.
*/
export function parseAdvancedTokens(value) {
    return new Set(
        String(value || "")
            .split(/[\\,\n\r\t ]+/)
            .map((token) => token.trim().toLowerCase())
            .filter(Boolean)
    );
}

/*
Applique recherche, accordéon et champ avance a une liste homogene.
@param {object[]} resources Ressources candidates.
@param {{query:string, selectedFilterKeys:Set<string>, advancedText:string, useAdvanced:boolean}} filters Etat des filtres.
@returns {object[]} Ressources visibles.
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
