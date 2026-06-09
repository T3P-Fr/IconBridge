import type { ButtonHTMLAttributes } from "react";
import { Icon } from "../../lib/icons";

type ActionCardProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: string;
    title: string;
    description?: string;
    layout?: "compact" | "horizontal" | "vertical";
};

/*
Carte d'action reutilisable du modele.
Elle garde le comportement bouton mais se rend comme une carte compacte, horizontale ou verticale.
@param {ActionCardProps} props Action a presenter.
@returns {JSX.Element} Bouton carte.
*/
export function ActionCard({ icon, title, description = "", layout = "horizontal", className = "", ...buttonProps }: ActionCardProps) {
    return (
        <button className={`action-card-model ${layout} ${className}`.trim()} type="button" {...buttonProps}>
            <span className="action-card-icon"><Icon name={icon} /></span>
            <span className="action-card-copy">
                <strong>{title}</strong>
                {description ? <small>{description}</small> : null}
            </span>
        </button>
    );
}
