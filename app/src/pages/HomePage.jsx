import { ActionButton } from "../components/ActionButton.jsx";
import { ResourceWorkbench } from "../components/ResourceWorkbench.jsx";
import { ActivityList, Metrics, RootsTable, SystemList } from "../components/SystemPanels.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Panel } from "../components/ui/Panel.jsx";
import { Page } from "../components/ui/Page.jsx";
import { Button } from "../components/ui/Button.jsx";

/**
 * Page d'accueil : cockpit compact + atelier extensions.
 * @param {object} props Donnees et callbacks venant de App.
 * @returns {JSX.Element} Tableau de bord.
 */
export function HomePage({ data, resources, watcher, setActiveView, selectedFiles, setSelectedFiles, onRunAction }) {
    const { t } = useI18n();

    return (
        <>
            <Page
                title={t("common.brand")}
                subtitle={t("home.subtitle")}
                pill={watcher?.value === "Actif" ? t("home.agentActive") : t("home.agentCheck")}
                kind={watcher?.kind || "warning"}
                variant="page-dashboard"
            >
                <Metrics counts={data.counts} />

                <Panel title={t("home.systemState")}>
                    <SystemList items={data.system} />
                </Panel>

                <section className="quick-actions">
                    <h2>{t("home.quickActions")}</h2>
                    <div className="action-grid">
                        <ActionButton action="preview-icons" icon="scan" title={t("home.previewExtensions")} variant="action-card" onRun={onRunAction} />
                        <ActionButton action="apply-icons" icon="download" title={t("home.applySelection")} variant="action-card" onRun={onRunAction} selectedOnly />
                        <ActionButton action="preview-folders" icon="eye" title={t("home.previewFolders")} variant="action-card" onRun={onRunAction} />
                        <ActionButton action="scan-folders" icon="folder" title={t("home.scanFolders")} variant="action-card" onRun={onRunAction} />
                    </div>
                </section>

                <Panel
                    title={t("home.watchedRoots")}
                    action={<Button variant="link" onClick={() => setActiveView("settings")}>{t("common.configure")}</Button>}
                >
                    <RootsTable roots={data.roots} />
                </Panel>

                <Panel
                    title={t("home.recentActivity")}
                    action={<Button variant="link" onClick={() => setActiveView("journal")}>{t("home.openJournal")}</Button>}
                >
                    <ActivityList items={data.activity} />
                </Panel>
            </Page>

            <aside className="side-workbench">
                <ResourceWorkbench
                    title={t("resources.extensionsTitle")}
                    resources={resources.files}
                    selectedIds={selectedFiles}
                    setSelectedIds={setSelectedFiles}
                    onRunAction={onRunAction}
                    mode="files"
                    compact
                />
            </aside>
        </>
    );
}
