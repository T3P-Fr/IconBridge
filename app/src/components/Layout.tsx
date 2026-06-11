import type { CSSProperties, ReactNode } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { Button } from "./Button";

/*
Entrees de navigation principales : identifiant de vue, clef i18n, icone et couleur.
Chaque rubrique a sa couleur primaire, reprise par l'icone de la sidebar et par
l'icone du titre de page correspondant.
*/
export const navigation = [
    { id: "home", labelKey: "nav.home", icon: "home", color: "var(--blue)" },
    { id: "extensions", labelKey: "nav.extensions", icon: "code", color: "var(--violet)" },
    { id: "folders", labelKey: "nav.folders", icon: "folder", color: "var(--green)" },
    { id: "iconPackages", labelKey: "nav.iconPackages", icon: "package", color: "var(--yellow)" },
    { id: "maintenance", labelKey: "nav.maintenance", icon: "wrench", color: "var(--orange)" },
    { id: "journal", labelKey: "nav.journal", icon: "log", color: "var(--red)" },
    { id: "designSystem", labelKey: "nav.designSystem", icon: "palette", color: "var(--system-accent)" }
];

export const footerNavigation = [
    { id: "settings", labelKey: "nav.settings", icon: "settings", color: "var(--system-accent)" }
];

/*
Repertoire icone + couleur par vue, partage avec les en-tetes de page (PageHeader)
pour garder une correspondance stricte entre la sidebar et le titre de chaque page.
*/
export const navMeta: Record<string, { icon: string; color: string }> = Object.fromEntries(
    [...navigation, ...footerNavigation].map((item) => [item.id, { icon: item.icon, color: item.color }])
);

type LayoutProps = {
    activeView: string;
    setActiveView: (id: string) => void;
    children?: ReactNode;
};

/*
Coquille globale : la sidebar reste fixe pendant que la zone de travail change.
La navigation est entierement traduite ; chaque rubrique porte sa couleur.
@param {LayoutProps} props Etat de navigation et contenu de la zone de travail.
@returns {JSX.Element} Layout applicatif.
*/
export function Layout({ activeView, setActiveView, children }: LayoutProps) {
    const { t } = useI18n();

    /*
    Rend un bouton de navigation traduit, actif si la vue correspond.
    C'est le meme composant Button que partout (icone via <i>, texte via <label>) ;
    l'icone prend la couleur de la rubrique au repos, et la couleur de contraste de
    l'accent quand l'item est actif (on retire alors la surcharge inline).
    @param {{id:string,labelKey:string,icon:string,color:string}} item Entree de navigation.
    @returns {JSX.Element} Bouton de navigation.
    */
    function renderNavItem(item: { id: string; labelKey: string; icon: string; color: string }) {
        const isActive = activeView === item.id;
        return (
            <Button
                key={item.id}
                variant="ghost"
                icon={item.icon}
                className={`nav-item ${isActive ? "active" : ""}`.trim()}
                style={isActive ? undefined : ({ "--btn-icon-color": item.color } as CSSProperties)}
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
