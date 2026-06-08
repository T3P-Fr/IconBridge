import { useI18n } from "../i18n/I18nProvider.jsx";
import { filterGroups, filterLabelKeys } from "../lib/filters.js";
import { EmptyState } from "./ui/EmptyState.jsx";

/**
 * Accordéon de filtres sans cases a cocher.
 * Les sous-filtres sont des boutons actifs/inactifs pour garder l'interface dense.
 * @param {{resources:object[], counts:Map<string, number>, openGroups:Set<string>, selectedKeys:Set<string>, onToggleGroup:Function, onToggleKey:Function}} props Etat de filtrage.
 * @returns {JSX.Element} Accordéon partage entre fichiers et dossiers.
 */
export function FilterAccordion({ resources, counts, openGroups, selectedKeys, onToggleGroup, onToggleKey }) {
    const { t } = useI18n();

    return (
        <div className="filter-accordion">
            {filterGroups.map((group) => {
                const groupCount = group.keys.reduce((total, key) => total + (counts.get(key) || 0), 0);
                const selectedCount = group.keys.filter((key) => selectedKeys.has(key)).length;
                const isOpen = openGroups.has(group.id);

                return (
                    <section className={`filter-group ${isOpen ? "open" : ""}`} key={group.id}>
                        <button className="filter-group-header" type="button" onClick={() => onToggleGroup(group.id)}>
                            <span>{t(group.labelKey)}</span>
                            <strong>{selectedCount}/{groupCount}</strong>
                        </button>

                        <div className="filter-group-body">
                            {group.keys.map((key) => (
                                <button
                                    className={`subfilter-option ${selectedKeys.has(key) ? "active" : ""}`}
                                    key={key}
                                    type="button"
                                    onClick={() => onToggleKey(key)}
                                >
                                    <span>{t(filterLabelKeys.get(key) || key)}</span>
                                    <strong>{counts.get(key) || 0}</strong>
                                </button>
                            ))}
                        </div>
                    </section>
                );
            })}
            {resources.length === 0 ? <EmptyState message={t("resources.empty")} /> : null}
        </div>
    );
}
