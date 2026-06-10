import type { ReactNode } from "react";
import type { StatusKind } from "../types";
import { StatusPill } from "./StatusPill";

type PageHeaderProps = {
    pretitle?: string;
    title: string;
    subtitle?: string;
    pill?: { label: string; tone?: StatusKind };
    actions?: ReactNode;
};

/*
En-tete de page facon tableau de bord : contexte a gauche (pretitre, titre, sous-titre,
pastille de statut) et actions a droite. Reutilise les classes .page-header du theme.
@param {PageHeaderProps} props Textes, pastille et actions.
@returns {JSX.Element} En-tete de page.
*/
export function PageHeader({ pretitle, title, subtitle, pill, actions }: PageHeaderProps) {
    return (
        <header className="page-header">
            <div className="page-header-copy">
                {pretitle ? <small className="page-pretitle">{pretitle}</small> : null}
                <div className="page-title-row">
                    <h1 className="page-title">{title}</h1>
                    {pill ? <StatusPill label={pill.label} tone={pill.tone} /> : null}
                </div>
                {subtitle ? <p className="page-subtitle comment-text">{subtitle}</p> : null}
            </div>

            {actions ? <div className="page-actions">{actions}</div> : null}
        </header>
    );
}
