import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Workspace } from "./Workspace";

/*
Reexport des donnees de navigation : les pages importent toujours navMeta/navigation
depuis "../components/Layout", on garde donc ce point d'entree stable.
*/
export { navigation, footerNavigation, navMeta } from "./navData";
export type { NavItem } from "./navData";

type LayoutProps = {
    activeView: string;
    setActiveView: (id: string) => void;
    children?: ReactNode;
};

/*
Coquille globale : assemble la barre laterale fixe et la zone de travail.
@param {LayoutProps} props Etat de navigation et contenu de la zone de travail.
@returns {JSX.Element} Layout applicatif.
*/
export function Layout({ activeView, setActiveView, children }: LayoutProps) {
    return (
        <div className="app-shell">
            <Sidebar activeView={activeView} setActiveView={setActiveView} />
            <Workspace>{children}</Workspace>
        </div>
    );
}
