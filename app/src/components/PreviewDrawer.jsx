import { Icon } from "../lib/icons.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Button } from "./ui/Button.jsx";

/**
 * Drawer d'apercu structure, alimente par la sortie parse du serveur.
 * @param {{preview:object|null, onClose:Function}} props Dernier apercu.
 * @returns {JSX.Element|null} Panneau flottant ou rien.
 */
export function PreviewDrawer({ preview, onClose }) {
    const { t } = useI18n();

    if (!preview?.items?.length) {
        return null;
    }

    return (
        <aside className="preview-drawer">
            <div className="panel-header">
                <h2>{preview.type === "preview-folders" ? t("preview.folders") : t("preview.extensions")}</h2>
                <Button variant="icon" onClick={onClose}>{t("common.close")}</Button>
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
