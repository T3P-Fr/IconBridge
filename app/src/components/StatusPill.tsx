import type { StatusKind } from "../types";

type StatusPillProps = {
    label: string;
    tone?: StatusKind;
};

/*
Pastille de statut compacte : point colore + libelle, sur un fond teinte.
Sert d'indicateur d'etat dans les en-tetes de page et les panneaux.
@param {StatusPillProps} props Libelle et tonalite (ok/warning/danger/neutral).
@returns {JSX.Element} Pastille de statut.
*/
export function StatusPill({ label, tone = "neutral" }: StatusPillProps) {
    return (
        <span className={`status-pill tone-${tone}`}>
            <span className="status-pill-dot" />
            {label}
        </span>
    );
}
