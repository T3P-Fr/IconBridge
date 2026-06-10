import type { ReactNode } from "react";

type PanelProps = {
    title?: string;
    action?: ReactNode;
    children?: ReactNode;
    className?: string;
    bodyClassName?: string;
};

/*
Panneau generique du kit : carte avec en-tete optionnel (titre + action) et corps libre.
Reutilise les classes .card du theme pour rester homogene avec le reste de l'interface.
@param {PanelProps} props Titre, action d'en-tete, contenu et classes optionnelles.
@returns {JSX.Element} Carte structuree.
*/
export function Panel({ title, action, children, className = "", bodyClassName = "" }: PanelProps) {
    return (
        <section className={`card panel ${className}`.trim()}>
            {/* L'en-tete n'apparait que si un titre ou une action est fourni. */}
            {title || action ? (
                <header className="card-header">
                    {title ? <h3 className="card-title">{title}</h3> : <span />}
                    {action ? <div className="panel-action">{action}</div> : null}
                </header>
            ) : null}

            <div className={`card-body ${bodyClassName}`.trim()}>{children}</div>
        </section>
    );
}
