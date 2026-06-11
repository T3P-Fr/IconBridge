import type { ActionRunner, ServerState } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { systemToItems } from "../lib/adapters";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { ActionCard } from "../components/ActionCard";
import { Button } from "../components/Button";
import { Glyph } from "../lib/icons";
import { IconList } from "../components/IconList";

type MaintenancePageProps = {
    data: ServerState;
    onRunAction: ActionRunner;
    busy?: boolean;
};

/*
Page Maintenance : regroupe les operations qui ecrivent dans Windows (registre,
desktop.ini) ainsi que la reparation du cache et la desinstallation de l'agent.
Chaque action ecrit apres une sauvegarde rollback automatique cote serveur.
@param {MaintenancePageProps} props Etat serveur et lanceur d'action.
@returns {JSX.Element} Page de maintenance.
*/
export function MaintenancePage({ data, onRunAction, busy = false }: MaintenancePageProps) {
    const { t, formatDate } = useI18n();
    const rollback = data.rollback;

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("maintenance.title")}
                subtitle={t("maintenance.subtitle")}
                icon={navMeta.maintenance.icon}
                iconColor={navMeta.maintenance.color}
                pill={{ label: t("maintenance.mode"), tone: "warning" }}
            />

            {/* Rappel du flux recommande avant toute ecriture. */}
            <Panel className="notice-panel">
                <div className="notice">
                    <Glyph glyph={{ type: "symbol", name: "shield", color: "var(--yellow)" }} size="md" />
                    <div className="notice-copy">
                        <strong className="heading-text">{t("maintenance.recommendedFlow")}</strong>
                        <p className="comment-text">{t("maintenance.recommendedText")}</p>
                    </div>
                </div>
            </Panel>

            <section className="page-split">
                <div className="page-split-main">
                    {/* Operations principales. */}
                    <Panel title={t("maintenance.title")} bodyClassName="maintenance-grid">
                        <ActionCard size="md" icon="eye" title={t("maintenance.previewExtensions")} description={t("maintenance.previewExtensionsDetail")} onClick={() => onRunAction("preview-icons")} disabled={busy} />
                        <ActionCard size="md" icon="check" title={t("maintenance.applyExtensions")} description={t("maintenance.applyExtensionsDetail")} onClick={() => onRunAction("apply-icons", { selectedOnly: true })} disabled={busy} />
                        <ActionCard size="md" icon="folder-search" title={t("maintenance.previewFolders")} description={t("maintenance.previewFoldersDetail")} onClick={() => onRunAction("preview-folders")} disabled={busy} />
                        <ActionCard size="md" icon="scan" title={t("maintenance.applyFolders")} description={t("maintenance.applyFoldersDetail")} onClick={() => onRunAction("scan-folders")} disabled={busy} />
                        <ActionCard size="md" icon="refresh" title={t("maintenance.repairCache")} description={t("maintenance.repairCacheDetail")} onClick={() => onRunAction("repair-cache")} disabled={busy} />
                        <ActionCard size="md" icon="trash" title={t("maintenance.uninstallAgent")} description={t("maintenance.uninstallAgentDetail")} onClick={() => onRunAction("uninstall-agent")} disabled={busy} />
                    </Panel>

                    {/* Etat detaille du systeme. */}
                    <Panel title={t("maintenance.detailedState")}>
                        <IconList items={systemToItems(data.system)} variant="line" />
                    </Panel>
                </div>

                <aside className="page-split-aside">
                    <Panel
                        title={t("maintenance.rollback")}
                        action={(
                            <Button variant="secondary" icon="restore" onClick={() => onRunAction("restore-latest")} disabled={busy || !rollback}>
                                {t("common.restore")}
                            </Button>
                        )}
                    >
                        {rollback ? (
                            <div className="rollback-copy">
                                <strong className="heading-text">{t("maintenance.latestBackup", { date: rollback.createdAt ? formatDate(rollback.createdAt) : "-" })}</strong>
                                <p className="comment-text">
                                    {t("maintenance.backupDetail", {
                                        reason: rollback.reason || "-",
                                        registryCount: rollback.registryCount || 0,
                                        folderCount: rollback.folderCount || 0
                                    })}
                                </p>
                            </div>
                        ) : (
                            <div className="rollback-copy">
                                <strong className="heading-text">{t("maintenance.noBackup")}</strong>
                                <p className="comment-text">{t("maintenance.backupHint")}</p>
                            </div>
                        )}
                    </Panel>
                </aside>
            </section>
        </div>
    );
}
