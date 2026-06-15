import type { ActionRunner, ResourceModel } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { ResourceWorkbench } from "../components/ResourceWorkbench";

type ResourcesPageProps = {
    mode: "files" | "folders";
    resources: ResourceModel[];
    selectedIds: Set<string>;
    setSelectedIds: (next: Set<string>) => void;
    onRunAction: ActionRunner;
    busy?: boolean;
    // Edition des racines surveillees : fournie uniquement en mode dossiers.
    rootsDraft?: string;
    setRootsDraft?: (value: string) => void;
    onSaveRoots?: () => void;
    onPickFolder?: () => void;
    onRemoveRoot?: (path: string) => void;
    // Choix du programme d'ouverture : fourni uniquement en mode fichiers.
    onChooseProgram?: () => void;
    onResetProgram?: () => void;
};

/*
Page Ressources : pilote les extensions (fichiers) ou les dossiers selon `mode`.
En mode dossiers, elle expose aussi les racines surveillees, car ce sont elles qui
definissent ou les icones de dossiers sont appliquees (relation directe).
@param {ResourcesPageProps} props Mode, ressources, selection, racines et lanceur d'action.
@returns {JSX.Element} Page de gestion des ressources.
*/
export function ResourcesPage({ mode, resources, selectedIds, setSelectedIds, onRunAction, busy = false, rootsDraft, setRootsDraft, onSaveRoots, onPickFolder, onRemoveRoot, onChooseProgram, onResetProgram }: ResourcesPageProps) {
    const { t } = useI18n();
    const isFiles = mode === "files";
    const showRoots = !isFiles && typeof setRootsDraft === "function" && typeof onSaveRoots === "function";

    // Racines normalisees (une par ligne, lignes vides ignorees) pour l'affichage en table.
    const roots = (rootsDraft ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={isFiles ? t("resources.extensionsTitle") : t("resources.foldersTitle")}
                subtitle={isFiles ? t("resources.extensionsSubtitle") : t("resources.foldersSubtitle")}
                icon={navMeta[isFiles ? "extensions" : "folders"].icon}
                pill={{
                    label: isFiles ? t("resources.mappings", { count: resources.length }) : t("resources.names", { count: resources.length }),
                    tone: "neutral"
                }}
            />

            {/* Racines surveillees (mode dossiers) : definissent les dossiers scannes.
                Ajout/suppression sont persistes immediatement cote serveur, d'ou l'absence
                de bouton "Enregistrer" : un seul bouton "Ajouter un dossier" en en-tete. */}
            {showRoots ? (
                <Panel
                    title={t("settings.watchedRoots")}
                    action={onPickFolder ? (
                        <Button variant="secondary" icon="folder-plus" onClick={onPickFolder} disabled={busy}>{t("settings.pickFolder")}</Button>
                    ) : undefined}
                >
                    <p className="comment-text">{t("settings.watchedRootsHint")}</p>
                    {roots.length > 0 ? (
                        <table className="roots-table">
                            <tbody>
                                {roots.map((root) => (
                                    <tr className="roots-row" key={root}>
                                        <td className="roots-path"><code className="path-value">{root}</code></td>
                                        <td className="roots-actions">
                                            {/* Corbeille rouge : retire la racine de la surveillance. */}
                                            <Button
                                                variant="ghost"
                                                className="danger"
                                                icon="trash"
                                                aria-label={t("settings.removeRoot")}
                                                onClick={() => onRemoveRoot?.(root)}
                                                disabled={busy || !onRemoveRoot}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="comment-text roots-empty">{t("settings.noRoots")}</p>
                    )}
                </Panel>
            ) : null}

            <ResourceWorkbench
                mode={mode}
                resources={resources}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                onRunAction={onRunAction}
                busy={busy}
                onChooseProgram={onChooseProgram}
                onResetProgram={onResetProgram}
            />
        </div>
    );
}
