import { Icon } from "../lib/icons.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { StatusBadge } from "./ui/StatusBadge.jsx";

/**
 * Rend les compteurs principaux du tableau de bord.
 * @param {{counts:object}} props Compteurs serveur.
 * @returns {JSX.Element} Ligne de metriques.
 */
export function Metrics({ counts }) {
    const { t } = useI18n();

    return (
        <div className="metric-row">
            <span className="metric"><Icon name="code" /><strong>{counts.extensions}</strong> {t("nav.extensions").toLowerCase()}</span>
            <span className="metric"><Icon name="folder" /><strong>{counts.folders}</strong> {t("common.folders").toLowerCase()}</span>
            <span className="metric"><Icon name="scan" /><strong>{counts.roots}</strong> {t("home.watchedRoots").toLowerCase()}</span>
        </div>
    );
}

/**
 * Liste les etats systeme retournes par le serveur.
 * @param {{items:object[]}} props Etats a afficher.
 * @returns {JSX.Element} Panneau d'etat.
 */
export function SystemList({ items }) {
    const { t } = useI18n();

    return (
        <div className="system-list">
            {items.map((item) => (
                <div className="system-row" key={item.title}>
                    <Icon name={item.icon} />
                    <strong>{translateSystemTitle(item.title, t)}</strong>
                    <StatusBadge kind={item.kind} value={translateSystemValue(item.value, t)} />
                    <span className="status-detail">{item.detail}</span>
                </div>
            ))}
        </div>
    );
}

/**
 * Affiche les racines surveillees avec leur etat.
 * @param {{roots:object[]}} props Racines configurees.
 * @returns {JSX.Element} Table de racines.
 */
export function RootsTable({ roots }) {
    const { t } = useI18n();

    return (
        <div className="table">
            <div className="table-row header">
                <span>{t("common.path")}</span>
                <span>{t("resources.foldersTitle")}</span>
                <span>{t("home.recentActivity")}</span>
                <span>{t("common.status")}</span>
            </div>
            {roots.map((root) => (
                <div className="table-row" key={root.path}>
                    <span>{root.path}</span>
                    <span>{root.folders}</span>
                    <span>{root.activity}</span>
                    <StatusBadge kind={root.state === "Actif" ? "ok" : "warning"} value={translateSystemValue(root.state, t)} />
                </div>
            ))}
        </div>
    );
}

/**
 * Journal compact ou complet selon la page.
 * @param {{items:object[], full?:boolean}} props Entrees de journal.
 * @returns {JSX.Element} Liste d'activite.
 */
export function ActivityList({ items, full = false }) {
    const { formatDate } = useI18n();
    const rows = full ? items : items.slice(0, 8);

    return (
        <div className={full ? "journal-list" : "activity-list"}>
            {rows.map((item, index) => (
                <div className={full ? "journal-row" : "activity-row"} key={`${item.createdAt || item.time}:${index}`}>
                    <Icon name={item.kind} />
                    <span>
                        <strong>{item.message}</strong>
                        {item.detail ? <small>{item.detail}</small> : null}
                    </span>
                    <time>{item.createdAt ? formatDate(item.createdAt) : item.time}</time>
                </div>
            ))}
        </div>
    );
}

/**
 * Traduit les titres serveur connus sans imposer au backend de changer maintenant.
 * @param {string} title Titre serveur francais.
 * @param {Function} t Fonction de traduction.
 * @returns {string} Titre localise.
 */
function translateSystemTitle(title, t) {
    const keys = new Map([
        ["Extensions programmation", "home.previewExtensions"],
        ["Watcher dossiers", "home.scanFolders"],
        ["Cache Explorer", "maintenance.repairCache"],
        ["Rollback", "maintenance.rollback"]
    ]);

    return keys.has(title) ? t(keys.get(title)) : title;
}

/**
 * Traduit les petits statuts serveur recurrents.
 * @param {string} value Valeur serveur.
 * @param {Function} t Fonction de traduction.
 * @returns {string} Valeur localisee.
 */
function translateSystemValue(value, t) {
    const keys = new Map([
        ["OK", "common.ok"],
        ["Attention", "common.warning"],
        ["Actif", "common.active"],
        ["Disponible", "packages.ready"],
        ["Absent", "common.unavailable"]
    ]);

    return keys.has(value) ? t(keys.get(value)) : value;
}
