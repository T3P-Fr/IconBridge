import type { SVGProps } from "react";

/*
Icone "layout-list" (Tabler Icons).
Couleur via `currentColor` (propriete CSS `color`), taille via `1em` (`font-size`).
Toute prop SVG (className, style, aria-label...) reste surchargeable.
@param {SVGProps<SVGSVGElement>} props Attributs SVG standard.
@returns {JSX.Element} Icone vectorielle.
*/
export function LayoutList(props: SVGProps<SVGSVGElement>) {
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
            <path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -2" />
            <path d="M4 16a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -2" />
        </svg>
    );
}
