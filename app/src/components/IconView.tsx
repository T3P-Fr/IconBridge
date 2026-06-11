import type { CSSProperties } from "react";
import type { IconItemModel } from "../types";
import { Glyph } from "../lib/icons";

type IconViewProps = {
    item: IconItemModel;
    variant?: "card" | "line";
    selected?: boolean;
    onToggle?: (id: string, checked: boolean) => void;
};

type StatusStyle = CSSProperties & { "--status-color"?: string };

/*
Associe une tonalite de statut a son icone semantique.
@param {string|undefined} tone Tonalite (ok/warning/danger/neutral).
@returns {string} Clef d'icone Tabler.
*/
function statusIcon(tone?: string): string {
    const icons: Record<string, string> = {
        ok: "circle-check",
        warning: "alert-circle",
        danger: "alert"
    };

    return icons[String(tone || "")] || "point";
}

/*
Vue d'une icone metier.
La structure (case, glyphe, textes, statut) est identique : c'est la classe `card` ou
`line` qui decide de la disposition en CSS. Un seul composant, deux rendus.
@param {IconViewProps} props Item normalise, variante et selection.
@returns {JSX.Element} Element visuel d'icone.
*/
export function IconView({ item, variant = "line", selected = false, onToggle }: IconViewProps) {
    const selectable = Boolean(item.selectable) && Boolean(onToggle);
    const statusStyle: StatusStyle | undefined = item.status?.color ? { "--status-color": item.status.color } : undefined;

    return (
        <article className={`icon-view ${variant}`}>
            {/* Case de selection optionnelle, partagee par les deux variantes. */}
            {selectable ? (
                <label className="icon-view-check" title={item.title}>
                    <input
                        type="checkbox"
                        checked={selected}
                        onChange={(event) => onToggle?.(item.id, event.target.checked)}
                    />
                </label>
            ) : null}

            <Glyph glyph={item.glyph} size={variant === "card" ? "lg" : "md"} className="icon-view-glyph" />

            <span className="icon-view-copy">
                <strong className="heading-text">{item.title}</strong>
                {item.tagline ? <small className="tagline-text">{item.tagline}</small> : null}
                {item.comment ? <em className="comment-text">{item.comment}</em> : null}
            </span>

            {/* Statut : libelle puis icone coloree (l'icone seule suffit en mode card). */}
            {item.status ? (
                <span className={`icon-view-status ${item.status.tone || "neutral"}`} style={statusStyle} title={item.status.description || item.status.label}>
                    <span className="status-copy">
                        <strong className="tagline-text">{item.status.label}</strong>
                        {item.status.description ? <small className="comment-text">{item.status.description}</small> : null}
                    </span>
                    <Glyph glyph={{ type: "symbol", name: statusIcon(item.status.tone), color: item.status.color }} size="sm" className="status-icon" />
                </span>
            ) : null}
        </article>
    );
}
