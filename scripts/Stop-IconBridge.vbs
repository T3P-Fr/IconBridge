' ============================================================================
' Arret IconBridge sans fenetre de terminal.
' Double-cliquer ce fichier stoppe uniquement le processus Node qui ecoute le
' port 4173 (le serveur local IconBridge), sans toucher aux autres processus Node.
' ============================================================================
Option Explicit

Dim shell, command
Set shell = CreateObject("WScript.Shell")

' PowerShell cible le seul processus a l'ecoute sur le port du serveur local.
command = "pwsh -NoProfile -WindowStyle Hidden -Command " & _
    """Get-NetTCPConnection -LocalPort 4173 -State Listen -ErrorAction SilentlyContinue | " & _
    "ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"""

' 0 = fenetre cachee, True = attendre la fin.
shell.Run command, 0, True
