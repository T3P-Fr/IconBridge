# Composants IconBridge — guide & inventaire

> Doc vivante du kit de composants de l'app (`app/src/`). **À tenir à jour** à chaque
> ajout, suppression, renommage ou changement de contrat d'un composant.
> Public visé : développeurs juniors. On explique le *pourquoi*, pas seulement le *quoi*.

## Principes (à respecter avant de créer un composant)

1. **Penser au niveau de l'app, pas de la page.** Avant d'écrire un élément (bouton,
   carte, liste…), vérifier s'il existe déjà un composant partagé. On ne refait pas un
   bouton corbeille ou une carte à chaque page : on réutilise / on généralise.
2. **Un seul composant pour deux variantes proches.** Si deux éléments ne diffèrent que
   par un détail, on n'en fait qu'un avec une prop. Exemples :
   - `InfoCard` = carte d'info **et** carte d'action (la seule différence est `onClick`).
   - `ItemListContainer` = liste en **lignes** *et* en **cartes** (prop `variant`).
3. **Nommage selon la portée :**
   - Composant **partagé** (plusieurs pages) → nom neutre : `Button`, `InfoCard`, `Panel`.
   - Composant **propre à une seule page** → le nom du fichier **commence par la page** :
     `ResourcesWorkbench`, `ResourcesFilterAccordion` (page Ressources).
   - Exception assumée : une **primitive générique** (ex. `ConfirmModal`, `TaskFrame`)
     reste à nom neutre même si elle n'est utilisée qu'à un endroit pour l'instant,
     car elle est conçue pour être réutilisée.
4. **Commentaires (obligatoires) :** chaque composant a un bloc d'en-tête décrivant son
   rôle, ses props et sa valeur de retour (style JSDoc), plus des commentaires d'intention
   sur la logique non triviale. Indentation 4 espaces. Le code se lit comme le code voisin.
5. **La mise en page est en CSS,** pas en JS : un même composant change de rendu via une
   classe (`size-*`, `variant`, `is-clickable`…), jamais via des branches de layout codées.

## Composants partagés (app-level) — `app/src/components/`

| Composant | Rôle | Props clés | Utilisé par |
|---|---|---|---|
| `Button` | Bouton unique du kit. Sans `children` = bouton-icône carré. | `variant` (primary/secondary/ghost/link), `icon`/`glyph` | Partout |
| `DeleteButton` | Bouton corbeille rouge (= `Button` `danger` + icône `trash`). Mutualise le motif de suppression. | hérite de `Button` ; pense à `aria-label` si sans libellé | Journal, Ressources (racines), `ItemListContainer` |
| `InfoCard` | **Carte unique** info **ou** action. Sans `onClick` → `<article>` ; avec `onClick` → `<button>` cliquable. Remplace les ex-`StatCard`/`ActionCard`. | `icon`/`glyph`, `color`, `title`, `description`, `trend`/`trendUp`, `size` (`sm`/`md`/`lg`/`xl`), `onClick` | Accueil, Maintenance, Design System |
| `ItemListContainer` | **Liste unique** de l'app : `variant="line"` (table) ou `"card"` (grille). `selectionnable` conditionne le clic/sélection ; `onDelete` remplace la méta par une corbeille. | `items` (`IconItemModel[]`), `variant`, `selectionnable`, `selectedIds`, `onToggle`, `onDelete` | Accueil, `ResourcesWorkbench`, racines surveillées (Ressources), Design System |
| `Panel` | Carte avec en-tête optionnel (titre + action) et corps libre. | `title`, `action`, `bodyClassName` | Partout |
| `PageHeader` | En-tête standard de page. | `pretitle`, `title`, `subtitle`, `icon`, `pill`, `actions` | Toutes les pages |
| `StatusPill` | Pastille de statut colorée. | `label`, `tone` (ok/warning/danger/neutral) | PageHeader, IconPackages, Design System |
| `TaskFrame` | Cadre de tâche (titre + actions d'en-tête + barre d'actions + contenu). Kit réutilisable ; **pour l'instant** seulement dans le Design System. | `heading`, `tagline`, `headerActions`, `actionBar` | Design System |
| `ConfirmModal` | Modale de confirmation générique (action destructrice). | `open`, `title`, `message`, `confirmLabel`, `danger`, `onConfirm`, `onCancel` | Journal |
| `Toast` | Notification éphémère. | (message/tonalité) | App |
| `PreviewDrawer` | Tiroir latéral d'aperçu. | — | App / Workspace |
| `ThemeToggle` | Bascule thème clair/sombre. | — | Paramètres |
| `LanguageSelect` | Sélecteur de langue. | — | Paramètres |
| `Layout` | Coquille de l'app (Sidebar + Workspace). Exporte aussi `navMeta` (icône/couleur par vue). | — | App, et `navMeta` dans toutes les pages |
| `Sidebar` | Barre latérale de navigation. | `activeView`, `setActiveView` | Layout |
| `Workspace` | Zone de contenu principale (rend la page active). | — | Layout |
| `navData` | Données de navigation (`navigation[]`, `footerNavigation[]`). | — (données) | Sidebar, Layout |
| `lib/icons` (`Glyph`, `Icon`) | Rendu d'icône mutualisé (symbole Tabler / image / masque). | `glyph`, `size` | Partout (Button, InfoCard, listes…) |
| `components/svg/` | Registre d'icônes Tabler (`tablerIcons`) résolu par clé sémantique. | — | `lib/icons` |

## Composants propres à une page — `app/src/components/`

| Composant | Page | Rôle |
|---|---|---|
| `ResourcesWorkbench` | Ressources | Atelier : recherche, filtres, sélection, bascule lignes/cartes, actions (aperçu/appliquer/exporter). |
| `ResourcesFilterAccordion` | Ressources | Accordéon de filtres par famille (sous-composant de `ResourcesWorkbench`). |

## Modèles de données partagés (`app/src/types.ts`)

- `IconItemModel` — item universel des listes : `title`, `tagline`, `comment`, `meta`
  (texte aligné à droite, ex. date), `glyph`, `status`, `selectable`. Les adaptateurs de
  `lib/adapters.ts` (`resourcesToItems`, `systemToItems`, `rootsToItems`, `activityToItems`)
  produisent ce modèle pour `ItemListContainer`.

## Historique des regroupements (pour comprendre l'existant)

- `StatCard` + `ActionCard` → **`InfoCard`** (info = sans clic, action = avec clic).
- `IconList` + `IconView` + `ActivityList` → **`ItemListContainer`** (lignes/cartes).
- Bouton « corbeille » recopié dans 3 écrans → **`DeleteButton`**.
- `FilterAccordion`/`ResourceWorkbench` → préfixés `Resources*` (mono-page).

## Maintenance de cette doc

À chaque PR touchant les composants : mettre à jour le tableau concerné (ajout/suppression/
renommage/props). Si un composant devient utilisé par une 2ᵉ page, le faire passer de la
section « propre à une page » à « partagé » (et retirer le préfixe de page si pertinent).
