import { useEffect } from "react";

type ToastProps = {
    message: string;
    onClose: () => void;
    duration?: number;
};

/*
Notification ephemere en bas de l'ecran.
Elle s'efface automatiquement apres `duration` ms, ou au clic sur la croix.
@param {ToastProps} props Message, fermeture et duree d'affichage.
@returns {JSX.Element|null} Toast, ou rien si aucun message.
*/
export function Toast({ message, onClose, duration = 4200 }: ToastProps) {
    /*
    Programme la disparition automatique a chaque nouveau message.
    Le timer est nettoye si le message change ou si le composant est demonte.
    */
    useEffect(() => {
        if (!message) {
            return;
        }

        const timer = window.setTimeout(onClose, duration);
        return () => window.clearTimeout(timer);
    }, [message, duration, onClose]);

    if (!message) {
        return null;
    }

    return (
        <div className="toast" role="status" aria-live="polite">
            <span className="toast-message">{message}</span>
            <button className="toast-close" type="button" onClick={onClose} aria-label="Fermer">×</button>
        </div>
    );
}
