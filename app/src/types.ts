import type { ReactNode } from "react";

export type StatusKind = "ok" | "warning" | "danger" | "neutral" | string;
export type ItemViewMode = "list" | "cards";

export type IconModel = {
    type?: "symbol" | "image" | "mask";
    src?: string;
    name?: string;
    color?: string;
    label?: string;
};

export type ItemStatusModel = {
    kind?: StatusKind;
    label: string;
    description?: string;
    color?: string;
};

export type ListItemModel = {
    id: string;
    title: string;
    tagline?: string;
    description?: string;
    icon?: IconModel;
    status?: ItemStatusModel;
    selectable?: boolean;
    checkboxLabel?: string;
    tone?: string;
};

/*
Modele unifie du nouveau kit Design.
Un meme item alimente IconView (card ou line) et toute liste : titre (heading),
accroche (tagline), commentaire secondaire (comment), icone et statut.
*/
export type GlyphModel = IconModel;

export type StatusModel = {
    tone?: "ok" | "warning" | "danger" | "neutral";
    label: string;
    description?: string;
    color?: string;
};

export type IconItemModel = {
    id: string;
    title: string;
    tagline?: string;
    comment?: string;
    // Texte aligne a droite (ex. date/heure d'activite), affiche dans la colonne meta de la liste.
    meta?: string;
    glyph?: GlyphModel;
    status?: StatusModel;
    selectable?: boolean;
};

export type Translator = (key: string, values?: Record<string, string | number>) => string;

export type ActionRunner = (
    actionName: string,
    options?: { selectedOnly?: boolean; button?: EventTarget | null }
) => Promise<void> | void;

export type ChildrenProp = {
    children?: ReactNode;
};

/*
Modeles de l'etat serveur (GET /api/state).
Volontairement souples : le serveur reste la source de verite, le front se contente
de typer ce qu'il consomme pour garder l'autocompletion sans rigidifier le contrat.
*/
export type SystemItemModel = {
    icon: string;
    title: string;
    value: string;
    detail?: string;
    kind?: StatusKind;
};

export type RootItemModel = {
    path: string;
    folders: number;
    activity?: string;
    state: string;
};

export type ActivityEntryModel = {
    kind?: string;
    message: string;
    time?: string;
    detail?: string;
    createdAt?: string;
};

export type ExtensionModel = {
    extension: string;
    label: string;
    iconUrl: string;
    iconPath?: string;
    progId?: string;
    status?: string;
    statusCode?: string;
    statusKind?: StatusKind;
    detail?: string;
    detailCode?: string;
    registry?: Record<string, unknown>;
    program?: string;
    programName?: string;
    programCustom?: boolean;
};

export type FolderModel = {
    name: string;
    iconUrl: string;
};

export type AccentModel = {
    available?: boolean;
    source?: string;
    color?: string;
    text?: string;
    soft?: string;
    border?: string;
    rgb?: string;
};

export type RollbackModel = {
    id?: string;
    reason?: string;
    createdAt?: string;
    registryCount?: number;
    folderCount?: number;
};

export type ServerState = {
    projectRoot: string;
    configPaths: Record<string, string>;
    counts: { extensions: number; folders: number; roots: number; rollback?: number };
    rollback?: RollbackModel | null;
    appearance?: { accent?: AccentModel };
    system: SystemItemModel[];
    roots: RootItemModel[];
    extensions: ExtensionModel[];
    folders: FolderModel[];
    activityLog: ActivityEntryModel[];
    activity: ActivityEntryModel[];
};

/*
Ressource homogene produite par buildResources() (fichiers et dossiers confondus).
*/
export type ResourceModel = {
    id: string;
    kind: "file" | "folder";
    name: string;
    label: string;
    iconUrl: string;
    status: string;
    statusKind?: StatusKind;
    detail: string;
    statusDetail?: string;
    program?: string;
    programName?: string;
    programCustom?: boolean;
    technicalId?: string;
    registry?: Record<string, unknown>;
    searchText: string;
};

/*
Apercu serveur (sortie parsee d'un script PowerShell), affiche dans le tiroir lateral.
*/
export type PreviewItemModel = {
    type?: string;
    extension?: string;
    path?: string;
    iconPath?: string;
    openCommand?: string;
    progId?: string;
    action?: string;
    status?: string;
};

export type PreviewModel = {
    type: string;
    items: PreviewItemModel[];
};

/*
Mode de theme choisi par l'utilisateur. "auto" suit le systeme (prefers-color-scheme).
*/
export type ThemeMode = "auto" | "light" | "dark";
