import { useState } from "react";
import type { ItemViewMode } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { Button } from "./ui/Button";
import { FrameList } from "./ui/FrameList";
import { ItemList } from "./item-list/ItemList";
import { adaptResourceItems } from "./item-list/itemAdapters";

/*
Liste de lecture des extensions actives pour l'accueil.
L'accueil informe ; la page Extensions reste le seul endroit de gestion.
@param {{extensions:object[], onManage:Function}} props Extensions normalisees et navigation.
@returns {JSX.Element} Panneau de consultation.
*/
export function ActiveExtensionsList({ extensions, onManage }) {
    const { t } = useI18n();
    const [viewMode, setViewMode] = useState<ItemViewMode>("list");

    return (
        <FrameList
            title={t("home.activeExtensions")}
            description={t("home.activeExtensionsHint")}
            action={(
                <div className="panel-actions">
                    <Button variant="link" onClick={onManage}>{t("home.manageExtensions")}</Button>
                </div>
            )}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            listLabel={t("home.listView")}
            cardLabel={t("home.cardView")}
            className="active-extensions-panel"
            contentClassName="active-extension-list"
        >
            <ItemList
                items={adaptResourceItems(extensions, t)}
                emptyMessage={t("home.noActiveExtensions")}
                variant={viewMode}
            />
        </FrameList>
    );
}
