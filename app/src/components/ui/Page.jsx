import { PageHeader } from "../PageHeader.jsx";

/**
 * Wrapper de page : titre, sous-titre et classe de layout restent centralises.
 * @param {{title:string, subtitle:string, pill?:string, kind?:string, children:React.ReactNode, variant?:string}} props Configuration de page.
 * @returns {JSX.Element} Page complete.
 */
export function Page({ title, subtitle, pill = "", kind = "ok", children, variant = "page-full" }) {
    return (
        <section className={`page ${variant}`}>
            <PageHeader title={title} subtitle={subtitle} pill={pill} kind={kind} />
            {children}
        </section>
    );
}
