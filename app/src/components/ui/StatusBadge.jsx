/**
 * Badge d'etat compact partage par les tables et panneaux systeme.
 * @param {{kind?:string, value:string, detail?:string}} props Etat a presenter.
 * @returns {JSX.Element} Badge avec point colore.
 */
export function StatusBadge({ kind = "ok", value, detail = "" }) {
    return (
        <span className={`state-badge ${kind}`}>
            <span className={`status-dot ${kind}`} />
            <span>
                <strong>{value}</strong>
                {detail ? <small>{detail}</small> : null}
            </span>
        </span>
    );
}
