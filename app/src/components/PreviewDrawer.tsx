import type { PreviewModel } from "../types";
import { Glyph } from "../lib/icons";
import { useI18n } from "../i18n/I18nProvider";

type PreviewDrawerProps = {
    preview: PreviewModel | null;
    onClose: () => void;
};

/*
Tiroir lateral d'apercu.
Affiche la sortie parsee d'un script PowerShell (apercu extensions ou dossiers) sans
rien modifier sur la machine : c'est une lecture seule avant decision de l'utilisateur.
@param {PreviewDrawerProps} props Contenu d'apercu et fermeture.
@returns {JSX.Element|null} Tiroir, ou rien si aucun apercu.
*/
export function PreviewDrawer({ preview, onClose }: PreviewDrawerProps) {
    const { t } = useI18n();

    if (!preview) {
        return null;
    }

    // Le type d'action porte le mot "folder" pour un apercu de dossiers.
    const isFolders = preview.type.includes("folder");
    const title = isFolders ? t("preview.folders") : t("preview.extensions");

    return (
        <div className="drawer-overlay" role="dialog" aria-modal="true" aria-label={title}>
            {/* Fond cliquable : fermer en cliquant a cote du tiroir. */}
            <div className="drawer-backdrop" onClick={onClose} />

            <aside className="drawer">
                <header className="drawer-header">
                    <h2 className="heading-text">{title}</h2>
                    <button className="drawer-close" type="button" onClick={onClose} aria-label={t("preview.close")}>×</button>
                </header>

                <p className="drawer-count comment-text">{preview.items.length}</p>

                {preview.items.length === 0 ? (
                    <p className="comment-text drawer-empty">{t("preview.empty")}</p>
                ) : (
                    <ul className="drawer-list">
                        {preview.items.map((item, index) => (
                            <li className="drawer-item" key={`${item.extension || item.path}-${index}`}>
                                <Glyph glyph={{ type: "symbol", name: isFolders ? "folder" : "code" }} size="sm" />
                                <div className="drawer-item-copy">
                                    <strong className="heading-text">{item.extension || item.path}</strong>
                                    {/* Detail technique : icone cible, ProgID ou commande d'ouverture. */}
                                    {item.iconPath ? <small className="comment-text">{item.iconPath}</small> : null}
                                    {item.progId ? <small className="comment-text">{item.progId}</small> : null}
                                    {item.openCommand ? <small className="comment-text">{item.openCommand}</small> : null}
                                </div>
                                {item.status ? <span className="drawer-item-status tagline-text">{item.status}</span> : null}
                            </li>
                        ))}
                    </ul>
                )}
            </aside>
        </div>
    );
}
