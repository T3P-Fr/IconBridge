import type { ReactNode } from "react";
import { PageHeader } from "../PageHeader";

type PageProps = {
    title: string;
    subtitle: string;
    pill?: string;
    kind?: string;
    children?: ReactNode;
    variant?: string;
};

/*
Wrapper de page : titre, sous-titre et classe de layout restent centralises.
@param {{title:string, subtitle:string, pill?:string, kind?:string, children:React.ReactNode, variant?:string}} props Configuration de page.
@returns {JSX.Element} Page complete.
*/
export function Page({ title, subtitle, pill = "", kind = "ok", children = null, variant = "page-full" }: PageProps) {
    return (
        <section className={`page ${variant}`}>
            <PageHeader title={title} subtitle={subtitle} pill={pill} kind={kind} />
            {children}
        </section>
    );
}
