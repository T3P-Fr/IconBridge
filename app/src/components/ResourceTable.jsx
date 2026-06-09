import { useI18n } from "../i18n/I18nProvider.jsx";
import { ItemList } from "./item-list/ItemList.jsx";
import { adaptResourceItems } from "./item-list/itemAdapters.js";

/**
 * Liste unique pour fichiers et dossiers.
 * Le ProgID reste volontairement cache dans la vue principale pour ne pas polluer la lecture.
 * @param {{resources:object[], selectedIds:Set<string>, onToggle:Function}} props Donnees et selection.
 * @returns {JSX.Element} Liste scrollable de ressources.
 */
export function ResourceTable({ resources, selectedIds, onToggle }) {
    const { t } = useI18n();

    return (
        <ItemList
            items={adaptResourceItems(resources, t)}
            selectable
            selectedIds={selectedIds}
            onToggle={onToggle}
            emptyMessage={t("resources.empty")}
            className="resource-item-list"
        />
    );
}
