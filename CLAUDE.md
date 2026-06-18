# IconBridge — instructions projet

Application : front React + TypeScript dans `app/` (Vite), serveur Node (`app/server.mjs`).
UI : un **kit de composants maison** dans `app/src/components/`, thème/couleurs via
`app/src/styles.css` (variables globales `--color__*`, `--system-accent`…), i18n dans
`app/src/i18n/locales.ts`.

## Conventions de composants (IMPORTANT)

La référence vivante est **[app/docs/COMPONENTS.md](app/docs/COMPONENTS.md)** :
inventaire des composants, leur rôle, leurs props et où ils sont utilisés.

**Avant d'écrire un élément d'UI** (bouton, carte, liste, pastille…) :
1. Vérifier dans `app/docs/COMPONENTS.md` s'il existe déjà un composant partagé à réutiliser
   ou à généraliser. On ne refait pas deux fois le même élément.
2. Deux variantes proches = **un seul composant** + une prop (ex. `InfoCard` info/action via
   `onClick` ; `ItemListContainer` lignes/cartes via `variant`).
3. Nommage : composant partagé = nom neutre ; composant **propre à une page** = fichier
   **préfixé par la page** (`ResourcesWorkbench`, `ResourcesFilterAccordion`). Les primitives
   génériques (ex. `ConfirmModal`, `TaskFrame`) gardent un nom neutre.
4. **Tenir `app/docs/COMPONENTS.md` à jour** dès qu'on ajoute / supprime / renomme un
   composant ou qu'on change son contrat (props).

## Style de code

- Réponses et commentaires en **français**, indentation **4 espaces**.
- Commenter l'**intention** (« pourquoi ») ; bloc d'en-tête JSDoc par composant/fonction
  (rôle, params, retour). Écrire pour des **développeurs juniors**.
- La mise en page passe par le CSS (classes `size-*`, `variant`, `is-*`), pas par des
  branches de layout en JS.

## Vérification

Depuis `app/` : `npx tsc --noEmit` (types) puis `npx vite build` (build) avant de conclure.
