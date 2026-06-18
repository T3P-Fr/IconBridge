import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Button } from "./Button";

type DeleteButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: ReactNode;
    variant?: "primary" | "secondary" | "ghost" | "link";
};

/*
Bouton de suppression standard : corbeille rouge.
Mutualise le motif "variante danger + icone trash" repete dans plusieurs ecrans
(journal, racines surveillees, lignes de liste) pour ne plus le recopier a la main.
Sans `children`, c'est un bouton-icone carre : pensez alors a fournir `aria-label`.
Avec un libelle, l'icone le precede.
@param {DeleteButtonProps} props Variante, libelle optionnel et attributs bouton (onClick, disabled, aria-label...).
@returns {JSX.Element} Bouton de suppression rouge.
*/
export function DeleteButton({ children, variant = "ghost", className = "", ...rest }: DeleteButtonProps) {
    // La classe `.danger` (CSS) teinte texte et icone en rouge ; l'icone "trash" est imposee.
    return (
        <Button variant={variant} icon="trash" className={`danger ${className}`.trim()} {...rest}>
            {children}
        </Button>
    );
}
