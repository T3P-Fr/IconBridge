import { IconPackageLoader } from "../features/icon-packages/IconPackageLoader.jsx";
import { useI18n } from "../i18n/I18nProvider.jsx";
import { Page } from "../components/ui/Page.jsx";

/**
 * Page de preparation des packages d'icones.
 * @returns {JSX.Element} Page d'import non destructif.
 */
export function IconPackagesPage() {
    const { t } = useI18n();

    return (
        <Page title={t("packages.title")} subtitle={t("packages.subtitle")} pill={t("packages.pill")} kind="ok">
            <IconPackageLoader />
        </Page>
    );
}
