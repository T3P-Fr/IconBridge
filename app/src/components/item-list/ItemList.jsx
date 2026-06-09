import { Icon } from "../../lib/icons.jsx";
import { EmptyState } from "../ui/EmptyState.jsx";

/**
 * Liste generique d'elements metier.
 * Elle couvre les etats systeme, racines, activite, extensions et dossiers.
 * @param {{items:object[], title?:string, action?:React.ReactNode, selectable?:boolean, selectedIds?:Set<string>, onToggle?:Function, emptyMessage?:string, variant?:string, className?:string}} props Configuration.
 * @returns {JSX.Element} Liste ou grille d'items.
 */
export function ItemList({
    items,
    title = "",
    action = null,
    selectable = false,
    selectedIds = new Set(),
    onToggle = () => {},
    emptyMessage = "Aucun element.",
    variant = "list",
    className = ""
}) {
    return (
        <section className={`item-list-shell ${className}`.trim()}>
            {title || action ? (
                <div className="panel-header">
                    {title ? <h2>{title}</h2> : <span />}
                    {action}
                </div>
            ) : null}

            <div className={`item-list ${variant} scroll-area`}>
                {items.length === 0 ? (
                    <EmptyState message={emptyMessage} />
                ) : items.map((item) => (
                    <ItemListItem
                        item={item}
                        key={item.id}
                        selectable={selectable || item.selectable}
                        checked={selectedIds.has(item.id)}
                        onToggle={onToggle}
                    />
                ))}
            </div>
        </section>
    );
}

/**
 * Ligne/carte unique.
 * @param {{item:object, selectable:boolean, checked:boolean, onToggle:Function}} props Donnees d'item.
 * @returns {JSX.Element} Element visuel.
 */
function ItemListItem({ item, selectable, checked, onToggle }) {
    return (
        <article className={`item-list-item ${item.tone || ""}`.trim()}>
            {selectable ? (
                <label className="item-list-check" title={item.checkboxLabel || item.title}>
                    <input type="checkbox" checked={checked} onChange={(event) => onToggle(item.id, event.target.checked)} />
                </label>
            ) : null}

            <ItemIcon icon={item.icon} />

            <span className="item-list-copy">
                <strong>{item.title}</strong>
                {item.tagline ? <small>{item.tagline}</small> : null}
                {item.description ? <em>{item.description}</em> : null}
            </span>

            {item.status ? <ItemStatus status={item.status} /> : null}
        </article>
    );
}

/**
 * Icone flexible : image, masque colorisable ou symbole interne.
 * @param {{icon?:{type?:string,src?:string,name?:string,tone?:string,label?:string}}} props Icone normalisee.
 * @returns {JSX.Element} Icone rendue.
 */
function ItemIcon({ icon = {} }) {
    const type = icon.type || (icon.src ? "image" : "symbol");
    const toneStyle = icon.color ? { "--item-icon-color": icon.color } : undefined;

    if (type === "mask" && icon.src) {
        return <span className="item-icon mask" style={{ ...toneStyle, maskImage: `url("${icon.src}")`, WebkitMaskImage: `url("${icon.src}")` }} aria-label={icon.label || ""} />;
    }

    if (type === "image" && icon.src) {
        return <img className="item-icon image" src={icon.src} alt={icon.label || ""} />;
    }

    return (
        <span className="item-icon symbol" style={toneStyle}>
            <Icon name={icon.name || "info"} />
        </span>
    );
}

/**
 * Statut commun avec point colore et commentaire.
 * @param {{status:{kind?:string,label:string,description?:string,color?:string}}} props Statut normalise.
 * @returns {JSX.Element} Statut affiche.
 */
function ItemStatus({ status }) {
    const style = status.color ? { "--item-status-color": status.color } : undefined;

    return (
        <span className={`item-status ${status.kind || "neutral"}`} style={style}>
            <span className="item-status-dot" />
            <span className="item-status-copy">
                <strong>{status.label}</strong>
                {status.description ? <small>{status.description}</small> : null}
            </span>
        </span>
    );
}
