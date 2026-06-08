import { ActionButton } from "../components/ActionButton.jsx";
import { SystemList } from "../components/SystemPanels.jsx";
import { Icon } from "../lib/icons.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Page } from "../components/ui/Page.jsx";
import { Panel } from "../components/ui/Panel.jsx";

/**
 * Page des operations sensibles et de restauration.
 * @param {{data:object, onRunAction:Function}} props Donnees serveur.
 * @returns {JSX.Element} Page maintenance.
 */
export function MaintenancePage({ data, onRunAction }) {
    const { t, formatDate } = useI18n();
    const rollback = data.rollback;

    return (
        <Page title={t("maintenance.title")} subtitle={t("maintenance.subtitle")} pill={t("maintenance.mode")} kind="warning">
            <section className="panel notice-panel">
                <Icon name="shield" />
                <div>
                    <strong>{t("maintenance.recommendedFlow")}</strong>
                    <p>{t("maintenance.recommendedText")}</p>
                </div>
            </section>

            <section className="panel rollback-panel">
                <div>
                    <h2>{t("maintenance.rollback")}</h2>
                    <p>{rollback ? t("maintenance.latestBackup", { date: formatDate(rollback.createdAt) }) : t("maintenance.noBackup")}</p>
                    <small>{rollback
                        ? t("maintenance.backupDetail", rollback)
                        : t("maintenance.backupHint")}</small>
                </div>
                <ActionButton action="restore-latest" icon="restore" title={t("common.restore")} variant="primary-button" onRun={onRunAction} disabled={!rollback} />
            </section>

            <section className="maintenance-grid">
                <ActionButton action="preview-icons" icon="scan" title={t("maintenance.previewExtensions")} detail={t("maintenance.previewExtensionsDetail")} variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="apply-icons" icon="download" title={t("maintenance.applyExtensions")} detail={t("maintenance.applyExtensionsDetail")} variant="maintenance-card" onRun={onRunAction} selectedOnly />
                <ActionButton action="preview-folders" icon="eye" title={t("maintenance.previewFolders")} detail={t("maintenance.previewFoldersDetail")} variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="scan-folders" icon="folder" title={t("maintenance.applyFolders")} detail={t("maintenance.applyFoldersDetail")} variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="repair-cache" icon="refresh" title={t("maintenance.repairCache")} detail={t("maintenance.repairCacheDetail")} variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="uninstall-agent" icon="restore" title={t("maintenance.uninstallAgent")} detail={t("maintenance.uninstallAgentDetail")} variant="maintenance-card" onRun={onRunAction} />
            </section>

            <Panel title={t("maintenance.detailedState")}>
                <SystemList items={data.system} />
            </Panel>
        </Page>
    );
}
