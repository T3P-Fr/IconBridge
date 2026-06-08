import { useEffect, useMemo, useState } from "react";
import { fetchState, runServerAction, saveWatchedRoots } from "./lib/api.js";
import { buildResources } from "./lib/filters.js";
import { Icon } from "./lib/icons.jsx";
import { ActionButton } from "./components/ActionButton.jsx";
import { Layout } from "./components/Layout.jsx";
import { PageHeader } from "./components/PageHeader.jsx";
import { PreviewDrawer } from "./components/PreviewDrawer.jsx";
import { ResourceWorkbench } from "./components/ResourceWorkbench.jsx";
import { ActivityList, Metrics, RootsTable, SystemList } from "./components/SystemPanels.jsx";

/**
 * Application React racine.
 * Elle orchestre l'etat serveur, la navigation locale et les actions Windows confirmees.
 * @returns {JSX.Element} Interface IconBridge.
 */
export default function App() {
    const [data, setData] = useState(null);
    const [activeView, setActiveView] = useState("home");
    const [selectedFiles, setSelectedFiles] = useState(new Set());
    const [selectedFolders, setSelectedFolders] = useState(new Set());
    const [preview, setPreview] = useState(null);
    const [toast, setToast] = useState("");
    const [rootsDraft, setRootsDraft] = useState("");

    /**
     * Recharge l'etat expose par Node et initialise les selections lisibles.
     */
    async function refresh() {
        const nextData = await fetchState();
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

    const resources = useMemo(() => data ? buildResources(data) : { files: [], folders: [] }, [data]);

    /**
     * Lance une action serveur en ajoutant la selection quand le script la supporte.
     * @param {string} actionName Action API.
     * @param {{selectedOnly?:boolean}} options Options venant du bouton.
     */
    async function handleAction(actionName, options = {}) {
        try {
            const payload = options.selectedOnly ? { extensions: Array.from(selectedFiles) } : {};
            const result = await runServerAction(actionName, payload);

            if (Array.isArray(result.preview)) {
                setPreview({ type: actionName, items: result.preview });
            }

            setToast(`${result.message}${result.preview ? ` ${result.preview.length} element(s) dans l'apercu.` : ""}`);
            await refresh();
        } catch (error) {
            setToast(error.message);
        }
    }

    /**
     * Sauvegarde les racines de dossiers sans lancer de scan immediat.
     */
    async function handleSaveRoots() {
        try {
            await saveWatchedRoots(rootsDraft.split(/\r?\n/));
            setToast("Racines enregistrees.");
            await refresh();
        } catch (error) {
            setToast(error.message);
        }
    }

    if (!data) {
        return (
            <Layout activeView={activeView} setActiveView={setActiveView}>
                <section className="page page-full">
                    <PageHeader title="IconBridge" subtitle="Chargement de l'interface locale..." />
                </section>
            </Layout>
        );
    }

    const watcher = data.system.find((item) => item.title === "Watcher dossiers");

    return (
        <Layout activeView={activeView} setActiveView={setActiveView}>
            {activeView === "home" ? (
                <HomePage data={data} resources={resources} watcher={watcher} setActiveView={setActiveView} selectedFiles={selectedFiles} setSelectedFiles={setSelectedFiles} onRunAction={handleAction} />
            ) : null}
            {activeView === "extensions" ? (
                <section className="page page-full">
                    <PageHeader title="Extensions" subtitle="Controle les icones de fichiers et garde le ProgID hors de la table principale." pill={`${data.counts.extensions} mappings`} kind="ok" />
                    <ResourceWorkbench title="Extensions" resources={resources.files} selectedIds={selectedFiles} setSelectedIds={setSelectedFiles} onRunAction={handleAction} mode="files" />
                </section>
            ) : null}
            {activeView === "folders" ? (
                <section className="page page-full">
                    <PageHeader title="Dossiers" subtitle="Pilote les icones desktop.ini avec le meme atelier que les fichiers." pill={`${data.counts.folders} noms`} kind="ok" />
                    <ResourceWorkbench title="Dossiers" resources={resources.folders} selectedIds={selectedFolders} setSelectedIds={setSelectedFolders} onRunAction={handleAction} mode="folders" />
                </section>
            ) : null}
            {activeView === "maintenance" ? <MaintenancePage data={data} onRunAction={handleAction} /> : null}
            {activeView === "journal" ? <JournalPage data={data} onRefresh={refresh} /> : null}
            {activeView === "settings" ? <SettingsPage data={data} rootsDraft={rootsDraft} setRootsDraft={setRootsDraft} onSaveRoots={handleSaveRoots} /> : null}
            {activeView === "about" ? <AboutPage data={data} /> : null}

            <PreviewDrawer preview={preview} onClose={() => setPreview(null)} />
            {toast ? <div className="toast" onClick={() => setToast("")}>{toast}</div> : null}
        </Layout>
    );
}

/**
 * Page d'accueil : cockpit et atelier extensions compact.
 */
function HomePage({ data, resources, watcher, setActiveView, selectedFiles, setSelectedFiles, onRunAction }) {
    return (
        <>
            <section className="page page-dashboard">
                <PageHeader title="IconBridge" subtitle="Synchronise les icones de developpement avec Windows Explorer." pill={watcher?.value === "Actif" ? "Agent actif" : "Agent a verifier"} kind={watcher?.kind || "warning"} />
                <Metrics counts={data.counts} />

                <section className="panel">
                    <h2>Etat du systeme</h2>
                    <SystemList items={data.system} />
                </section>

                <section className="quick-actions">
                    <h2>Actions rapides</h2>
                    <div className="action-grid">
                        <ActionButton action="preview-icons" icon="scan" title="Apercu extensions" variant="action-card" onRun={onRunAction} />
                        <ActionButton action="apply-icons" icon="download" title="Appliquer selection" variant="action-card" onRun={onRunAction} selectedOnly />
                        <ActionButton action="preview-folders" icon="eye" title="Apercu dossiers" variant="action-card" onRun={onRunAction} />
                        <ActionButton action="scan-folders" icon="folder" title="Scanner dossiers" variant="action-card" onRun={onRunAction} />
                    </div>
                </section>

                <section className="panel">
                    <div className="panel-header">
                        <h2>Racines surveillees</h2>
                        <button className="link-button" type="button" onClick={() => setActiveView("settings")}>Configurer</button>
                    </div>
                    <RootsTable roots={data.roots} />
                </section>

                <section className="panel">
                    <div className="panel-header">
                        <h2>Activite recente</h2>
                        <button className="link-button" type="button" onClick={() => setActiveView("journal")}>Voir tout le journal</button>
                    </div>
                    <ActivityList items={data.activity} />
                </section>
            </section>

            <aside className="side-workbench">
                <ResourceWorkbench title="Extensions" resources={resources.files} selectedIds={selectedFiles} setSelectedIds={setSelectedFiles} onRunAction={onRunAction} mode="files" compact />
            </aside>
        </>
    );
}

/**
 * Page des operations sensibles.
 */
function MaintenancePage({ data, onRunAction }) {
    const rollback = data.rollback;

    return (
        <section className="page page-full">
            <PageHeader title="Maintenance" subtitle="Regroupe les operations qui touchent Windows Explorer ou l'agent." pill="Mode controle" kind="warning" />

            <section className="panel notice-panel">
                <Icon name="shield" />
                <div>
                    <strong>Flux recommande</strong>
                    <p>Lancer un apercu avant toute operation qui ecrit dans le registre ou dans les desktop.ini.</p>
                </div>
            </section>

            <section className="panel rollback-panel">
                <div>
                    <h2>Rollback</h2>
                    <p>{rollback ? `Derniere sauvegarde : ${new Date(rollback.createdAt).toLocaleString("fr-FR")}` : "Aucune sauvegarde disponible pour l'instant."}</p>
                    <small>{rollback ? `${rollback.reason} - ${rollback.registryCount} extension(s), ${rollback.folderCount} dossier(s)` : "Une sauvegarde est creee automatiquement avant les actions d'ecriture."}</small>
                </div>
                <ActionButton action="restore-latest" icon="restore" title="Restaurer" variant="primary-button" onRun={onRunAction} disabled={!rollback} />
            </section>

            <section className="maintenance-grid">
                <ActionButton action="preview-icons" icon="scan" title="Apercu extensions" detail="Prepare la liste des ProgID sans ecriture registre." variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="apply-icons" icon="download" title="Appliquer extensions" detail="Ecrit les ProgID dedies et garde VS Code en commande d'ouverture." variant="maintenance-card" onRun={onRunAction} selectedOnly />
                <ActionButton action="preview-folders" icon="eye" title="Apercu dossiers" detail="Scanne les racines sans modifier les dossiers." variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="scan-folders" icon="folder" title="Appliquer dossiers" detail="Cree ou met a jour les desktop.ini des dossiers reconnus." variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="repair-cache" icon="refresh" title="Reparer cache Explorer" detail="Force Windows Explorer a relire les icones." variant="maintenance-card" onRun={onRunAction} />
                <ActionButton action="uninstall-agent" icon="restore" title="Desinstaller agent" detail="Retire la tache planifiee du watcher." variant="maintenance-card" onRun={onRunAction} />
            </section>

            <section className="panel">
                <h2>Etat detaille</h2>
                <SystemList items={data.system} />
            </section>
        </section>
    );
}

/**
 * Page journal avec rafraichissement manuel.
 */
function JournalPage({ data, onRefresh }) {
    return (
        <section className="page page-full">
            <PageHeader title="Journal" subtitle="Historique local des actions lancees par IconBridge." pill={`${data.activityLog.length} entrees`} kind="ok" />
            <section className="panel fill-panel">
                <div className="panel-header">
                    <h2>Activite</h2>
                    <button className="secondary-button" type="button" onClick={onRefresh}><Icon name="refresh" />Rafraichir</button>
                </div>
                <ActivityList items={data.activityLog} full />
            </section>
        </section>
    );
}

/**
 * Page parametres pour modifier les racines et voir les fichiers sources.
 */
function SettingsPage({ data, rootsDraft, setRootsDraft, onSaveRoots }) {
    return (
        <section className="page page-full">
            <PageHeader title="Parametres" subtitle="Chemins sources, racines surveillees et fichiers de configuration." pill="Local" kind="ok" />
            <section className="split-layout settings-layout">
                <div className="panel">
                    <div className="panel-header">
                        <h2>Racines surveillees</h2>
                        <button className="primary-button" type="button" onClick={onSaveRoots}><Icon name="save" />Enregistrer</button>
                    </div>
                    <textarea className="roots-editor" value={rootsDraft} onChange={(event) => setRootsDraft(event.target.value)} />
                </div>
                <div className="panel">
                    <h2>Fichiers</h2>
                    <div className="path-list">
                        {Object.entries(data.configPaths).map(([label, value]) => (
                            <div className="path-item" key={label}>
                                <span>{label}</span>
                                <code>{value}</code>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </section>
    );
}

/**
 * Page de contexte produit.
 */
function AboutPage({ data }) {
    return (
        <section className="page page-full">
            <PageHeader title="A propos" subtitle="IconBridge relie les icones de developpement a Windows Explorer." pill="v0.1.0" kind="ok" />
            <section className="panel about-panel">
                <p>Le serveur local orchestre les scripts existants, cree les rollbacks et laisse React uniquement gerer l'interface.</p>
                <p>Racine projet : <code>{data.projectRoot}</code></p>
            </section>
        </section>
    );
}
