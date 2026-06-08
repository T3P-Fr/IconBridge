import { ActivityList } from "../components/SystemPanels.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Page } from "../components/ui/Page.jsx";
import { Panel } from "../components/ui/Panel.jsx";
import { Button } from "../components/ui/Button.jsx";

/**
 * Page journal avec rafraichissement manuel.
 * @param {{data:object, onRefresh:Function}} props Donnees et callback.
 * @returns {JSX.Element} Journal complet.
 */
export function JournalPage({ data, onRefresh }) {
    const { t } = useI18n();

    return (
        <Page title={t("journal.title")} subtitle={t("journal.subtitle")} pill={t("journal.entries", { count: data.activityLog.length })} kind="ok">
            <Panel
                title={t("journal.activity")}
                action={<Button variant="secondary" icon="refresh" onClick={onRefresh}>{t("common.refresh")}</Button>}
                className="fill-panel"
            >
                <ActivityList items={data.activityLog} full />
            </Panel>
        </Page>
    );
}
