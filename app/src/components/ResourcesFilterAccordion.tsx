import { filterGroups, filterLabelKeys } from "../lib/filters";
import { Icon } from "../lib/icons";
import { useI18n } from "../i18n/I18nProvider";

type ResourcesFilterAccordionProps = {
    counts: Map<string, number>;
    openGroups: Set<string>;
    selectedKeys: Set<string>;
    onToggleGroup: (groupId: string) => void;
    onToggleKey: (filterKey: string) => void;
};

/*
Accordeon de filtres par famille (developpement, bureautique, etc.) propre a la page Ressources.
Chaque famille se replie ; ses sous-filtres non vides apparaissent en pastilles
cliquables affichant le nombre de ressources concernees. Une famille sans ressource
visible est masquee pour ne pas encombrer l'interface.
@param {ResourcesFilterAccordionProps} props Compteurs, etat d'ouverture et selection.
@returns {JSX.Element} Accordeon de filtres.
*/
export function ResourcesFilterAccordion({ counts, openGroups, selectedKeys, onToggleGroup, onToggleKey }: ResourcesFilterAccordionProps) {
    const { t } = useI18n();

    return (
        <div className="filter-accordion">
            {filterGroups.map((group) => {
                // On ne garde que les sous-filtres qui ont au moins une ressource visible.
                const activeKeys = group.keys.filter((key) => (counts.get(key) || 0) > 0);
                if (activeKeys.length === 0) {
                    return null;
                }

                const isOpen = openGroups.has(group.id);
                // Nombre de sous-filtres selectionnes dans la famille, pour un badge d'en-tete.
                const selectedInGroup = activeKeys.filter((key) => selectedKeys.has(key)).length;

                return (
                    <div className={`filter-group ${isOpen ? "open" : ""}`.trim()} key={group.id}>
                        <button className="filter-group-header" type="button" onClick={() => onToggleGroup(group.id)}>
                            <Icon name={isOpen ? "chevron-down" : "chevron-right"} className="filter-group-chevron" />
                            <span className="filter-group-label heading-text">{t(group.labelKey)}</span>
                            {selectedInGroup > 0 ? <span className="filter-group-badge">{selectedInGroup}</span> : null}
                        </button>

                        {isOpen ? (
                            <div className="filter-group-keys">
                                {activeKeys.map((key) => (
                                    <button
                                        key={key}
                                        type="button"
                                        className={`filter-chip ${selectedKeys.has(key) ? "active" : ""}`.trim()}
                                        onClick={() => onToggleKey(key)}
                                        aria-pressed={selectedKeys.has(key)}
                                    >
                                        <span className="filter-chip-label">{t(filterLabelKeys.get(key) || key)}</span>
                                        <span className="filter-chip-count">{counts.get(key)}</span>
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
}
