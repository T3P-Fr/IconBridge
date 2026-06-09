import type { ItemStatusModel, ListItemModel, Translator } from "../../types";

type ServerSystemItem = {
    icon: string;
    title: string;
    value: string;
    detail: string;
    kind: string;
};

type ServerRootItem = {
    path: string;
    folders: number;
    activity: string;
    state: string;
};

type ServerActivityItem = {
    kind?: string;
    message: string;
    time: string;
    detail?: string;
    createdAt?: string;
};

export type ResourceItem = {
    id: string;
    name: string;
    label: string;
    iconUrl: string;
    detail: string;
    statusKind: string;
    status: string;
};

/*
Traduit les titres serveur connus sans imposer au backend de changer maintenant.
@param {string} title Titre serveur francais.
@param {Function} t Fonction de traduction.
@returns {string} Titre localise.
*/
export function translateSystemTitle(title: string, t: Translator) {
    const keys = new Map([
        ["Extensions programmation", "home.previewExtensions"],
        ["Watcher dossiers", "home.scanFolders"],
        ["Cache Explorer", "maintenance.repairCache"],
        ["Rollback", "maintenance.rollback"]
    ]);

    return keys.has(title) ? t(keys.get(title)) : title;
}

/*
Traduit les petits statuts serveur recurrents.
@param {string} value Valeur serveur.
@param {Function} t Fonction de traduction.
@returns {string} Valeur localisee.
*/
export function translateStatusValue(value: string, t: Translator) {
    const keys = new Map([
        ["OK", "common.ok"],
        ["Attention", "common.warning"],
        ["Actif", "common.active"],
        ["Disponible", "packages.ready"],
        ["Absent", "common.unavailable"],
        ["Introuvable", "common.unavailable"]
    ]);

    return keys.has(value) ? t(keys.get(value)) : value;
}

/*
Construit un statut visuel commun.
@param {string} kind Type d'etat.
@param {string} label Libelle.
@param {string} description Detail optionnel.
@returns {object} Statut normalise.
*/
export function buildStatus(kind: string, label: string, description = ""): ItemStatusModel {
    return {
        kind,
        label,
        description,
        color: {
            ok: "var(--green)",
            warning: "var(--yellow)",
            danger: "#ff6b6b",
            neutral: "var(--muted)"
        }[kind] || "var(--muted)"
    };
}

/*
Adapte les etats systeme vers ItemList.
@param {object[]} items Etats serveur.
@param {Function} t Fonction i18n.
@returns {object[]} Items normalises.
*/
export function adaptSystemItems(items: ServerSystemItem[], t: Translator): ListItemModel[] {
    return items.map((item) => ({
        id: `system:${item.title}`,
        icon: { type: "symbol", name: item.icon },
        title: translateSystemTitle(item.title, t),
        tagline: item.detail,
        status: buildStatus(item.kind, translateStatusValue(item.value, t))
    }));
}

/*
Adapte les racines surveillees vers ItemList.
@param {object[]} roots Racines serveur.
@param {Function} t Fonction i18n.
@returns {object[]} Items normalises.
*/
export function adaptRootItems(roots: ServerRootItem[], t: Translator): ListItemModel[] {
    return roots.map((root) => {
        const kind = root.state === "Actif" ? "ok" : "warning";

        return {
            id: `root:${root.path}`,
            icon: { type: "symbol", name: "folder" },
            title: root.path,
            tagline: t("roots.folderCount", { count: root.folders }),
            description: root.activity,
            status: buildStatus(kind, translateStatusValue(root.state, t))
        };
    });
}

/*
Adapte l'activite recente et le journal complet vers ItemList.
@param {object[]} entries Entrees serveur.
@param {{formatDate:Function}} helpers Helpers de formatage.
@returns {object[]} Items normalises.
*/
export function adaptActivityItems(entries: ServerActivityItem[], { formatDate }: { formatDate: (value: string) => string }): ListItemModel[] {
    return entries.map((entry, index) => ({
        id: `activity:${entry.createdAt || entry.time}:${index}`,
        icon: { type: "symbol", name: entry.kind || "info" },
        title: entry.message,
        tagline: entry.detail || "",
        description: "",
        status: buildStatus(entry.kind === "alert" ? "warning" : "neutral", entry.createdAt ? formatDate(entry.createdAt) : entry.time)
    }));
}

/*
Adapte les ressources fichiers/dossiers vers ItemList.
@param {object[]} resources Ressources front.
@param {Function} t Fonction i18n.
@returns {object[]} Items normalises.
*/
export function adaptResourceItems(resources: ResourceItem[], t: Translator): ListItemModel[] {
    return resources.map((resource) => ({
        id: resource.id,
        selectable: true,
        checkboxLabel: t("resources.selectOne", { name: resource.name }),
        icon: { type: "image", src: resource.iconUrl, label: resource.label },
        title: resource.name,
        tagline: resource.label,
        description: resource.detail,
        status: buildStatus(resource.statusKind, resource.status)
    }));
}
