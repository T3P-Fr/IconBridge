param(
    [string]$TaskName = "IconBridgeFolderIconWatcher",
    [switch]$StopRunningTask,
    [string]$ConfirmationText = ""
)

if ([string]::IsNullOrWhiteSpace($ConfirmationText)) {
    $answer = Read-Host "Ce script va supprimer la tache planifiee $TaskName. Tapez OUI pour continuer"
} else {
    # Le texte de confirmation permet une desinstallation automatisee tout en gardant une intention explicite.
    $answer = $ConfirmationText
}

if ($answer -ne "OUI") {
    Write-Host "Desinstallation annulee : aucune tache planifiee supprimee."
    exit 0
}

$task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($null -eq $task) {
    Write-Host "Tache planifiee absente : $TaskName"
    exit 0
}

if ($StopRunningTask) {
    # L'arret explicite evite de laisser un watcher actif apres la desinstallation.
    Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
}

Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
Write-Host "Tache planifiee supprimee : $TaskName"
