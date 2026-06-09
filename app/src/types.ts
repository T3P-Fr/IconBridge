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

export type Translator = (key: string, values?: Record<string, string | number>) => string;

export type ActionRunner = (
    actionName: string,
    options?: { selectedOnly?: boolean; button?: EventTarget | null }
) => Promise<void> | void;

export type ChildrenProp = {
    children?: ReactNode;
};
