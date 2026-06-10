import type { ServerState, ThemeMode } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { ThemeToggle } from "../components/ThemeToggle";

type SettingsPageProps = {
    data: ServerState;
    rootsDraft: string;
    setRootsDraft: (value: string) => void;
    onSaveRoots: () => void;
    onRefresh: () => void;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    busy?: boolean;
};

/*
Page Parametres : racines surveillees, apparence (theme + accent) et fichiers de config.
Les racines sont editees librement (une par ligne) puis envoyees au serveur ; l'accent
et les chemins sont en lecture seule, refletant l'etat reel cote machine.
@param {SettingsPageProps} props Etat serveur, brouillon de racines, theme et callbacks.
@returns {JSX.Element} Page de parametres.
*/
export function SettingsPage({ data, rootsDraft, setRootsDraft, onSaveRoots, onRefresh, themeMode, setThemeMode, busy = false }: SettingsPageProps) {
    const { t } = useI18n();
    const accent = data.appearance?.accent;

    // Statut d'application de l'accent : Windows, fallback, ou indisponible.
    const accentStatus = !accent
        ? t("settings.accentUnavailable")
        : accent.available
            ? t("settings.accentApplied")
            : t("settings.accentFallback");

    // Jetons d'accent affiches en lecture seule pour transparence du theme.
    const accentTokens = accent ? [
        { name: "--system-accent", value: accent.color },
        { name: "--system-accent-text", value: accent.text },
        { name: "--system-accent-soft", value: accent.soft },
        { name: "--system-accent-border", value: accent.border }
    ].filter((token) => Boolean(token.value)) : [];

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("settings.title")}
                subtitle={t("settings.subtitle")}
                pill={{ label: t("common.local"), tone: "ok" }}
            />

            <section className="page-split">
                <div className="page-split-main">
                    <Panel title={t("settings.watchedRoots")}>
                        <textarea
                            className="roots-textarea"
                            value={rootsDraft}
                            onChange={(event) => setRootsDraft(event.target.value)}
                            rows={6}
                            spellCheck={false}
                        />
                        <div className="panel-footer">
                            <Button variant="primary" icon="save" onClick={onSaveRoots} disabled={busy}>{t("common.save")}</Button>
                        </div>
                    </Panel>

                    <Panel title={t("settings.files")}>
                        <ul className="path-list">
                            {Object.entries(data.configPaths || {}).map(([label, value]) => (
                                <li className="path-item" key={label}>
                                    <span className="path-label tagline-text">{label}</span>
                                    <code className="path-value">{value}</code>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                </div>

                <aside className="page-split-aside">
                    <Panel
                        title={t("settings.appearance")}
                        action={<Button variant="ghost" icon="refresh" onClick={onRefresh} disabled={busy}>{t("common.refresh")}</Button>}
                    >
                        {/* Choix du theme clair/sombre/auto. */}
                        <div className="appearance-row">
                            <span className="tagline-text">{t("theme.label")}</span>
                            <ThemeToggle mode={themeMode} onChange={setThemeMode} />
                        </div>

                        {/* Apercu de l'accent systeme et son statut. */}
                        <div className="accent-preview">
                            <span className="accent-swatch" />
                            <div className="accent-copy">
                                <strong className="heading-text">{t("common.accent")}</strong>
                                <small className="comment-text">{accentStatus}</small>
                            </div>
                        </div>

                        {accentTokens.length > 0 ? (
                            <ul className="token-list">
                                {accentTokens.map((token) => (
                                    <li className="token-item" key={token.name}>
                                        <code className="token-name">{token.name}</code>
                                        <span className="token-value">
                                            <span className="token-dot" style={{ background: token.value }} />
                                            {token.value}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </Panel>
                </aside>
            </section>
        </div>
    );
}
