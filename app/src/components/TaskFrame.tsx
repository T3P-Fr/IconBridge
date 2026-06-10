import type { ReactNode } from "react";

type TaskFrameProps = {
    heading: string;
    tagline?: string;
    headerActions?: ReactNode;
    actionBar?: ReactNode;
    children?: ReactNode;
    className?: string;
};

/*
Cadre de tache du wireframe.
En-tete : titre (heading) a gauche, actions/liens a droite. Suivent l'accroche (tagline),
une ActionBar optionnelle, puis un conteneur libre (IconList, cartes, lignes, etc.).
@param {TaskFrameProps} props Titre, accroche, actions et contenu.
@returns {JSX.Element} Cadre complet.
*/
export function TaskFrame({ heading, tagline = "", headerActions = null, actionBar = null, children = null, className = "" }: TaskFrameProps) {
    return (
        <section className={`task-frame ${className}`.trim()}>
            <header className="task-frame-header">
                <h2 className="heading-text">{heading}</h2>
                {headerActions ? <div className="task-frame-actions">{headerActions}</div> : null}
            </header>

            {tagline ? <p className="task-frame-tagline tagline-text">{tagline}</p> : null}

            {actionBar ? <div className="task-frame-bar">{actionBar}</div> : null}

            <div className="task-frame-content">{children}</div>
        </section>
    );
}
