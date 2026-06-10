import type { SVGProps } from "react";

/*
Icone "player-play" (Tabler Icons).
Couleur via `currentColor` (propriete CSS `color`), taille via `1em` (`font-size`).
Toute prop SVG (className, style, aria-label...) reste surchargeable.
@param {SVGProps<SVGSVGElement>} props Attributs SVG standard.
@returns {JSX.Element} Icone vectorielle.
*/
export function PlayerPlay(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            <path d="M7 4v16l13 -8l-13 -8" />
        </svg>
    );
}
