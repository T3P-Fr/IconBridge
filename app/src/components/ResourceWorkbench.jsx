import { useMemo, useState } from "react";
import { countFilters, filterResources } from "../lib/filters.js";
import { Icon } from "../lib/icons.jsx";
import { ActionButton } from "./ActionButton.jsx";
import { FilterAccordion } from "./FilterAccordion.jsx";
import { ResourceTable } from "./ResourceTable.jsx";

/**
 * Atelier partage par les fichiers et les dossiers.
 * Cette couche porte la recherche, les filtres, la selection et les actions visibles.
 * @param {{title:string, resources:object[], selectedIds:Set<string>, setSelectedIds:Function, onRunAction:Function, mode:"files"|"folders", compact?:boolean}} props Configuration de l'atelier.
 * @returns {JSX.Element} Panneau complet de gestion des ressources.
 */
export function ResourceWorkbench({ title, resources, selectedIds, setSelectedIds, onRunAction, mode, compact = false }) {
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

    return (
        <section className={`right-panel ${compact ? "" : "wide-panel"}`}>
            <div className="panel-header large">
                <h2>{title}</h2>
            </div>

            <div className="toolbar">
                <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder={mode === "folders" ? "Rechercher un dossier..." : "Rechercher une extension..."} />
                <button className="icon-button" type="button" title="Activer le champ avance" onClick={() => setUseAdvanced((value) => !value)}>
                    <Icon name="filter" />
                </button>
                <button className="icon-button" type="button" title="Tout afficher" onClick={() => {
                    setUseAdvanced(false);
                    setAdvancedText("");
                    setSelectedFilterKeys(new Set());
                }}>
                    <Icon name="more" />
                </button>
            </div>

            <div className="selection-bar">
                <span>{selectedCount} selectionnee{selectedCount > 1 ? "s" : ""} sur {resources.length}</span>
                <ActionButton action={previewAction} icon="eye" title="Apercu" variant="secondary-button" onRun={onRunAction} selectedOnly={mode === "files"} />
                <ActionButton action={applyAction} icon="check" title={mode === "folders" ? "Appliquer les dossiers" : "Appliquer la selection"} variant="primary-button" onRun={onRunAction} selectedOnly={mode === "files"} />
                <button className="secondary-button" type="button" onClick={exportSelection}>
                    <Icon name="download" />
                    Exporter
                </button>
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
                <summary>Filtre avance par antislash</summary>
                <textarea value={advancedText} onChange={(event) => {
                    setAdvancedText(event.target.value);
                    setUseAdvanced(true);
                }} placeholder={mode === "folders" ? "src \\ components \\ config" : ".tsx \\ .go \\ .svelte"} />
            </details>

            <ResourceTable resources={visibleResources} selectedIds={selectedIds} onToggle={toggleResource} onToggleAll={toggleAll} />
        </section>
    );
}
