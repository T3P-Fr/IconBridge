type IconBridgeMapping = {
    fileExtensions?: Record<string, string>;
    fileNames?: Record<string, string>;
    folderNames?: Record<string, string>;
};

type PackageType = "icons-with-mapping" | "icons-only" | "mapping-only" | "empty";

/*
Compte les familles principales d'un mapping compatible IconBridge.
@param {object|null} mapping Mapping parse.
@returns {{fileExtensions:number,fileNames:number,folderNames:number}} Compteurs.
*/
export function countMappingEntries(mapping: IconBridgeMapping | null) {
    return {
        fileExtensions: Object.keys(mapping?.fileExtensions || {}).length,
        fileNames: Object.keys(mapping?.fileNames || {}).length,
        folderNames: Object.keys(mapping?.folderNames || {}).length
    };
}

/*
Lit un fichier JSON selectionne dans le navigateur.
@param {File} file Fichier JSON.
@returns {Promise<object>} Mapping parse.
*/
export async function readMappingFile(file: File): Promise<IconBridgeMapping> {
    const text = await file.text();
    return JSON.parse(text);
}

/*
Detecte le type de package selon les pieces chargees.
@param {object|null} mapping Mapping optionnel.
@param {File[]} iconFiles Icones optionnelles.
@returns {"icons-with-mapping"|"icons-only"|"mapping-only"|"empty"} Type lisible par l'UI.
*/
export function detectPackageType(mapping: IconBridgeMapping | null, iconFiles: File[]): PackageType {
    if (mapping && iconFiles.length > 0) {
        return "icons-with-mapping";
    }

    if (iconFiles.length > 0) {
        return "icons-only";
    }

    if (mapping) {
        return "mapping-only";
    }

    return "empty";
}

/*
Filtre les fichiers qui ressemblent a des icones exploitables par la suite.
@param {FileList|File[]} files Fichiers selectionnes.
@returns {File[]} Icones candidates.
*/
export function filterIconFiles(files: FileList | File[] | null): File[] {
    return Array.from(files || []).filter((file) => /\.(ico|png|svg|webp)$/i.test(file.name));
}
