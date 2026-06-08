import { Icon } from "../../lib/icons.jsx";

/**
 * Etat vide partage pour les listes filtrables.
 * @param {{message:string, icon?:string}} props Message a afficher.
 * @returns {JSX.Element} Ligne vide.
 */
export function EmptyState({ message, icon = "alert" }) {
    return (
        <div className="empty-row">
            <Icon name={icon} />
            {message}
        </div>
    );
}
