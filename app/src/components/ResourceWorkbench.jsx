import { useMemo, useState } from "react";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { countFilters, filterResources } from "../lib/filters.js";
import { ActionButton } from "./ActionButton.jsx";
import { FilterAccordion } from "./FilterAccordion.jsx";
import { ResourceTable } from "./ResourceTable.jsx";
import { Button } from "./ui/Button.jsx";

/**
 * Atelier partage par les fichiers et les dossiers.
 * Cette couche porte la recherche, les filtres, la selection et les actions visibles.
 * @param {{title:string, resources:object[], selectedIds:Set<string>, setSelectedIds:Function, onRunAction:Function, mode:"files"|"folders", compact?:boolean}} props Configuration de l'atelier.
 * @returns {JSX.Element} Panneau complet de gestion des ressources.
 */
export function ResourceWorkbench({ title, resources, selectedIds, setSelectedIds, onRunAction, mode, compact = false }) {
    const { t } = useI18n();
    const [query, setQuery] = useState("");
    const [openGroups, setOpenGroups] = useState(new Set(mode === "folders" ? ["folders"] : ["development"]));
    const [selectedFilterKeys, setSelectedFilterKeys] = useState(new Set(mode === "folders"
        ? ["folders:project", "folders:source", "folders:assets", "folders:tests", "folders:build", "folders:config", "folders:infra", "folders:docs"]
        : ["development:languages", "development:web", "development:frameworks", "development:scripts", "development:config", "development:tests", "development:packages", "development:markup"]));
    const [advancedText, setAdvancedText] = useState("");
    const [useAdvanced, setUseAdvanced] = useState(false);

    const counts = useMemo(() => countFilters(resources), [resources]);
    const visibleResources = useMemo(() => filterResources(resources, {
        query,
        selectedFilterKeys,
        advancedText,
        useAdvanced
    }), [resources, query, selectedFilterKeys, advancedText, useAdvanced]);

    /**
     * Ouvre ou ferme une famille sans reconstruire toute la taxonomie.
     * @param {string} groupId Identifiant de groupe.
     */
    function toggleGroup(groupId) {
        setOpenGroups((previous) => {
            const next = new Set(previous);
            next.has(groupId) ? next.delete(groupId) : next.add(groupId);
            return next;
        });
    }

    /**
     * Active un sous-filtre sous forme de bouton, sans case a cocher imbriquee.
     * @param {string} filterKey Cle groupe:sous-filtre.
     */
    function toggleFilterKey(filterKey) {
        setUseAdvanced(false);
        setAdvancedText("");
        setSelectedFilterKeys((previous) => {
            const next = new Set(previous);
            next.has(filterKey) ? next.delete(filterKey) : next.add(filterKey);
            return next;
        });
    }

    /**
     * Modifie la selection d'une ressource visible.
     * @param {string} id Identifiant de ressource.
     * @param {boolean} checked Nouvel etat.
     */
    function toggleResource(id, checked) {
        setSelectedIds((previous) => {
            const next = new Set(previous);
            checked ? next.add(id) : next.delete(id);
            return next;
        });
    }

    /**
     * Selectionne ou retire toutes les lignes actuellement filtrees.
     * @param {boolean} checked Nouvel etat.
     * @param {object[]} rows Lignes visibles.
     */
    function toggleAll(checked, rows) {
        setSelectedIds((previous) => {
            const next = new Set(previous);
            rows.forEach((resource) => {
                checked ? next.add(resource.id) : next.delete(resource.id);
            });
            return next;
        });
    }

    /**
     * Exporte la selection locale sans appeler Windows.
     */
    function exportSelection() {
        const selectedResources = resources.filter((resource) => selectedIds.has(resource.id));
        const blob = new Blob([JSON.stringify(selectedResources, null, 4)], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = mode === "folders" ? "iconbridge-dossiers.json" : "iconbridge-extensions.json";
        link.click();
        URL.revokeObjectURL(link.href);
    }

    const selectedCount = resources.filter((resource) => selectedIds.has(resource.id)).length;
    const applyAction = mode === "folders" ? "scan-folders" : "apply-icons";
    const previewAction = mode === "folders" ? "preview-folders" : "preview-icons";
    const searchPlaceholder = mode === "folders" ? t("resources.searchFolder") : t("resources.searchExtension");

    return (
        <section className={`right-panel ${compact ? "" : "wide-panel"}`}>
            <div className="panel-header large">
                <h2>{title}</h2>
            </div>

            <div className="toolbar">
                <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder={searchPlaceholder} />
                <Button variant="icon" icon="filter" title={t("resources.toggleAdvanced")} onClick={() => setUseAdvanced((value) => !value)} />
                <Button variant="icon" icon="more" title={t("resources.showAll")} onClick={() => {
                    setUseAdvanced(false);
                    setAdvancedText("");
                    setSelectedFilterKeys(new Set());
                }} />
            </div>

            <div className="selection-bar">
                <span>{t("resources.selectedCount", { selected: selectedCount, total: resources.length })}</span>
                <ActionButton action={previewAction} icon="eye" title={t("common.preview")} variant="secondary-button" onRun={onRunAction} selectedOnly={mode === "files"} />
                <ActionButton action={applyAction} icon="check" title={mode === "folders" ? t("resources.applyFolders") : t("resources.applySelection")} variant="primary-button" onRun={onRunAction} selectedOnly={mode === "files"} />
                <Button variant="secondary" icon="download" onClick={exportSelection}>{t("common.export")}</Button>
            </div>

            <FilterAccordion
                resources={resources}
                counts={counts}
                openGroups={openGroups}
                selectedKeys={selectedFilterKeys}
                onToggleGroup={toggleGroup}
                onToggleKey={toggleFilterKey}
            />

            <details className="advanced-filter" open={useAdvanced}>
                <summary>{t("resources.advancedSummary")}</summary>
                <textarea value={advancedText} onChange={(event) => {
                    setAdvancedText(event.target.value);
                    setUseAdvanced(true);
                }} placeholder={mode === "folders" ? t("resources.advancedFolderPlaceholder") : t("resources.advancedFilePlaceholder")} />
            </details>

            <ResourceTable resources={visibleResources} selectedIds={selectedIds} onToggle={toggleResource} onToggleAll={toggleAll} />
        </section>
    );
}
