import type { ButtonHTMLAttributes } from "react";
import type { GlyphModel } from "../types";
import { Glyph } from "../lib/icons";

type ActionCardProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    icon?: string;
    glyph?: GlyphModel;
    title: string;
    description?: string;
    size?: "sm" | "md" | "lg";
};

/*
Carte d'action cliquable.
Le contenu ne change pas selon la taille : seule la classe `size-*` modifie l'empilement
(icone a cote du texte ou au-dessus) en CSS. Aucune logique de mise en page ici.
@param {ActionCardProps} props Icone, titre, description et taille.
@returns {JSX.Element} Bouton carte.
*/
export function ActionCard({ icon, glyph, title, description = "", size = "md", className = "", ...rest }: ActionCardProps) {
    const resolvedGlyph: GlyphModel | undefined = glyph || (icon ? { type: "symbol", name: icon } : undefined);

    return (
        <button className={`action-card size-${size} ${className}`.trim()} type="button" {...rest}>
            {resolvedGlyph ? <Glyph glyph={resolvedGlyph} size="md" className="action-card-glyph" /> : null}
            <span className="action-card-copy">
                <strong className="heading-text">{title}</strong>
                {description ? <small className="comment-text">{description}</small> : null}
            </span>
        </button>
    );
}
