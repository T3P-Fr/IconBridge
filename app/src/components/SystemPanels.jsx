import { Icon } from "../lib/icons.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { ItemList } from "./item-list/ItemList.jsx";
import { adaptActivityItems, adaptRootItems, adaptSystemItems } from "./item-list/itemAdapters.js";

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
 * @returns {JSX.Element} Liste d'etat via ItemList.
 */
export function SystemList({ items }) {
    const { t } = useI18n();

    return <ItemList items={adaptSystemItems(items, t)} emptyMessage={t("resources.empty")} className="embedded-item-list" />;
}

/**
 * Affiche les racines surveillees avec leur etat.
 * @param {{roots:object[]}} props Racines configurees.
 * @returns {JSX.Element} Liste de racines via ItemList.
 */
export function RootsTable({ roots }) {
    const { t } = useI18n();

    return <ItemList items={adaptRootItems(roots, t)} emptyMessage={t("resources.empty")} className="embedded-item-list" />;
}

/**
 * Journal compact ou complet selon la page.
 * @param {{items:object[], full?:boolean}} props Entrees de journal.
 * @returns {JSX.Element} Liste d'activite via ItemList.
 */
export function ActivityList({ items, full = false }) {
    const { t, formatDate } = useI18n();
    const rows = full ? items : items.slice(0, 8);

    return <ItemList items={adaptActivityItems(rows, { formatDate })} emptyMessage={t("resources.empty")} className="embedded-item-list" />;
}
