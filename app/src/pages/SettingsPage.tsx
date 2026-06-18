import type { ServerState, ThemeMode } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { contrastRatio } from "../lib/theme";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageSelect } from "../components/LanguageSelect";
import { Icon } from "../lib/icons";

type SettingsPageProps = {
    data: ServerState;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    accent: { color: string; text: string };
    onAccentColor: (color: string) => void;
    onAccentText: (text: string) => void;
    onAccentReset: () => void;
    onReveal: (path: string) => void;
    busy?: boolean;
};

/*
Page Parametres : apparence (theme + accent personnalisable), langue, fichiers de
configuration et a propos. Les racines surveillees ont ete deplacees dans la page
Dossiers, car elles concernent directement l'application des icones de dossiers.
@param {SettingsPageProps} props Etat serveur, theme, accent et callbacks.
@returns {JSX.Element} Page de parametres.
*/
export function SettingsPage({ data, themeMode, setThemeMode, accent, onAccentColor, onAccentText, onAccentReset, onReveal, busy = false }: SettingsPageProps) {
    const { t, resetLanguage } = useI18n();
    const appearanceAccent = data.appearance?.accent;

    // Statut d'application de l'accent systeme (Windows, fallback, ou indisponible).
    const accentStatus = !appearanceAccent
        ? t("settings.accentUnavailable")
        : appearanceAccent.available
            ? t("settings.accentApplied")
            : t("settings.accentFallback");

    // Ratio de contraste affiche pour aider au choix d'une paire lisible.
    const ratio = contrastRatio(accent.color, accent.text);

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("settings.title")}
                subtitle={t("settings.subtitle")}
                icon={navMeta.settings.icon}
                pill={{ label: t("common.local"), tone: "neutral" }}
            />

            <section className="page-split">
                <div className="page-split-main">
                    {/* Apparence : theme + accent personnalisable avec apercu de contraste. */}
                    <Panel title={t("settings.appearance")}>
                        <div className="appearance-row">
                            <span className="tagline-text">{t("theme.label")}</span>
                            <ThemeToggle mode={themeMode} onChange={setThemeMode} />
                        </div>

                        {/* Apercu : le texte (couleur de texte) sur fond accent, pour juger la lisibilite. */}
                        <div className="contrast-preview" style={{ background: accent.color, color: accent.text }}>
                            <strong className="contrast-sample">{t("common.brand")}</strong>
                            <span className="contrast-meta">
                                {ratio > 0 ? t("settings.contrastRatio", { ratio: ratio.toFixed(1) }) : accentStatus}
                            </span>
                        </div>

                        {/* Pickers : couleur d'accent et couleur du texte sur l'accent. */}
                        <div className="color-field">
                            <label className="color-field-label" htmlFor="accent-color">{t("settings.accentColor")}</label>
                            <input id="accent-color" className="color-input" type="color" value={accent.color} onChange={(event) => onAccentColor(event.target.value)} />
                            <code className="color-value">{accent.color}</code>
                        </div>
                        <div className="color-field">
                            <label className="color-field-label" htmlFor="accent-text">{t("settings.accentTextColor")}</label>
                            <input id="accent-text" className="color-input" type="color" value={accent.text} onChange={(event) => onAccentText(event.target.value)} />
                            <code className="color-value">{accent.text}</code>
                        </div>

                        <div className="panel-footer">
                            <Button variant="ghost" icon="restore" onClick={onAccentReset}>{t("settings.resetSystemColor")}</Button>
                        </div>
                    </Panel>

                    {/* Langue : suit le systeme par defaut, choix manuel + reset. */}
                    <Panel title={t("settings.language")}>
                        <p className="comment-text">{t("settings.languageHint")}</p>
                        <div className="appearance-row">
                            <LanguageSelect />
                            <Button variant="ghost" icon="restore" onClick={resetLanguage}>{t("common.reset")}</Button>
                        </div>
                    </Panel>

                    {/* Fichiers de configuration : chemin + ouverture dans l'explorateur. */}
                    <Panel title={t("settings.files")}>
                        <ul className="path-list">
                            {Object.entries(data.configPaths || {}).map(([label, value]) => (
                                <li className="path-item" key={label}>
                                    <div className="path-copy">
                                        <span className="path-label tagline-text">{label}</span>
                                        <code className="path-value">{value}</code>
                                    </div>
                                    <button className="path-reveal" type="button" onClick={() => onReveal(value)} title={t("settings.viewInExplorer")} aria-label={t("settings.viewInExplorer")} disabled={busy}>
                                        <Icon name="eye" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                </div>

                <aside className="page-split-aside">
                    {/* A propos : deplace depuis la navigation vers les parametres.
                        La version applicative est posee a droite de l'en-tete (slot action). */}
                    <Panel title={t("about.title")} action={<span className="version">{t("common.version")}</span>}>
                        <p className="comment-text about-text">{t("about.serverText")}</p>
                        <div className="about-root">
                            <span className="tagline-text">{t("about.projectRoot")}</span>
                            <code className="path-value">{data.projectRoot}</code>
                        </div>
                    </Panel>
                </aside>
            </section>
        </div>
    );
}
