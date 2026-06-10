import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { GlyphModel } from "../types";
import { Glyph } from "../lib/icons";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: ReactNode;
    icon?: string;
    glyph?: GlyphModel;
    variant?: "primary" | "secondary" | "ghost" | "link";
};

/*
Bouton unique du kit.
Il accepte une icone de n'importe quel type (symbole via `icon`, ou image/masque via `glyph`)
et decline son apparence par une variante CSS, sans multiplier les composants.
Un bouton sans `children` n'a pas de label : c'est un bouton icone (forme carree en CSS).
@param {ButtonProps} props Contenu, icone et variante du bouton.
@returns {JSX.Element} Bouton stylise.
*/
export function Button({ children, icon, glyph, variant = "secondary", className = "", type = "button", ...rest }: ButtonProps) {
    // Le raccourci `icon` cree un glyphe symbole ; `glyph` permet image ou masque colorisable.
    const resolvedGlyph: GlyphModel | undefined = glyph || (icon ? { type: "symbol", name: icon } : undefined);

    return (
        <button className={`btn btn-${variant} ${className}`.trim()} type={type} {...rest}>
            {resolvedGlyph ? <Glyph glyph={resolvedGlyph} size="sm" /> : null}
            {children ? <label className="btn-label">{children}</label> : null}
        </button>
    );
}
