import type { ServerState } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { activityToItems } from "../lib/adapters";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { IconList } from "../components/IconList";

type JournalPageProps = {
    data: ServerState;
    onRefresh: () => void;
    busy?: boolean;
};

/*
Page Journal : historique complet et local des actions lancees par IconBridge.
Contrairement a l'accueil, la liste n'est pas tronquee.
@param {JournalPageProps} props Etat serveur et rafraichissement.
@returns {JSX.Element} Page de journal.
*/
export function JournalPage({ data, onRefresh, busy = false }: JournalPageProps) {
    const { t } = useI18n();
    const entries = data.activityLog || [];

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("journal.title")}
                subtitle={t("journal.subtitle")}
                icon={navMeta.journal.icon}
                iconColor={navMeta.journal.color}
                pill={{ label: t("journal.entries", { count: entries.length }), tone: "ok" }}
            />

            <Panel
                title={t("journal.activity")}
                action={<Button variant="ghost" icon="refresh" onClick={onRefresh} disabled={busy}>{t("common.refresh")}</Button>}
            >
                <IconList items={activityToItems(entries)} variant="line" emptyMessage={t("journal.activity")} />
            </Panel>
        </div>
    );
}
