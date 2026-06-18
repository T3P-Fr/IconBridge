import { useMemo, useState } from "react";
import type { ActionRunner, ResourceModel } from "../types";
import { countFilters, filterResources } from "../lib/filters";
import { resourcesToItems } from "../lib/adapters";
import { useI18n } from "../i18n/I18nProvider";
import { Icon } from "../lib/icons";
import { Button } from "./Button";
import { ItemListContainer } from "./ItemListContainer";
import { ResourcesFilterAccordion } from "./ResourcesFilterAccordion";

type ResourcesWorkbenchProps = {
    mode: "files" | "folders";
    resources: ResourceModel[];
    selectedIds: Set<string>;
    setSelectedIds: (next: Set<string>) => void;
    onRunAction: ActionRunner;
    busy?: boolean;
    // Choix du programme d'ouverture (mode fichiers uniquement) : agit sur la selection.
    onChooseProgram?: () => void;
    onResetProgram?: () => void;
};

/*
Atelier de ressources : recherche, filtres (accordeon ou champ avance), selection,
bascule liste/cartes et actions (apercu, application, export).
Le meme atelier sert aux extensions et aux dossiers : seules les actions et quelques
libelles changent selon `mode`.
@param {ResourcesWorkbenchProps} props Mode, ressources, selection et lanceur d'action.
@returns {JSX.Element} Atelier complet.
*/
export function ResourcesWorkbench({ mode, resources, selectedIds, setSelectedIds, onRunAction, busy = false, onChooseProgram, onResetProgram }: ResourcesWorkbenchProps) {
    const { t } = useI18n();
    const [query, setQuery] = useState("");
    const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());
    const [selectedFilterKeys, setSelectedFilterKeys] = useState<Set<string>>(new Set());
    const [advancedText, setAdvancedText] = useState("");
    const [useAdvanced, setUseAdvanced] = useState(false);
    const [viewMode, setViewMode] = useState<"line" | "card">("line");

    // Compteurs par sous-filtre, recalcules seulement quand la liste source change.
    const counts = useMemo(() => countFilters(resources), [resources]);

    // Ressources visibles apres recherche, accordeon et champ avance.
    const visible = useMemo(
        () => filterResources(resources, { query, selectedFilterKeys, advancedText, useAdvanced }),
        [resources, query, selectedFilterKeys, advancedText, useAdvanced]
    );

    const items = useMemo(() => resourcesToItems(visible), [visible]);
    const isFiles = mode === "files";

    /*
    Bascule la selection d'une ressource.
    @param {string} id Identifiant de la ressource.
    @param {boolean} checked Nouvel etat de la case.
    */
    function toggleSelection(id: string, checked: boolean) {
        const next = new Set(selectedIds);
        if (checked) {
            next.add(id);
        } else {
            next.delete(id);
        }
        setSelectedIds(next);
    }

    /*
    Bascule l'ouverture d'une famille de filtres.
    @param {string} groupId Identifiant de la famille.
    */
    function toggleGroup(groupId: string) {
        const next = new Set(openGroups);
        next.has(groupId) ? next.delete(groupId) : next.add(groupId);
        setOpenGroups(next);
    }

    /*
    Bascule un sous-filtre actif.
    @param {string} key Clef de sous-filtre.
    */
    function toggleKey(key: string) {
        const next = new Set(selectedFilterKeys);
        next.has(key) ? next.delete(key) : next.add(key);
        setSelectedFilterKeys(next);
    }

    /*
    Selectionne (ou deselectionne) toutes les ressources actuellement visibles.
    */
    function toggleVisible() {
        const visibleIds = visible.map((resource) => resource.id);
        const allSelected = visibleIds.every((id) => selectedIds.has(id));
        const next = new Set(selectedIds);

        for (const id of visibleIds) {
            allSelected ? next.delete(id) : next.add(id);
        }
        setSelectedIds(next);
    }

    /*
    Remet a zero recherche, filtres et champ avance.
    */
    function showAll() {
        setQuery("");
        setSelectedFilterKeys(new Set());
        setAdvancedText("");
        setUseAdvanced(false);
    }

    /*
    Exporte la selection courante en JSON telechargeable, sans rien appliquer.
    */
    function exportSelection() {
        const selectedResources = resources.filter((resource) => selectedIds.has(resource.id));
        const blob = new Blob([JSON.stringify(selectedResources, null, 4)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `iconbridge-${mode}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
    }

    /*
    Lance l'apercu adapte au mode courant (extensions ou dossiers).
    */
    function runPreview() {
        onRunAction(isFiles ? "preview-icons" : "preview-folders", { selectedOnly: isFiles });
    }

    /*
    Lance l'application adaptee au mode courant (ProgID extensions ou desktop.ini dossiers).
    */
    function runApply() {
        onRunAction(isFiles ? "apply-icons" : "scan-folders", { selectedOnly: isFiles });
    }

    return (
        <section className="workbench card">
            <div className="workbench-toolbar">
                <label className="search-field">
                    <Icon name="search" className="search-field-icon" />
                    <input
                        className="search-field-input"
                        type="search"
                        value={query}
                        placeholder={isFiles ? t("resources.searchExtension") : t("resources.searchFolder")}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </label>

                <Button variant="ghost" icon="adjustments" className={useAdvanced ? "active" : ""} onClick={() => setUseAdvanced((value) => !value)}>
                    {t("resources.toggleAdvanced")}
                </Button>
                <Button variant="ghost" icon="refresh" onClick={showAll}>{t("resources.showAll")}</Button>

                {/* Bascule liste / cartes. */}
                <span className="view-switch">
                    <Button variant="ghost" icon="list" aria-label={t("home.listView")} className={viewMode === "line" ? "active" : ""} onClick={() => setViewMode("line")} />
                    <Button variant="ghost" icon="grid" aria-label={t("home.cardView")} className={viewMode === "card" ? "active" : ""} onClick={() => setViewMode("card")} />
                </span>
            </div>

            {/* Filtres : champ avance par antislash, ou accordeon de familles. */}
            {useAdvanced ? (
                <textarea
                    className="advanced-filter"
                    value={advancedText}
                    placeholder={isFiles ? t("resources.advancedFilePlaceholder") : t("resources.advancedFolderPlaceholder")}
                    onChange={(event) => setAdvancedText(event.target.value)}
                    rows={3}
                />
            ) : (
                <ResourcesFilterAccordion
                    counts={counts}
                    openGroups={openGroups}
                    selectedKeys={selectedFilterKeys}
                    onToggleGroup={toggleGroup}
                    onToggleKey={toggleKey}
                />
            )}

            <div className="workbench-actionbar">
                <span className="workbench-count comment-text">
                    {t("resources.selectedCount", { selected: selectedIds.size, total: resources.length })}
                </span>
                <Button variant="ghost" icon="check" onClick={toggleVisible}>{t("resources.selectVisible")}</Button>
                <Button variant="secondary" icon="eye" onClick={runPreview} disabled={busy}>{t("common.preview")}</Button>
                <Button variant="primary" icon="check" onClick={runApply} disabled={busy}>
                    {isFiles ? t("resources.applySelection") : t("resources.applyFolders")}
                </Button>
                {/* Programme d'ouverture (extensions uniquement), applique a la selection. */}
                {isFiles && onChooseProgram ? (
                    <Button variant="ghost" icon="external-link" onClick={onChooseProgram} disabled={busy}>{t("resources.chooseProgram")}</Button>
                ) : null}
                {isFiles && onResetProgram ? (
                    <Button variant="ghost" icon="restore" onClick={onResetProgram} disabled={busy}>{t("resources.resetProgram")}</Button>
                ) : null}
                <Button variant="ghost" icon="export" onClick={exportSelection}>{t("common.export")}</Button>
            </div>

            <div className="workbench-list">
                <ItemListContainer
                    items={items}
                    variant={viewMode}
                    selectionnable
                    selectedIds={selectedIds}
                    onToggle={toggleSelection}
                    emptyMessage={t("resources.empty")}
                />
            </div>
        </section>
    );
}
