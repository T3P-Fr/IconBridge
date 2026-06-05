param(
    [Parameter(Mandatory = $true)]
    [string[]]$Roots,
    [string]$MappingPath = "C:\Dev\IconBridge\windows-icon-mapping.json",
    [string]$FolderNameListPath = "C:\Dev\IconBridge\config\programming-folder-names.txt",
    [string[]]$ExcludedFolderNames = @(".git", ".hg", ".svn"),
    [switch]$ScanExisting,
    [int]$DebounceMilliseconds = 500,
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

        # Explorer affiche l'etat replie pour un dossier standard dans une vue de liste.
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

        # Les evenements du watcher ne garantissent pas la casse du chemin final.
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
Applique une icone a un dossier si son nom existe dans le mapping.

.PARAMETER FolderPath
Dossier a inspecter et eventuellement personnaliser.

.PARAMETER FolderMap
Mapping nom de dossier vers chemin .ico.

.OUTPUTS
Retourne $true quand un dossier a ete personnalise, sinon $false.
#>
function Set-MappedFolderIcon {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FolderPath,

        [Parameter(Mandatory = $true)]
        [hashtable]$FolderMap,

        [Parameter(Mandatory = $true)]
        [string[]]$ExcludedFolderNames
    )

    if (!(Test-Path -LiteralPath $FolderPath -PathType Container)) {
        return $false
    }

    if (Test-IsExcludedFolderPath -FolderPath $FolderPath -ExcludedFolderNames $ExcludedFolderNames) {
        return $false
    }

    $folder = Get-Item -LiteralPath $FolderPath -Force
    $key = $folder.Name.ToLowerInvariant()

    if (!$FolderMap.ContainsKey($key)) {
        return $false
    }

    $iconPath = $FolderMap[$key]
    if (!(Test-Path -LiteralPath $iconPath)) {
        Write-Warning "Icone absente pour dossier $FolderPath : $iconPath"
        return $false
    }

    $desktopIni = Join-Path $folder.FullName "desktop.ini"
    $content = New-DesktopIniContent -IconPath $iconPath

    # Evite de reecrire inutilement desktop.ini lors des rafales d'evenements Explorer.
    if (Test-Path -LiteralPath $desktopIni) {
        $existingContent = Get-Content -LiteralPath $desktopIni -Raw -ErrorAction SilentlyContinue
        if ($existingContent -eq $content) {
            attrib +h +s $desktopIni | Out-Null
            attrib +r $folder.FullName | Out-Null
            return $false
        }
    }

    # desktop.ini et les attributs sont le mecanisme supporte par Explorer pour les icones de dossiers.
    Set-Content -LiteralPath $desktopIni -Value $content -Encoding Unicode -Force
    attrib +h +s $desktopIni | Out-Null
    attrib +r $folder.FullName | Out-Null

    Write-Host "Dossier personnalise : $($folder.FullName) -> $iconPath"
    return $true
}

<#
.SYNOPSIS
Rafraichit Explorer sans redemarrer toute la session shell.

.OUTPUTS
Aucune valeur de retour.
#>
function Update-ExplorerIcons {
    # Ce rafraichissement leger suffit souvent apres l'ecriture de desktop.ini.
    ie4uinit.exe -show
}

if (!(Test-Path -LiteralPath $MappingPath)) {
    Write-Error "Mapping introuvable : $MappingPath"
    exit 1
}

if (!(Test-Path -LiteralPath $FolderNameListPath)) {
    Write-Error "Liste de dossiers introuvable : $FolderNameListPath"
    exit 1
}

if ([string]::IsNullOrWhiteSpace($ConfirmationText)) {
    $answer = Read-Host "Ce watcher va modifier des desktop.ini sous les racines ciblees. Tapez OUI pour continuer"
} else {
    # Le texte de confirmation permet de lancer l'agent depuis une app ou une tache planifiee.
    $answer = $ConfirmationText
}

if ($answer -ne "OUI") {
    Write-Host "Operation annulee : watcher non demarre."
    exit 0
}

$mappingText = Get-Content -LiteralPath $MappingPath -Raw
$folderNameFilter = Get-FolderNameFilter -Path $FolderNameListPath
$folderMap = Select-FolderIconMap -FolderMap (Get-FolderIconMap -MappingText $mappingText) -FolderNameFilter $folderNameFilter
$watchers = @()
$subscriptions = @()

try {
    foreach ($root in $Roots) {
        if (!(Test-Path -LiteralPath $root -PathType Container)) {
            Write-Warning "Racine ignoree, dossier introuvable : $root"
            continue
        }

        if ($ScanExisting) {
            Get-ChildItem -LiteralPath $root -Directory -Recurse -Force -ErrorAction SilentlyContinue |
                ForEach-Object { [void](Set-MappedFolderIcon -FolderPath $_.FullName -FolderMap $folderMap -ExcludedFolderNames $ExcludedFolderNames) }
            Update-ExplorerIcons
        }

        $watcher = [System.IO.FileSystemWatcher]::new($root)
        $watcher.IncludeSubdirectories = $true
        $watcher.NotifyFilter = [System.IO.NotifyFilters]::DirectoryName
        $watcher.EnableRaisingEvents = $true

        # Les evenements sont traites dans la boucle principale pour garder l'etat et les fonctions disponibles.
        $createdId = "IconBridge.FolderCreated.$($watchers.Count)"
        $renamedId = "IconBridge.FolderRenamed.$($watchers.Count)"
        $subscriptions += Register-ObjectEvent -InputObject $watcher -EventName Created -SourceIdentifier $createdId
        $subscriptions += Register-ObjectEvent -InputObject $watcher -EventName Renamed -SourceIdentifier $renamedId
        $watchers += $watcher

        Write-Host "Watcher actif : $root"
    }

    if ($watchers.Count -eq 0) {
        Write-Error "Aucune racine valide a surveiller."
        exit 1
    }

    Write-Host "IconBridge surveille les dossiers. Ctrl+C pour arreter."

    while ($true) {
        $event = Wait-Event -Timeout 1
        if ($null -eq $event) {
            continue
        }

        Start-Sleep -Milliseconds $DebounceMilliseconds

        $eventArgs = $event.SourceEventArgs
        $candidatePath = $eventArgs.FullPath

        if (Test-Path -LiteralPath $candidatePath -PathType Container) {
            $changed = Set-MappedFolderIcon -FolderPath $candidatePath -FolderMap $folderMap -ExcludedFolderNames $ExcludedFolderNames
            if ($changed) {
                Update-ExplorerIcons
            }
        }

        Remove-Event -EventIdentifier $event.EventIdentifier
    }
}
finally {
    foreach ($subscription in $subscriptions) {
        Unregister-Event -SubscriptionId $subscription.Id -ErrorAction SilentlyContinue
    }

    foreach ($watcher in $watchers) {
        $watcher.EnableRaisingEvents = $false
        $watcher.Dispose()
    }
}
