# Contexte IconBridge

Projet local : `C:\Dev\IconBridge`

## Etat de base

Base stable visee : `Beta 0.1`.

Apres le commit Beta 0.1, creer et utiliser la branche `Design` pour les experimentations de composants. Les composants valides sur `Design` devront ensuite etre rapatries proprement dans la branche principale.

## Langue et habitudes

- Repondre en francais.
- Commits en francais.
- Utiliser Git a chaque etape stable.
- Ne jamais appliquer au registre sans confirmation explicite.
- Ne jamais modifier `HKCU\Software\Classes\Applications\Code.exe\DefaultIcon`.
- Commentaires bloc au format `/* ... */`, sans `/**` ni `*` decoratif au debut des lignes internes.

## Objectif produit

IconBridge synchronise les icones de developpement issues de VSCode Icons avec Windows Explorer, sans casser le double-clic vers VS Code.

L'idee produit evolue vers une app Windows commerciale/utilitaire :

- tableau de bord ;
- extensions ;
- dossiers surveilles ;
- packs d'icones ;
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
- `source/`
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
- `app/index.html`
- `app/src/main.tsx`
- `app/src/App.tsx`
- `app/src/components/`
- `app/src/components/ui/`
- `app/src/pages/`
- `app/src/i18n/`
- `app/src/features/icon-packages/`
- `app/src/lib/`
- `app/src/styles.css`
- `app/vite.config.ts`
- `app/package.json`

URL locale :

```text
http://localhost:4173
```

Le serveur Node :

- sert le build React `app/dist` si disponible, puis retombe sur `app/public` ;
- lit le mapping ;
- lit les listes config ;
- detecte l'etat du watcher ;
- sert les icones ;
- expose `/api/state` ;
- expose `/api/actions/...` ;
- journalise les actions dans `app/data/activity-log.json` ;
- cree des sauvegardes rollback dans `app/data/rollback/` avant les actions d'ecriture ;
- parse les apercus PowerShell pour afficher des listes structurees dans l'UI.

`app/data/*`, `app/dist/` et `app/node_modules/` sont ignores par Git.

Le front est maintenant une app React/Vite en TypeScript. `npm --prefix app run typecheck` verifie les types ; `npm --prefix app run build` compile l'interface ; `npm --prefix app start` build puis lance `app/server.mjs`.

Architecture front actuelle :

- `App.tsx` orchestre seulement l'etat, les actions et le routage local ;
- les vues sont dans `app/src/pages/` ;
- les composants reutilisables sont dans `app/src/components/` et `app/src/components/ui/` ;
- `FrameList` structure les cadres de listes avec header, actions, controles d'affichage et contenu scrollable ;
- `ActionCard` et `ActionButton` separent les cartes d'action des boutons compacts ;
- `ItemList` dans `app/src/components/item-list/` orchestre `ItemLine` et `ItemCard` pour les etats systeme, racines, activites, extensions et dossiers ;
- `ResourceWorkbench` et `ResourceTable` restent communs aux fichiers et dossiers ;
- `I18nProvider` gere les langues et le fallback ;
- `features/icon-packages/` prepare le chargement de packages d'icones en mode apercu client.
- `source/IconDevBridge.png` est une ressource design/source pour l'identite visuelle.

## Etat UI actuel

Design utilitaire Windows / PowerToys / GitHub Desktop.

Theme :

- utilise `prefers-color-scheme` pour clair/sombre ;
- lit l'accent Windows en registre via `/api/state`, sans ecriture registre ;
- injecte l'accent dans `:root` avec `--accent`, `--accent-text`, `--accent-soft` et `--accent-border` ;
- injecte aussi ces variables dans le HTML servi pour eviter le mot-cle CSS `AccentColor` dans le `:root` inspectable ;
- garde un fallback bleu IconBridge.

Langues :

- francais ;
- anglais ;
- espagnol ;
- allemand ;
- italien et portugais partiels avec fallback francais.

Sidebar :

- Accueil
- Extensions
- Dossiers
- Packs d'icones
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
- liste simple des extensions actives en lecture seule ;
- selecteur d'affichage `Liste` / `Cartes` dans le cadre des extensions actives ;
- la gestion des extensions se fait uniquement dans la page `Extensions`.

Atelier ressources :

- filtre en haut ;
- categories principales : Developpement, Bureautique, Artistique, Dossiers, Data, DevOps, IA, A risque ;
- filtres detailles en accordeon avec sous-filtres cliquables par sous-famille, sans cases a cocher ;
- mode avance editable, separe par antislash ;
- bloc selection/actions sous la recherche et avant les filtres ;
- liste scrollable en mode dashboard ;
- composant partage `ResourceWorkbench` pour fichiers et dossiers ;
- liste partagee `ResourceTable` basee sur `ItemList` ;
- ProgID masque dans la table principale des fichiers, conserve dans les donnees exportees ;
- pas de scroll global dashboard ;
- parametres visibles en bas a gauche.

Statuts extensions :

- `/api/state` lit le registre en lecture seule ;
- statuts exposes : `applied`, `partial`, `userChoiceConflict`, `systemConflict`, `missing`, `unknown` ;
- l'etat systeme affiche le nombre reel applique, par exemple `53/54 appliquees` ;
- aucune ecriture registre n'est faite par cette lecture.

Actions UI :

- appliquer toutes les icones ;
- appliquer la selection ;
- apercu structure des extensions sans ecriture registre ;
- apercu structure des dossiers sans ecriture desktop.ini ;
- scanner les dossiers ;
- reparer le cache Explorer ;
- installer l'agent ;
- restaurer la derniere sauvegarde rollback ;
- exporter la selection.

Packs d'icones :

- page dediee `Packs d'icones` ;
- charge un mapping JSON cote client ;
- charge une selection d'icones cote client ;
- detecte icones seules, mapping seul ou icones + mapping ;
- affiche les compteurs `fileExtensions`, `fileNames`, `folderNames` ;
- ne copie rien dans `icons/` et n'applique rien au registre.

## Tests deja faits

- `.tsx`, `.jsx`, `.css`, `.scss`, `.py`, `.vue`, `.json` OK visuellement dans Explorer.
- `.ts` reste problematique a cause du conflit Windows historique MPEG transport stream.
- `.js` a eu un comportement de cache/icone blanche selon Explorer.
- Watcher dossier installe et detecte actif.
- App locale testee via HTTP :
  - `/` repond `200` ;
  - `/api/state` repond `200` ;
  - compteurs OK : `54 extensions`, `52 dossiers`.
- Lecture registre testee : `.html` remonte en `userChoiceConflict`, systeme `53/54 appliquees`.
- Build React/Vite teste avec `npm --prefix app run build`.
- TypeScript teste avec `npm --prefix app run typecheck`.
- Verification HTTP locale testee : page `/` en `200`, `/api/state` en `200`, accent Windows injecte dans le HTML.

## Derniers commits connus

- `4d5df59 Structure les composants et migre le front en TypeScript`
- `02b6a7b Injecte la vraie couleur Windows dans le root`
- `86a1284 Ajoute l'accent Windows a l'interface`
- `f0f02cc Normalise le style des commentaires`
- `07fe759 Ajoute l'interface locale IconBridge`
- `54b1368 Configure les racines surveillees de l'interface`
- `387262e Reorganise le panneau des extensions`
- `9300193 Ajoute le journal persistant de l'interface`

## Prochaines etapes probables

1. Sur `Design`, affiner les composants visuels `FrameList`, `ActionCard`, `ItemLine`, `ItemCard` et leurs variantes.
2. Rapatrier ensuite uniquement les composants valides dans la branche principale.
3. Stabiliser le statut reel par extension depuis le registre.
4. Ajouter un affichage plus fin des conflits `.ts` et `.js`.
5. Ajouter une gestion plus complete du rollback historique, pas seulement la derniere sauvegarde.
6. Ameliorer la page Parametres : chemin VS Code configurable, ouvrir les dossiers config, reset.
7. Preparer la migration vers Tauri pour app Windows packagee.
