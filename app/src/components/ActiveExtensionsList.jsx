import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Panel } from "./ui/Panel.jsx";
import { Button } from "./ui/Button.jsx";
import { ItemList } from "./item-list/ItemList.jsx";
import { adaptResourceItems } from "./item-list/itemAdapters.js";

/**
 * Liste de lecture des extensions actives pour l'accueil.
 * L'accueil informe ; la page Extensions reste le seul endroit de gestion.
 * @param {{extensions:object[], onManage:Function}} props Extensions normalisees et navigation.
 * @returns {JSX.Element} Panneau de consultation.
 */
export function ActiveExtensionsList({ extensions, onManage }) {
    const { t } = useI18n();
    const [viewMode, setViewMode] = useState("list");

    return (
        <Panel
            title={t("home.activeExtensions")}
            action={(
                <div className="panel-actions">
                    <label className="view-mode-select">
                        <span>{t("home.viewMode")}</span>
                        <select value={viewMode} onChange={(event) => setViewMode(event.target.value)}>
                            <option value="list">{t("home.listView")}</option>
                            <option value="cards">{t("home.cardView")}</option>
                        </select>
                    </label>
                    <Button variant="link" onClick={onManage}>{t("home.manageExtensions")}</Button>
                </div>
            )}
            className="active-extensions-panel"
        >
            <p className="panel-intro">{t("home.activeExtensionsHint")}</p>

            <ItemList
                items={adaptResourceItems(extensions, t)}
                emptyMessage={t("home.noActiveExtensions")}
                variant={viewMode}
                className="active-extension-list"
            />
        </Panel>
    );
}
