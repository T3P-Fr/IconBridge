/**
 * Panneau standard avec en-tete optionnel.
 * Toute section repetee passe par ce composant pour garder l'espacement coherent.
 * @param {{title?:string, action?:React.ReactNode, children:React.ReactNode, className?:string}} props Contenu du panneau.
 * @returns {JSX.Element} Section panneau.
 */
export function Panel({ title, action, children, className = "" }) {
    return (
        <section className={`panel ${className}`.trim()}>
            {title || action ? (
                <div className="panel-header">
                    {title ? <h2>{title}</h2> : <span />}
                    {action || null}
                </div>
            ) : null}
            {children}
        </section>
    );
}
