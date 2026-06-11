import type { ReactNode } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { Button } from "./Button";

/*
Entrees de navigation principales : identifiant de vue, clef i18n et icone.
*/
export const navigation = [
    { id: "home", labelKey: "nav.home", icon: "home" },
    { id: "extensions", labelKey: "nav.extensions", icon: "code" },
    { id: "folders", labelKey: "nav.folders", icon: "folder" },
    { id: "iconPackages", labelKey: "nav.iconPackages", icon: "package" },
    { id: "maintenance", labelKey: "nav.maintenance", icon: "wrench" },
    { id: "journal", labelKey: "nav.journal", icon: "log" },
    { id: "designSystem", labelKey: "nav.designSystem", icon: "palette" }
];

export const footerNavigation = [
    { id: "settings", labelKey: "nav.settings", icon: "settings" }
];

type LayoutProps = {
    activeView: string;
    setActiveView: (id: string) => void;
    children?: ReactNode;
};

/*
Coquille globale : la sidebar reste fixe pendant que la zone de travail change.
La navigation est entierement traduite ; le selecteur de langue vit dans le pied.
@param {LayoutProps} props Etat de navigation et contenu de la zone de travail.
@returns {JSX.Element} Layout applicatif.
*/
export function Layout({ activeView, setActiveView, children }: LayoutProps) {
    const { t } = useI18n();

    /*
    Rend un bouton de navigation traduit, actif si la vue correspond.
    C'est le meme composant Button que partout (icone via <i>, texte via <label>) :
    la classe nav-item ne fait que l'etendre en pleine largeur, aligne a gauche.
    @param {{id:string,labelKey:string,icon:string}} item Entree de navigation.
    @returns {JSX.Element} Bouton de navigation.
    */
    function renderNavItem(item: { id: string; labelKey: string; icon: string }) {
        return (
            <Button
                key={item.id}
                variant="ghost"
                icon={item.icon}
                className={`nav-item ${activeView === item.id ? "active" : ""}`.trim()}
                onClick={() => setActiveView(item.id)}
            >
                {t(item.labelKey)}
            </Button>
        );
    }

    return (
        <div className="app-shell">
            <aside className="sidebar" aria-label="Navigation principale">
                <div className="brand">
                    {/* Logo complet (icone + texte) servi depuis public/. */}
                    <img className="brand-logo" src="/Logo_IconBridge.png" alt="IconBridge" />
                </div>

                <nav className="nav-list">
                    {navigation.map(renderNavItem)}
                </nav>

                <div className="sidebar-footer">
                    {footerNavigation.map(renderNavItem)}
                    <span className="version">{t("common.version")}</span>
                </div>
            </aside>

            <main className="workspace" aria-live="polite">
                {children}
            </main>
        </div>
    );
}
