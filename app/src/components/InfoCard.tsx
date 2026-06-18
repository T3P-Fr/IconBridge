import type { CSSProperties, MouseEventHandler } from "react";
import type { GlyphModel } from "../types";
import { Glyph } from "../lib/icons";

type InfoCardProps = {
    icon?: string;
    glyph?: GlyphModel;
    // Teinte de l'avatar (et de l'icone) ; gris neutre si absent.
    color?: string;
    // Texte principal : valeur d'un indicateur ("54") ou titre d'une action ("Scanner").
    title: string;
    // Texte secondaire : libelle de l'indicateur, ou description de l'action.
    description?: string;
    // Badge de tendance optionnel (ex. "+3"), affiche a droite (usage indicateur).
    trend?: string;
    // Sens de la tendance : vert si hausse, rouge si baisse.
    trendUp?: boolean;
    // Echelle de la carte (du plus compact au plus imposant). md par defaut.
    size?: "sm" | "md" | "lg" | "xl";
    // Fournir onClick suffit a transformer la carte d'info en action (rendu <button>).
    onClick?: MouseEventHandler<HTMLButtonElement>;
    disabled?: boolean;
    className?: string;
};

type AvatarStyle = CSSProperties & { "--avatar-color"?: string };

/*
Carte d'information unique du kit.
La meme carte sert d'indicateur (icone + valeur + libelle, parfois une tendance) ET
d'action : il suffit de passer `onClick` pour la rendre cliquable (rendu <button> avec
survol), sinon elle reste un bloc d'information statique (<article>). On evite ainsi deux
composants quasi identiques : InfoCard remplace les anciennes StatCard et ActionCard.
@param {InfoCardProps} props Icone, textes, tendance, taille et clic optionnel.
@returns {JSX.Element} Carte d'information, ou bouton-carte si `onClick` est fourni.
*/
export function InfoCard({ icon, glyph, color, title, description, trend, trendUp = true, size = "md", onClick, disabled, className = "" }: InfoCardProps) {
    // Seule difference fonctionnelle entre "info" et "action" : la presence d'un clic.
    const clickable = typeof onClick === "function";
    const resolvedGlyph: GlyphModel | undefined = glyph || (icon ? { type: "symbol", name: icon, color } : undefined);
    const avatarStyle: AvatarStyle | undefined = color ? { "--avatar-color": color } : undefined;
    const classes = `info-card size-${size} ${clickable ? "is-clickable" : ""} ${className}`.trim();

    // Contenu commun aux deux rendus : avatar + textes + tendance optionnelle.
    const content = (
        <>
            {resolvedGlyph ? (
                <span className="info-card-avatar" style={avatarStyle}>
                    <Glyph glyph={resolvedGlyph} size="md" />
                </span>
            ) : null}
            <span className="info-card-copy">
                <strong className="info-card-title">{title}</strong>
                {description ? <small className="info-card-desc">{description}</small> : null}
            </span>
            {trend ? <span className={`info-card-trend ${trendUp ? "up" : "down"}`}>{trend}</span> : null}
        </>
    );

    // Action cliquable : <button>. Information : <article> statique. Structure interne identique.
    if (clickable) {
        return (
            <button type="button" className={classes} onClick={onClick} disabled={disabled}>
                {content}
            </button>
        );
    }

    return <article className={classes}>{content}</article>;
}
