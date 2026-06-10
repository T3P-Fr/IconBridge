import type { CSSProperties } from "react";
import { Glyph } from "../lib/icons";

type StatCardProps = {
    label: string;
    value: string;
    trend?: string;
    trendUp?: boolean;
    icon: string;
    color: string;
};

/*
Indicateur synthetique facon "stat card".
La pastille d'icone se teinte avec la couleur fournie ; la tendance optionnelle
s'affiche en vert (hausse) ou rouge (baisse).
@param {StatCardProps} props Libelle, valeur, tendance, icone et couleur.
@returns {JSX.Element} Carte d'indicateur.
*/
export function StatCard({ label, value, trend, trendUp = true, icon, color }: StatCardProps) {
    return (
        <article className="card stat-card">
            <div className="stat-card-body">
                <span className="stat-avatar" style={{ "--avatar-color": color } as CSSProperties}>
                    <Glyph glyph={{ name: icon, color }} size="md" />
                </span>
                <span className="stat-copy">
                    <small className="subheader">{label}</small>
                    <span className="stat-value">{value}</span>
                </span>
                {trend ? <span className={`stat-trend ${trendUp ? "up" : "down"}`}>{trend}</span> : null}
            </div>
        </article>
    );
}
