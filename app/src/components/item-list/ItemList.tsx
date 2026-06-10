import type { CSSProperties } from 'react';
import type { IconModel, ItemStatusModel, ItemViewMode, ListItemModel } from '../../types';
import { Icon } from '../../lib/icons';
import { EmptyState } from '../ui/EmptyState';

type ItemListProps = {
        items: ListItemModel[];
        selectable?: boolean;
        selectedIds?: Set<string>;
        onToggle?: (id: string, checked: boolean) => void;
        emptyMessage?: string;
        variant?: ItemViewMode;
        className?: string;
};

type ItemChromeProps = {
        item: ListItemModel;
        selectable: boolean;
        checked: boolean;
        onToggle: (id: string, checked: boolean) => void;
};

type IconStyle = CSSProperties & {
        '--item-icon-color'?: string;
};

type StatusStyle = CSSProperties & {
        '--item-status-color'?: string;
};

/*
Liste generique d'elements metier.
Elle choisit entre rendu ligne et rendu carte sans dupliquer les donnees.
@param {ItemListProps} props Configuration de liste.
@returns {JSX.Element} Liste ou grille d'items.
*/
export function ItemList({
        items,
        selectable = false,
        selectedIds = new Set<string>(),
        onToggle = () => undefined,
        emptyMessage = 'Aucun element.',
        variant = 'list',
        className = '',
}: ItemListProps) {
        const ItemComponent = variant === 'cards' ? ItemCard : ItemLine;

        return (
                <ul className={`item-list ${variant} scroll-area ${className}`.trim()}>
                        {items.length === 0 ? (
                                <EmptyState message={emptyMessage} />
                        ) : (
                                items.map((item) => (
                                        <ItemComponent
                                                item={item}
                                                key={item.id}
                                                selectable={selectable || Boolean(item.selectable)}
                                                checked={selectedIds.has(item.id)}
                                                onToggle={onToggle}
                                        />
                                ))
                        )}
                </ul>
        );
}

/*
Element en ligne du modele : case optionnelle, icone, texte, statut et description.
@param {ItemChromeProps} props Donnees d'item.
@returns {JSX.Element} Ligne visuelle.
*/
function ItemLine({ item, selectable, checked, onToggle }: ItemChromeProps) {
        return (
                <li>
                        <article className={`item-line item-list-item ${item.tone || ''}`.trim()}>
                                <SelectionBox item={item} selectable={selectable} checked={checked} onToggle={onToggle} />
                                <ItemIcon icon={item.icon} />
                                <ItemCopy item={item} />
                                {item.status ? <ItemStatus status={item.status} /> : null}
                        </article>
                </li>
        );
}

/*
Element en carte du modele : grande icone en haut, titre, texte et point de statut.
@param {ItemChromeProps} props Donnees d'item.
@returns {JSX.Element} Carte visuelle.
*/
function ItemCard({ item, selectable, checked, onToggle }: ItemChromeProps) {
        return (
                <li>
                        <article className={`item-card item-list-item ${item.tone || ''}`.trim()}>
                                {item.status ? <ItemStatusDot status={item.status} /> : null}
                                <SelectionBox item={item} selectable={selectable} checked={checked} onToggle={onToggle} />
                                <ItemIcon icon={item.icon} size='large' />
                                <ItemCopy item={item} />
                        </article>
                </li>
        );
}

/*
Case a cocher optionnelle partagee par les lignes et les cartes.
@param {ItemChromeProps} props Etat de selection.
@returns {JSX.Element|null} Controle de selection ou rien.
*/
function SelectionBox({ item, selectable, checked, onToggle }: ItemChromeProps) {
        if (!selectable) {
                return null;
        }

        return (
                <label className='item-list-check' title={item.checkboxLabel || item.title}>
                        <input type='checkbox' checked={checked} onChange={(event) => onToggle(item.id, event.target.checked)} />
                </label>
        );
}

/*
Bloc texte commun : titre fort, tagline grisee et description optionnelle.
@param {{item:ListItemModel}} props Item a decrire.
@returns {JSX.Element} Texte compose.
*/
function ItemCopy({ item }: { item: ListItemModel }) {
        return (
                <span className='item-list-copy'>
                        <strong>{item.title}</strong>
                        {item.tagline ? <small>{item.tagline}</small> : null}
                        {item.description ? <em>{item.description}</em> : null}
                </span>
        );
}

/*
Icone flexible : image, masque colorisable ou symbole interne.
@param {{icon?:IconModel,size?:"normal"|"large"}} props Icone normalisee.
@returns {JSX.Element} Icone rendue.
*/
function ItemIcon({ icon = {}, size = 'normal' }: { icon?: IconModel; size?: 'normal' | 'large' }) {
        const type = icon.type || (icon.src ? 'image' : 'symbol');
        const toneStyle: IconStyle | undefined = icon.color ? { '--item-icon-color': icon.color } : undefined;
        const sizeClass = size === 'large' ? 'large' : '';

        if (type === 'mask' && icon.src) {
                return (
                        <span
                                className={`item-icon mask ${sizeClass}`.trim()}
                                style={{ ...toneStyle, maskImage: `url("${icon.src}")`, WebkitMaskImage: `url("${icon.src}")` }}
                                aria-label={icon.label || ''}
                        />
                );
        }

        if (type === 'image' && icon.src) {
                return <img className={`item-icon image ${sizeClass}`.trim()} src={icon.src} alt={icon.label || ''} />;
        }

        return (
                <span className={`item-icon symbol ${sizeClass}`.trim()} style={toneStyle}>
                        <Icon name={icon.name || 'info'} />
                </span>
        );
}

/*
Statut commun avec point colore et commentaire.
@param {{status:ItemStatusModel}} props Statut normalise.
@returns {JSX.Element} Statut affiche.
*/
function ItemStatus({ status }: { status: ItemStatusModel }) {
        const style: StatusStyle | undefined = status.color ? { '--item-status-color': status.color } : undefined;

        return (
                <span className={`item-status ${status.kind || 'neutral'}`} style={style}>
                        <span className='item-status-dot' />
                        <span className='item-status-copy'>
                                <strong>{status.label}</strong>
                                {status.description ? <small>{status.description}</small> : null}
                        </span>
                </span>
        );
}

/*
Point de statut compact place dans l'angle des cartes.
@param {{status:ItemStatusModel}} props Statut normalise.
@returns {JSX.Element} Point colore.
*/
function ItemStatusDot({ status }: { status: ItemStatusModel }) {
        const style: StatusStyle | undefined = status.color ? { '--item-status-color': status.color } : undefined;

        return (
                <span className={`item-card-status ${status.kind || 'neutral'}`} style={style} title={status.description || status.label}>
                        <span className='item-status-dot' />
                </span>
        );
}
