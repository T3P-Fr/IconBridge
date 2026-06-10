# IconBridge

IconBridge synchronise les icones de themes d'IDE, notamment VSCode Icons, avec Windows Explorer.

Le projet prepare un mapping entre les extensions, noms de fichiers et dossiers Windows et les icones converties en ICO. La strategie retenue est d'utiliser des ProgID dedies par extension afin de conserver l'ouverture normale dans VS Code.

## Interface locale

Une interface locale est disponible dans `app/`. Elle lit le mapping, affiche l'etat du watcher et lance les scripts existants depuis des actions explicites.

### Lancement sans fenetre de terminal (recommande)

Double-cliquer `scripts\Start-IconBridge.vbs` : le serveur demarre en arriere-plan (aucune console visible) et le navigateur s'ouvre automatiquement sur l'interface. Le premier lancement genere le build de production ; les suivants sont immediats.

Pour arreter le serveur, double-cliquer `scripts\Stop-IconBridge.vbs` (il ne stoppe que le processus a l'ecoute sur le port 4173).

### Lancement en ligne de commande

```powershell
cd C:\Dev\IconBridge
npm --prefix app start
```

Pour le developpement du front (rechargement a chaud, proxy vers le serveur Node) :

```powershell
npm --prefix app run dev
```

Ouvrir ensuite :

```text
http://localhost:4173
```

Le bouton `Appliquer la selection` transmet uniquement les extensions cochees a `scripts\Apply-FileTypeIcons.ps1`. Les actions rapides `Appliquer les icones` et `Scanner les dossiers` ciblent le perimetre programmation complet.

Les racines affichees et scannees par l'interface sont listees dans `config\iconbridge-roots.txt`.

## Perimetre programmation

IconBridge n'applique pas tous les mappings disponibles. Les associations fichier sont limitees aux extensions de developpement listees dans `config\programming-extensions.txt`, afin d'eviter de rediriger des formats non-code comme video, archive ou documents vers VS Code.

Les dossiers personnalises sont limites aux noms de dossiers de developpement listes dans `config\programming-folder-names.txt`.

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
