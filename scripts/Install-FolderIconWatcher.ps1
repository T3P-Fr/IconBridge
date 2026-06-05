param(
    [string]$TaskName = "IconBridgeFolderIconWatcher",
    [string[]]$Roots = @("C:\Dev\IconBridge"),
    [string]$WatcherScriptPath = "C:\Dev\IconBridge\scripts\Watch-FolderIcons.ps1",
    [string]$MappingPath = "C:\Dev\IconBridge\windows-icon-mapping.json",
    [string]$FolderNameListPath = "C:\Dev\IconBridge\config\programming-folder-names.txt",
    [string]$PwshPath = "",
    [switch]$RunNow,
    [string]$ConfirmationText = ""
)

<#
.SYNOPSIS
Protege un argument de ligne de commande pour une action de tache planifiee.

.PARAMETER Value
Valeur a passer a PowerShell.

.OUTPUTS
Retourne la valeur entouree de guillemets et echappee pour Windows.
#>
function Quote-CommandArgument {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Value
    )

    return '"' + ($Value -replace '"', '\"') + '"'
}

<#
.SYNOPSIS
Trouve l'executable PowerShell 7 a utiliser pour l'agent.

.PARAMETER ExplicitPwshPath
Chemin fourni par l'utilisateur, si present.

.OUTPUTS
Retourne le chemin de pwsh.exe.
#>
function Resolve-PwshPath {
    param(
        [string]$ExplicitPwshPath
    )

    if (![string]::IsNullOrWhiteSpace($ExplicitPwshPath)) {
        if (!(Test-Path -LiteralPath $ExplicitPwshPath)) {
            throw "pwsh introuvable : $ExplicitPwshPath"
        }

        return (Resolve-Path -LiteralPath $ExplicitPwshPath).Path
    }

    $command = Get-Command pwsh -ErrorAction SilentlyContinue
    if ($null -eq $command) {
        throw "PowerShell 7 (pwsh) est introuvable dans le PATH."
    }

    return $command.Source
}

<#
.SYNOPSIS
Construit les arguments passes a l'agent de surveillance.

.PARAMETER ScriptPath
Chemin du script Watch-FolderIcons.ps1.

.PARAMETER Roots
Racines a surveiller.

.PARAMETER MappingPath
Chemin du mapping IconBridge.

.PARAMETER FolderNameListPath
Chemin de la liste des noms de dossiers a surveiller.

.OUTPUTS
Retourne la chaine d'arguments pour New-ScheduledTaskAction.
#>
function New-WatcherArgumentString {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ScriptPath,

        [Parameter(Mandatory = $true)]
        [string[]]$Roots,

        [Parameter(Mandatory = $true)]
        [string]$MappingPath,

        [Parameter(Mandatory = $true)]
        [string]$FolderNameListPath
    )

    $quotedRoots = $Roots | ForEach-Object { Quote-CommandArgument -Value $_ }
    $parts = @(
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        (Quote-CommandArgument -Value $ScriptPath),
        "-Roots"
    ) + $quotedRoots + @(
        "-MappingPath",
        (Quote-CommandArgument -Value $MappingPath),
        "-FolderNameListPath",
        (Quote-CommandArgument -Value $FolderNameListPath),
        "-ScanExisting",
        "-ConfirmationText",
        "OUI"
    )

    return ($parts -join " ")
}

if ([string]::IsNullOrWhiteSpace($ConfirmationText)) {
    $answer = Read-Host "Ce script va installer la tache planifiee $TaskName. Tapez OUI pour continuer"
} else {
    # Le texte de confirmation permet une installation automatisee tout en gardant une intention explicite.
    $answer = $ConfirmationText
}

if ($answer -ne "OUI") {
    Write-Host "Installation annulee : aucune tache planifiee creee."
    exit 0
}

if (!(Test-Path -LiteralPath $WatcherScriptPath)) {
    Write-Error "Watcher introuvable : $WatcherScriptPath"
    exit 1
}

if (!(Test-Path -LiteralPath $MappingPath)) {
    Write-Error "Mapping introuvable : $MappingPath"
    exit 1
}

if (!(Test-Path -LiteralPath $FolderNameListPath)) {
    Write-Error "Liste de dossiers introuvable : $FolderNameListPath"
    exit 1
}

$validRoots = @()
foreach ($root in $Roots) {
    if (Test-Path -LiteralPath $root -PathType Container) {
        $validRoots += (Resolve-Path -LiteralPath $root).Path
    } else {
        Write-Warning "Racine ignoree, dossier introuvable : $root"
    }
}

if ($validRoots.Count -eq 0) {
    Write-Error "Aucune racine valide a surveiller."
    exit 1
}

try {
    $resolvedPwshPath = Resolve-PwshPath -ExplicitPwshPath $PwshPath
    $resolvedWatcherPath = (Resolve-Path -LiteralPath $WatcherScriptPath).Path
    $resolvedMappingPath = (Resolve-Path -LiteralPath $MappingPath).Path
    $resolvedFolderNameListPath = (Resolve-Path -LiteralPath $FolderNameListPath).Path
    $arguments = New-WatcherArgumentString `
        -ScriptPath $resolvedWatcherPath `
        -Roots $validRoots `
        -MappingPath $resolvedMappingPath `
        -FolderNameListPath $resolvedFolderNameListPath

    $action = New-ScheduledTaskAction -Execute $resolvedPwshPath -Argument $arguments
    $trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
    $principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
    $settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -MultipleInstances IgnoreNew `
        -ExecutionTimeLimit ([TimeSpan]::Zero)

    $description = "Surveille les dossiers IconBridge et applique automatiquement les icones via desktop.ini."
    Register-ScheduledTask `
        -TaskName $TaskName `
        -Action $action `
        -Trigger $trigger `
        -Principal $principal `
        -Settings $settings `
        -Description $description `
        -Force | Out-Null

    # La tache est masquee pour se comporter comme un agent utilisateur discret.
    $task = Get-ScheduledTask -TaskName $TaskName
    $task.Settings.Hidden = $true
    $task | Set-ScheduledTask | Out-Null

    if ($RunNow) {
        Start-ScheduledTask -TaskName $TaskName
    }

    Write-Host "Tache planifiee installee : $TaskName"
    Write-Host "Executable : $resolvedPwshPath"
    Write-Host "Racines : $($validRoots -join ', ')"
}
catch {
    Write-Error $_.Exception.Message
    exit 1
}
