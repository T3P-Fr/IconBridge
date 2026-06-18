import type { CSSProperties, KeyboardEvent } from "react";
import type { IconItemModel } from "../types";
import { Glyph } from "../lib/icons";
import { Button } from "./Button";

type ItemListContainerProps = {
    items: IconItemModel[];
    // "line" = table au style valide dans Activite ; "card" = grille de cartes.
    variant?: "line" | "card";
    // Les lignes ne deviennent cliquables/selectionnables que si `selectionnable` est vrai (et onToggle fourni).
    selectionnable?: boolean;
    selectedIds?: Set<string>;
    onToggle?: (id: string, checked: boolean) => void;
    // Si fourni, la zone meta (date/statut a droite) cede la place a une corbeille rouge de suppression.
    onDelete?: (id: string) => void;
    emptyMessage?: string;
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
Conteneur de liste unique de l'app, decline en deux rendus a partir du meme modele d'item.
- "line" : table au style valide dans le panneau Activite (icone, contenu, meta a droite).
- "card" : grille de cartes.
La selection des lignes est conditionnee par `selectionnable` : sans cette prop, la liste est en
lecture seule (aucune ligne cliquable). Avec `onDelete`, la colonne meta affiche une corbeille rouge.
@param {ItemListContainerProps} props Items, variante, selection, suppression et message vide.
@returns {JSX.Element} Liste (table ou cartes).
*/
export function ItemListContainer({
    items,
    variant = "line",
    selectionnable = false,
    selectedIds = new Set<string>(),
    onToggle,
    onDelete,
    emptyMessage = "Aucun élément."
}: ItemListContainerProps) {
    if (items.length === 0) {
        return <p className="item-list-empty comment-text">{emptyMessage}</p>;
    }

    // Une ligne n'est selectionnable que si la liste l'est, qu'un gestionnaire existe et que l'item ne s'y oppose pas.
    const canSelect = (item: IconItemModel) => selectionnable && Boolean(onToggle) && item.selectable !== false;

    /*
    Bascule la selection d'un item selectionnable.
    @param {IconItemModel} item Item concerne.
    */
    function toggle(item: IconItemModel) {
        if (canSelect(item)) {
            onToggle?.(item.id, !selectedIds.has(item.id));
        }
    }

    /*
    Active la selection au clavier (Espace/Entree) quand la ligne a le focus.
    @param {React.KeyboardEvent} event Evenement clavier.
    @param {IconItemModel} item Item focalise.
    */
    function handleKeyDown(event: KeyboardEvent, item: IconItemModel) {
        if (canSelect(item) && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            toggle(item);
        }
    }

    /*
    Rend la zone meta de droite : corbeille rouge si suppression, sinon texte meta (date),
    sinon statut colore (libelle + icone de tonalite), sinon rien.
    @param {IconItemModel} item Item courant.
    @returns {JSX.Element|null} Contenu de la zone meta.
    */
    function renderMeta(item: IconItemModel) {
        if (onDelete) {
            return (
                <Button
                    className="danger"
                    icon="trash"
                    aria-label={`Supprimer : ${item.title}`}
                    onClick={(event) => { event.stopPropagation(); onDelete(item.id); }}
                />
            );
        }

        if (item.meta) {
            return <span className="tagline-text">{item.meta}</span>;
        }

        if (item.status) {
            const statusStyle: StatusStyle | undefined = item.status.color ? { "--status-color": item.status.color } : undefined;
            return (
                <span className={`item-list-status ${item.status.tone || "neutral"}`} style={statusStyle} title={item.status.description || item.status.label}>
                    <span className="item-list-status-copy">
                        <strong className="tagline-text">{item.status.label}</strong>
                        {item.status.description ? <small className="comment-text">{item.status.description}</small> : null}
                    </span>
                    <Glyph glyph={{ type: "symbol", name: statusIcon(item.status.tone), color: item.status.color }} size="sm" className="item-list-status-icon" />
                </span>
            );
        }

        return null;
    }

    // Attributs d'interaction communs (clic/clavier/ARIA), uniquement quand la ligne est selectionnable.
    const selectionProps = (item: IconItemModel, selected: boolean) => (canSelect(item) ? {
        onClick: () => toggle(item),
        onKeyDown: (event: KeyboardEvent) => handleKeyDown(event, item),
        tabIndex: 0,
        role: "button",
        "aria-pressed": selected
    } : {});

    // Variante carte : grille de cartes, meta (date/statut/corbeille) en pied de carte.
    if (variant === "card") {
        return (
            <div className="item-list-cards">
                {items.map((item) => {
                    const selectable = canSelect(item);
                    const selected = selectedIds.has(item.id);
                    return (
                        <article
                            key={item.id}
                            className={`item-list-card ${selectable ? "is-selectable" : ""} ${selected ? "is-selected" : ""}`.trim()}
                            {...selectionProps(item, selected)}
                        >
                            <Glyph glyph={item.glyph} size="lg" />
                            <strong className="heading-text">{item.title}</strong>
                            {item.tagline ? <small className="tagline-text">{item.tagline}</small> : null}
                            {item.comment ? <em className="comment-text">{item.comment}</em> : null}
                            <div className="item-list-card-foot">{renderMeta(item)}</div>
                        </article>
                    );
                })}
            </div>
        );
    }

    // Variante ligne : table au style valide dans le panneau Activite.
    return (
        <table className="item-list-table">
            <tbody>
                {items.map((item) => {
                    const selectable = canSelect(item);
                    const selected = selectedIds.has(item.id);
                    return (
                        <tr
                            key={item.id}
                            className={`${selectable ? "is-selectable" : ""} ${selected ? "is-selected" : ""}`.trim()}
                            {...selectionProps(item, selected)}
                        >
                            <td className="item-list-col-icon"><Glyph glyph={item.glyph} size="md" /></td>
                            <td className="item-list-col-main">
                                <strong className="heading-text">{item.title}</strong>
                                {item.tagline ? <small className="tagline-text">{item.tagline}</small> : null}
                                {item.comment ? <small className="comment-text">{item.comment}</small> : null}
                            </td>
                            <td className="item-list-col-meta">{renderMeta(item)}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
