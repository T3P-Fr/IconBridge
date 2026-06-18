import { useI18n } from "../i18n/I18nProvider";
import { Button } from "./Button";
import { navigation, footerNavigation, type NavItem } from "./navData";

type SidebarProps = {
    activeView: string;
    setActiveView: (id: string) => void;
};

/*
Barre laterale de navigation.
Elle reste fixe pendant que la zone de travail change ; chaque rubrique est traduite
et marquee active quand elle correspond a la vue courante.
@param {SidebarProps} props Vue active et fonction de changement de vue.
@returns {JSX.Element} Barre laterale applicative.
*/
export function Sidebar({ activeView, setActiveView }: SidebarProps) {
    const { t } = useI18n();

    /*
    Rend un bouton de navigation traduit, actif si la vue correspond.
    C'est le meme composant Button que partout (icone via <i>, texte via <label>).
    @param {NavItem} item Entree de navigation.
    @returns {JSX.Element} Bouton de navigation.
    */
    function renderNavItem(item: NavItem) {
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
        <aside className="sidebar" aria-label="main nav">
            <header className="brand">
                {/* Logo complet (icone + texte) servi depuis public/. */}
                <img className="logo" src="/Logo_IconBridge.png" alt="IconBridge" />
                <p className="version">{t("common.version")}</p>
            </header>

            <nav>
                {navigation.map(renderNavItem)}
            </nav>

            <footer>
                {footerNavigation.map(renderNavItem)}
            </footer>
        </aside >
    );
}
