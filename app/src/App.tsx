import { useEffect, useMemo, useState } from "react";
import type { ActionRunner, PreviewModel, ServerState, ThemeMode } from "./types";
import { fetchState, runServerAction, saveWatchedRoots } from "./lib/api";
import { buildResources } from "./lib/filters";
import { applyAccentTheme, applyThemeMode, readThemeMode } from "./lib/theme";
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
import { SettingsPage } from "./pages/SettingsPage";
import { AboutPage } from "./pages/AboutPage";

/*
Application React racine.
Elle orchestre l'etat serveur, la navigation locale, le theme et les actions Windows
confirmees. Le serveur reste la source de verite : React ne fait que lire et declencher.
@returns {JSX.Element} Interface IconBridge.
*/
export default function App() {
    const { t } = useI18n();
    const [data, setData] = useState<ServerState | null>(null);
    const [activeView, setActiveView] = useState("home");
    const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
    const [selectedFolders, setSelectedFolders] = useState<Set<string>>(new Set());
    const [preview, setPreview] = useState<PreviewModel | null>(null);
    const [toast, setToast] = useState("");
    const [rootsDraft, setRootsDraft] = useState("");
    const [busy, setBusy] = useState(false);
    const [themeMode, setThemeModeState] = useState<ThemeMode>(readThemeMode);

    /*
    Recharge l'etat expose par Node et initialise les selections lisibles.
    @param {boolean} quiet Si vrai, ne reinitialise pas les selections deja faites.
    */
    async function refresh(quiet = false) {
        const nextData = await fetchState();
        applyAccentTheme(nextData.appearance?.accent);
        setData(nextData);
        setRootsDraft((nextData.roots || []).map((root) => root.path).join("\n"));

        if (!quiet) {
            setSelectedFiles((previous) => previous.size > 0 ? previous : new Set((nextData.extensions || []).slice(0, 5).map((item) => item.extension)));
            setSelectedFolders((previous) => previous.size > 0 ? previous : new Set((nextData.folders || []).slice(0, 5).map((item) => item.name)));
        }
    }

    // Chargement initial : applique le theme memorise puis lit l'etat serveur.
    useEffect(() => {
        applyThemeMode(readThemeMode());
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

    const resources = useMemo(() => data ? buildResources(data, t) : { files: [], folders: [] }, [data, t]);

    /*
    Change le mode de theme et l'applique immediatement.
    @param {ThemeMode} mode Mode souhaite (auto/light/dark).
    */
    function setThemeMode(mode: ThemeMode) {
        applyThemeMode(mode);
        setThemeModeState(mode);
    }

    /*
    Lance une action serveur en ajoutant la selection quand le script la supporte.
    Affiche un apercu et/ou un toast, puis rafraichit l'etat. Bloque les boutons pendant
    l'execution pour eviter les doubles envois.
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

        if (activeView === "home") {
            return <HomePage data={state} watcher={watcher} setActiveView={setActiveView} onRunAction={handleAction} busy={busy} />;
        }

        if (activeView === "extensions") {
            return <ResourcesPage mode="files" resources={resources.files} selectedIds={selectedFiles} setSelectedIds={setSelectedFiles} onRunAction={handleAction} busy={busy} />;
        }

        if (activeView === "folders") {
            return <ResourcesPage mode="folders" resources={resources.folders} selectedIds={selectedFolders} setSelectedIds={setSelectedFolders} onRunAction={handleAction} busy={busy} />;
        }

        if (activeView === "iconPackages") {
            return <IconPackagesPage />;
        }

        if (activeView === "maintenance") {
            return <MaintenancePage data={state} onRunAction={handleAction} busy={busy} />;
        }

        if (activeView === "journal") {
            return <JournalPage data={state} onRefresh={() => refresh(true)} busy={busy} />;
        }

        if (activeView === "settings") {
            return <SettingsPage data={state} rootsDraft={rootsDraft} setRootsDraft={setRootsDraft} onSaveRoots={handleSaveRoots} onRefresh={() => refresh(true)} themeMode={themeMode} setThemeMode={setThemeMode} busy={busy} />;
        }

        if (activeView === "about") {
            return <AboutPage data={state} />;
        }

        return null;
    }
}
