import { useEffect, useMemo, useState } from "react";
import type { ActionRunner } from "./types";
import { fetchState, runServerAction, saveWatchedRoots } from "./lib/api";
import { buildResources } from "./lib/filters";
import { applyAccentTheme } from "./lib/theme";
import { Layout } from "./components/Layout";
import { PreviewDrawer } from "./components/PreviewDrawer";
import { Toast } from "./components/ui/Toast";
import { Page } from "./components/ui/Page";
import { useI18n } from "./i18n/I18nProvider";
import { AboutPage } from "./pages/AboutPage";
import { HomePage } from "./pages/HomePage";
import { IconPackagesPage } from "./pages/IconPackagesPage";
import { JournalPage } from "./pages/JournalPage";
import { MaintenancePage } from "./pages/MaintenancePage";
import { ResourcesPage } from "./pages/ResourcesPage";
import { SettingsPage } from "./pages/SettingsPage";

/*
Application React racine.
Elle orchestre l'etat serveur, la navigation locale et les actions Windows confirmees.
@returns {JSX.Element} Interface IconBridge.
*/
export default function App() {
    const { t } = useI18n();
    const [data, setData] = useState(null);
    const [activeView, setActiveView] = useState("home");
    const [selectedFiles, setSelectedFiles] = useState(new Set());
    const [selectedFolders, setSelectedFolders] = useState(new Set());
    const [preview, setPreview] = useState(null);
    const [toast, setToast] = useState("");
    const [rootsDraft, setRootsDraft] = useState("");

    /*
    Recharge l'etat expose par Node et initialise les selections lisibles.
    Le serveur reste la source de verite pour les scripts et les chemins.
    */
    async function refresh() {
        const nextData = await fetchState();
        applyAccentTheme(nextData.appearance?.accent);
        setData(nextData);
        setRootsDraft((nextData.roots || []).map((root) => root.path).join("\n"));

        setSelectedFiles((previous) => previous.size > 0
            ? previous
            : new Set((nextData.extensions || []).slice(0, 5).map((item) => item.extension)));
        setSelectedFolders((previous) => previous.size > 0
            ? previous
            : new Set((nextData.folders || []).slice(0, 5).map((item) => item.name)));
    }

    useEffect(() => {
        refresh().catch((error) => setToast(error.message));
    }, []);

    const resources = useMemo(() => data ? buildResources(data, t) : { files: [], folders: [] }, [data, t]);

    /*
    Lance une action serveur en ajoutant la selection quand le script la supporte.
    Aucun appel de ce gestionnaire n'est declenche automatiquement au chargement.
    @param {string} actionName Action API.
    @param {{selectedOnly?:boolean}} options Options venant du bouton.
    */
    const handleAction: ActionRunner = async (actionName, options = {}) => {
        try {
            const payload = options.selectedOnly ? { extensions: Array.from(selectedFiles) } : {};
            const result = await runServerAction(actionName, payload);

            if (Array.isArray(result.preview)) {
                setPreview({ type: actionName, items: result.preview });
            }

            setToast(result.preview
                ? t("toast.actionPreview", { message: result.message, count: result.preview.length })
                : result.message);
            await refresh();
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        }
    };

    /*
    Sauvegarde les racines de dossiers sans lancer de scan immediat.
    */
    async function handleSaveRoots() {
        try {
            await saveWatchedRoots(rootsDraft.split(/\r?\n/));
            setToast(t("toast.rootsSaved"));
            await refresh();
        } catch (error) {
            setToast(error instanceof Error ? error.message : String(error));
        }
    }

    return (
        <Layout activeView={activeView} setActiveView={setActiveView}>
            {data ? renderPage() : (
                <Page title={t("common.brand")} subtitle={t("common.loading")} />
            )}

            <PreviewDrawer preview={preview} onClose={() => setPreview(null)} />
            <Toast message={toast} onClose={() => setToast("")} />
        </Layout>
    );

    /*
    Routeur local volontairement simple.
    @returns {JSX.Element|null} Page active.
    */
    function renderPage() {
        const watcher = data.system.find((item) => item.title === "Watcher dossiers");

        if (activeView === "home") {
            return (
                <HomePage
                    data={data}
                    resources={resources}
                    watcher={watcher}
                    setActiveView={setActiveView}
                    onRunAction={handleAction}
                />
            );
        }

        if (activeView === "extensions") {
            return (
                <ResourcesPage
                    mode="files"
                    data={data}
                    resources={resources.files}
                    selectedIds={selectedFiles}
                    setSelectedIds={setSelectedFiles}
                    onRunAction={handleAction}
                />
            );
        }

        if (activeView === "folders") {
            return (
                <ResourcesPage
                    mode="folders"
                    data={data}
                    resources={resources.folders}
                    selectedIds={selectedFolders}
                    setSelectedIds={setSelectedFolders}
                    onRunAction={handleAction}
                />
            );
        }

        if (activeView === "iconPackages") {
            return <IconPackagesPage />;
        }

        if (activeView === "maintenance") {
            return <MaintenancePage data={data} onRunAction={handleAction} />;
        }

        if (activeView === "journal") {
            return <JournalPage data={data} onRefresh={refresh} />;
        }

        if (activeView === "settings") {
            return <SettingsPage data={data} rootsDraft={rootsDraft} setRootsDraft={setRootsDraft} onSaveRoots={handleSaveRoots} onRefresh={refresh} />;
        }

        if (activeView === "about") {
            return <AboutPage data={data} />;
        }

        return null;
    }
}
