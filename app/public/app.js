/*
 * IconBridge - interface locale sans framework.
 * Ce fichier joue trois roles :
 * 1. conserver l'etat front minimal ;
 * 2. rendre les pages de l'application ;
 * 3. appeler les endpoints locaux exposes par app/server.mjs.
 */

const state = {
    // Donnees fraiches exposees par /api/state.
    data: null,

    // Vue active dans la sidebar. Les cinq pages produit vivent ici.
    activeView: "home",

    // Selection persistante entre les changements de page et les refresh API.
    selectedExtensions: new Set(),

    // Filtres locaux : ils n'ont pas besoin de round-trip serveur.
    extensionQuery: "",
    extensionCategory: "development",
    folderQuery: "",

    // Dernier apercu structure retourne par le serveur.
    lastPreview: null
};

/*
 * Pictogrammes inline. On garde cette petite banque SVG pour eviter une dependance
 * front tant que l'app n'est pas encore migree vers Tauri/React.
 */
const iconPaths = {
    home: "M3 11l9-8 9 8 M5 10v10h14V10 M9 20v-6h6v6",
    code: "M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16",
    folder: "M3 7h7l2 2h9v10H3z",
    wrench: "M14 7a5 5 0 0 0 6 6l-7 7-4-4 7-7a5 5 0 0 0-6-6",
    file: "M6 3h9l5 5v13H6z M15 3v6h5 M9 13h6 M9 17h6",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 12h2 M18 12h2 M12 4v2 M12 18v2 M6.5 6.5l1.4 1.4 M16.1 16.1l1.4 1.4 M17.5 6.5l-1.4 1.4 M7.9 16.1l-1.4 1.4",
    info: "M12 17v-6 M12 7h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    alert: "M12 3l10 18H2z M12 9v5 M12 17h.01",
    restore: "M3 12a9 9 0 1 0 3-6.7 M3 4v7h7",
    download: "M12 3v12 M7 10l5 5 5-5 M5 21h14",
    scan: "M4 7V4h3 M17 4h3v3 M20 17v3h-3 M7 20H4v-3 M8 12h8 M12 8v8",
    refresh: "M21 12a9 9 0 0 1-15.4 6.4 M3 12A9 9 0 0 1 18.4 5.6 M18 2v4h-4 M6 22v-4h4",
    filter: "M4 5h16l-6 7v6l-4 2v-8z",
    more: "M12 6h.01 M12 12h.01 M12 18h.01",
    check: "M20 6L9 17l-5-5",
    plus: "M12 5v14 M5 12h14",
    save: "M5 3h12l2 2v16H5z M8 3v6h8 M8 21v-7h8",
    shield: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"
};

/*
 * Categories de filtrage visibles dans le panneau Extensions.
 * Certaines categories sont vides aujourd'hui parce que le mapping actif a ete
 * volontairement reduit au perimetre programmation ; elles preparent le retour
 * controle de familles Bureautique/Artistique sans remettre ces extensions en vrac.
 */
const extensionCategories = [
    { id: "all", label: "Tous" },
    { id: "development", label: "Développement" },
    { id: "office", label: "Bureautique" },
    { id: "artistic", label: "Artistique" },
    { id: "folders", label: "Dossiers" },
    { id: "conflicts", label: "Conflits" },
    { id: "selected", label: "Sélection" }
];

const officeExtensions = new Set([".csv", ".doc", ".docx", ".dot", ".dotx", ".ods", ".odt", ".pdf", ".potx", ".pps", ".ppt", ".pptx", ".rtf", ".xls", ".xlsx"]);
const artisticExtensions = new Set([".ai", ".ase", ".aseprite", ".blend", ".fig", ".gif", ".ico", ".jpeg", ".jpg", ".kra", ".png", ".psb", ".psd", ".sketch", ".svg", ".tga", ".webp", ".xcf"]);

/**
 * Point d'entree de l'interface.
 * @returns {Promise<void>} Termine lorsque la premiere vue est affichee.
 */
async function init() {
    bindNavigation();
    await refreshState();
}

/**
 * Recharge l'etat serveur puis redessine la vue active.
 * @returns {Promise<void>} Termine quand le DOM est synchronise avec les donnees.
 */
async function refreshState() {
    const response = await fetch("/api/state");
    const previousSelection = state.selectedExtensions;
    state.data = await response.json();

    /*
     * On selectionne quelques extensions au premier lancement pour rendre le bouton
     * "Appliquer la selection" immediatement comprehensible.
     */
    state.selectedExtensions = previousSelection.size > 0
        ? previousSelection
        : new Set(state.data.extensions.slice(0, 5).map((item) => item.extension));

    renderActiveView();
}

/**
 * Branche la sidebar une seule fois.
 * @returns {void}
 */
function bindNavigation() {
    document.querySelectorAll("[data-view]").forEach((button) => {
        button.addEventListener("click", () => {
            state.activeView = button.dataset.view;
            renderActiveView();
        });
    });
}

/**
 * Met a jour l'etat visuel de la sidebar.
 * @returns {void}
 */
function syncNavigation() {
    document.querySelectorAll("[data-view]").forEach((item) => {
        item.classList.toggle("active", item.dataset.view === state.activeView);
    });
}

/**
 * Redessine la vue courante dans #viewHost.
 * @returns {void}
 */
function renderActiveView() {
    syncNavigation();

    const host = document.getElementById("viewHost");
    const renderers = {
        home: renderHomePage,
        extensions: renderExtensionsPage,
        folders: renderFoldersPage,
        maintenance: renderMaintenancePage,
        journal: renderJournalPage,
        settings: renderSettingsPage,
        about: renderAboutPage
    };

    host.innerHTML = (renderers[state.activeView] || renderHomePage)() + renderPreviewDrawer();
    renderIcons();
    bindViewEvents();
}

/**
 * Remplace les marqueurs data-icon par leurs SVG.
 * @returns {void}
 */
function renderIcons() {
    document.querySelectorAll("[data-icon]").forEach((container) => {
        const key = container.getAttribute("data-icon");
        const path = iconPaths[key] || iconPaths.info;
        container.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"></path></svg>`;
    });
}

/**
 * Branche les controles presents dans la vue fraichement rendue.
 * @returns {void}
 */
function bindViewEvents() {
    // Toutes les actions PowerShell passent par le meme canal controle.
    document.querySelectorAll("[data-action]").forEach((button) => {
        button.addEventListener("click", () => runAction(button.dataset.action, button));
    });

    // Les liens internes reutilisent le mini-routeur au lieu de dupliquer du HTML.
    document.querySelectorAll("[data-view-jump]").forEach((button) => {
        button.addEventListener("click", () => {
            state.activeView = button.dataset.viewJump;
            renderActiveView();
        });
    });

    bindExtensionControls();
    bindFolderControls();
    bindSettingsControls();
}

/**
 * Construit le cockpit Accueil : vision globale, etat et raccourcis.
 * @returns {string} HTML de la page Accueil.
 */
function renderHomePage() {
    const watcher = state.data.system.find((item) => item.title === "Watcher dossiers");
    const agentLabel = watcher?.value === "Actif" ? "Agent actif" : "Agent a verifier";

    return `
        <section class="page page-dashboard">
            ${renderPageHeader("IconBridge", "Synchronise les icones de developpement avec Windows Explorer.", agentLabel, watcher?.kind || "warning")}
            ${renderMetrics()}

            <section class="panel">
                <h2>Etat du systeme</h2>
                <div class="system-list">${state.data.system.map(renderSystemRow).join("")}</div>
            </section>

            <section class="quick-actions">
                <h2>Actions rapides</h2>
                <div class="action-grid">
                    ${renderActionCard("preview-icons", "scan", "Apercu", "extensions")}
                    ${renderActionCard("apply-icons", "download", "Appliquer", "les icones")}
                    ${renderActionCard("preview-folders", "eye", "Apercu", "dossiers")}
                    ${renderActionCard("scan-folders", "folder", "Scanner", "les dossiers")}
                </div>
            </section>

            <section class="panel">
                <h2>Racines surveillees</h2>
                ${renderRootsTable()}
            </section>

            <section class="panel">
                <div class="panel-header">
                    <h2>Activite recente</h2>
                    <button class="link-button" data-view-jump="journal" type="button">Voir tout le journal</button>
                </div>
                <div class="activity-list">${renderActivityRows(state.data.activity)}</div>
            </section>
        </section>

        <aside class="side-workbench">
            ${renderExtensionWorkbench("compact")}
        </aside>
    `;
}

/**
 * Page Extensions : selection, recherche, apercu et application selective.
 * @returns {string} HTML de la page Extensions.
 */
function renderExtensionsPage() {
    return `
        <section class="page page-full">
            ${renderPageHeader("Extensions", "Controle les ProgID dedies et les icones de fichiers de programmation.", "54 mappings", "ok")}
            ${renderExtensionWorkbench("wide")}
        </section>
    `;
}

/**
 * Page Dossiers : racines, watcher et catalogue des noms reconnus.
 * @returns {string} HTML de la page Dossiers.
 */
function renderFoldersPage() {
    const folders = getFilteredFolders();

    return `
        <section class="page page-full">
            ${renderPageHeader("Dossiers", "Pilote les icones desktop.ini pour les dossiers de developpement.", `${state.data.counts.folders} noms`, "ok")}

            <section class="split-layout">
                <div class="panel">
                    <div class="panel-header">
                        <h2>Racines surveillees</h2>
                        <button class="secondary-button" data-view-jump="settings" type="button"><span data-icon="settings"></span>Configurer</button>
                    </div>
                    ${renderRootsTable()}
                </div>

                <div class="panel">
                    <div class="panel-header">
                        <h2>Actions dossiers</h2>
                    </div>
                    <div class="stack-actions">
                        ${renderInlineAction("preview-folders", "eye", "Apercu sans ecriture", "Verifie ce qui serait prepare par les scripts.")}
                        ${renderInlineAction("scan-folders", "folder", "Scanner les racines", "Applique les desktop.ini aux dossiers reconnus.")}
                        ${renderInlineAction("install-agent", "shield", "Installer l'agent", "Relance la tache planifiee du watcher.")}
                    </div>
                </div>
            </section>

            <section class="panel fill-panel">
                <div class="panel-header">
                    <h2>Noms de dossiers reconnus</h2>
                    <input class="panel-search" id="folderSearch" type="search" value="${escapeHtml(state.folderQuery)}" placeholder="Filtrer un nom de dossier..." />
                </div>
                <div class="folder-grid scroll-area">
                    ${folders.map(renderFolderTile).join("")}
                </div>
            </section>
        </section>
    `;
}

/**
 * Page Maintenance : operations sensibles, previews et etat systeme.
 * @returns {string} HTML de la page Maintenance.
 */
function renderMaintenancePage() {
    const rollback = state.data.rollback;

    return `
        <section class="page page-full">
            ${renderPageHeader("Maintenance", "Regroupe les operations qui touchent Windows Explorer ou l'agent.", "Mode controle", "warning")}

            <section class="panel notice-panel">
                <span data-icon="shield"></span>
                <div>
                    <strong>Flux recommande</strong>
                    <p>Lancer un apercu avant toute operation qui ecrit dans le registre ou dans les desktop.ini.</p>
                </div>
            </section>

            <section class="panel rollback-panel">
                <div>
                    <h2>Rollback</h2>
                    <p>${rollback ? `Derniere sauvegarde : ${escapeHtml(new Date(rollback.createdAt).toLocaleString("fr-FR"))}` : "Aucune sauvegarde disponible pour l'instant."}</p>
                    <small>${rollback ? `${escapeHtml(rollback.reason)} - ${rollback.registryCount} extension(s), ${rollback.folderCount} dossier(s)` : "Une sauvegarde est creee automatiquement avant les actions d'ecriture."}</small>
                </div>
                <button class="primary-button" data-action="restore-latest" type="button" ${rollback ? "" : "disabled"}><span data-icon="restore"></span>Restaurer</button>
            </section>

            <section class="maintenance-grid">
                ${renderMaintenanceCard("preview-icons", "scan", "Apercu extensions", "Prepare la liste des ProgID sans ecriture registre.")}
                ${renderMaintenanceCard("apply-icons", "download", "Appliquer extensions", "Ecrit les ProgID dedies et garde VS Code en commande d'ouverture.")}
                ${renderMaintenanceCard("preview-folders", "eye", "Apercu dossiers", "Scanne les racines sans modifier les dossiers.")}
                ${renderMaintenanceCard("scan-folders", "folder", "Appliquer dossiers", "Cree ou met a jour les desktop.ini des dossiers reconnus.")}
                ${renderMaintenanceCard("repair-cache", "refresh", "Reparer cache Explorer", "Force Windows Explorer a relire les icones.")}
                ${renderMaintenanceCard("uninstall-agent", "restore", "Desinstaller agent", "Retire la tache planifiee du watcher.")}
            </section>

            <section class="panel">
                <h2>Etat detaille</h2>
                <div class="system-list">${state.data.system.map(renderSystemRow).join("")}</div>
            </section>
        </section>
    `;
}

/**
 * Rend le dernier apercu parse dans un panneau flottant non bloquant.
 * @returns {string} HTML du panneau d'apercu.
 */
function renderPreviewDrawer() {
    if (!state.lastPreview || !state.lastPreview.items?.length) {
        return "";
    }

    const title = state.lastPreview.type === "preview-folders" ? "Apercu dossiers" : "Apercu extensions";
    const rows = state.lastPreview.items.map((item) => {
        if (item.type === "folder") {
            return `
                <div class="preview-row">
                    <span data-icon="folder"></span>
                    <span><strong>${escapeHtml(item.path)}</strong><small>${escapeHtml(item.iconPath)}</small></span>
                    <em>${escapeHtml(item.action)}</em>
                </div>
            `;
        }

        return `
            <div class="preview-row">
                <span data-icon="code"></span>
                <span><strong>${escapeHtml(item.extension)} -> ${escapeHtml(item.progId || "ProgID a creer")}</strong><small>${escapeHtml(item.iconPath || "Icone a verifier")}</small></span>
                <em>${escapeHtml(item.status)}</em>
            </div>
        `;
    }).join("");

    return `
        <aside class="preview-drawer">
            <div class="panel-header">
                <h2>${title}</h2>
                <button class="icon-button" id="closePreviewButton" title="Fermer l'apercu" type="button"><span data-icon="more"></span></button>
            </div>
            <div class="preview-list">${rows}</div>
        </aside>
    `;
}

/**
 * Page Journal : historique complet des actions connues par le serveur local.
 * @returns {string} HTML de la page Journal.
 */
function renderJournalPage() {
    const log = state.data.activityLog.length > 0 ? state.data.activityLog : state.data.activity;

    return `
        <section class="page page-full">
            ${renderPageHeader("Journal", "Suit les actions lancees depuis l'interface locale.", `${log.length} entree(s)`, "ok")}

            <section class="panel fill-panel">
                <div class="panel-header">
                    <h2>Historique</h2>
                    <button class="secondary-button" id="refreshJournalButton" type="button"><span data-icon="refresh"></span>Rafraichir</button>
                </div>
                <div class="journal-list scroll-area">
                    ${log.map(renderJournalRow).join("")}
                </div>
            </section>
        </section>
    `;
}

/**
 * Page Parametres : chemins projet et racines surveillees editables.
 * @returns {string} HTML de la page Parametres.
 */
function renderSettingsPage() {
    const rootsText = state.data.roots.map((root) => root.path).join("\n");

    return `
        <section class="page page-full">
            ${renderPageHeader("Parametres", "Configure les racines et verifie les fichiers source d'IconBridge.", "Local", "ok")}

            <section class="split-layout settings-layout">
                <div class="panel">
                    <div class="panel-header">
                        <h2>Racines surveillees</h2>
                        <button class="primary-button" id="saveRootsButton" type="button"><span data-icon="save"></span>Enregistrer</button>
                    </div>
                    <textarea class="roots-editor" id="rootsEditor" spellcheck="false">${escapeHtml(rootsText)}</textarea>
                </div>

                <div class="panel">
                    <h2>Fichiers utilises</h2>
                    <div class="path-list">
                        ${renderPathItem("Mapping", state.data.configPaths.mapping)}
                        ${renderPathItem("Extensions", state.data.configPaths.extensions)}
                        ${renderPathItem("Dossiers", state.data.configPaths.folders)}
                        ${renderPathItem("Racines", state.data.configPaths.roots)}
                        ${renderPathItem("Journal", state.data.configPaths.log)}
                    </div>
                </div>
            </section>

            <section class="panel notice-panel">
                <span data-icon="info"></span>
                <div>
                    <strong>Politique de securite</strong>
                    <p>IconBridge ne modifie jamais la cle Applications\\Code.exe\\DefaultIcon. Les extensions passent par des ProgID dedies.</p>
                </div>
            </section>
        </section>
    `;
}

/**
 * Page A propos : recap utile pour ne pas perdre le cap produit.
 * @returns {string} HTML de la page A propos.
 */
function renderAboutPage() {
    return `
        <section class="page page-full">
            ${renderPageHeader("A propos", "IconBridge rapproche les themes d'IDE et Windows Explorer.", "Prototype local", "ok")}
            <section class="panel about-panel">
                <h2>Vision</h2>
                <p>Construire une app Windows sobre qui applique les icones de developpement sans casser les associations utilisateur.</p>
                <p>La prochaine grande marche sera le packaging natif, probablement avec Tauri.</p>
            </section>
        </section>
    `;
}

/**
 * Rend l'en-tete standard de page.
 * @param {string} title Titre principal.
 * @param {string} subtitle Sous-titre operationnel.
 * @param {string} badge Texte du badge d'etat.
 * @param {string} kind Type visuel du badge.
 * @returns {string} HTML de l'en-tete.
 */
function renderPageHeader(title, subtitle, badge, kind) {
    return `
        <header class="hero">
            <div>
                <h1>${escapeHtml(title)}</h1>
                <p>${escapeHtml(subtitle)}</p>
            </div>
            <span class="agent-pill"><span class="status-dot ${kind}"></span><span>${escapeHtml(badge)}</span></span>
        </header>
    `;
}

/**
 * Rend les trois compteurs principaux du cockpit.
 * @returns {string} HTML des compteurs.
 */
function renderMetrics() {
    const metrics = [
        ["code", state.data.counts.extensions, "extensions"],
        ["folder", state.data.counts.folders, "dossiers"],
        ["eye", state.data.counts.roots, "racines surveillees"]
    ];

    return `<div class="metric-row">${metrics.map(([icon, value, label]) => `
        <div class="metric"><span data-icon="${icon}"></span><strong>${value}</strong><span>${label}</span></div>
    `).join("")}</div>`;
}

/**
 * Rend une ligne d'etat systeme.
 * @param {{icon:string,title:string,value:string,detail:string,kind:string}} item Etat serveur.
 * @returns {string} HTML de ligne.
 */
function renderSystemRow(item) {
    return `
        <div class="system-row">
            <span data-icon="${item.icon}"></span>
            <span>${escapeHtml(item.title)}</span>
            <span class="state-badge ${item.kind}"><span class="status-dot ${item.kind}"></span>${escapeHtml(item.value)}</span>
            <span class="status-detail">${escapeHtml(item.detail)}</span>
        </div>
    `;
}

/**
 * Rend la table des racines surveillees.
 * @returns {string} HTML de table.
 */
function renderRootsTable() {
    return `
        <div class="table compact-table">
            <div class="table-row header"><span>Chemin</span><span>Dossiers reconnus</span><span>Derniere activite</span><span>Statut</span></div>
            ${state.data.roots.map((root) => `
                <div class="table-row">
                    <span>${escapeHtml(root.path)}</span>
                    <span>${root.folders}</span>
                    <span>${escapeHtml(root.activity)}</span>
                    <span class="state-badge ${root.state === "Actif" ? "ok" : "warning"}"><span class="status-dot ${root.state === "Actif" ? "ok" : "warning"}"></span>${escapeHtml(root.state)}</span>
                </div>
            `).join("")}
        </div>
    `;
}

/**
 * Rend les lignes d'activite courte.
 * @param {Array<{kind:string,message:string,time:string,detail?:string}>} items Entrees d'activite.
 * @returns {string} HTML des lignes.
 */
function renderActivityRows(items) {
    return items.map((item) => `
        <div class="activity-row">
            <span data-icon="${item.kind}"></span>
            <span>${escapeHtml(item.message)}${item.detail ? `<br /><span class="status-detail">${escapeHtml(item.detail)}</span>` : ""}</span>
            <span>${escapeHtml(item.time)}</span>
        </div>
    `).join("");
}

/**
 * Rend le panneau de travail extensions, partage entre Accueil et page dediee.
 * @param {"compact"|"wide"} mode Densite visuelle souhaitee.
 * @returns {string} HTML du panneau extensions.
 */
function renderExtensionWorkbench(mode) {
    const extensions = getFilteredExtensions();
    const isFolderCategory = state.extensionCategory === "folders";
    const folderItems = getFilteredFoldersForQuery(state.extensionQuery);
    const categoryLabel = extensionCategories.find((category) => category.id === state.extensionCategory)?.label || "Tous";

    return `
        <section class="right-panel ${mode === "wide" ? "wide-panel" : ""}">
            <div class="panel-header large">
                <h2>Extensions</h2>
            </div>
            <div class="toolbar">
                <input id="extensionSearch" type="search" value="${escapeHtml(state.extensionQuery)}" placeholder="Rechercher une extension..." />
                <button class="icon-button" title="Filtrer" type="button"><span data-icon="filter"></span></button>
                <button class="icon-button" title="Options" type="button"><span data-icon="more"></span></button>
            </div>
            <div class="category-strip">
                ${extensionCategories.map(renderCategoryButton).join("")}
            </div>
            <div class="right-footer">
                <span id="selectionCount">${isFolderCategory ? `${folderItems.length} dossier${folderItems.length > 1 ? "s" : ""} - ${categoryLabel}` : `${state.selectedExtensions.size} selectionnee${state.selectedExtensions.size > 1 ? "s" : ""} sur ${state.data.extensions.length}`}</span>
                <button class="secondary-button" data-action="${isFolderCategory ? "preview-folders" : "preview-icons"}" ${isFolderCategory ? "" : "data-selected-only=\"true\""} type="button"><span data-icon="scan"></span>Apercu</button>
                <button class="primary-button" data-action="${isFolderCategory ? "scan-folders" : "apply-icons"}" ${isFolderCategory ? "" : "data-selected-only=\"true\""} type="button"><span data-icon="check"></span>${isFolderCategory ? "Scanner" : "Appliquer"}</button>
                <button class="secondary-button" id="exportButton" type="button"><span data-icon="download"></span>Exporter</button>
            </div>
            <div class="extensions-table">
                ${isFolderCategory ? renderFolderCategoryTable(folderItems) : renderExtensionCategoryTable(extensions)}
            </div>
        </section>
    `;
}

/**
 * Rend un bouton de categorie avec son compteur.
 * @param {{id:string,label:string}} category Categorie affichable.
 * @returns {string} HTML du bouton.
 */
function renderCategoryButton(category) {
    return `
        <button class="category-pill ${state.extensionCategory === category.id ? "active" : ""}" data-extension-category="${category.id}" type="button">
            <span>${escapeHtml(category.label)}</span>
            <strong>${getCategoryCount(category.id)}</strong>
        </button>
    `;
}

/**
 * Rend la table standard des extensions.
 * @param {object[]} extensions Extensions visibles.
 * @returns {string} HTML de la table.
 */
function renderExtensionCategoryTable(extensions) {
    if (extensions.length === 0) {
        return renderEmptyRow("Aucune extension dans cette categorie pour le mapping actif.");
    }

    return `
        <div class="extension-row header">
            <span class="check-cell"><input id="toggleAll" type="checkbox" ${extensions.every((item) => state.selectedExtensions.has(item.extension)) ? "checked" : ""} /></span>
            <span>Extension</span>
            <span>Icone</span>
            <span>ProgID</span>
            <span>Statut</span>
        </div>
        ${extensions.map(renderExtensionRow).join("")}
    `;
}

/**
 * Rend le mode Dossiers dans le panneau de filtrage.
 * @param {Array<{name:string,iconUrl:string}>} folders Dossiers visibles.
 * @returns {string} HTML de la table.
 */
function renderFolderCategoryTable(folders) {
    if (folders.length === 0) {
        return renderEmptyRow("Aucun dossier ne correspond a la recherche.");
    }

    return `
        <div class="extension-row folder-row header">
            <span></span>
            <span>Dossier</span>
            <span>Icone</span>
            <span>Categorie</span>
            <span>Statut</span>
        </div>
        ${folders.map((folder) => `
            <div class="extension-row folder-row">
                <span></span>
                <span class="extension-name"><strong>${escapeHtml(folder.name)}</strong><span>Nom de dossier reconnu</span></span>
                <span><img class="icon-preview" src="${folder.iconUrl}" alt="" /></span>
                <span>Dossier</span>
                <span class="state-badge ok"><span class="status-dot ok"></span>OK<br /><span class="status-detail">desktop.ini</span></span>
            </div>
        `).join("")}
    `;
}

/**
 * Rend une ligne vide propre pour les categories sans donnees.
 * @param {string} message Message utilisateur.
 * @returns {string} HTML de l'etat vide.
 */
function renderEmptyRow(message) {
    return `<div class="empty-row"><span data-icon="filter"></span><strong>${escapeHtml(message)}</strong></div>`;
}

/**
 * Rend une ligne extension.
 * @param {object} item Extension enrichie par le serveur.
 * @returns {string} HTML de ligne.
 */
function renderExtensionRow(item) {
    return `
        <div class="extension-row">
            <span class="check-cell"><input data-extension="${item.extension}" type="checkbox" ${state.selectedExtensions.has(item.extension) ? "checked" : ""} /></span>
            <span class="extension-name"><strong>${escapeHtml(item.extension)}</strong><span>${escapeHtml(item.label)}</span></span>
            <span><img class="icon-preview" src="${item.iconUrl}" alt="" /></span>
            <span>${escapeHtml(item.progId)}</span>
            <span class="state-badge ${item.statusKind}"><span class="status-dot ${item.statusKind}"></span><span>${escapeHtml(item.status)}<br /><span class="status-detail">${escapeHtml(item.detail)}</span></span></span>
        </div>
    `;
}

/**
 * Rend une tuile de dossier reconnu.
 * @param {{name:string,iconUrl:string}} folder Dossier issu de la config.
 * @returns {string} HTML de tuile.
 */
function renderFolderTile(folder) {
    return `
        <div class="folder-tile">
            <img src="${folder.iconUrl}" alt="" />
            <strong>${escapeHtml(folder.name)}</strong>
        </div>
    `;
}

/**
 * Rend une carte action compacte pour le dashboard.
 * @param {string} action Action API.
 * @param {string} icon Icone.
 * @param {string} lineOne Premiere ligne.
 * @param {string} lineTwo Deuxieme ligne.
 * @returns {string} HTML de bouton.
 */
function renderActionCard(action, icon, lineOne, lineTwo) {
    return `
        <button class="action-card" data-action="${action}" type="button">
            <span data-icon="${icon}"></span>
            <strong>${escapeHtml(lineOne)}<br />${escapeHtml(lineTwo)}</strong>
        </button>
    `;
}

/**
 * Rend une action horizontale avec description.
 * @param {string} action Action API.
 * @param {string} icon Icone.
 * @param {string} title Titre.
 * @param {string} detail Detail.
 * @returns {string} HTML de bouton.
 */
function renderInlineAction(action, icon, title, detail) {
    return `
        <button class="inline-action" data-action="${action}" type="button">
            <span data-icon="${icon}"></span>
            <span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></span>
        </button>
    `;
}

/**
 * Rend une carte maintenance.
 * @param {string} action Action API.
 * @param {string} icon Icone.
 * @param {string} title Titre.
 * @param {string} detail Detail.
 * @returns {string} HTML de carte.
 */
function renderMaintenanceCard(action, icon, title, detail) {
    return `
        <button class="maintenance-card" data-action="${action}" type="button">
            <span data-icon="${icon}"></span>
            <strong>${escapeHtml(title)}</strong>
            <small>${escapeHtml(detail)}</small>
        </button>
    `;
}

/**
 * Rend une ligne du journal complet.
 * @param {{kind:string,message:string,time:string,detail?:string,createdAt?:string}} item Entree journal.
 * @returns {string} HTML de ligne.
 */
function renderJournalRow(item) {
    return `
        <div class="journal-row">
            <span data-icon="${item.kind}"></span>
            <span>
                <strong>${escapeHtml(item.message)}</strong>
                ${item.detail ? `<small>${escapeHtml(item.detail)}</small>` : ""}
            </span>
            <time>${escapeHtml(item.createdAt ? new Date(item.createdAt).toLocaleString("fr-FR") : item.time)}</time>
        </div>
    `;
}

/**
 * Rend un chemin technique dans Parametres.
 * @param {string} label Libelle.
 * @param {string} value Chemin.
 * @returns {string} HTML de ligne.
 */
function renderPathItem(label, value) {
    return `
        <div class="path-item">
            <span>${escapeHtml(label)}</span>
            <code>${escapeHtml(value)}</code>
        </div>
    `;
}

/**
 * Filtre les extensions selon la recherche courante.
 * @returns {object[]} Extensions visibles.
 */
function getFilteredExtensions() {
    const query = state.extensionQuery.trim().toLowerCase();
    return state.data.extensions.filter((item) => {
        return matchesExtensionCategory(item)
            && (item.extension.toLowerCase().includes(query)
            || item.label.toLowerCase().includes(query)
            || item.progId.toLowerCase().includes(query));
    });
}

/**
 * Indique si une extension appartient a la categorie active.
 * @param {object} item Extension enrichie par le serveur.
 * @returns {boolean} Vrai si l'extension doit etre visible.
 */
function matchesExtensionCategory(item) {
    if (state.extensionCategory === "all") {
        return true;
    }

    if (state.extensionCategory === "development") {
        return getExtensionFamily(item.extension) === "development";
    }

    if (state.extensionCategory === "office") {
        return getExtensionFamily(item.extension) === "office";
    }

    if (state.extensionCategory === "artistic") {
        return getExtensionFamily(item.extension) === "artistic";
    }

    if (state.extensionCategory === "conflicts") {
        return item.statusKind === "warning" || item.status !== "OK";
    }

    if (state.extensionCategory === "selected") {
        return state.selectedExtensions.has(item.extension);
    }

    return state.extensionCategory !== "folders";
}

/**
 * Classe une extension dans une famille metier.
 * @param {string} extension Extension avec point.
 * @returns {"development"|"office"|"artistic"} Famille reconnue.
 */
function getExtensionFamily(extension) {
    const normalizedExtension = extension.toLowerCase();

    if (officeExtensions.has(normalizedExtension)) {
        return "office";
    }

    if (artisticExtensions.has(normalizedExtension)) {
        return "artistic";
    }

    return "development";
}

/**
 * Compte les elements disponibles pour une categorie.
 * @param {string} categoryId Identifiant de categorie.
 * @returns {number} Nombre affiche dans le bouton.
 */
function getCategoryCount(categoryId) {
    if (categoryId === "folders") {
        return state.data.folders.length;
    }

    if (categoryId === "all") {
        return state.data.extensions.length;
    }

    if (categoryId === "conflicts") {
        return state.data.extensions.filter((item) => item.statusKind === "warning" || item.status !== "OK").length;
    }

    if (categoryId === "selected") {
        return state.selectedExtensions.size;
    }

    return state.data.extensions.filter((item) => getExtensionFamily(item.extension) === categoryId).length;
}

/**
 * Filtre les dossiers selon la recherche courante.
 * @returns {Array<{name:string,iconUrl:string}>} Dossiers visibles.
 */
function getFilteredFolders() {
    return getFilteredFoldersForQuery(state.folderQuery);
}

/**
 * Filtre les dossiers avec une requete explicite.
 * @param {string} rawQuery Recherche brute.
 * @returns {Array<{name:string,iconUrl:string}>} Dossiers visibles.
 */
function getFilteredFoldersForQuery(rawQuery) {
    const query = rawQuery.trim().toLowerCase();
    return state.data.folders.filter((folder) => folder.name.toLowerCase().includes(query));
}

/**
 * Branche les controles de la page Extensions.
 * @returns {void}
 */
function bindExtensionControls() {
    const search = document.getElementById("extensionSearch");
    if (search) {
        search.addEventListener("input", () => {
            const cursorPosition = search.selectionStart || search.value.length;
            state.extensionQuery = search.value;
            renderActiveView();
            restoreInputFocus("extensionSearch", cursorPosition);
        });
    }

    document.querySelectorAll("[data-extension-category]").forEach((button) => {
        button.addEventListener("click", () => {
            state.extensionCategory = button.dataset.extensionCategory;
            renderActiveView();
        });
    });

    document.querySelectorAll("[data-extension]").forEach((checkbox) => {
        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                state.selectedExtensions.add(checkbox.dataset.extension);
            } else {
                state.selectedExtensions.delete(checkbox.dataset.extension);
            }
            renderActiveView();
        });
    });

    const toggleAll = document.getElementById("toggleAll");
    if (toggleAll) {
        toggleAll.addEventListener("change", () => {
            const visibleExtensions = getFilteredExtensions().map((item) => item.extension);
            visibleExtensions.forEach((extension) => {
                if (toggleAll.checked) {
                    state.selectedExtensions.add(extension);
                } else {
                    state.selectedExtensions.delete(extension);
                }
            });
            renderActiveView();
        });
    }

    const exportButton = document.getElementById("exportButton");
    if (exportButton) {
        exportButton.addEventListener("click", exportSelection);
    }
}

/**
 * Branche les controles de la page Dossiers.
 * @returns {void}
 */
function bindFolderControls() {
    const search = document.getElementById("folderSearch");
    if (search) {
        search.addEventListener("input", () => {
            const cursorPosition = search.selectionStart || search.value.length;
            state.folderQuery = search.value;
            renderActiveView();
            restoreInputFocus("folderSearch", cursorPosition);
        });
    }
}

/**
 * Rend la recherche agreable malgre le rerender complet de la page.
 * @param {string} inputId Identifiant du champ a refocaliser.
 * @param {number} cursorPosition Position du curseur avant rerender.
 * @returns {void}
 */
function restoreInputFocus(inputId, cursorPosition) {
    const input = document.getElementById(inputId);
    if (!input) {
        return;
    }

    input.focus();
    input.setSelectionRange(cursorPosition, cursorPosition);
}

/**
 * Branche les controles de la page Parametres et Journal.
 * @returns {void}
 */
function bindSettingsControls() {
    const saveRootsButton = document.getElementById("saveRootsButton");
    if (saveRootsButton) {
        saveRootsButton.addEventListener("click", () => saveRoots(saveRootsButton));
    }

    const refreshJournalButton = document.getElementById("refreshJournalButton");
    if (refreshJournalButton) {
        refreshJournalButton.addEventListener("click", refreshState);
    }

    const closePreviewButton = document.getElementById("closePreviewButton");
    if (closePreviewButton) {
        closePreviewButton.addEventListener("click", () => {
            state.lastPreview = null;
            renderActiveView();
        });
    }
}

/**
 * Execute une action serveur en indiquant clairement l'etat a l'utilisateur.
 * @param {string} actionName Nom de l'action API.
 * @param {HTMLButtonElement} button Bouton declencheur.
 * @returns {Promise<void>} Termine apres rafraichissement de l'etat.
 */
async function runAction(actionName, button) {
    button.classList.add("loading");
    button.setAttribute("disabled", "disabled");

    try {
        const payload = button.dataset.selectedOnly === "true" ? { extensions: Array.from(state.selectedExtensions) } : {};
        const response = await fetch(`/api/actions/${actionName}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (Array.isArray(result.preview)) {
            state.lastPreview = {
                type: actionName,
                items: result.preview
            };
        }
        const output = result.output ? `\n\n${result.output.slice(0, 1400)}` : "";
        const previewSummary = Array.isArray(result.preview) ? `\n${result.preview.length} element(s) dans l'apercu structure.` : "";
        showToast(`${result.message}${previewSummary}${output}`);
        await refreshState();
    } catch (error) {
        showToast(`Action impossible : ${error.message}`);
    } finally {
        button.classList.remove("loading");
        button.removeAttribute("disabled");
    }
}

/**
 * Sauvegarde les racines depuis la page Parametres.
 * @param {HTMLButtonElement} button Bouton declencheur.
 * @returns {Promise<void>} Termine apres ecriture config et refresh.
 */
async function saveRoots(button) {
    button.classList.add("loading");
    button.setAttribute("disabled", "disabled");

    try {
        const roots = document.getElementById("rootsEditor").value.split(/\r?\n/);
        const response = await fetch("/api/settings/roots", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roots })
        });
        const result = await response.json();
        showToast(result.ok ? "Racines enregistrees." : "Enregistrement impossible.");
        await refreshState();
    } catch (error) {
        showToast(`Enregistrement impossible : ${error.message}`);
    } finally {
        button.classList.remove("loading");
        button.removeAttribute("disabled");
    }
}

/**
 * Exporte la selection courante en fichier JSON telechargeable.
 * @returns {void}
 */
function exportSelection() {
    const selected = state.extensionCategory === "folders"
        ? getFilteredFoldersForQuery(state.extensionQuery)
        : state.data.extensions.filter((item) => state.selectedExtensions.has(item.extension));
    const blob = new Blob([JSON.stringify(selected, null, 4)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = state.extensionCategory === "folders" ? "iconbridge-dossiers.json" : "iconbridge-selection.json";
    link.click();
    URL.revokeObjectURL(link.href);
}

/**
 * Affiche une notification temporaire en bas de l'ecran.
 * @param {string} message Texte a presenter.
 * @returns {void}
 */
function showToast(message) {
    const existing = document.querySelector(".toast");
    existing?.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);
    window.setTimeout(() => toast.remove(), 7000);
}

/**
 * Protege les insertions texte pour eviter de melanger donnees et HTML.
 * @param {string} value Texte brut.
 * @returns {string} Texte echappe.
 */
function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;")
        .replaceAll("'", "&#039;");
}

init();
