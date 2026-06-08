import { Icon } from "../lib/icons.jsx";

/**
 * Table unique pour fichiers et dossiers.
 * Le ProgID reste volontairement cache dans la vue principale pour ne pas polluer la lecture.
 * @param {{resources:object[], selectedIds:Set<string>, onToggle:Function, onToggleAll:Function}} props Donnees et selection.
 * @returns {JSX.Element} Table scrollable de ressources.
 */
export function ResourceTable({ resources, selectedIds, onToggle, onToggleAll }) {
    const allVisibleSelected = resources.length > 0 && resources.every((resource) => selectedIds.has(resource.id));

    return (
        <div className="resource-table scroll-area">
            <div className="resource-row header">
                <label className="check-cell" title="Selectionner les elements visibles">
                    <input type="checkbox" checked={allVisibleSelected} onChange={(event) => onToggleAll(event.target.checked, resources)} />
                </label>
                <span>Element</span>
                <span>Icone</span>
                <span>Statut</span>
            </div>

            {resources.length === 0 ? (
                <div className="empty-row">
                    <Icon name="alert" />
                    Aucun element ne correspond aux filtres.
                </div>
            ) : resources.map((resource) => (
                <div className={`resource-row ${resource.kind}`} key={`${resource.kind}:${resource.id}`}>
                    <label className="check-cell" title={`Selectionner ${resource.name}`}>
                        <input
                            type="checkbox"
                            checked={selectedIds.has(resource.id)}
                            onChange={(event) => onToggle(resource.id, event.target.checked)}
                        />
                    </label>
                    <span className="resource-name">
                        <strong>{resource.name}</strong>
                        <small>{resource.label}</small>
                    </span>
                    <img className="icon-preview" src={resource.iconUrl} alt="" />
                    <span className={`state-badge ${resource.statusKind}`}>
                        <span className={`status-dot ${resource.statusKind}`} />
                        <span>
                            <strong>{resource.status}</strong>
                            <small>{resource.detail}</small>
                        </span>
                    </span>
                </div>
            ))}
        </div>
    );
}
