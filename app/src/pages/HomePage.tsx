import type { ActionRunner, ServerState, SystemItemModel } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { systemToItems, rootsToItems, activityToItems } from "../lib/adapters";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { InfoCard } from "../components/InfoCard";
import { Button } from "../components/Button";
import { ItemListContainer } from "../components/ItemListContainer";

type HomePageProps = {
    data: ServerState;
    watcher?: SystemItemModel;
    setActiveView: (id: string) => void;
    onRunAction: ActionRunner;
    busy?: boolean;
    // Variations des compteurs depuis la derniere visite (persistance locale).
    trends?: { extensions?: number; folders?: number; roots?: number };
};

/*
Formate une variation de compteur en libelle de tendance ("+3", "-1") ou rien si nulle.
@param {number|undefined} delta Variation depuis la derniere visite.
@returns {string|undefined} Libelle de tendance, ou undefined si pas de changement.
*/
function trendLabel(delta?: number): string | undefined {
    if (!delta) {
        return undefined;
    }

    return delta > 0 ? `+${delta}` : String(delta);
}

/*
Page d'accueil : tableau de bord de synthese.
Reunit l'etat de l'agent, les indicateurs principaux, les actions rapides, l'etat
systeme detaille, les racines surveillees et l'activite recente.
@param {HomePageProps} props Etat serveur, agent, navigation et lanceur d'action.
@returns {JSX.Element} Tableau de bord.
*/
export function HomePage({ data, watcher, setActiveView, onRunAction, busy = false, trends = {} }: HomePageProps) {
    const { t } = useI18n();

    // L'agent est "actif" si le watcher renvoie une tonalite OK, sinon "a verifier".
    const agentOk = watcher?.kind === "ok";
    const agentPill = { label: agentOk ? t("home.agentActive") : t("home.agentCheck"), tone: agentOk ? "ok" : "warning" } as const;

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("nav.home")}
                subtitle={t("home.subtitle")}
                icon={navMeta.home.icon}
                pill={agentPill}
                actions={(
                    <>
                        <Button variant="secondary" icon="eye" onClick={() => onRunAction("preview-icons")} disabled={busy}>
                            {t("home.previewExtensions")}
                        </Button>
                        <Button variant="primary" icon="scan" onClick={() => onRunAction("scan-folders")} disabled={busy}>
                            {t("home.scanFolders")}
                        </Button>
                    </>
                )}
            />

            {/* Indicateurs principaux : InfoCard sans onClick = simple bloc d'info (taille lg pour la prominence). */}
            <section className="stat-grid">
                <InfoCard size="lg" title={String(data.counts.extensions)} description={t("nav.extensions")} icon="code" color="var(--system-accent)" trend={trendLabel(trends.extensions)} trendUp={(trends.extensions || 0) >= 0} />
                <InfoCard size="lg" title={String(data.counts.folders)} description={t("nav.folders")} icon="folder" color="var(--green)" trend={trendLabel(trends.folders)} trendUp={(trends.folders || 0) >= 0} />
                <InfoCard size="lg" title={String(data.counts.roots)} description={t("home.watchedRoots")} icon="folder-search" color="var(--violet)" trend={trendLabel(trends.roots)} trendUp={(trends.roots || 0) >= 0} />
                <InfoCard
                    size="lg"
                    title={data.rollback ? t("common.ok") : t("common.unavailable")}
                    description={t("maintenance.rollback")}
                    icon="restore"
                    color={data.rollback ? "var(--green)" : "var(--yellow)"}
                />
            </section>

            {/* Actions rapides : InfoCard avec onClick = carte-action cliquable. */}
            <Panel title={t("home.quickActions")} bodyClassName="quick-actions">
                <InfoCard icon="eye" title={t("home.previewExtensions")} description={t("maintenance.previewExtensionsDetail")} onClick={() => onRunAction("preview-icons")} disabled={busy} />
                <InfoCard icon="check" title={t("home.applySelection")} description={t("maintenance.applyExtensionsDetail")} onClick={() => onRunAction("apply-icons", { selectedOnly: true })} disabled={busy} />
                <InfoCard icon="folder-search" title={t("home.previewFolders")} description={t("maintenance.previewFoldersDetail")} onClick={() => onRunAction("preview-folders")} disabled={busy} />
                <InfoCard icon="scan" title={t("home.scanFolders")} description={t("maintenance.applyFoldersDetail")} onClick={() => onRunAction("scan-folders")} disabled={busy} />
            </Panel>

            <section className="page-split">
                <div className="page-split-main">
                    <Panel title={t("home.systemState")}>
                        <ItemListContainer items={systemToItems(data.system)} variant="line" />
                    </Panel>

                    <Panel title={t("home.watchedRoots")}>
                        <ItemListContainer items={rootsToItems(data.roots, t)} variant="line" />
                    </Panel>
                </div>

                <aside className="page-split-aside">
                    <Panel
                        title={t("home.recentActivity")}
                        action={<Button variant="link" onClick={() => setActiveView("journal")}>{t("home.openJournal")}</Button>}
                    >
                        <ItemListContainer items={activityToItems(data.activity)} variant="line" emptyMessage={t("journal.activity")} />
                    </Panel>
                </aside>
            </section>
        </div>
    );
}
