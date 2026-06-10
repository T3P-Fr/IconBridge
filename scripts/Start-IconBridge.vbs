' ============================================================================
' Lanceur IconBridge sans fenetre de terminal.
' Double-cliquer ce fichier demarre le serveur local Node en arriere-plan
' (aucune console visible) puis ouvre l'interface dans le navigateur par defaut.
' Le build de production est genere une seule fois s'il n'existe pas encore.
' ============================================================================
Option Explicit

Dim shell, fso, scriptDir, projectRoot, appDir, distIndex
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

' Chemins deduits de l'emplacement du script (scripts/ -> racine projet -> app/).
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
projectRoot = fso.GetParentFolderName(scriptDir)
appDir = fso.BuildPath(projectRoot, "app")
distIndex = fso.BuildPath(appDir, "dist\index.html")

' On travaille depuis le dossier app/ pour que npm et node trouvent le projet.
shell.CurrentDirectory = appDir

' Build initial si le dossier dist n'existe pas encore (fenetre masquee, on attend la fin).
' 0 = fenetre cachee, True = attendre la fin de la commande.
If Not fso.FileExists(distIndex) Then
    shell.Run "cmd /c npm run build", 0, True
End If

' Demarre le serveur sans fenetre et sans bloquer (False = ne pas attendre).
shell.Run "node server.mjs", 0, False

' Laisse le serveur se mettre a l'ecoute, puis ouvre l'interface.
WScript.Sleep 1500
shell.Run "http://localhost:4173", 1, False
