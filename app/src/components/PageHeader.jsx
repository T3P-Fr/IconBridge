/**
 * En-tete compact reutilise sur les pages produit.
 * @param {{title:string, subtitle:string, pill?:string, kind?:string}} props Texte et etat de badge.
 * @returns {JSX.Element} En-tete de page.
 */
export function PageHeader({ title, subtitle, pill = "", kind = "ok" }) {
    return (
        <header className="hero">
            <div>
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            {pill ? (
                <span className={`agent-pill ${kind}`}>
                    <span className={`status-dot ${kind}`} />
                    {pill}
                </span>
            ) : null}
        </header>
    );
}
