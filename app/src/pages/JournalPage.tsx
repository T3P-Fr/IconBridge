import { useMemo, useState } from "react";
import type { ActivityEntryModel, ServerState } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { ConfirmModal } from "../components/ConfirmModal";
import { Glyph, Icon } from "../lib/icons";

type JournalPageProps = {
    data: ServerState;
    onRefresh: () => void;
    onClear: () => void;
    busy?: boolean;
};

/*
Associe la nature d'une entree de journal a son icone Tabler.
@param {string|undefined} kind Nature de l'entree (folder, code, alert...).
@returns {string} Clef d'icone Tabler.
*/
function activityIcon(kind?: string): string {
    const icons: Record<string, string> = {
        folder: "folder",
        code: "code",
        alert: "alert",
        restore: "restore",
        eye: "eye",
        settings: "settings"
    };

    return icons[String(kind || "")] || "point";
}

/*
Page Journal : historique complet et local des actions lancees par IconBridge.
Le corps est une vraie table a trois colonnes (icone, activite, date), avec un champ
de recherche et l'inversion du tri par date. Contrairement a l'accueil, rien n'est tronque.
@param {JournalPageProps} props Etat serveur et rafraichissement.
@returns {JSX.Element} Page de journal.
*/
export function JournalPage({ data, onRefresh, onClear, busy = false }: JournalPageProps) {
    const { t } = useI18n();
    const entries = data.activityLog || [];

    // Recherche plein texte (message + detail) et sens du tri par date (recent d'abord par defaut).
    const [query, setQuery] = useState("");
    const [sortDesc, setSortDesc] = useState(true);
    // Modal de confirmation du vidage du journal.
    const [confirmClear, setConfirmClear] = useState(false);

    /*
    Confirme le vidage : declenche l'action serveur puis ferme la modal.
    */
    function handleClearConfirmed() {
        onClear();
        setConfirmClear(false);
    }

    /*
    Horodatage comparable d'une entree : on s'appuie sur createdAt (ISO) quand il existe.
    @param {ActivityEntryModel} entry Entree de journal.
    @returns {number} Millisecondes depuis l'epoque, ou 0 si inconnu.
    */
    function timestamp(entry: ActivityEntryModel): number {
        return Date.parse(entry.createdAt || "") || 0;
    }

    // Entrees filtrees par la recherche puis triees par date selon le sens choisi.
    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        const filtered = needle
            ? entries.filter((entry) =>
                `${entry.message || ""} ${entry.detail || ""}`.toLowerCase().includes(needle))
            : entries;

        return [...filtered].sort((a, b) => sortDesc ? timestamp(b) - timestamp(a) : timestamp(a) - timestamp(b));
    }, [entries, query, sortDesc]);

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("journal.title")}
                subtitle={t("journal.subtitle")}
                icon={navMeta.journal.icon}
                pill={{ label: t("journal.entries", { count: entries.length }), tone: "ok" }}
            />

            <Panel
                title={t("journal.activity")}
                action={(
                    <>
                        <Button variant="ghost" className="danger" icon="trash" onClick={() => setConfirmClear(true)} disabled={busy || entries.length === 0}>
                            {t("journal.clear")}
                        </Button>
                        <Button variant="ghost" icon="refresh" onClick={onRefresh} disabled={busy}>{t("common.refresh")}</Button>
                    </>
                )}
            >
                {/* Barre d'outils : recherche plein texte + inversion du tri par date. */}
                <div className="journal-toolbar">
                    <label className="search-field">
                        <Icon name="search" className="search-field-icon" />
                        <input
                            className="search-field-input"
                            type="search"
                            value={query}
                            placeholder={t("journal.search")}
                            onChange={(event) => setQuery(event.target.value)}
                        />
                    </label>
                    <Button
                        variant="ghost"
                        icon="chevron-down"
                        className={sortDesc ? "" : "sort-asc"}
                        onClick={() => setSortDesc((value) => !value)}
                    >
                        {sortDesc ? t("journal.sortNewest") : t("journal.sortOldest")}
                    </Button>
                </div>

                {visible.length > 0 ? (
                    <table className="journal-table">
                        <thead>
                            <tr>
                                <th className="journal-col-icon" aria-label={t("common.icon")} />
                                <th className="journal-col-activity">{t("journal.colActivity")}</th>
                                {/* En-tete Date cliquable : bascule aussi le sens du tri. */}
                                <th className="journal-col-date">
                                    <button type="button" className="journal-sort" onClick={() => setSortDesc((value) => !value)}>
                                        {t("journal.colDate")}
                                        <Icon name="chevron-down" className={`journal-sort-icon ${sortDesc ? "" : "asc"}`.trim()} />
                                    </button>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((entry, index) => (
                                <tr key={`${entry.createdAt || entry.time || "log"}-${index}`}>
                                    <td className="journal-col-icon">
                                        <Glyph
                                            glyph={{ type: "symbol", name: activityIcon(entry.kind), color: entry.kind === "alert" ? "var(--yellow)" : undefined }}
                                            size="md"
                                        />
                                    </td>
                                    <td className="journal-col-activity">
                                        <strong className="heading-text">{entry.message}</strong>
                                        {entry.detail ? <small className="comment-text">{entry.detail}</small> : null}
                                    </td>
                                    <td className="journal-col-date">
                                        <span className="tagline-text">{entry.time || entry.createdAt}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="comment-text journal-empty">{query.trim() ? t("journal.noMatch") : t("journal.empty")}</p>
                )}
            </Panel>

            {/* Modal de confirmation avant le vidage definitif du journal. */}
            <ConfirmModal
                open={confirmClear}
                title={t("journal.clearTitle")}
                message={t("journal.clearMessage")}
                confirmLabel={t("journal.clearConfirm")}
                danger
                busy={busy}
                onConfirm={handleClearConfirmed}
                onCancel={() => setConfirmClear(false)}
            />
        </div>
    );
}
