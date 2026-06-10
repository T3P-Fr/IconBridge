import type { ServerState } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";

type AboutPageProps = {
    data: ServerState;
};

/*
Page A propos : contexte produit et information serveur (racine du projet).
@param {AboutPageProps} props Etat serveur (pour la racine du projet).
@returns {JSX.Element} Page d'information.
*/
export function AboutPage({ data }: AboutPageProps) {
    const { t } = useI18n();

    return (
        <div className="page">
            <PageHeader pretitle={t("common.brand")} title={t("about.title")} subtitle={t("about.subtitle")} />

            <Panel title={t("common.brand")}>
                <p className="comment-text about-text">{t("about.serverText")}</p>
                <div className="about-root">
                    <span className="tagline-text">{t("about.projectRoot")}</span>
                    <code className="path-value">{data.projectRoot}</code>
                </div>
            </Panel>
        </div>
    );
}
