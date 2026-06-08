const iconPaths = {
    home: "M3 11l9-8 9 8 M5 10v10h14V10 M9 20v-6h6v6",
    code: "M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16",
    folder: "M3 7h7l2 2h9v10H3z",
    wrench: "M14 7a5 5 0 0 0 6 6l-7 7-4-4 7-7a5 5 0 0 0-6-6",
    file: "M6 3h9l5 5v13H6z M15 3v6h5 M9 13h6 M9 17h6",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 12h2 M18 12h2 M12 4v2 M12 18v2 M6.5 6.5l1.4 1.4 M16.1 16.1l1.4 1.4 M17.5 6.5l-1.4 1.4 M7.9 16.1l-1.4 1.4",
    info: "M12 17v-6 M12 7h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    alert: "M12 3l10 18H2z M12 9v5 M12 17h.01",
    restore: "M3 12a9 9 0 1 0 3-6.7 M3 4v7h7",
    download: "M12 3v12 M7 10l5 5 5-5 M5 21h14",
    scan: "M4 7V4h3 M17 4h3v3 M20 17v3h-3 M7 20H4v-3 M8 12h8 M12 8v8",
    refresh: "M21 12a9 9 0 0 1-15.4 6.4 M3 12A9 9 0 0 1 18.4 5.6 M18 2v4h-4 M6 22v-4h4",
    filter: "M4 5h16l-6 7v6l-4 2v-8z",
    more: "M12 6h.01 M12 12h.01 M12 18h.01",
    check: "M20 6L9 17l-5-5",
    plus: "M12 5v14 M5 12h14",
    save: "M5 3h12l2 2v16H5z M8 3v6h8 M8 21v-7h8",
    shield: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"
};

/**
 * Rend une icone vectorielle locale sans ajouter de dependance graphique.
 * @param {{name:string, className?:string}} props Proprietes de l'icone.
 * @returns {JSX.Element} Icone SVG.
 */
export function Icon({ name, className = "" }) {
    const path = iconPaths[name] || iconPaths.info;

    return (
        <span className={`icon ${className}`} aria-hidden="true">
            <svg viewBox="0 0 24 24">
                <path d={path} />
            </svg>
        </span>
    );
}
