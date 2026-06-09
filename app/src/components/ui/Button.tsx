import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "../../lib/icons";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: ReactNode;
    icon?: string;
    variant?: string;
    className?: string;
};

/*
Bouton unifie : icone, variante et libelle sont geres au meme endroit.
Cela evite que les classes `primary-button`, `secondary-button`, etc. divergent.
@param {{children:React.ReactNode, icon?:string, variant?:string, className?:string, type?:string, title?:string, disabled?:boolean, onClick?:Function}} props Proprietes du bouton.
@returns {JSX.Element} Bouton stylise.
*/
export function Button({ children, icon, variant = "secondary", className = "", type = "button", ...buttonProps }: ButtonProps) {
    const variantClass = {
        primary: "primary-button",
        secondary: "secondary-button",
        icon: "icon-button",
        link: "link-button",
        action: "action-card",
        inline: "inline-action",
        maintenance: "maintenance-card"
    }[variant] || variant;

    return (
        <button className={`${variantClass} ${className}`.trim()} type={type} {...buttonProps}>
            {icon ? <Icon name={icon} /> : null}
            {children}
        </button>
    );
}
