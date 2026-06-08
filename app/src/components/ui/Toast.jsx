/**
 * Notification temporaire fermee au clic.
 * @param {{message:string, onClose:Function}} props Message courant.
 * @returns {JSX.Element|null} Toast ou rien.
 */
export function Toast({ message, onClose }) {
    if (!message) {
        return null;
    }

    return (
        <div className="toast" onClick={onClose}>
            {message}
        </div>
    );
}
