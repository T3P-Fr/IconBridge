import type { SVGProps } from "react";

/*
Icone "dots-vertical" (Tabler Icons).
Couleur via `currentColor` (propriete CSS `color`), taille via `1em` (`font-size`).
Toute prop SVG (className, style, aria-label...) reste surchargeable.
@param {SVGProps<SVGSVGElement>} props Attributs SVG standard.
@returns {JSX.Element} Icone vectorielle.
*/
export function DotsVertical(props: SVGProps<SVGSVGElement>) {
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
            <path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
            <path d="M11 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
            <path d="M11 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
        </svg>
    );
}
