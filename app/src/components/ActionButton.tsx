import type { MouseEvent } from "react";
import type { ActionRunner } from "../types";
import { Button } from "./ui/Button";
import { ActionCard } from "./ui/ActionCard";

type ActionButtonProps = {
    action: string;
    icon: string;
    title: string;
    detail?: string;
    variant?: string;
    onRun: ActionRunner;
    selectedOnly?: boolean;
    disabled?: boolean;
};

/*
Bouton d'action uniforme pour toutes les pages.
@param {{action:string, icon:string, title:string, detail?:string, variant?:string, onRun:Function, selectedOnly?:boolean, disabled?:boolean}} props Configuration du bouton.
@returns {JSX.Element} Bouton pret a lancer une action serveur.
*/
export function ActionButton({ action, icon, title, detail = "", variant = "inline-action", onRun, selectedOnly = false, disabled = false }: ActionButtonProps) {
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => onRun(action, { selectedOnly, button: event.currentTarget });

    if (variant === "action-card" || variant === "maintenance-card") {
        return (
            <ActionCard
                icon={icon}
                title={title}
                description={detail}
                layout={variant === "maintenance-card" ? "vertical" : "horizontal"}
                className={variant}
                disabled={disabled}
                onClick={handleClick}
            />
        );
    }

    return (
        <Button
            variant={variant}
            icon={icon}
            disabled={disabled}
            onClick={handleClick}
        >
            <span>
                <strong>{title}</strong>
                {detail ? <small>{detail}</small> : null}
            </span>
        </Button>
    );
}
