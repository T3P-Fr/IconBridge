import { useI18n } from "../i18n/I18nProvider";
import type { ListItemModel } from "../types";
import { ItemList } from "./item-list/ItemList";
import { adaptResourceItems, type ResourceItem } from "./item-list/itemAdapters";

type ResourceTableProps = {
    resources: ResourceItem[];
    selectedIds: Set<string>;
    onToggle: (id: string, checked: boolean) => void;
};

/*
Liste unique pour fichiers et dossiers.
Le ProgID reste volontairement cache dans la vue principale pour ne pas polluer la lecture.
@param {{resources:object[], selectedIds:Set<string>, onToggle:Function}} props Donnees et selection.
@returns {JSX.Element} Liste scrollable de ressources.
*/
export function ResourceTable({ resources, selectedIds, onToggle }: ResourceTableProps) {
    const { t } = useI18n();
    const items: ListItemModel[] = adaptResourceItems(resources, t);

    return (
        <ItemList
            items={items}
            selectable
            selectedIds={selectedIds}
            onToggle={onToggle}
            emptyMessage={t("resources.empty")}
            className="resource-item-list"
        />
    );
}
