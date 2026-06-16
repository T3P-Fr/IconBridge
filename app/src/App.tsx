import { useEffect, useMemo, useRef, useState } from "react";
import type { ActionRunner, PreviewModel, ServerState, ThemeMode } from "./types";
import { clearJournal, fetchState, pickProgram, pickWatchedFolder, revealPath, runServerAction, saveWatchedRoots, setOpenCommand } from "./lib/api";
import { buildResources } from "./lib/filters";
import { applyAccent, applyAccentTheme, applyThemeMode, currentAccent, readThemeMode } from "./lib/theme";
import { clearState, loadState, saveState } from "./lib/store";
import { useI18n } from "./i18n/I18nProvider";
import { Layout } from "./components/Layout";
import { PageHeader } from "./components/PageHeader";
import { PreviewDrawer } from "./components/PreviewDrawer";
import { Toast } from "./components/Toast";
import { HomePage } from "./pages/HomePage";
import { ResourcesPage } from "./pages/ResourcesPage";
import { IconPackagesPage } from "./pages/IconPackagesPage";
import { MaintenancePage } from "./pages/MaintenancePage";
import { JournalPage } from "./pages/JournalPage";
import { DesignSystemPage } from "./pages/DesignSystemPage";
import { SettingsPage } from "./pages/SettingsPage";

// Vues connues du routeur local ; toute valeur persistee inconnue retombe sur l'accueil.
const knownViews = new Set(["home", "extensions", "folders", "iconPackages", "maintenance", "journal", "designSystem", "settings"]);

type AccentChoice = { color: string; text: string };
type Counts = { extensions: number; folders: number; roots: number };

/*
Application React racine.
Elle orchestre l'etat serveur, la navigation locale, le theme, l'accent personnalise
et les actions Windows confirmees. Les preferences utilisateur sont persistees localement
(localStorage) pour survivre aux rechargements, en vue d'un futur empaquetage Tauri.
@returns {JSX.Element} Interface IconBridge.
*/
export default function App() {
    const { t } = useI18n();
    const [data, setData] = useState<ServerState | null>(null);
    const [activeView, setActiveViewState] = useState(() => {
        const stored = loadState("view", "home");
        return knownViews.has(stored) ? stored : "home";
    });
    const [selectedFiles, setSelectedFiles] = useState<Set<string>>(() => new Set(loadState<string[]>("selectedFiles", [])));
    const [selectedFolders, setSelectedFolders] = useState<Set<string>>(() => new Set(loadState<string[]>("selectedFolders", [])));
    const [preview, setPreview] = useState<PreviewModel | null>(null);
    const [toast, setToast] = useState("");
    const [rootsDraft, setRootsDraft] = useState("");
    const [busy, setBusy] = useState(false);
    const [themeMode, setThemeModeState] = useState<ThemeMode>(readThemeMode);
    const [accent, setAccent] = useState<AccentChoice>(() => currentAccent());
    const [trends, setTrends] = useState<{ extensions?: number; folders?: number; roots?: number }>({});
    const trendsComputed = useRef(false);

    /*
    Recharge l'etat expose par Node et initialise les selections lisibles.
    Respecte un eventuel accent personnalise : on ne laisse pas la valeur serveur l'ecraser.
    @param {boolean} quiet Si vrai, ne reinitialise pas les selections deja faites.
    */
    async function refresh(quiet = false) {
        const nextData = await fetchState();

        // L'accent OS du serveur n'est applique que si l'utilisateur n'a pas defini le sien.
        const accentOverride = loadState<AccentChoice | null>("accent", null);
        if (!accentOverride) {
            applyAccentTheme(nextData.appearance?.accent);
            setAccent(currentAccent());
        }

        setData(nextData);
        setRootsDraft((nextData.roots || []).map((root) => root.path).join("\n"));

        if (!quiet) {
            setSelectedFiles((previous) => previous.size > 0 ? previous : new Set((nextData.extensions || []).slice(0, 5).map((item) => item.extension)));
            setSelectedFolders((previous) => previous.size > 0 ? previous : new Set((nextData.folders || []).slice(0, 5).map((item) => item.name)));
        }
    }

    // Chargement initial : theme memorise, accent personnalise eventuel, puis etat serveur.
    useEffect(() => {
        applyThemeMode(readThemeMode());
        const accentOverride = loadState<AccentChoice | null>("accent", null);
        if (accentOverride && (accentOverride.color || accentOverride.text)) {
            applyAccent(accentOverride.color, accentOverride.text);
        }
        setAccent(currentAccent());
        refresh().catch((error) => setToast(error.message));
    }, []);

    // Rafraichissement discret quand la fenetre reprend le focus (etat Windows a jour).
    useEffect(() => {
        function onFocus() {
            if (!busy) {
                refresh(true).catch(() => undefined);
            }
        }

        window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
    }, [busy]);

    // Persistance des preferences de navigation et de selection.
    useEffect(() => saveState("view", activeView), [activeView]);
    useEffect(() => saveState("selectedFiles", Array.from(selectedFiles)), [selectedFiles]);
    useEffect(() => saveState("selectedFolders", Array.from(selectedFolders)), [selectedFolders]);

    // Tendances : une seule fois par session, on compare aux compteurs de la visite precedente.
    useEffect(() => {
        if (!data || trendsComputed.current) {
            return;
        }

        trendsComputed.current = true;
        const previous = loadState<Counts | null>("counts", null);
        if (previous) {
            setTrends({
                extensions: data.counts.extensions - (previous.extensions || 0),
                folders: data.counts.folders - (previous.folders || 0),
                roots: data.counts.roots - (previous.roots || 0)
            });
        }
        saveState("counts", { extensions: data.counts.extensions, folders: data.counts.folders, roots: data.counts.roots });
    }, [data]);

    const resources = useMemo(() => data ? buildResources(data, t) : { files: [], folders: [] }, [data, t]);

    /*
    Change de vue et persiste le choix.
    @param {string} id Identifiant de la vue.
    */
    function setActiveView(id: string) {
        setActiveViewState(id);
    }

    /*
    Change le mode de theme et l'applique immediatement.
    @param {ThemeMode} mode Mode souhaite (auto/light/dark).
    */
    function setThemeMode(mode: ThemeMode) {
        applyThemeMode(mode);
        setThemeModeState(mode);
    }

    /*
    Definit la couleur d'accent ; le texte de contraste est recalcule automatiquement.
    @param {string} color Nouvelle couleur d'accent.
    */
    function handleAccentColor(color: string) {
        const next = applyAccent(color);
        saveState("accent", next);
        setAccent(next);
    }

    /*
    Definit la couleur du texte sur l'accent (choix manuel de contraste).
    @param {string} text Nouvelle couleur de texte.
    */
    function handleAccentText(text: string) {
        const next = applyAccent(accent.color, text);
        saveState("accent", next);
        setAccent(next);
    }

    /*
    Reinitialise l'accent sur la couleur du systeme et son texte calcule cote serveur.
    */
    function handleAccentReset() {
        clearState("accent");
        applyAccentTheme(data?.appearance?.accent);
        setAccent(currentAccent());
    }

    /*
    Ouvre un chemin de configuration dans l'explorateur Windows via le serveur.
    @param {string} path Chemin a reveler.
    */
    async function handleReveal(path: string) {
        try {
            const result = await revealPath(path);
            if (!result.ok) {
                setToast(t("settings.revealError"));
            }
        } catch {
            setToast(t("settings.revealError"));
        }
    }

    /*
    Lance une action serveur en ajoutant la selection quand le script la supporte.
    Bloque les boutons pendant l'execution pour eviter les doubles envois.
    @param {string} actionName Action API.
    @param {{selectedOnly?:boolean}} options Options venant du bouton.
    */
    const handleAction: ActionRunner = async (actionName, options = {}) => {
        setBusy(true);
        try {
            const payload = options.selectedOnly ? { extensions: Array.from(selectedFiles) } : {};
            const result = await runServerAction(actionName, payload);

            if (Array.isArray(result.preview)) {
                setPreview({ type: actionName, items: result.preview });
            }

            setToast(result.preview
                ? t("toast.actionPreview", { message: result.message, count: result.preview.length })
                : result.message);
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    };

    /*
    Ouvre le selecteur de dossier natif, ajoute le dossier choisi aux racines
    surveillees (s'il n'y est pas deja) et sauvegarde immediatement.
    */
    async function handlePickFolder() {
        setBusy(true);
        try {
            const result = await pickWatchedFolder();
            if (!result.path) {
                return;
            }

            const lines = rootsDraft.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
            if (lines.some((line) => line.toLowerCase() === result.path.toLowerCase())) {
                setToast(t("toast.rootExists"));
                return;
            }

            const nextRoots = [...lines, result.path];
            setRootsDraft(nextRoots.join("\n"));
            await saveWatchedRoots(nextRoots);
            setToast(t("toast.rootsSaved"));
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    /*
    Ouvre le selecteur de programme natif et l'associe aux extensions selectionnees.
    L'override est enregistre ; il devient actif a la prochaine application des extensions.
    */
    async function handleChooseProgram() {
        if (selectedFiles.size === 0) {
            setToast(t("toast.selectExtensions"));
            return;
        }

        setBusy(true);
        try {
            const result = await pickProgram();
            if (!result.path) {
                return;
            }

            await setOpenCommand(Array.from(selectedFiles), result.path);
            setToast(t("toast.programSet"));
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    /*
    Reinitialise le programme d'ouverture des extensions selectionnees sur VS Code.
    */
    async function handleResetProgram() {
        if (selectedFiles.size === 0) {
            setToast(t("toast.selectExtensions"));
            return;
        }

        setBusy(true);
        try {
            await setOpenCommand(Array.from(selectedFiles), null);
            setToast(t("toast.programReset"));
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    /*
    Sauvegarde les racines de dossiers sans lancer de scan immediat.
    */
    async function handleSaveRoots() {
        setBusy(true);
        try {
            await saveWatchedRoots(rootsDraft.split(/\r?\n/));
            setToast(t("toast.rootsSaved"));
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    /*
    Retire une racine surveillee depuis la table, puis persiste immediatement.
    @param {string} pathToRemove Chemin de la racine a supprimer.
    */
    /*
    Vide le journal d'activite apres confirmation, puis rafraichit l'etat.
    */
    async function handleClearJournal() {
        setBusy(true);
        try {
            const result = await clearJournal();
            setToast(result.message || t("journal.cleared"));
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    async function handleRemoveRoot(pathToRemove: string) {
        setBusy(true);
        try {
            const next = rootsDraft
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean)
                .filter((line) => line.toLowerCase() !== pathToRemove.toLowerCase());
            setRootsDraft(next.join("\n"));
            await saveWatchedRoots(next);
            setToast(t("toast.rootsSaved"));
            await refresh(true);
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <Layout activeView={activeView} setActiveView={setActiveView}>
            {data ? renderPage(data) : (
                <div className="page">
                    <PageHeader pretitle={t("common.brand")} title={t("common.brand")} subtitle={t("common.loading")} />
                </div>
            )}

            <PreviewDrawer preview={preview} onClose={() => setPreview(null)} />
            <Toast message={toast} onClose={() => setToast("")} />
        </Layout>
    );

    /*
    Routeur local volontairement simple : associe une vue a une page.
    @param {ServerState} state Etat serveur charge.
    @returns {JSX.Element|null} Page active.
    */
    function renderPage(state: ServerState) {
        const watcher = state.system.find((item) => item.title === "Watcher dossiers");

        if (activeView === "extensions") {
            return <ResourcesPage mode="files" resources={resources.files} selectedIds={selectedFiles} setSelectedIds={setSelectedFiles} onRunAction={handleAction} busy={busy} onChooseProgram={handleChooseProgram} onResetProgram={handleResetProgram} />;
        }

        if (activeView === "folders") {
            return (
                <ResourcesPage
                    mode="folders"
                    resources={resources.folders}
                    selectedIds={selectedFolders}
                    setSelectedIds={setSelectedFolders}
                    onRunAction={handleAction}
                    busy={busy}
                    rootsDraft={rootsDraft}
                    setRootsDraft={setRootsDraft}
                    onSaveRoots={handleSaveRoots}
                    onPickFolder={handlePickFolder}
                    onRemoveRoot={handleRemoveRoot}
                />
            );
        }

        if (activeView === "iconPackages") {
            return <IconPackagesPage />;
        }

        if (activeView === "maintenance") {
            return <MaintenancePage data={state} onRunAction={handleAction} busy={busy} />;
        }

        if (activeView === "journal") {
            return <JournalPage data={state} onRefresh={() => refresh(true)} onClear={handleClearJournal} busy={busy} />;
        }

        if (activeView === "designSystem") {
            return <DesignSystemPage />;
        }

        if (activeView === "settings") {
            return (
                <SettingsPage
                    data={state}
                    themeMode={themeMode}
                    setThemeMode={setThemeMode}
                    accent={accent}
                    onAccentColor={handleAccentColor}
                    onAccentText={handleAccentText}
                    onAccentReset={handleAccentReset}
                    onReveal={handleReveal}
                    busy={busy}
                />
            );
        }

        // Vue par defaut : tableau de bord.
        return <HomePage data={state} watcher={watcher} setActiveView={setActiveView} onRunAction={handleAction} busy={busy} trends={trends} />;
    }
}
