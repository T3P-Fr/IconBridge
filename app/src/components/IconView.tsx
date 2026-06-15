import type { CSSProperties, KeyboardEvent } from "react";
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
La structure (glyphe, textes, statut) est identique : c'est la classe `card` ou
`line` qui decide de la disposition en CSS. Un seul composant, deux rendus.
La selection ne passe plus par une case a cocher : l'element entier est cliquable
et reçoit la classe `.selected` (proche de l'etat actif, mais distinct).
@param {IconViewProps} props Item normalise, variante et selection.
@returns {JSX.Element} Element visuel d'icone.
*/
export function IconView({ item, variant = "line", selected = false, onToggle }: IconViewProps) {
    const selectable = Boolean(item.selectable) && Boolean(onToggle);
    const statusStyle: StatusStyle | undefined = item.status?.color ? { "--status-color": item.status.color } : undefined;

    /*
    Bascule la selection de l'item si celui-ci est selectionnable.
    */
    function toggle() {
        if (selectable) {
            onToggle?.(item.id, !selected);
        }
    }

    /*
    Active la selection au clavier (Espace/Entree) quand l'element a le focus.
    @param {React.KeyboardEvent} event Evenement clavier.
    */
    function handleKeyDown(event: KeyboardEvent) {
        if (selectable && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            toggle();
        }
    }

    return (
        <article
            className={`icon-view ${variant} ${selected ? "selected" : ""}`.trim()}
            onClick={selectable ? toggle : undefined}
            onKeyDown={selectable ? handleKeyDown : undefined}
            tabIndex={selectable ? 0 : undefined}
            role={selectable ? "button" : undefined}
            aria-pressed={selectable ? selected : undefined}
        >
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
