import { useMemo, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider.jsx";
import { Panel } from "../../components/ui/Panel.jsx";
import { StatusBadge } from "../../components/ui/StatusBadge.jsx";
import { Icon } from "../../lib/icons.jsx";
import { countMappingEntries, detectPackageType, filterIconFiles, readMappingFile } from "./iconPackageUtils.js";

/**
 * Chargeur de package d'icones en mode apercu.
 * Il prepare l'architecture d'import sans ecriture disque ni action Windows.
 * @returns {JSX.Element} Interface de chargement.
 */
export function IconPackageLoader() {
    const { t } = useI18n();
    const [mappingName, setMappingName] = useState("");
    const [mapping, setMapping] = useState(null);
    const [icons, setIcons] = useState([]);
    const [error, setError] = useState("");

    const counts = useMemo(() => countMappingEntries(mapping), [mapping]);
    const packageType = detectPackageType(mapping, icons);
    const typeLabel = {
        "icons-with-mapping": t("packages.iconsWithMapping"),
        "icons-only": t("packages.iconsOnly"),
        "mapping-only": t("packages.mappingCard"),
        empty: t("packages.noMapping")
    }[packageType];

    /**
     * Lit un mapping JSON et garde seulement son apercu en memoire.
     * @param {React.ChangeEvent<HTMLInputElement>} event Evenement input fichier.
     */
    async function handleMappingChange(event) {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        try {
            setMapping(await readMappingFile(file));
            setMappingName(file.name);
            setError("");
        } catch {
            setMapping(null);
            setMappingName("");
            setError(t("packages.invalidMapping"));
        }
    }

    /**
     * Garde la liste des icones selectionnees sans transferer leur contenu au serveur.
     * @param {React.ChangeEvent<HTMLInputElement>} event Evenement input fichiers.
     */
    function handleIconsChange(event) {
        setIcons(filterIconFiles(event.target.files));
    }

    return (
        <section className="package-layout">
            <Panel title={t("packages.mappingCard")}>
                <div className="package-card-body">
                    <p>{t("packages.mappingHint")}</p>
                    <label className="file-loader">
                        <input type="file" accept="application/json,.json" onChange={handleMappingChange} />
                        <span className="secondary-button pseudo-button"><Icon name="file" />{t("packages.chooseMapping")}</span>
                    </label>
                    <StatusBadge kind={mapping ? "ok" : "warning"} value={mapping ? t("packages.mappingLoaded", { name: mappingName }) : t("packages.noMapping")} detail={error} />
                </div>
            </Panel>

            <Panel title={t("packages.iconsCard")}>
                <div className="package-card-body">
                    <p>{t("packages.iconsHint")}</p>
                    <label className="file-loader">
                        <input type="file" accept=".ico,.png,.svg,.webp" multiple onChange={handleIconsChange} />
                        <span className="secondary-button pseudo-button"><Icon name="folder" />{t("packages.chooseIcons")}</span>
                    </label>
                    <StatusBadge kind={icons.length ? "ok" : "warning"} value={icons.length ? t("packages.iconsLoaded", { count: icons.length }) : t("packages.noIcons")} />
                </div>
            </Panel>

            <Panel title={t("packages.packageSummary")} className="package-summary">
                <div className="summary-grid">
                    <span>{t("packages.packageType")}</span>
                    <strong>{typeLabel}</strong>
                    <span>{t("packages.fileExtensions")}</span>
                    <strong>{counts.fileExtensions}</strong>
                    <span>{t("packages.fileNames")}</span>
                    <strong>{counts.fileNames}</strong>
                    <span>{t("packages.folderNames")}</span>
                    <strong>{counts.folderNames}</strong>
                </div>
                <p className="package-note">{t("packages.clientOnly")}</p>
            </Panel>
        </section>
    );
}
