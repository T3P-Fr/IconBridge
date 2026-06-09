import type { ReactNode } from "react";
import type { ItemViewMode } from "../../types";

type FrameListProps = {
    title: string;
    description?: string;
    action?: ReactNode;
    toolbar?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
    className?: string;
    contentClassName?: string;
    viewMode?: ItemViewMode;
    onViewModeChange?: (mode: ItemViewMode) => void;
    listLabel?: string;
    cardLabel?: string;
};

/*
Cadre de liste inspire du modele : en-tete, action, controles et contenu scrollable.
Il reste volontairement neutre pour servir aux extensions, dossiers, activites et etats.
@param {FrameListProps} props Composition du cadre.
@returns {JSX.Element} Cadre de liste complet.
*/
export function FrameList({
    title,
    description = "",
    action = null,
    toolbar = null,
    actions = null,
    children = null,
    className = "",
    contentClassName = "",
    viewMode,
    onViewModeChange,
    listLabel = "Liste",
    cardLabel = "Cartes"
}: FrameListProps) {
    return (
        <section className={`frame-list ${className}`.trim()}>
            <header className="frame-list-header">
                <span className="frame-list-heading">
                    <h2>{title}</h2>
                    {description ? <p>{description}</p> : null}
                </span>

                <span className="frame-list-controls">
                    {action}
                    {viewMode && onViewModeChange ? (
                        <span className="view-switch" aria-label="Mode d'affichage">
                            <button className={viewMode === "cards" ? "active" : ""} type="button" onClick={() => onViewModeChange("cards")}>
                                <span className="view-icon grid" />
                                <span className="sr-only">{cardLabel}</span>
                            </button>
                            <button className={viewMode === "list" ? "active" : ""} type="button" onClick={() => onViewModeChange("list")}>
                                <span className="view-icon list" />
                                <span className="sr-only">{listLabel}</span>
                            </button>
                        </span>
                    ) : null}
                </span>
            </header>

            {toolbar ? <div className="frame-list-toolbar">{toolbar}</div> : null}
            {actions ? <div className="frame-list-actions">{actions}</div> : null}

            <div className={`frame-list-content ${contentClassName}`.trim()}>
                {children}
            </div>
        </section>
    );
}
