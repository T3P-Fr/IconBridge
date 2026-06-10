import type { ComponentType, SVGProps } from "react";
import { Home } from "./Home";
import { Folder } from "./Folder";
import { SearchFolder } from "./SearchFolder";
import { FolderPlus } from "./FolderPlus";
import { FolderCog } from "./FolderCog";
import { File } from "./File";
import { FileText } from "./FileText";
import { Files } from "./Files";
import { Icons } from "./Icons";
import { Package } from "./Package";
import { Scan } from "./Scan";
import { Refresh } from "./Refresh";
import { History } from "./History";
import { ArrowBackUp } from "./ArrowBackUp";
import { Download } from "./Download";
import { Upload } from "./Upload";
import { Settings } from "./Settings";
import { Tool } from "./Tool";
import { Adjustments } from "./Adjustments";
import { InfoCircle } from "./InfoCircle";
import { AlertTriangle } from "./AlertTriangle";
import { AlertCircle } from "./AlertCircle";
import { CircleCheck } from "./CircleCheck";
import { Eye } from "./Eye";
import { Check } from "./Check";
import { Plus } from "./Plus";
import { Minus } from "./Minus";
import { Trash } from "./Trash";
import { Edit } from "./Edit";
import { Search } from "./Search";
import { Filter } from "./Filter";
import { LayoutGrid } from "./LayoutGrid";
import { LayoutList } from "./LayoutList";
import { DotsVertical } from "./DotsVertical";
import { Dots } from "./Dots";
import { Link } from "./Link";
import { ExternalLink } from "./ExternalLink";
import { ChevronRight } from "./ChevronRight";
import { ChevronDown } from "./ChevronDown";
import { X } from "./X";
import { Palette } from "./Palette";
import { Photo } from "./Photo";
import { Copy } from "./Copy";
import { PlayerPlay } from "./PlayerPlay";
import { DeviceFloppy } from "./DeviceFloppy";
import { Shield } from "./Shield";
import { ShieldCheck } from "./ShieldCheck";
import { Sun } from "./Sun";
import { Moon } from "./Moon";
import { World } from "./World";
import { Clipboard } from "./Clipboard";
import { Code } from "./Code";
import { Point } from "./Point";

/*
Registre des icones Tabler du kit.
Permet de resoudre une icone par sa clef semantique (ex. "folder", "save").
*/
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export const tablerIcons: Record<string, IconComponent> = {
    "home": Home,
    "accueil": Home,
    "folder": Folder,
    "dossier": Folder,
    "folder-search": SearchFolder,
    "search-folder": SearchFolder,
    "folder-plus": FolderPlus,
    "add-folder": FolderPlus,
    "folder-cog": FolderCog,
    "folder-settings": FolderCog,
    "file": File,
    "fichier": File,
    "file-text": FileText,
    "journal": FileText,
    "log": FileText,
    "files": Files,
    "icons": Icons,
    "icon-package": Icons,
    "package": Package,
    "paquet": Package,
    "scan": Scan,
    "analyse": Scan,
    "refresh": Refresh,
    "reload": Refresh,
    "history": History,
    "historique": History,
    "restore": ArrowBackUp,
    "undo": ArrowBackUp,
    "arrow-back": ArrowBackUp,
    "download": Download,
    "import": Download,
    "upload": Upload,
    "export": Upload,
    "settings": Settings,
    "parametres": Settings,
    "tool": Tool,
    "wrench": Tool,
    "maintenance": Tool,
    "adjustments": Adjustments,
    "reglages": Adjustments,
    "info": InfoCircle,
    "alert": AlertTriangle,
    "warning": AlertTriangle,
    "alert-circle": AlertCircle,
    "error": AlertCircle,
    "circle-check": CircleCheck,
    "success": CircleCheck,
    "ok": CircleCheck,
    "eye": Eye,
    "preview": Eye,
    "apercu": Eye,
    "check": Check,
    "valider": Check,
    "plus": Plus,
    "add": Plus,
    "minus": Minus,
    "trash": Trash,
    "delete": Trash,
    "supprimer": Trash,
    "edit": Edit,
    "pencil": Edit,
    "modifier": Edit,
    "search": Search,
    "recherche": Search,
    "filter": Filter,
    "filtre": Filter,
    "layout-grid": LayoutGrid,
    "grid": LayoutGrid,
    "cards": LayoutGrid,
    "layout-list": LayoutList,
    "list": LayoutList,
    "more": DotsVertical,
    "dots-vertical": DotsVertical,
    "dots": Dots,
    "link": Link,
    "lien": Link,
    "external-link": ExternalLink,
    "chevron-right": ChevronRight,
    "chevron-down": ChevronDown,
    "x": X,
    "close": X,
    "fermer": X,
    "palette": Palette,
    "appearance": Palette,
    "theme": Palette,
    "photo": Photo,
    "image": Photo,
    "copy": Copy,
    "copier": Copy,
    "play": PlayerPlay,
    "run": PlayerPlay,
    "lancer": PlayerPlay,
    "save": DeviceFloppy,
    "sauvegarder": DeviceFloppy,
    "shield": Shield,
    "shield-check": ShieldCheck,
    "sun": Sun,
    "light": Sun,
    "moon": Moon,
    "dark": Moon,
    "world": World,
    "language": World,
    "langue": World,
    "clipboard": Clipboard,
    "presse-papier": Clipboard,
    "code": Code,
    "point": Point,
    "dot": Point,
};

export { Home } from "./Home";
export { Folder } from "./Folder";
export { SearchFolder } from "./SearchFolder";
export { FolderPlus } from "./FolderPlus";
export { FolderCog } from "./FolderCog";
export { File } from "./File";
export { FileText } from "./FileText";
export { Files } from "./Files";
export { Icons } from "./Icons";
export { Package } from "./Package";
export { Scan } from "./Scan";
export { Refresh } from "./Refresh";
export { History } from "./History";
export { ArrowBackUp } from "./ArrowBackUp";
export { Download } from "./Download";
export { Upload } from "./Upload";
export { Settings } from "./Settings";
export { Tool } from "./Tool";
export { Adjustments } from "./Adjustments";
export { InfoCircle } from "./InfoCircle";
export { AlertTriangle } from "./AlertTriangle";
export { AlertCircle } from "./AlertCircle";
export { CircleCheck } from "./CircleCheck";
export { Eye } from "./Eye";
export { Check } from "./Check";
export { Plus } from "./Plus";
export { Minus } from "./Minus";
export { Trash } from "./Trash";
export { Edit } from "./Edit";
export { Search } from "./Search";
export { Filter } from "./Filter";
export { LayoutGrid } from "./LayoutGrid";
export { LayoutList } from "./LayoutList";
export { DotsVertical } from "./DotsVertical";
export { Dots } from "./Dots";
export { Link } from "./Link";
export { ExternalLink } from "./ExternalLink";
export { ChevronRight } from "./ChevronRight";
export { ChevronDown } from "./ChevronDown";
export { X } from "./X";
export { Palette } from "./Palette";
export { Photo } from "./Photo";
export { Copy } from "./Copy";
export { PlayerPlay } from "./PlayerPlay";
export { DeviceFloppy } from "./DeviceFloppy";
export { Shield } from "./Shield";
export { ShieldCheck } from "./ShieldCheck";
export { Sun } from "./Sun";
export { Moon } from "./Moon";
export { World } from "./World";
export { Clipboard } from "./Clipboard";
export { Code } from "./Code";
export { Point } from "./Point";
