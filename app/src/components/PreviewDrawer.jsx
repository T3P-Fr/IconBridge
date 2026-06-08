import { Icon } from "../lib/icons.jsx";

/**
 * Drawer d'apercu structure, alimente par la sortie parse du serveur.
 * @param {{preview:object|null, onClose:Function}} props Dernier apercu.
 * @returns {JSX.Element|null} Panneau flottant ou rien.
 */
export function PreviewDrawer({ preview, onClose }) {
    if (!preview?.items?.length) {
        return null;
    }

    return (
        <aside className="preview-drawer">
            <div className="panel-header">
                <h2>{preview.type === "preview-folders" ? "Apercu dossiers" : "Apercu extensions"}</h2>
                <button className="icon-button" type="button" onClick={onClose}>Fermer</button>
            </div>
            <div className="preview-list">
                {preview.items.map((item, index) => (
                    <div className="preview-row" key={index}>
                        <Icon name={item.type === "folder" ? "folder" : "code"} />
                        <span>
                            <strong>{item.extension || item.path}</strong>
                            <small>{item.iconPath || item.openCommand || item.action}</small>
                        </span>
                        <em>{item.status}</em>
                    </div>
                ))}
            </div>
        </aside>
    );
}
