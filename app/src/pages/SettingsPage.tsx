import { useI18n } from "../i18n/I18nProvider";
import { Page } from "../components/ui/Page";
import { Panel } from "../components/ui/Panel";
import { Button } from "../components/ui/Button";

/*
Page parametres pour racines et chemins techniques.
@param {object} props Donnees de configuration.
@returns {JSX.Element} Page parametres.
*/
export function SettingsPage({ data, rootsDraft, setRootsDraft, onSaveRoots, onRefresh }) {
    const { t } = useI18n();
    const accent = data.appearance?.accent;

    return (
        <Page title={t("settings.title")} subtitle={t("settings.subtitle")} pill={t("common.local")} kind="ok">
            <section className="split-layout settings-layout">
                <Panel
                    title={t("settings.watchedRoots")}
                    action={<Button variant="primary" icon="save" onClick={onSaveRoots}>{t("common.save")}</Button>}
                >
                    <textarea className="roots-editor" value={rootsDraft} onChange={(event) => setRootsDraft(event.target.value)} />
                </Panel>

                <Panel
                    title={t("settings.appearance")}
                    action={<Button variant="secondary" icon="refresh" onClick={onRefresh}>{t("common.refresh")}</Button>}
                >
                    <div className="accent-card">
                        <span className="accent-swatch" style={{ backgroundColor: accent?.color || "var(--accent)" }} />
                        <span className="accent-copy">
                            <strong>{accent?.available ? t("settings.accentApplied") : t("settings.accentFallback")}</strong>
                            <small>{accent?.source || t("settings.accentUnavailable")}</small>
                        </span>
                    </div>

                    <div className="accent-token-list">
                        <span><strong>--accent</strong><code>{accent?.color || "var(--accent)"}</code></span>
                        <span><strong>--accent-text</strong><code>{accent?.text || "var(--accent-text)"}</code></span>
                        <span><strong>--accent-soft</strong><code>{accent?.soft || "var(--accent-soft)"}</code></span>
                        <span><strong>--accent-border</strong><code>{accent?.border || "var(--accent-border)"}</code></span>
                    </div>
                </Panel>

                <Panel title={t("settings.files")}>
                    <div className="path-list">
                        {Object.entries(data.configPaths as Record<string, string>).map(([label, value]) => (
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
