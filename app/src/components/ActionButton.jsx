import { Button } from "./ui/Button.jsx";

/**
 * Bouton d'action uniforme pour toutes les pages.
 * @param {{action:string, icon:string, title:string, detail?:string, variant?:string, onRun:Function, selectedOnly?:boolean, disabled?:boolean}} props Configuration du bouton.
 * @returns {JSX.Element} Bouton pret a lancer une action serveur.
 */
export function ActionButton({ action, icon, title, detail = "", variant = "inline-action", onRun, selectedOnly = false, disabled = false }) {
    return (
        <Button
            variant={variant}
            icon={icon}
            disabled={disabled}
            onClick={(event) => onRun(action, { selectedOnly, button: event.currentTarget })}
        >
            <span>
                <strong>{title}</strong>
                {detail ? <small>{detail}</small> : null}
            </span>
        </Button>
    );
}
