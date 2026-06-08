import { useI18n } from "../i18n/I18nProvider.jsx";
import { EmptyState } from "./ui/EmptyState.jsx";
import { StatusBadge } from "./ui/StatusBadge.jsx";

/**
 * Table unique pour fichiers et dossiers.
 * Le ProgID reste volontairement cache dans la vue principale pour ne pas polluer la lecture.
 * @param {{resources:object[], selectedIds:Set<string>, onToggle:Function, onToggleAll:Function}} props Donnees et selection.
 * @returns {JSX.Element} Table scrollable de ressources.
 */
export function ResourceTable({ resources, selectedIds, onToggle, onToggleAll }) {
    const { t } = useI18n();
    const allVisibleSelected = resources.length > 0 && resources.every((resource) => selectedIds.has(resource.id));

    return (
        <div className="resource-table scroll-area">
            <div className="resource-row header">
                <label className="check-cell" title={t("resources.selectVisible")}>
                    <input type="checkbox" checked={allVisibleSelected} onChange={(event) => onToggleAll(event.target.checked, resources)} />
                </label>
                <span>{t("common.element")}</span>
                <span>{t("common.icon")}</span>
                <span>{t("common.status")}</span>
            </div>

            {resources.length === 0 ? (
                <EmptyState message={t("resources.empty")} />
            ) : resources.map((resource) => (
                <div className={`resource-row ${resource.kind}`} key={`${resource.kind}:${resource.id}`}>
                    <label className="check-cell" title={t("resources.selectOne", { name: resource.name })}>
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
                    <StatusBadge kind={resource.statusKind} value={resource.status} detail={resource.detail} />
                </div>
            ))}
        </div>
    );
}
