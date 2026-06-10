import type { IconItemModel } from "../types";
import { IconView } from "./IconView";

type IconListProps = {
    items: IconItemModel[];
    variant?: "card" | "line";
    selectedIds?: Set<string>;
    onToggle?: (id: string, checked: boolean) => void;
    emptyMessage?: string;
};

/*
Liste d'IconView.
Elle propage la variante (card ou line) a chaque element et delegue tout le rendu
a IconView. La grille ou la pile est geree en CSS selon la variante.
@param {IconListProps} props Items, variante et etat de selection.
@returns {JSX.Element} Liste ou grille d'icones.
*/
export function IconList({ items, variant = "line", selectedIds = new Set<string>(), onToggle, emptyMessage = "Aucun element." }: IconListProps) {
    if (items.length === 0) {
        return <p className="icon-list-empty comment-text">{emptyMessage}</p>;
    }

    return (
        <ul className={`icon-list ${variant}`}>
            {items.map((item) => (
                <li key={item.id}>
                    <IconView
                        item={item}
                        variant={variant}
                        selected={selectedIds.has(item.id)}
                        onToggle={onToggle}
                    />
                </li>
            ))}
        </ul>
    );
}
