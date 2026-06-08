# Contexte IconBridge

Projet local : `C:\Dev\IconBridge`

## Langue et habitudes

- Repondre en francais.
- Commits en francais.
- Utiliser Git a chaque etape stable.
- Ne jamais appliquer au registre sans confirmation explicite.
- Ne jamais modifier `HKCU\Software\Classes\Applications\Code.exe\DefaultIcon`.

## Objectif produit

IconBridge synchronise les icones de developpement issues de VSCode Icons avec Windows Explorer, sans casser le double-clic vers VS Code.

L'idee produit evolue vers une app Windows commerciale/utilitaire :

- tableau de bord ;
- extensions ;
- dossiers surveilles ;
- maintenance/cache Explorer ;
- journal ;
- rollback/restauration ;
- futur packaging Windows, probablement Tauri.

## Strategie technique retenue

Pour les fichiers :

- creer un ProgID dedie par extension ;
- exemples : `VSCodeIcons_tsx`, `VSCodeIcons_py` ;
- chaque ProgID contient `DefaultIcon` et `shell\open\command`.

Commande VS Code :

```powershell
"C:\Program Files\Microsoft VS Code\bin\code.cmd" "%1"
```

Pour les dossiers :

- utiliser `desktop.ini`, mecanisme natif Windows Explorer ;
- agent/watcher via tache planifiee Windows.

## Perimetre actuel

Limiter IconBridge aux elements de programmation uniquement.

Fichiers importants :

- `windows-icon-mapping.json`
- `icons/`
- `config/programming-extensions.txt`
- `config/programming-folder-names.txt`
- `config/iconbridge-roots.txt`
- `scripts/Apply-FileTypeIcons.ps1`
- `scripts/Apply-FolderIcons.ps1`
- `scripts/Watch-FolderIcons.ps1`
- `scripts/Install-FolderIconWatcher.ps1`
- `scripts/Uninstall-FolderIconWatcher.ps1`

## Interface locale

App locale dans `app/`.

Fichiers :

- `app/server.mjs`
- `app/public/index.html`
- `app/public/styles.css`
- `app/public/app.js`
- `app/package.json`

URL locale :

```text
http://localhost:4173
```

Le serveur Node :

- lit le mapping ;
- lit les listes config ;
- detecte l'etat du watcher ;
- sert les icones ;
- expose `/api/state` ;
- expose `/api/actions/...` ;
- journalise les actions dans `app/data/activity-log.json`.

`app/data/*.json` est ignore par Git.

## Etat UI actuel

Design sombre type utilitaire Windows / PowerToys / GitHub Desktop.

Sidebar :

- Accueil
- Extensions
- Dossiers
- Maintenance
- Journal
- Parametres
- A propos

Dashboard :

- compteur extensions : 54 ;
- compteur dossiers : 52 ;
- racines surveillees ;
- etat systeme ;
- actions rapides ;
- activite recente.

Panneau extensions :

- filtre en haut ;
- bloc selection/actions sous le filtre ;
- liste d'extensions scrollable ;
- pas de scroll global dashboard ;
- parametres visibles en bas a gauche.

Actions UI :

- appliquer toutes les icones ;
- appliquer la selection ;
- scanner les dossiers ;
- reparer le cache Explorer ;
- installer l'agent ;
- exporter la selection.

## Tests deja faits

- `.tsx`, `.jsx`, `.css`, `.scss`, `.py`, `.vue`, `.json` OK visuellement dans Explorer.
- `.ts` reste problematique a cause du conflit Windows historique MPEG transport stream.
- `.js` a eu un comportement de cache/icone blanche selon Explorer.
- Watcher dossier installe et detecte actif.
- App locale testee via HTTP :
  - `/` repond `200` ;
  - `/api/state` repond `200` ;
  - compteurs OK : `54 extensions`, `52 dossiers`.

## Derniers commits connus

- `07fe759 Ajoute l'interface locale IconBridge`
- `54b1368 Configure les racines surveillees de l'interface`
- `387262e Reorganise le panneau des extensions`
- `9300193 Ajoute le journal persistant de l'interface`

## Prochaines etapes probables

1. Transformer les vues sidebar en vraies pages : Extensions, Dossiers, Maintenance, Journal, Parametres.
2. Ajouter l'edition des racines surveillees depuis l'UI.
3. Ajouter un vrai rollback/restauration visible.
4. Ajouter un mode dry-run/preview dans l'UI.
5. Stabiliser le journal.
6. Preparer la migration vers Tauri pour app Windows packagee.
