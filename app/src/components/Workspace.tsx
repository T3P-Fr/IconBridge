import type { ReactNode } from "react";

type WorkspaceProps = {
    children?: ReactNode;
};

/*
Zone de travail principale.
Elle accueille la page active a droite de la barre laterale ; aria-live="polite"
signale aux lecteurs d'ecran les changements de contenu lors des changements de vue.
@param {WorkspaceProps} props Contenu de la page active.
@returns {JSX.Element} Conteneur de la zone de travail.
*/
export function Workspace({ children }: WorkspaceProps) {
    return (
        <main className="workspace" aria-live="polite">
            {children}
        </main>
    );
}
