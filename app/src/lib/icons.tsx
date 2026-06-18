import type { CSSProperties, SVGProps } from "react";
import type { GlyphModel } from "../types";
import { tablerIcons, InfoCircle } from "../components/svg";

type IconProps = SVGProps<SVGSVGElement> & { name?: string; className?: string };

/*
Resout une icone Tabler par sa clef semantique (ex. "folder", "save").
Couleur et taille sont pilotees par CSS (currentColor / dimensions du parent).
@param {IconProps} props Clef `name`, classe et attributs SVG.
@returns {JSX.Element} Composant icone Tabler.
*/
export function Icon({ name, className = "", ...rest }: IconProps) {
    // Repli sur info-circle si la clef est inconnue, pour ne jamais casser le rendu.
    const Component = (name && tablerIcons[name]) || InfoCircle;
    return <Component className={`icon ${className}`.trim()} {...rest} />;
}

type GlyphStyle = CSSProperties & { "--glyph-color"?: string };
type GlyphProps = { glyph?: GlyphModel; size?: "sm" | "md" | "lg"; className?: string };

/*
Rendu d'icone mutualise du kit Design.
Il accepte les trois types d'icone (symbole Tabler, image, masque colorisable)
pour que Button, InfoCard et ItemListContainer partagent exactement le meme visuel.
@param {GlyphProps} props Icone normalisee, taille et classe optionnelles.
@returns {JSX.Element} Icone rendue selon son type.
*/
export function Glyph({ glyph = {}, size = "md", className = "" }: GlyphProps) {
    // Le type est explicite, sinon deduit : une source => image, sans source => symbole.
    const type = glyph.type || (glyph.src ? "image" : "symbol");
    const toneStyle: GlyphStyle | undefined = glyph.color ? { "--glyph-color": glyph.color } : undefined;
    const baseClass = `glyph glyph-${size} ${className}`.trim();

    // Masque : l'icone prend la couleur de --glyph-color, utile pour teinter une forme.
    if (type === "mask" && glyph.src) {
        return (
            <i
                className={`${baseClass} mask`}
                style={{ ...toneStyle, maskImage: `url("${glyph.src}")`, WebkitMaskImage: `url("${glyph.src}")` }}
                role="img"
                aria-label={glyph.label || ""}
            />
        );
    }

    // Image brute : apercu d'icone Windows ou illustration.
    if (type === "image" && glyph.src) {
        return <img className={`${baseClass} image`} src={glyph.src} alt={glyph.label || ""} />;
    }

    // Symbole Tabler par defaut : vectoriel, teintable via --glyph-color.
    return (
        <i className={`${baseClass} symbol`} style={toneStyle}>
            <Icon name={glyph.name || "info"} />
        </i>
    );
}
