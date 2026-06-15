import { useState, type ChangeEvent } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { countMappingEntries, detectPackageType, filterIconFiles, readMappingFile } from "../features/icon-packages/iconPackageUtils";
import { PageHeader } from "../components/PageHeader";
import { navMeta } from "../components/Layout";
import { Panel } from "../components/Panel";
import { StatusPill } from "../components/StatusPill";
import { Icon } from "../lib/icons";

type IconBridgeMapping = {
    fileExtensions?: Record<string, string>;
    fileNames?: Record<string, string>;
    folderNames?: Record<string, string>;
};

/*
Page Packs d'icones : previsualisation client d'un mapping JSON et/ou d'icones.
Aucune ecriture disque ni registre : c'est une preparation avant une future
installation cote serveur. Tout reste en memoire du navigateur.
@returns {JSX.Element} Page d'import preparatoire.
*/
export function IconPackagesPage() {
    const { t } = useI18n();
    const [mapping, setMapping] = useState<IconBridgeMapping | null>(null);
    const [mappingName, setMappingName] = useState("");
    const [icons, setIcons] = useState<File[]>([]);
    const [error, setError] = useState("");

    /*
    Lit et parse le mapping JSON choisi, en signalant un fichier invalide.
    @param {ChangeEvent<HTMLInputElement>} event Evenement du champ fichier.
    */
    async function handleMappingChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        try {
            const parsed = await readMappingFile(file);
            setMapping(parsed);
            setMappingName(file.name);
            setError("");
        } catch {
            setMapping(null);
            setMappingName("");
            setError(t("packages.invalidMapping"));
        }
    }

    /*
    Conserve uniquement les fichiers qui ressemblent a des icones exploitables.
    @param {ChangeEvent<HTMLInputElement>} event Evenement du champ fichier.
    */
    function handleIconsChange(event: ChangeEvent<HTMLInputElement>) {
        setIcons(filterIconFiles(event.target.files));
    }

    const counts = countMappingEntries(mapping);
    const packageType = detectPackageType(mapping, icons);
    const typeLabel = packageType === "icons-only" ? t("packages.iconsOnly") : packageType === "icons-with-mapping" ? t("packages.iconsWithMapping") : t("packages.mappingCard");

    return (
        <div className="page">
            <PageHeader
                pretitle={t("common.brand")}
                title={t("packages.title")}
                subtitle={t("packages.subtitle")}
                icon={navMeta.iconPackages.icon}
                pill={{ label: t("packages.pill"), tone: "neutral" }}
            />

            {/* Explication du fonctionnement pour l'utilisateur, avant les actions d'import. */}
            <Panel title={t("packages.introTitle")}>
                <p className="comment-text">{t("packages.intro")}</p>
            </Panel>

            <section className="page-split">
                <div className="page-split-main">
                    {/* Chargement du mapping JSON. */}
                    <Panel title={t("packages.mappingCard")}>
                        <p className="comment-text">{t("packages.mappingHint")}</p>
                        <div className="package-row">
                            <label className="file-input">
                                <Icon name="download" />
                                <span>{t("packages.chooseMapping")}</span>
                                <input type="file" accept="application/json,.json" onChange={handleMappingChange} hidden />
                            </label>
                            <StatusPill
                                label={mappingName ? t("packages.mappingLoaded", { name: mappingName }) : t("packages.noMapping")}
                                tone={mappingName ? "ok" : "warning"}
                            />
                        </div>
                        {error ? <p className="comment-text package-error">{error}</p> : null}
                    </Panel>

                    {/* Chargement des icones. */}
                    <Panel title={t("packages.iconsCard")}>
                        <p className="comment-text">{t("packages.iconsHint")}</p>
                        <div className="package-row">
                            <label className="file-input">
                                <Icon name="photo" />
                                <span>{t("packages.chooseIcons")}</span>
                                <input type="file" accept=".ico,.png,.svg,.webp" multiple onChange={handleIconsChange} hidden />
                            </label>
                            <StatusPill
                                label={icons.length > 0 ? t("packages.iconsLoaded", { count: icons.length }) : t("packages.noIcons")}
                                tone={icons.length > 0 ? "ok" : "warning"}
                            />
                        </div>
                    </Panel>
                </div>

                <aside className="page-split-aside">
                    {/* Resume du package detecte. */}
                    <Panel title={t("packages.packageSummary")}>
                        <div className="summary-row">
                            <span className="tagline-text">{t("packages.packageType")}</span>
                            <strong className="heading-text">{typeLabel}</strong>
                        </div>
                        <ul className="summary-grid">
                            <li><span className="summary-value">{counts.fileExtensions}</span><small className="comment-text">{t("packages.fileExtensions")}</small></li>
                            <li><span className="summary-value">{counts.fileNames}</span><small className="comment-text">{t("packages.fileNames")}</small></li>
                            <li><span className="summary-value">{counts.folderNames}</span><small className="comment-text">{t("packages.folderNames")}</small></li>
                        </ul>
                        <p className="comment-text package-note">{t("packages.clientOnly")}</p>
                    </Panel>
                </aside>
            </section>
        </div>
    );
}
