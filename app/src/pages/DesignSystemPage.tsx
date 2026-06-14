import { useState } from "react";
import type { IconItemModel } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { ActionCard } from "../components/ActionCard";
import { StatCard } from "../components/StatCard";
import { StatusPill } from "../components/StatusPill";
import { IconList } from "../components/IconList";
import { TaskFrame } from "../components/TaskFrame";
import { Glyph } from "../lib/icons";
import { tablerIcons } from "../components/svg";

/*
Planche d'icones : on deduplique le registre (une meme icone a plusieurs clefs)
en gardant la premiere clef rencontree comme libelle.
*/
const iconBoard = (() => {
    const seen = new Set<unknown>();
    return Object.entries(tablerIcons).filter(([, Component]) => {
        if (seen.has(Component)) {
            return false;
        }
        seen.add(Component);
        return true;
    });
})();

/*
Echelle de profondeur definie dans :root (du fond a l'avant-plan, 11 paliers).
On se contente de referencer les variables CSS : la source reste le theme, ici on
ne fait que les visualiser dans l'ordre du degrade (BG100 -> MG100 -> FG100).
*/
const groundScale = [
    { name: "BG100 · Background", variable: "--color__BG100" },
    { name: "BG080", variable: "--color__BG080" },
    { name: "BG060", variable: "--color__BG060" },
    { name: "BG040", variable: "--color__BG040" },
    { name: "BG020", variable: "--color__BG020" },
    { name: "MG100 · Middleground", variable: "--color__MG100" },
    { name: "FG020", variable: "--color__FG020" },
    { name: "FG040", variable: "--color__FG040" },
    { name: "FG060", variable: "--color__FG060" },
    { name: "FG080", variable: "--color__FG080" },
    { name: "FG100 · Foreground", variable: "--color__FG100" }
];

/*
Donnees de demonstration pour illustrer IconList/IconView (etats et tonalites varies).
*/
const demoItems: IconItemModel[] = [
    {
        id: "ds-folder",
        title: "Dossier projet",
        tagline: "C:\\Dev\\IconBridge",
        comment: "Icone personnalisee appliquee.",
        glyph: { type: "symbol", name: "folder", color: "var(--system-accent)" },
        status: { tone: "ok", label: "Synchronise", color: "var(--green)" },
        selectable: true
    },
    {
        id: "ds-file",
        title: "Fichier .ico",
        tagline: "logo-bridge.ico",
        comment: "256x256, 5 tailles embarquees.",
        glyph: { type: "symbol", name: "file", color: "var(--yellow)" },
        status: { tone: "warning", label: "A verifier", color: "var(--yellow)" },
        selectable: true
    },
    {
        id: "ds-shield",
        title: "Acces protege",
        tagline: "Necessite une elevation",
        glyph: { type: "symbol", name: "shield", color: "var(--violet)" },
        status: { tone: "danger", label: "Bloque", color: "var(--red)" },
        selectable: true
    }
];

/*
Page Design system : galerie vivante des composants reels du kit.
Elle sert de reference visuelle (boutons, pastilles, cartes, listes, cadre, icones)
en attendant, et reutilise exactement les memes composants que le reste de l'app.
@returns {JSX.Element} Galerie du systeme de design.
*/
export function DesignSystemPage() {
    const { t } = useI18n();
    const [variant, setVariant] = useState<"line" | "card">("line");
    const [selected, setSelected] = useState<Set<string>>(new Set(["ds-folder"]));

    /*
    Bascule la selection d'un item de la liste de demonstration.
    @param {string} id Identifiant de l'item.
    @param {boolean} checked Nouvel etat de la case.
    */
    function toggle(id: string, checked: boolean) {
        const next = new Set(selected);
        checked ? next.add(id) : next.delete(id);
        setSelected(next);
    }

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("nav.designSystem")}
                subtitle={t("designSystem.subtitle")}
                icon={navMeta.designSystem.icon}
                pill={{ label: t("common.local"), tone: "neutral" }}
            />

            {/* Echelle de couleurs "ground" : du fond a l'avant-plan. */}
            <Panel title="Echelle de couleurs">
                <div className="color-scale">
                    {groundScale.map((step) => (
                        <div className="color-scale-item" key={step.variable}>
                            <span className="color-scale-swatch" style={{ background: `var(${step.variable})` }} />
                            <span className="color-scale-name heading-text">{step.name}</span>
                            <code className="color-scale-var">{step.variable}</code>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* Boutons : toutes les variantes, avec icone, sans label, et etat actif. */}
            <Panel title="Button">
                <div className="gallery-row">
                    <Button variant="primary" icon="save">Enregistrer</Button>
                    <Button variant="secondary" icon="refresh">Rafraichir</Button>
                    <Button variant="ghost" icon="scan">Scanner</Button>
                    <Button variant="link" icon="eye">Apercu</Button>
                    <Button variant="secondary" icon="more" aria-label="Plus d'options" />
                    <Button variant="secondary" icon="check" className="active">Selectionne</Button>
                    <Button variant="primary" icon="save" disabled>Desactive</Button>
                </div>
            </Panel>

            {/* StatusPill : les quatre tonalites. */}
            <Panel title="StatusPill">
                <div className="gallery-row">
                    <StatusPill label="OK" tone="ok" />
                    <StatusPill label="Attention" tone="warning" />
                    <StatusPill label="Erreur" tone="danger" />
                    <StatusPill label="Neutre" tone="neutral" />
                </div>
            </Panel>

            {/* StatCard : indicateurs synthetiques. */}
            <Panel title="StatCard">
                <section className="stat-grid">
                    <StatCard label="Extensions" value="54" trend="+3" icon="code" color="var(--system-accent)" />
                    <StatCard label="Dossiers" value="52" trend="+1" icon="folder" color="var(--green)" />
                    <StatCard label="En attente" value="5" trend="-2" trendUp={false} icon="history" color="var(--yellow)" />
                    <StatCard label="Erreurs" value="1" icon="alert" color="var(--red)" />
                </section>
            </Panel>

            {/* ActionCard : trois tailles d'empilement. */}
            <Panel title="ActionCard">
                <div className="gallery-row">
                    <ActionCard size="sm" icon="download" title="Importer" description="Depuis un dossier" />
                    <ActionCard size="md" icon="scan" title="Scanner les icones" description="Analyse le dossier courant" />
                    <ActionCard size="lg" icon="restore" title="Restaurer" description="Revenir aux icones par defaut" />
                </div>
            </Panel>

            {/* TaskFrame + IconList : cadre complet avec bascule liste/cartes et selection. */}
            <TaskFrame
                heading="TaskFrame + IconList"
                tagline="Cadre de tache englobant une liste d'icones, avec actions d'en-tete et barre d'actions."
                headerActions={(
                    <span className="view-switch">
                        <Button variant="ghost" icon="list" aria-label="Vue liste" className={variant === "line" ? "active" : ""} onClick={() => setVariant("line")} />
                        <Button variant="ghost" icon="grid" aria-label="Vue cartes" className={variant === "card" ? "active" : ""} onClick={() => setVariant("card")} />
                    </span>
                )}
                actionBar={(
                    <>
                        <Button variant="secondary" icon="plus">Ajouter</Button>
                        <Button variant="ghost" icon="filter">Filtrer</Button>
                        <Button variant="ghost" icon="check">Tout selectionner</Button>
                    </>
                )}
            >
                <IconList items={demoItems} variant={variant} selectedIds={selected} onToggle={toggle} />
            </TaskFrame>

            {/* Planche d'icones Tabler : rendues via le Glyph partage. */}
            <Panel title={`Icones (${iconBoard.length})`}>
                <div className="icon-board">
                    {iconBoard.map(([key]) => (
                        <span className="icon-board-cell" key={key} title={key}>
                            <Glyph glyph={{ type: "symbol", name: key }} size="md" />
                            <small className="comment-text">{key}</small>
                        </span>
                    ))}
                </div>
            </Panel>
        </div>
    );
}
