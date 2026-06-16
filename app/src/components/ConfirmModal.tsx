import { useEffect } from "react";
import { Button } from "./Button";
import { useI18n } from "../i18n/I18nProvider";

type ConfirmModalProps = {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
};

/*
Modal de confirmation generique.
Superpose un fond cliquable et une boite avec un message et deux actions
(confirmer / annuler). Le bouton de confirmation peut etre marque "danger" pour
une action destructrice. Echap et clic sur le fond annulent.
@param {ConfirmModalProps} props Etat d'ouverture, textes, tonalite et callbacks.
@returns {JSX.Element|null} Modal, ou rien si fermee.
*/
export function ConfirmModal({ open, title, message, confirmLabel, cancelLabel, danger = false, busy = false, onConfirm, onCancel }: ConfirmModalProps) {
    const { t } = useI18n();

    // Fermeture au clavier (Echap) tant que la modal est ouverte.
    useEffect(() => {
        if (!open) {
            return;
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onCancel();
            }
        }

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, onCancel]);

    if (!open) {
        return null;
    }

    return (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={title}>
            {/* Fond cliquable : annuler en cliquant a cote de la boite. */}
            <div className="modal-backdrop" onClick={onCancel} />

            <div className="modal">
                <h2 className="modal-title heading-text">{title}</h2>
                <p className="modal-message comment-text">{message}</p>

                <div className="modal-actions">
                    <Button variant="ghost" onClick={onCancel} disabled={busy}>
                        {cancelLabel || t("common.cancel")}
                    </Button>
                    <Button variant="primary" className={danger ? "danger-solid" : ""} onClick={onConfirm} disabled={busy}>
                        {confirmLabel || t("common.confirm")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
