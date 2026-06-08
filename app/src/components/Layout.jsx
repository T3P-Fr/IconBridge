import { Icon } from "../lib/icons.jsx";

const navigation = [
    { id: "home", label: "Accueil", icon: "home" },
    { id: "extensions", label: "Extensions", icon: "code" },
    { id: "folders", label: "Dossiers", icon: "folder" },
    { id: "maintenance", label: "Maintenance", icon: "wrench" },
    { id: "journal", label: "Journal", icon: "file" }
];

const footerNavigation = [
    { id: "settings", label: "Parametres", icon: "settings" },
    { id: "about", label: "A propos", icon: "info" }
];

/**
 * Coquille globale : la sidebar reste fixe pendant que la page active change.
 * @param {{activeView:string, setActiveView:Function, children:React.ReactNode}} props Etat de navigation.
 * @returns {JSX.Element} Layout applicatif.
 */
export function Layout({ activeView, setActiveView, children }) {
    return (
        <div className="app-shell">
            <aside className="sidebar" aria-label="Navigation principale">
                <div className="brand">
                    <div className="brand-mark" aria-hidden="true" />
                    <span>IconBridge</span>
                </div>

                <nav className="nav-list">
                    {navigation.map((item) => (
                        <button className={`nav-item ${activeView === item.id ? "active" : ""}`} key={item.id} type="button" onClick={() => setActiveView(item.id)}>
                            <Icon name={item.icon} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    {footerNavigation.map((item) => (
                        <button className={`nav-item ${activeView === item.id ? "active" : ""}`} key={item.id} type="button" onClick={() => setActiveView(item.id)}>
                            <Icon name={item.icon} />
                            {item.label}
                        </button>
                    ))}
                    <span className="version">v0.1.0</span>
                </div>
            </aside>

            <main className="workspace" aria-live="polite">
                {children}
            </main>
        </div>
    );
}
