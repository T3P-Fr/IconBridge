import { ResourceWorkbench } from "../components/ResourceWorkbench.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Page } from "../components/ui/Page.jsx";

/**
 * Page generique pour les ressources selectionnables.
 * Fichiers et dossiers gardent la meme structure, seul le mode change.
 * @param {{mode:"files"|"folders", data:object, resources:object[], selectedIds:Set<string>, setSelectedIds:Function, onRunAction:Function}} props Configuration.
 * @returns {JSX.Element} Page ressource.
 */
export function ResourcesPage({ mode, data, resources, selectedIds, setSelectedIds, onRunAction }) {
    const { t } = useI18n();
    const isFolderMode = mode === "folders";
    const title = isFolderMode ? t("resources.foldersTitle") : t("resources.extensionsTitle");
    const subtitle = isFolderMode ? t("resources.foldersSubtitle") : t("resources.extensionsSubtitle");
    const pill = isFolderMode
        ? t("resources.names", { count: data.counts.folders })
        : t("resources.mappings", { count: data.counts.extensions });

    return (
        <Page title={title} subtitle={subtitle} pill={pill} kind="ok">
            <ResourceWorkbench
                title={title}
                resources={resources}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                onRunAction={onRunAction}
                mode={mode}
            />
        </Page>
    );
}
