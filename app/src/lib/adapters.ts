import type {
    ActivityEntryModel,
    IconItemModel,
    ResourceModel,
    RootItemModel,
    StatusKind,
    SystemItemModel,
    Translator
} from "../types";

/*
Associe une tonalite de statut a une couleur CSS du theme.
Centralise la correspondance ok/warning/danger/neutral -> variable de couleur
pour que toutes les listes affichent un point de statut coherent.
@param {StatusKind|undefined} tone Tonalite renvoyee par le serveur.
@returns {string} Variable CSS de couleur.
*/
export function toneColor(tone?: StatusKind): string {
    const palette: Record<string, string> = {
        ok: "var(--green)",
        warning: "var(--orange)",
        danger: "var(--red)",
        neutral: "var(--muted)"
    };

    return palette[String(tone || "")] || "var(--system-accent)";
}

/*
Normalise une tonalite serveur libre vers les quatre tons connus du kit.
@param {StatusKind|undefined} tone Valeur brute (peut etre une chaine quelconque).
@returns {"ok"|"warning"|"danger"|"neutral"} Ton supporte par IconView.
*/
function safeTone(tone?: StatusKind): "ok" | "warning" | "danger" | "neutral" {
    return tone === "ok" || tone === "warning" || tone === "danger" ? tone : "neutral";
}

/*
Convertit les ressources (fichiers ou dossiers) en items affichables par IconList.
L'icone reelle (rendue par le serveur en .ico) est presentee comme une image.
@param {ResourceModel[]} resources Ressources normalisees par buildResources.
@returns {IconItemModel[]} Items pour IconView/IconList.
*/
export function resourcesToItems(resources: ResourceModel[]): IconItemModel[] {
    return resources.map((resource) => ({
        id: resource.id,
        title: resource.name,
        tagline: resource.label,
        comment: resource.detail,
        glyph: { type: "image", src: resource.iconUrl, label: resource.name },
        status: {
            tone: safeTone(resource.statusKind),
            label: resource.status,
            color: toneColor(resource.statusKind)
        },
        selectable: true
    }));
}

/*
Convertit l'etat systeme (cartes de diagnostic) en items de liste.
@param {SystemItemModel[]} items Entrees system[] de l'etat serveur.
@returns {IconItemModel[]} Items pour IconList.
*/
export function systemToItems(items: SystemItemModel[]): IconItemModel[] {
    return (items || []).map((item) => ({
        id: item.title,
        title: item.title,
        tagline: item.detail,
        glyph: { type: "symbol", name: item.icon },
        status: {
            tone: safeTone(item.kind),
            label: item.value,
            color: toneColor(item.kind)
        }
    }));
}

/*
Convertit les racines surveillees en items de liste.
@param {RootItemModel[]} roots Entrees roots[] de l'etat serveur.
@param {Translator} t Traducteur i18n pour le decompte de dossiers.
@returns {IconItemModel[]} Items pour IconList.
*/
export function rootsToItems(roots: RootItemModel[], t: Translator): IconItemModel[] {
    return (roots || []).map((root) => {
        // Une racine introuvable est signalee en avertissement, sinon elle est active.
        const tone: StatusKind = root.state === "Introuvable" ? "warning" : "ok";

        return {
            id: root.path,
            title: root.path,
            tagline: t("roots.folderCount", { count: root.folders }),
            glyph: { type: "symbol", name: "folder" },
            status: { tone: safeTone(tone), label: root.state, color: toneColor(tone) }
        };
    });
}

/*
Associe le type d'une entree de journal a une icone semantique.
@param {string|undefined} kind Categorie de l'evenement.
@returns {string} Clef d'icone Tabler.
*/
function activityIcon(kind?: string): string {
    const icons: Record<string, string> = {
        folder: "folder",
        code: "code",
        alert: "alert",
        restore: "restore",
        eye: "eye",
        settings: "settings"
    };

    return icons[String(kind || "")] || "point";
}

/*
Convertit le journal d'activite en items de liste (l'heure devient la meta de droite, comme le panneau Activite).
@param {ActivityEntryModel[]} entries Entrees activity[] ou activityLog[].
@returns {IconItemModel[]} Items pour ItemListContainer.
*/
export function activityToItems(entries: ActivityEntryModel[]): IconItemModel[] {
    return (entries || []).map((entry, index) => ({
        // Le journal n'a pas d'identifiant stable : on combine l'horodatage et l'index.
        id: `${entry.createdAt || entry.time || "log"}-${index}`,
        title: entry.message,
        tagline: entry.detail,
        meta: entry.time,
        glyph: { type: "symbol", name: activityIcon(entry.kind), color: entry.kind === "alert" ? "var(--yellow)" : undefined }
    }));
}
