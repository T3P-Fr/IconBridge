# Projet : IconBridge

## Contexte long

Lire aussi `CONTEXT.md` pour reprendre l'etat produit, les choix techniques, l'interface locale et les prochaines etapes probables.

## Etat de reprise

La base stable courante est `Beta 0.1`.

Pour les travaux visuels experimentaux, utiliser la branche `Design`. Cette branche sert a creer, tester et raffiner les composants avant de les rapatrier ensuite dans la branche principale.

## Objectif

IconBridge applique les icones de themes d'IDE, notamment VSCode Icons, dans Windows Explorer sans casser le comportement du double-clic.

## Sources principales

- Les icones converties sont dans `C:\Dev\IconBridge\icons`.
- Le mapping principal est `C:\Dev\IconBridge\windows-icon-mapping.json`.
- L'extension VSCode source est `C:\Users\hopem\.vscode\extensions\vscode-icons-team.vscode-icons-12.18.0`.

## Convention commentaires

Utiliser des commentaires bloc simples, meme pour les descriptions de fonctions :

```javascript
/*
Explique l'intention du bloc ou de la fonction.
@param {string} value Valeur recue.
@returns {string} Valeur transformee.
*/
```

Ne pas utiliser `/**` et ne pas prefixer les lignes internes avec `*`.

## Strategie abandonnee

Ne jamais modifier cette cle :

```powershell
HKCU\Software\Classes\Applications\Code.exe\DefaultIcon
```

Cette approche applique la meme icone a tous les fichiers ouverts avec VS Code, par exemple `.ps1` et `.tsx`.

## Strategie retenue

Creer un ProgID dedie par extension :

- `VSCodeIcons_tsx`
- `VSCodeIcons_ts`
- `VSCodeIcons_css`
- `VSCodeIcons_py`

Chaque ProgID doit contenir :

- `DefaultIcon`
- `shell\open\command`

La commande d'ouverture VS Code est :

```powershell
"C:\Program Files\Microsoft VS Code\bin\code.cmd" "%1"
```

## Test valide

Le test sur `.tsx` a valide :

- icone React OK ;
- double-clic VS Code OK.

## Etat des extensions de test

Le dossier `C:\Dev\IconBridge\Test` contient les fichiers temoins.

Extensions validees dans Windows Explorer :

- `.tsx`
- `.jsx`
- `.css`
- `.scss`
- `.py`
- `.vue`
- `.json`

Extensions a reprendre :

- `.js` : ProgID et DefaultIcon corrects, mais Explorer peut conserver une icone blanche via le cache.
- `.ts` : conflit Windows historique avec les flux video MPEG transport stream ; HKLM declare encore des associations video.

## Prochaine etape

Sur la branche principale, stabiliser l'app Beta 0.1. Sur la branche `Design`, travailler les composants visuels avant integration.
