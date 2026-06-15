/*
Donnees de navigation partagees par la barre laterale et les en-tetes de page.
Chaque rubrique : identifiant de vue, clef i18n, icone et couleur primaire.
La couleur est reprise par l'icone de la sidebar et par le titre de page correspondant,
pour garder une correspondance stricte entre la navigation et chaque page.
*/
export type NavItem = { id: string; labelKey: string; icon: string; color: string };

// Entrees principales de la barre laterale (haut).
export const navigation: NavItem[] = [
    { id: "home", labelKey: "nav.home", icon: "home", color: "var(--blue)" },
    { id: "extensions", labelKey: "nav.extensions", icon: "code", color: "var(--violet)" },
    { id: "folders", labelKey: "nav.folders", icon: "folder", color: "var(--green)" },
    { id: "iconPackages", labelKey: "nav.iconPackages", icon: "package", color: "var(--yellow)" },
    { id: "maintenance", labelKey: "nav.maintenance", icon: "wrench", color: "var(--orange)" },
    { id: "journal", labelKey: "nav.journal", icon: "log", color: "var(--red)" },
    { id: "designSystem", labelKey: "nav.designSystem", icon: "palette", color: "var(--system-accent)" }
];

// Entrees de pied de barre laterale (bas).
export const footerNavigation: NavItem[] = [
    { id: "settings", labelKey: "nav.settings", icon: "settings", color: "var(--system-accent)" }
];

/*
Repertoire icone + couleur par vue, partage avec les en-tetes de page (PageHeader).
@type {Record<string, { icon: string; color: string }>}
*/
export const navMeta: Record<string, { icon: string; color: string }> = Object.fromEntries(
    [...navigation, ...footerNavigation].map((item) => [item.id, { icon: item.icon, color: item.color }])
);
