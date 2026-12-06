import type { SVGProps } from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowLeftDuoSolidIcon,
  ArrowRightDuoSolidIcon,
  CheckTickCircleDuoSolidIcon,
  ChevronDownSolidIcon,
  ChevronRightSolidIcon,
  DeleteDustbin01DuoSolidIcon,
  ExternalLinkSquareDuoSolidIcon,
  FileDuoSolidIcon,
  FolderDuoSolidIcon,
  GlobeDuoSolidIcon,
  GridDashboardCircleDuoSolidIcon,
  PaintBrushDuoSolidIcon,
  PencilEditDuoSolidIcon,
  PlusCircleDuoSolidIcon,
  RefreshDuoSolidIcon,
  SearchDuoSolidIcon,
  SidebarMenuDuoSolidIcon,
  UploadUpDuoSolidIcon,
  UserDuoSolidIcon,
  XComDuoSolidIcon,
  BookmarkDuoSolidIcon,
} from "@pikaicons/core-free";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
function icon(data: Parameters<typeof PikaIcon>[0]["icon"]) {
  return function PikaDashboardIcon({ size = "1em", ...props }: IconProps) {
    return <PikaIcon icon={data} size={size} color="inherit" {...props} />;
  };
}

export const ArrowLeft = icon(ArrowLeftDuoSolidIcon);
export const ArrowRight = icon(ArrowRightDuoSolidIcon);
export const Check = icon(CheckTickCircleDuoSolidIcon);
export const ChevronDown = icon(ChevronDownSolidIcon);
export const ChevronRight = icon(ChevronRightSolidIcon);
export const CircleHelp = icon(CheckTickCircleDuoSolidIcon);
export const ChevronsUpDown = icon(ChevronDownSolidIcon);
export const Delete = icon(DeleteDustbin01DuoSolidIcon);
export const ExternalLink = icon(ExternalLinkSquareDuoSolidIcon);
export const FileUp = icon(FileDuoSolidIcon);
export const Folder = icon(FolderDuoSolidIcon);
export const Globe2 = icon(GlobeDuoSolidIcon);
export const Grid = icon(GridDashboardCircleDuoSolidIcon);
export const LayoutDashboard = icon(GridDashboardCircleDuoSolidIcon);
export const List = icon(SidebarMenuDuoSolidIcon);
export const Palette = icon(PaintBrushDuoSolidIcon);
export const PanelLeftClose = icon(SidebarMenuDuoSolidIcon);
export const PanelLeftOpen = icon(SidebarMenuDuoSolidIcon);
export const Pencil = icon(PencilEditDuoSolidIcon);
export const Plus = icon(PlusCircleDuoSolidIcon);
export const Puzzle = icon(GridDashboardCircleDuoSolidIcon);
export const RefreshCcw = icon(RefreshDuoSolidIcon);
export const Search = icon(SearchDuoSolidIcon);
export const Settings = icon(GridDashboardCircleDuoSolidIcon);
export const Trash2 = icon(DeleteDustbin01DuoSolidIcon);
export const Upload = icon(UploadUpDuoSolidIcon);
export const UserRound = icon(UserDuoSolidIcon);
export const X = icon(XComDuoSolidIcon);
export const Bookmark = icon(BookmarkDuoSolidIcon);
