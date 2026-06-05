const state = {
    data: null,
    selectedExtensions: new Set()
};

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
    "download-small": "M12 3v12 M7 10l5 5 5-5 M5 21h14",
    scan: "M4 7V4h3 M17 4h3v3 M20 17v3h-3 M7 20H4v-3 M8 12h8 M12 8v8",
    refresh: "M21 12a9 9 0 0 1-15.4 6.4 M3 12A9 9 0 0 1 18.4 5.6 M18 2v4h-4 M6 22v-4h4",
    filter: "M4 5h16l-6 7v6l-4 2v-8z",
    more: "M12 6h.01 M12 12h.01 M12 18h.01",
    check: "M20 6L9 17l-5-5"
};

/**
 * Initialise l'interface apres le chargement du DOM.
 * @returns {Promise<void>} Termine lorsque les donnees initiales sont affichees.
 */
async function init() {
    renderIcons();
    bindNavigation();
    bindActions();
    await refreshState();
}

/**
 * Remplace les marqueurs data-icon par des SVG sobres et coherents.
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
 * Recharge les donnees exposees par le serveur local.
 * @returns {Promise<void>} Met a jour tous les panneaux principaux.
 */
async function refreshState() {
    const response = await fetch("/api/state");
    const previousSelection = state.selectedExtensions;
    state.data = await response.json();
    state.selectedExtensions = previousSelection.size > 0 ? previousSelection : new Set(state.data.extensions.slice(0, 5).map((item) => item.extension));

    renderMetrics();
    renderSystem();
    renderRoots();
    renderActivity(state.data.activity);
    renderExtensions();
    updateAgentState();
}

/**
 * Active une navigation visuelle legere pour la premiere version de l'app.
 * @returns {void}
 */
function bindNavigation() {
    document.querySelectorAll("[data-view], [data-view-jump]").forEach((button) => {
        button.addEventListener("click", () => {
            const view = button.dataset.view || button.dataset.viewJump;
            document.querySelectorAll("[data-view]").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
            showToast(`Vue "${view}" prete pour la prochaine iteration.\nLe tableau de bord reste l'ecran de controle principal.`);
        });
    });
}

/**
 * Branche les boutons applicatifs sur les endpoints locaux.
 * @returns {void}
 */
function bindActions() {
    document.querySelectorAll("[data-action]").forEach((button) => {
        button.addEventListener("click", () => runAction(button.dataset.action, button));
    });

    document.getElementById("extensionSearch").addEventListener("input", renderExtensions);
    document.getElementById("exportButton").addEventListener("click", exportSelection);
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
        const response = await fetch(`/api/actions/${actionName}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const result = await response.json();
        const output = result.output ? `\n\n${result.output.slice(0, 1200)}` : "";
        showToast(`${result.message}${output}`);
        await refreshState();
    } catch (error) {
        showToast(`Action impossible : ${error.message}`);
    } finally {
        button.classList.remove("loading");
        button.removeAttribute("disabled");
    }
}

/**
 * Met a jour le badge agent depuis la ligne systeme du watcher.
 * @returns {void}
 */
function updateAgentState() {
    const watcher = state.data.system.find((item) => item.title === "Watcher dossiers");
    const label = watcher?.value === "Actif" ? "Agent actif" : "Agent a verifier";
    document.getElementById("agentState").textContent = label;
    document.querySelector(".agent-pill .status-dot").className = `status-dot ${watcher?.kind || "warning"}`;
}

/**
 * Affiche les compteurs globaux de la configuration.
 * @returns {void}
 */
function renderMetrics() {
    const metrics = [
        ["code", state.data.counts.extensions, "extensions"],
        ["folder", state.data.counts.folders, "dossiers"],
        ["eye", state.data.counts.roots, "racines surveillees"]
    ];

    document.getElementById("metricRow").innerHTML = metrics.map(([icon, value, label]) => `
        <div class="metric"><span data-icon="${icon}"></span><strong>${value}</strong><span>${label}</span></div>
    `).join("");
    renderIcons();
}

/**
 * Affiche les lignes d'etat systeme du tableau de bord.
 * @returns {void}
 */
function renderSystem() {
    document.getElementById("systemList").innerHTML = state.data.system.map((item) => `
        <div class="system-row">
            <span data-icon="${item.icon}"></span>
            <span>${item.title}</span>
            <span class="state-badge ${item.kind}"><span class="status-dot ${item.kind}"></span>${item.value}</span>
            <span class="status-detail">${item.detail}</span>
        </div>
    `).join("");
    renderIcons();
}

/**
 * Affiche les racines scannees par IconBridge.
 * @returns {void}
 */
function renderRoots() {
    const rows = [
        `<div class="table-row header"><span>Chemin</span><span>Dossiers reconnus</span><span>Derniere activite</span><span>Statut</span></div>`,
        ...state.data.roots.map((root) => `
            <div class="table-row">
                <span>${escapeHtml(root.path)}</span>
                <span>${root.folders}</span>
                <span>${root.activity}</span>
                <span class="state-badge ok"><span class="status-dot ok"></span>${root.state}</span>
            </div>
        `)
    ];

    document.getElementById("rootsTable").innerHTML = rows.join("");
}

/**
 * Affiche les evenements recents dans le tableau de bord.
 * @param {Array<{kind:string,message:string,time:string}>} items Evenements a rendre.
 * @returns {void}
 */
function renderActivity(items) {
    document.getElementById("activityList").innerHTML = items.map((item) => `
        <div class="activity-row">
            <span data-icon="${item.kind}"></span>
            <span>${escapeHtml(item.message)}${item.detail ? `<br /><span class="status-detail">${escapeHtml(item.detail)}</span>` : ""}</span>
            <span>${escapeHtml(item.time)}</span>
        </div>
    `).join("");
    renderIcons();
}

/**
 * Affiche et filtre la table des extensions.
 * @returns {void}
 */
function renderExtensions() {
    const query = document.getElementById("extensionSearch").value.trim().toLowerCase();
    const extensions = state.data.extensions.filter((item) => {
        return item.extension.toLowerCase().includes(query) || item.label.toLowerCase().includes(query) || item.progId.toLowerCase().includes(query);
    });

    const rows = [
        `<div class="extension-row header">
            <span class="check-cell"><input id="toggleAll" type="checkbox" checked /></span>
            <span>Extension</span>
            <span>Icone</span>
            <span>ProgID</span>
            <span>Statut</span>
        </div>`,
        ...extensions.map((item) => `
            <div class="extension-row">
                <span class="check-cell"><input data-extension="${item.extension}" type="checkbox" ${state.selectedExtensions.has(item.extension) ? "checked" : ""} /></span>
                <span class="extension-name"><strong>${item.extension}</strong><span>${escapeHtml(item.label)}</span></span>
                <span><img class="icon-preview" src="${item.iconUrl}" alt="" /></span>
                <span>${escapeHtml(item.progId)}</span>
                <span class="state-badge ${item.statusKind}"><span class="status-dot ${item.statusKind}"></span><span>${item.status}<br /><span class="status-detail">${escapeHtml(item.detail)}</span></span></span>
            </div>
        `)
    ];

    document.getElementById("extensionsTable").innerHTML = rows.join("");
    bindSelectionInputs();
    renderIcons();
    updateSelectionCount();
}

/**
 * Synchronise les cases cochees de la table avec l'etat front.
 * @returns {void}
 */
function bindSelectionInputs() {
    document.querySelectorAll("[data-extension]").forEach((checkbox) => {
        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                state.selectedExtensions.add(checkbox.dataset.extension);
            } else {
                state.selectedExtensions.delete(checkbox.dataset.extension);
            }
            updateSelectionCount();
        });
    });

    const toggleAll = document.getElementById("toggleAll");
    if (toggleAll) {
        toggleAll.addEventListener("change", () => {
            state.data.extensions.forEach((item) => {
                if (toggleAll.checked) {
                    state.selectedExtensions.add(item.extension);
                } else {
                    state.selectedExtensions.delete(item.extension);
                }
            });
            renderExtensions();
        });
    }
}

/**
 * Met a jour le compteur de selection visible.
 * @returns {void}
 */
function updateSelectionCount() {
    document.getElementById("selectionCount").textContent = `${state.selectedExtensions.size} selectionnee${state.selectedExtensions.size > 1 ? "s" : ""} sur ${state.data.extensions.length}`;
}

/**
 * Exporte la selection courante en fichier JSON telechargeable.
 * @returns {void}
 */
function exportSelection() {
    const selected = state.data.extensions.filter((item) => state.selectedExtensions.has(item.extension));
    const blob = new Blob([JSON.stringify(selected, null, 4)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "iconbridge-selection.json";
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
    window.setTimeout(() => toast.remove(), 6500);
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
