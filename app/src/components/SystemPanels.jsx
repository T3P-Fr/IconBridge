import { Icon } from "../lib/icons.jsx";

/**
 * Rend les compteurs principaux du tableau de bord.
 * @param {{counts:object}} props Compteurs serveur.
 * @returns {JSX.Element} Ligne de metriques.
 */
export function Metrics({ counts }) {
    return (
        <div className="metric-row">
            <span className="metric"><Icon name="code" /><strong>{counts.extensions}</strong> extensions</span>
            <span className="metric"><Icon name="folder" /><strong>{counts.folders}</strong> dossiers</span>
            <span className="metric"><Icon name="scan" /><strong>{counts.roots}</strong> racines surveillees</span>
        </div>
    );
}

/**
 * Liste les etats systeme retournes par le serveur.
 * @param {{items:object[]}} props Etats a afficher.
 * @returns {JSX.Element} Panneau d'etat.
 */
export function SystemList({ items }) {
    return (
        <div className="system-list">
            {items.map((item) => (
                <div className="system-row" key={item.title}>
                    <Icon name={item.icon} />
                    <strong>{item.title}</strong>
                    <span className={`state-badge ${item.kind}`}>
                        <span className={`status-dot ${item.kind}`} />
                        {item.value}
                    </span>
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
    return (
        <div className="table">
            <div className="table-row header">
                <span>Chemin</span>
                <span>Dossiers reconnus</span>
                <span>Derniere activite</span>
                <span>Statut</span>
            </div>
            {roots.map((root) => (
                <div className="table-row" key={root.path}>
                    <span>{root.path}</span>
                    <span>{root.folders}</span>
                    <span>{root.activity}</span>
                    <span className="state-badge ok"><span className="status-dot ok" />{root.state}</span>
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
                    <time>{item.createdAt ? new Date(item.createdAt).toLocaleString("fr-FR") : item.time}</time>
                </div>
            ))}
        </div>
    );
}
