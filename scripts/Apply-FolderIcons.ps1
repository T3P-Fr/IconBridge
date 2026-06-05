param(
    [Parameter(Mandatory = $true)]
    [string]$Root,
    [string]$MappingPath = "C:\Dev\IconBridge\windows-icon-mapping.json",
    [string]$FolderNameListPath = "C:\Dev\IconBridge\config\programming-folder-names.txt",
    [string[]]$ExcludedFolderNames = @(".git", ".hg", ".svn"),
    [switch]$Apply,
    [string]$ConfirmationText = ""
)

<#
.SYNOPSIS
Lit les icones de dossiers depuis le mapping sans parser tout le JSON.

.PARAMETER MappingText
Contenu brut de windows-icon-mapping.json.

.OUTPUTS
Retourne une hashtable indexee par nom de dossier en minuscules.
#>
function Get-FolderIconMap {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MappingText
    )

    $folderMap = @{}
    $pattern = '(?s)"([^"]+)"\s*:\s*\{\s*"collapsed"\s*:\s*"([^"]+)"\s*,\s*"expanded"\s*:\s*"([^"]+)"\s*\}'
    $matches = [regex]::Matches($MappingText, $pattern)

    foreach ($match in $matches) {
        $folderName = $match.Groups[1].Value.ToLowerInvariant()
        $collapsedIcon = [regex]::Unescape($match.Groups[2].Value)

        # Windows Explorer utilise l'icone repliee dans desktop.ini pour l'affichage standard.
        $folderMap[$folderName] = $collapsedIcon
    }

    return $folderMap
}

<#
.SYNOPSIS
Lit les noms de dossiers autorises depuis un fichier texte.

.PARAMETER Path
Chemin du fichier contenant un nom de dossier par ligne.

.OUTPUTS
Retourne une hashtable de noms normalises en minuscules.
#>
function Get-FolderNameFilter {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    if (!(Test-Path -LiteralPath $Path)) {
        Write-Error "Liste de dossiers introuvable : $Path"
        exit 1
    }

    $folderNameFilter = @{}

    foreach ($line in Get-Content -LiteralPath $Path) {
        $trimmedLine = $line.Trim()
        if ([string]::IsNullOrWhiteSpace($trimmedLine) -or $trimmedLine.StartsWith("#")) {
            continue
        }

        # Les comparaisons de noms de dossiers doivent rester insensibles a la casse.
        $folderNameFilter[$trimmedLine.ToLowerInvariant()] = $true
    }

    return $folderNameFilter
}

<#
.SYNOPSIS
Limite le mapping de dossiers aux noms autorises.

.PARAMETER FolderMap
Mapping complet issu de windows-icon-mapping.json.

.PARAMETER FolderNameFilter
Noms de dossiers autorises.

.OUTPUTS
Retourne un mapping filtre.
#>
function Select-FolderIconMap {
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$FolderMap,

        [Parameter(Mandatory = $true)]
        [hashtable]$FolderNameFilter
    )

    $filteredMap = @{}

    foreach ($folderName in $FolderNameFilter.Keys) {
        if ($FolderMap.ContainsKey($folderName)) {
            $filteredMap[$folderName] = $FolderMap[$folderName]
        }
    }

    return $filteredMap
}

<#
.SYNOPSIS
Indique si un chemin traverse un dossier exclu.

.PARAMETER FolderPath
Chemin du dossier a verifier.

.PARAMETER ExcludedFolderNames
Noms de dossiers a ignorer avec leurs enfants.

.OUTPUTS
Retourne $true si le chemin doit etre ignore.
#>
function Test-IsExcludedFolderPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FolderPath,

        [Parameter(Mandatory = $true)]
        [string[]]$ExcludedFolderNames
    )

    $pathParts = $FolderPath -split '[\\/]'
    $excludedSet = @{}

    foreach ($folderName in $ExcludedFolderNames) {
        $excludedSet[$folderName.ToLowerInvariant()] = $true
    }

    foreach ($pathPart in $pathParts) {
        if ($excludedSet.ContainsKey($pathPart.ToLowerInvariant())) {
            return $true
        }
    }

    return $false
}

<#
.SYNOPSIS
Construit le contenu desktop.ini pour appliquer une icone de dossier.

.PARAMETER IconPath
Chemin absolu de l'icone .ico a utiliser.

.OUTPUTS
Retourne le contenu Unicode attendu par Windows Explorer.
#>
function New-DesktopIniContent {
    param(
        [Parameter(Mandatory = $true)]
        [string]$IconPath
    )

    return @"
[.ShellClassInfo]
IconResource=$IconPath,0
IconFile=$IconPath
IconIndex=0
"@
}

<#
.SYNOPSIS
Ecrit desktop.ini et les attributs requis pour une icone de dossier.

.PARAMETER FolderPath
Dossier cible a personnaliser.

.PARAMETER IconPath
Chemin absolu de l'icone .ico a appliquer.

.OUTPUTS
Aucune valeur de retour.
#>
function Set-FolderIcon {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FolderPath,

        [Parameter(Mandatory = $true)]
        [string]$IconPath
    )

    $desktopIni = Join-Path $FolderPath "desktop.ini"
    $content = New-DesktopIniContent -IconPath $IconPath

    # Ces attributs indiquent a Explorer de lire desktop.ini pour ce dossier.
    Set-Content -Path $desktopIni -Value $content -Encoding Unicode -Force
    attrib +h +s $desktopIni
    attrib +r $FolderPath
}

<#
.SYNOPSIS
Rafraichit Explorer apres une application effective.

.OUTPUTS
Aucune valeur de retour.
#>
function Refresh-ExplorerIconCache {
    # Le rafraichissement n'est lance qu'apres confirmation pour eviter de perturber la session.
    ie4uinit.exe -show
    Stop-Process -Name explorer -Force
    Start-Process explorer.exe
}

if (!(Test-Path $Root)) {
    Write-Error "Dossier racine introuvable : $Root"
    exit 1
}

if (!(Test-Path $MappingPath)) {
    Write-Error "Mapping introuvable : $MappingPath"
    exit 1
}

$mappingText = Get-Content $MappingPath -Raw

if ($mappingText -notmatch '"folderNames"\s*:') {
    Write-Error "Section folderNames introuvable dans le mapping."
    exit 1
}

$folderNameFilter = Get-FolderNameFilter -Path $FolderNameListPath
$folderMap = Select-FolderIconMap -FolderMap (Get-FolderIconMap -MappingText $mappingText) -FolderNameFilter $folderNameFilter
$folders = Get-ChildItem $Root -Directory -Recurse -Force -ErrorAction SilentlyContinue
$changed = 0

if ($Apply) {
    if ([string]::IsNullOrWhiteSpace($ConfirmationText)) {
        $answer = Read-Host "Ce script va modifier des desktop.ini sous $Root et rafraichir Explorer. Tapez OUI pour continuer"
    } else {
        # Le texte de confirmation permet une execution non interactive tout en gardant une intention explicite.
        $answer = $ConfirmationText
    }

    if ($answer -ne "OUI") {
        Write-Host "Operation annulee : aucun dossier modifie."
        exit 0
    }
}

foreach ($folder in $folders) {
    if (Test-IsExcludedFolderPath -FolderPath $folder.FullName -ExcludedFolderNames $ExcludedFolderNames) {
        continue
    }

    $key = $folder.Name.ToLowerInvariant()
    if (!$folderMap.ContainsKey($key)) {
        continue
    }

    $icon = $folderMap[$key]
    if (!(Test-Path $icon)) {
        Write-Warning "Icone absente pour dossier $($folder.FullName) : $icon"
        continue
    }

    if ($Apply) {
        Set-FolderIcon -FolderPath $folder.FullName -IconPath $icon
        Write-Host "Applique : $($folder.FullName) -> $icon"
    } else {
        Write-Host "Apercu : $($folder.FullName) -> $icon"
    }

    $changed++
}

if ($Apply) {
    Refresh-ExplorerIconCache
    Write-Host "Dossiers personnalises : $changed"
} else {
    Write-Host "Apercu termine : $changed dossier(s) prepare(s). Relancez avec -Apply pour demander confirmation avant ecriture."
}
