import type { ActionRunner, ResourceModel } from "../types";
import { useI18n } from "../i18n/I18nProvider";
import { PageHeader } from "../components/PageHeader";
import { ResourceWorkbench } from "../components/ResourceWorkbench";

type ResourcesPageProps = {
    mode: "files" | "folders";
    resources: ResourceModel[];
    selectedIds: Set<string>;
    setSelectedIds: (next: Set<string>) => void;
    onRunAction: ActionRunner;
    busy?: boolean;
};

/*
Page Ressources : pilote les extensions (fichiers) ou les dossiers selon `mode`.
L'en-tete change de libelles ; l'atelier (recherche, filtres, selection, actions)
est partage entre les deux usages.
@param {ResourcesPageProps} props Mode, ressources, selection et lanceur d'action.
@returns {JSX.Element} Page de gestion des ressources.
*/
export function ResourcesPage({ mode, resources, selectedIds, setSelectedIds, onRunAction, busy = false }: ResourcesPageProps) {
    const { t } = useI18n();
    const isFiles = mode === "files";

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={isFiles ? t("resources.extensionsTitle") : t("resources.foldersTitle")}
                subtitle={isFiles ? t("resources.extensionsSubtitle") : t("resources.foldersSubtitle")}
                pill={{
                    label: isFiles ? t("resources.mappings", { count: resources.length }) : t("resources.names", { count: resources.length }),
                    tone: "neutral"
                }}
            />

            <ResourceWorkbench
                mode={mode}
                resources={resources}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                onRunAction={onRunAction}
                busy={busy}
            />
        </div>
    );
}
