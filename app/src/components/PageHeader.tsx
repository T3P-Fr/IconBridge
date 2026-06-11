import type { ReactNode } from "react";
import type { StatusKind } from "../types";
import { Glyph } from "../lib/icons";
import { StatusPill } from "./StatusPill";

type PageHeaderProps = {
    pretitle?: string;
    title: string;
    subtitle?: string;
    icon?: string;
    iconColor?: string;
    pill?: { label: string; tone?: StatusKind };
    actions?: ReactNode;
};

/*
En-tete de page : contexte a gauche (icone coloree + titre, pretitre, sous-titre) et,
a droite, la pastille de statut puis les actions. L'icone reprend la couleur de la
rubrique (meme couleur que dans la sidebar) et la taille du titre.
@param {PageHeaderProps} props Textes, icone, pastille et actions.
@returns {JSX.Element} En-tete de page.
*/
export function PageHeader({ pretitle, title, subtitle, icon, iconColor, pill, actions }: PageHeaderProps) {
    return (
        <header className="page-header">
            <div className="page-header-copy">
                {pretitle ? <small className="page-pretitle">{pretitle}</small> : null}
                <div className="page-title-row">
                    {icon ? <Glyph glyph={{ type: "symbol", name: icon, color: iconColor }} className="page-title-icon" /> : null}
                    <h1 className="page-title">{title}</h1>
                </div>
                {subtitle ? <p className="page-subtitle comment-text">{subtitle}</p> : null}
            </div>

            {/* Cote droit : pastille de statut puis actions. */}
            {pill || actions ? (
                <div className="page-header-aside">
                    {pill ? <StatusPill label={pill.label} tone={pill.tone} /> : null}
                    {actions ? <div className="page-actions">{actions}</div> : null}
                </div>
            ) : null}
        </header>
    );
}
