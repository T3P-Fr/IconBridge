import type { SVGProps } from "react";

/*
Icone "moon" (Tabler Icons).
Couleur via `currentColor` (propriete CSS `color`), taille via `1em` (`font-size`).
Toute prop SVG (className, style, aria-label...) reste surchargeable.
@param {SVGProps<SVGSVGElement>} props Attributs SVG standard.
@returns {JSX.Element} Icone vectorielle.
*/
export function Moon(props: SVGProps<SVGSVGElement>) {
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
            <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008" />
        </svg>
    );
}
