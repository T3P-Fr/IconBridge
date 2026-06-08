import { useI18n } from "../i18n/I18nProvider.jsx";
import { Page } from "../components/ui/Page.jsx";

/**
 * Page de contexte produit.
 * @param {{data:object}} props Etat serveur.
 * @returns {JSX.Element} Page a propos.
 */
export function AboutPage({ data }) {
    const { t } = useI18n();

    return (
        <Page title={t("about.title")} subtitle={t("about.subtitle")} pill={t("common.version")} kind="ok">
            <section className="panel about-panel">
                <p>{t("about.serverText")}</p>
                <p>{t("about.projectRoot")} <code>{data.projectRoot}</code></p>
            </section>
        </Page>
    );
}
