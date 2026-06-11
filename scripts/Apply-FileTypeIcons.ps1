param(
    [string]$MappingPath = "C:\Dev\IconBridge\windows-icon-mapping.json",
    [string]$ExtensionListPath = "C:\Dev\IconBridge\config\programming-extensions.txt",
    [string]$CodeCommandPath = "C:\Program Files\Microsoft VS Code\Code.exe",
    [string[]]$Extensions = @(),
    [switch]$Apply,
    [switch]$ResetUserChoice,
    [string]$ConfirmationText = "",
    [string]$OpenCommandMapPath = ""
)

<#
.SYNOPSIS
Normalise une extension de fichier pour les cles HKCU\Software\Classes.

.PARAMETER Extension
Extension lue depuis la configuration ou passee au script.

.OUTPUTS
Retourne l'extension avec un point initial.
#>
function Normalize-Extension {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Extension
    )

    if ($Extension.StartsWith(".")) {
        return $Extension
    }

    return ".$Extension"
}

<#
.SYNOPSIS
Lit une liste d'extensions depuis un fichier texte.

.PARAMETER Path
Chemin du fichier contenant une extension par ligne.

.OUTPUTS
Retourne les extensions normalisees, sans doublon.
#>
function Get-ExtensionList {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    if (!(Test-Path -LiteralPath $Path)) {
        Write-Error "Liste d'extensions introuvable : $Path"
        exit 1
    }

    $extensionSet = [ordered]@{}

    foreach ($line in Get-Content -LiteralPath $Path) {
        $trimmedLine = $line.Trim()
        if ([string]::IsNullOrWhiteSpace($trimmedLine) -or $trimmedLine.StartsWith("#")) {
            continue
        }

        # La liste reste humaine, mais le registre a besoin d'extensions au format .ext.
        $extension = Normalize-Extension -Extension $trimmedLine
        $extensionSet[$extension] = $true
    }

    return @($extensionSet.Keys)
}

<#
.SYNOPSIS
Construit un ProgID stable et dedie a une extension.

.PARAMETER Extension
Extension normalisee, par exemple ".tsx".

.OUTPUTS
Retourne le nom du ProgID, par exemple "VSCodeIcons_tsx".
#>
function Get-ProgIdForExtension {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Extension
    )

    # Le nom reste lisible tout en evitant les caracteres invalides dans une cle de classe.
    $safeName = $Extension.TrimStart(".") -replace "[^a-zA-Z0-9_]", "_"
    return "VSCodeIcons_$safeName"
}

<#
.SYNOPSIS
Ecrit les cles registre necessaires pour une extension.

.PARAMETER Extension
Extension normalisee a associer au ProgID.

.PARAMETER ProgId
ProgID dedie qui porte l'icone et la commande d'ouverture.

.PARAMETER IconPath
Chemin de l'icone .ico a declarer dans DefaultIcon.

.PARAMETER OpenCommand
Commande shell\open\command a executer au double-clic.

.OUTPUTS
Aucune valeur de retour.
#>
function Set-FileTypeProgId {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Extension,

        [Parameter(Mandatory = $true)]
        [string]$ProgId,

        [Parameter(Mandatory = $true)]
        [string]$IconPath,

        [Parameter(Mandatory = $true)]
        [string]$OpenCommand
    )

    # Chaque extension pointe vers son propre ProgID pour ne jamais toucher Applications\Code.exe.
    New-Item -Path "HKCU:\Software\Classes\$Extension" -Force | Out-Null
    Set-Item -Path "HKCU:\Software\Classes\$Extension" -Value $ProgId
    Set-ItemProperty -Path "HKCU:\Software\Classes\$Extension" -Name "Content Type" -Value "text/plain"
    Set-ItemProperty -Path "HKCU:\Software\Classes\$Extension" -Name "PerceivedType" -Value "text"

    # Certaines extensions comme .ts heritent de metadonnees systeme video ; cette valeur renforce l'icone cote HKCU.
    New-Item -Path "HKCU:\Software\Classes\$Extension\DefaultIcon" -Force | Out-Null
    Set-Item -Path "HKCU:\Software\Classes\$Extension\DefaultIcon" -Value "`"$IconPath`""

    if ($Extension -eq ".ts") {
        # Windows associe .ts aux flux video MPEG ; ces handlers HKCU vides masquent les handlers video HKLM.
        New-Item -Path "HKCU:\Software\Classes\.ts\ShellEx\{BB2E617C-0920-11D1-9A0B-00C04FC2D6C1}" -Force | Out-Null
        Set-Item -Path "HKCU:\Software\Classes\.ts\ShellEx\{BB2E617C-0920-11D1-9A0B-00C04FC2D6C1}" -Value ""

        New-Item -Path "HKCU:\Software\Classes\.ts\ShellEx\{e357fccd-a995-4576-b01f-234630154e96}" -Force | Out-Null
        Set-Item -Path "HKCU:\Software\Classes\.ts\ShellEx\{e357fccd-a995-4576-b01f-234630154e96}" -Value ""
    }

    # Le ProgID porte a la fois l'icone et la commande afin de preserver le double-clic VS Code.
    New-Item -Path "HKCU:\Software\Classes\$ProgId\DefaultIcon" -Force | Out-Null
    Set-Item -Path "HKCU:\Software\Classes\$ProgId\DefaultIcon" -Value "`"$IconPath`""

    New-Item -Path "HKCU:\Software\Classes\$ProgId\shell\open\command" -Force | Out-Null
    Set-Item -Path "HKCU:\Software\Classes\$ProgId\shell\open\command" -Value $OpenCommand

    # Cette couche par extension aide Explorer lorsque UserChoice masque le ProgID principal.
    New-Item -Path "HKCU:\Software\Classes\SystemFileAssociations\$Extension\DefaultIcon" -Force | Out-Null
    Set-Item -Path "HKCU:\Software\Classes\SystemFileAssociations\$Extension\DefaultIcon" -Value "`"$IconPath`""
}

<#
.SYNOPSIS
Lit le ProgID UserChoice defini par Windows pour une extension.

.PARAMETER Extension
Extension normalisee a inspecter, par exemple ".tsx".

.OUTPUTS
Retourne le ProgID UserChoice si Windows en impose un, sinon $null.
#>
function Get-UserChoiceProgId {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Extension
    )

    $userChoicePath = "Registry::HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\$Extension\UserChoice"

    if (!(Test-Path $userChoicePath)) {
        return $null
    }

    # UserChoice a priorite sur HKCU:\Software\Classes\.ext pour l'icone et l'ouverture.
    $userChoice = Get-ItemProperty -Path $userChoicePath -ErrorAction SilentlyContinue
    return $userChoice.ProgId
}

<#
.SYNOPSIS
Retire les regles Deny qui empechent la suppression d'une cle UserChoice.

.PARAMETER UserChoicePath
Chemin registre literal de la cle UserChoice ciblee.

.OUTPUTS
Retourne $true si les ACL ont ete ajustees ou si aucune regle Deny n'etait presente.
#>
function Enable-UserChoiceDeletion {
    param(
        [Parameter(Mandatory = $true)]
        [string]$UserChoicePath
    )

    try {
        $relativePath = $UserChoicePath -replace "^Registry::HKEY_CURRENT_USER\\", ""
        $registryRights = [System.Security.AccessControl.RegistryRights]::ChangePermissions -bor `
            [System.Security.AccessControl.RegistryRights]::ReadPermissions
        $permissionCheck = [Microsoft.Win32.RegistryKeyPermissionCheck]::ReadWriteSubTree
        $baseKey = [Microsoft.Win32.RegistryKey]::OpenBaseKey(
            [Microsoft.Win32.RegistryHive]::CurrentUser,
            [Microsoft.Win32.RegistryView]::Registry64
        )
        $registryKey = $baseKey.OpenSubKey($relativePath, $permissionCheck, $registryRights)

        if ($null -eq $registryKey) {
            return $true
        }

        try {
            $acl = $registryKey.GetAccessControl([System.Security.AccessControl.AccessControlSections]::Access)
            $denyRules = @($acl.GetAccessRules($true, $false, [System.Security.Principal.NTAccount]) |
                Where-Object { $_.AccessControlType -eq "Deny" })

            foreach ($denyRule in $denyRules) {
                # Windows pose une regle Deny sur UserChoice ; on la retire seulement sur la cle ciblee.
                [void]$acl.RemoveAccessRuleSpecific($denyRule)
            }

            if ($denyRules.Count -gt 0) {
                $registryKey.SetAccessControl($acl)
            }
        }
        finally {
            $registryKey.Close()
            $baseKey.Close()
        }

        return $true
    }
    catch {
        Write-Warning "Ajustement ACL impossible pour $UserChoicePath : $($_.Exception.Message)"
        return $false
    }
}

<#
.SYNOPSIS
Supprime le UserChoice Windows pour laisser l'extension utiliser son ProgID par defaut.

.PARAMETER Extension
Extension normalisee a liberer, par exemple ".tsx".

.OUTPUTS
Retourne $true si la suppression a reussi, sinon $false.
#>
function Remove-UserChoice {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Extension
    )

    $userChoicePath = "Registry::HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\$Extension\UserChoice"

    if (!(Test-Path -LiteralPath $userChoicePath)) {
        return $true
    }

    try {
        # Windows protege UserChoice avec un hash ; supprimer la cle force Explorer a relire le ProgID par defaut.
        $relativePath = $userChoicePath -replace "^Registry::HKEY_CURRENT_USER\\", ""
        $baseKey = [Microsoft.Win32.RegistryKey]::OpenBaseKey(
            [Microsoft.Win32.RegistryHive]::CurrentUser,
            [Microsoft.Win32.RegistryView]::Registry64
        )
        try {
            $baseKey.DeleteSubKeyTree($relativePath, $true)
        }
        finally {
            $baseKey.Close()
        }
        return $true
    }
    catch {
        # Certaines versions de Windows ajoutent une ACL Deny sur UserChoice ; on tente une correction locale.
        if (!(Enable-UserChoiceDeletion -UserChoicePath $userChoicePath)) {
            Write-Warning "Suppression UserChoice impossible pour $Extension : $($_.Exception.Message)"
            return $false
        }
    }

    try {
        $relativePath = $userChoicePath -replace "^Registry::HKEY_CURRENT_USER\\", ""
        $baseKey = [Microsoft.Win32.RegistryKey]::OpenBaseKey(
            [Microsoft.Win32.RegistryHive]::CurrentUser,
            [Microsoft.Win32.RegistryView]::Registry64
        )
        try {
            $baseKey.DeleteSubKeyTree($relativePath, $true)
        }
        finally {
            $baseKey.Close()
        }
        return $true
    }
    catch {
        Write-Warning "Suppression UserChoice impossible pour $Extension apres ajustement ACL : $($_.Exception.Message)"
        return $false
    }
}

<#
.SYNOPSIS
Lit les icones des extensions demandees dans windows-icon-mapping.json.

.PARAMETER MappingText
Contenu brut du fichier JSON de mapping.

.PARAMETER Extensions
Extensions a extraire du mapping.

.OUTPUTS
Retourne une hashtable limitee aux extensions demandees.
#>
function Get-RequestedIconMap {
    param(
        [Parameter(Mandatory = $true)]
        [string]$MappingText,

        [Parameter(Mandatory = $true)]
        [string[]]$Extensions
    )

    $iconMap = @{}

    foreach ($requestedExtension in $Extensions) {
        $extension = Normalize-Extension -Extension $requestedExtension
        $escapedExtension = [regex]::Escape($extension)

        # Windows PowerShell 5 refuse le JSON complet car certaines cles ne different que par la casse.
        $match = [regex]::Match($MappingText, '"' + $escapedExtension + '"\s*:\s*"([^"]+)"')
        if ($match.Success) {
            $iconMap[$extension] = [regex]::Unescape($match.Groups[1].Value)
        }
    }

    return $iconMap
}

if (!(Test-Path $MappingPath)) {
    Write-Error "Mapping introuvable : $MappingPath"
    exit 1
}

$mappingText = Get-Content $MappingPath -Raw

if ($mappingText -notmatch '"fileExtensions"\s*:') {
    Write-Error "Section fileExtensions introuvable dans le mapping."
    exit 1
}

if ($Extensions.Count -eq 0) {
    $Extensions = Get-ExtensionList -Path $ExtensionListPath
}

$fileExtensionIconMap = Get-RequestedIconMap -MappingText $mappingText -Extensions $Extensions
# On ouvre via Code.exe (binaire GUI) et non bin\code.cmd : le .cmd est un script batch
# que Windows lance dans cmd.exe, ce qui fait clignoter une fenetre de console avant
# l'ouverture du fichier. Code.exe ouvre directement, sans aucune console.
$openCommand = "`"$CodeCommandPath`" `"%1`""

# Programmes d'ouverture par extension (override choisi par l'utilisateur).
# Une extension absente de la map garde la commande VS Code par defaut ci-dessus.
$openCommandMap = @{}
if ($OpenCommandMapPath -and (Test-Path -LiteralPath $OpenCommandMapPath)) {
    try {
        $rawOpenMap = Get-Content -LiteralPath $OpenCommandMapPath -Raw
        if (-not [string]::IsNullOrWhiteSpace($rawOpenMap)) {
            $openCommandMap = $rawOpenMap | ConvertFrom-Json -AsHashtable
        }
    } catch {
        Write-Warning "Table des programmes d'ouverture illisible : $($_.Exception.Message)"
        $openCommandMap = @{}
    }
}
$count = 0

if ($Apply) {
    # Une confirmation explicite reduit le risque d'ecrire par accident dans le registre utilisateur.
    $scopeMessage = "HKCU:\Software\Classes"
    if ($ResetUserChoice) {
        $scopeMessage = "$scopeMessage et supprimer les UserChoice actifs des extensions de test"
    }

    if ([string]::IsNullOrWhiteSpace($ConfirmationText)) {
        $answer = Read-Host "Ce script va modifier $scopeMessage. Tapez OUI pour continuer"
    } else {
        # Le texte de confirmation permet une execution non interactive tout en gardant une intention explicite.
        $answer = $ConfirmationText
    }

    if ($answer -ne "OUI") {
        Write-Host "Operation annulee : aucune modification du registre."
        exit 0
    }
}

foreach ($requestedExtension in $Extensions) {
    if ([string]::IsNullOrWhiteSpace($requestedExtension)) {
        continue
    }

    $extension = Normalize-Extension -Extension $requestedExtension

    if (-not $fileExtensionIconMap.ContainsKey($extension)) {
        Write-Warning "Extension absente du mapping : $extension"
        continue
    }

    $iconPath = [string]$fileExtensionIconMap[$extension]

    if (-not (Test-Path $iconPath)) {
        Write-Warning "Icone absente pour $extension : $iconPath"
        continue
    }

    $progId = Get-ProgIdForExtension -Extension $extension
    $userChoiceProgId = Get-UserChoiceProgId -Extension $extension

    # Commande d'ouverture : programme choisi pour cette extension, sinon VS Code par defaut.
    $extOpenCommand = $openCommand
    if ($openCommandMap.ContainsKey($extension)) {
        $program = [string]$openCommandMap[$extension]
        if (-not [string]::IsNullOrWhiteSpace($program)) {
            $extOpenCommand = "`"$program`" `"%1`""
        }
    }

    if ($userChoiceProgId -and $userChoiceProgId -ne $progId) {
        Write-Warning "UserChoice actif pour $extension : $userChoiceProgId remplace $progId dans Explorer."
    }

    if ($Apply) {
        if ($ResetUserChoice -and $userChoiceProgId -and $userChoiceProgId -ne $progId) {
            $userChoiceRemoved = Remove-UserChoice -Extension $extension
            if ($userChoiceRemoved) {
                Write-Host "UserChoice supprime : $extension"
            }
        }

        Set-FileTypeProgId -Extension $extension -ProgId $progId -IconPath $iconPath -OpenCommand $extOpenCommand
        Write-Host "Applique : $extension -> $progId -> $iconPath"
    } else {
        # Le mode par defaut documente exactement ce qui serait ecrit sans toucher au registre.
        Write-Host "Apercu : $extension"
        Write-Host "  HKCU:\Software\Classes\$extension = $progId"
        Write-Host "  HKCU:\Software\Classes\$extension\DefaultIcon = `"$iconPath`""
        Write-Host "  HKCU:\Software\Classes\$extension Content Type = text/plain"
        Write-Host "  HKCU:\Software\Classes\$extension PerceivedType = text"
        Write-Host "  HKCU:\Software\Classes\$progId\DefaultIcon = `"$iconPath`""
        Write-Host "  HKCU:\Software\Classes\$progId\shell\open\command = $extOpenCommand"
        Write-Host "  HKCU:\Software\Classes\SystemFileAssociations\$extension\DefaultIcon = `"$iconPath`""
        if ($ResetUserChoice -and $userChoiceProgId -and $userChoiceProgId -ne $progId) {
            Write-Host "  UserChoice serait supprime : $userChoiceProgId"
        }
    }

    $count++
}

if ($Apply) {
    Write-Host "Associations d'extensions appliquees : $count"
} else {
    Write-Host "Apercu termine : $count association(s) preparee(s). Relancez avec -Apply pour demander confirmation avant ecriture."
    Write-Host "Ajoutez -ResetUserChoice pour liberer les extensions ou UserChoice remplace VSCodeIcons_*."
}
