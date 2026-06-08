import { useI18n } from "../i18n/I18nProvider.jsx";
import { Page } from "../components/ui/Page.jsx";
import { Panel } from "../components/ui/Panel.jsx";
import { Button } from "../components/ui/Button.jsx";

/**
 * Page parametres pour racines et chemins techniques.
 * @param {object} props Donnees de configuration.
 * @returns {JSX.Element} Page parametres.
 */
export function SettingsPage({ data, rootsDraft, setRootsDraft, onSaveRoots }) {
    const { t } = useI18n();

    return (
        <Page title={t("settings.title")} subtitle={t("settings.subtitle")} pill={t("common.local")} kind="ok">
            <section className="split-layout settings-layout">
                <Panel
                    title={t("settings.watchedRoots")}
                    action={<Button variant="primary" icon="save" onClick={onSaveRoots}>{t("common.save")}</Button>}
                >
                    <textarea className="roots-editor" value={rootsDraft} onChange={(event) => setRootsDraft(event.target.value)} />
                </Panel>

                <Panel title={t("settings.files")}>
                    <div className="path-list">
                        {Object.entries(data.configPaths).map(([label, value]) => (
                            <div className="path-item" key={label}>
                                <span>{label}</span>
                                <code>{value}</code>
                            </div>
                        ))}
                    </div>
                </Panel>
            </section>
        </Page>
    );
}
