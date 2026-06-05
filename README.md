# IconBridge

IconBridge synchronise les icones de themes d'IDE, notamment VSCode Icons, avec Windows Explorer.

Le projet prepare un mapping entre les extensions, noms de fichiers et dossiers Windows et les icones converties en ICO. La strategie retenue est d'utiliser des ProgID dedies par extension afin de conserver l'ouverture normale dans VS Code.

## Watcher de dossiers

L'agent de dossiers surveille une ou plusieurs racines et applique automatiquement les icones connues aux dossiers crees ou renommes.

Apercu ponctuel :

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File C:\Dev\IconBridge\scripts\Apply-FolderIcons.ps1 -Root C:\Dev\IconBridge
```

Watcher :

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File C:\Dev\IconBridge\scripts\Watch-FolderIcons.ps1 -Roots C:\Dev\IconBridge -ScanExisting -ConfirmationText OUI
```

Le watcher utilise `desktop.ini`, le mecanisme natif de Windows Explorer pour les icones de dossiers.

Installer l'agent au demarrage de session :

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File C:\Dev\IconBridge\scripts\Install-FolderIconWatcher.ps1 -Roots C:\Dev\IconBridge -ConfirmationText OUI
```

Desinstaller l'agent :

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File C:\Dev\IconBridge\scripts\Uninstall-FolderIconWatcher.ps1 -StopRunningTask -ConfirmationText OUI
```
