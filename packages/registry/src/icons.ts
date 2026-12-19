// Icon mapping for the kumo-icons shim (registry/kumo/lib/kumo/icons.tsx).
//
// Kumo imports Phosphor icons. The shim exports the same names, and each one
// renders shadcn's IconPlaceholder, so the shadcn CLI swaps in the icon library
// set in the user's components.json (iconLibrary) at install time.
//
// Keys are Phosphor names without the "Icon" suffix: Kumo imports both `X` and
// `XIcon`, and both map to the entry `X`. Values are export names in each
// library's package. packages/registry/src/check-icons.ts checks every name against the real
// packages. The generator fails with "unmapped icon: <name>" when Kumo imports
// an icon that is missing here.
//
// Packages: lucide-react, @tabler/icons-react, @hugeicons/core-free-icons
// (rendered through @hugeicons/react), @phosphor-icons/react, @remixicon/react.

export type IconLibrary = "lucide" | "tabler" | "hugeicons" | "phosphor" | "remixicon";
export const ICON_LIBRARIES: IconLibrary[] = ["lucide", "tabler", "hugeicons", "phosphor", "remixicon"];

type Entry = Record<Exclude<IconLibrary, "phosphor">, string>;

// Phosphor's own name is always `${key}Icon` (Phosphor 2.1 exports both forms;
// the suffixed one avoids clashing with the shim's exports).
export const ICONS: Record<string, Entry> = {
  ArrowClockwise: { lucide: "RotateCwIcon", tabler: "IconRotateClockwise", hugeicons: "RotateClockwiseIcon", remixicon: "RiLoopRightLine" },
  ArrowLeft: { lucide: "ArrowLeftIcon", tabler: "IconArrowLeft", hugeicons: "ArrowLeft02Icon", remixicon: "RiArrowLeftLine" },
  ArrowLineDown: { lucide: "ArrowDownToLineIcon", tabler: "IconArrowBarToDown", hugeicons: "ArrowDownToLineIcon", remixicon: "RiArrowDownLine" },
  ArrowLineUp: { lucide: "ArrowUpToLineIcon", tabler: "IconArrowBarToUp", hugeicons: "ArrowUpToLineIcon", remixicon: "RiArrowUpLine" },
  ArrowRight: { lucide: "ArrowRightIcon", tabler: "IconArrowRight", hugeicons: "ArrowRight02Icon", remixicon: "RiArrowRightLine" },
  ArrowSquareOut: { lucide: "ExternalLinkIcon", tabler: "IconExternalLink", hugeicons: "LinkSquare02Icon", remixicon: "RiExternalLinkLine" },
  ArrowsClockwise: { lucide: "RefreshCwIcon", tabler: "IconRefresh", hugeicons: "RefreshIcon", remixicon: "RiRefreshLine" },
  ArrowsOutLineVertical: { lucide: "UnfoldVerticalIcon", tabler: "IconArrowsVertical", hugeicons: "UnfoldMoreIcon", remixicon: "RiExpandVerticalLine" },
  BookBookmark: { lucide: "BookMarkedIcon", tabler: "IconBookmarks", hugeicons: "BookBookmark01Icon", remixicon: "RiBookMarkedLine" },
  CaretDoubleLeft: { lucide: "ChevronsLeftIcon", tabler: "IconChevronsLeft", hugeicons: "ArrowLeftDoubleIcon", remixicon: "RiArrowLeftDoubleLine" },
  CaretDoubleRight: { lucide: "ChevronsRightIcon", tabler: "IconChevronsRight", hugeicons: "ArrowRightDoubleIcon", remixicon: "RiArrowRightDoubleLine" },
  CaretDown: { lucide: "ChevronDownIcon", tabler: "IconChevronDown", hugeicons: "ArrowDown01Icon", remixicon: "RiArrowDownSLine" },
  CaretLeft: { lucide: "ChevronLeftIcon", tabler: "IconChevronLeft", hugeicons: "ArrowLeft01Icon", remixicon: "RiArrowLeftSLine" },
  CaretRight: { lucide: "ChevronRightIcon", tabler: "IconChevronRight", hugeicons: "ArrowRight01Icon", remixicon: "RiArrowRightSLine" },
  CaretUp: { lucide: "ChevronUpIcon", tabler: "IconChevronUp", hugeicons: "ArrowUp01Icon", remixicon: "RiArrowUpSLine" },
  CaretUpDown: { lucide: "ChevronsUpDownIcon", tabler: "IconSelector", hugeicons: "UnfoldMoreIcon", remixicon: "RiExpandUpDownLine" },
  Check: { lucide: "CheckIcon", tabler: "IconCheck", hugeicons: "Tick02Icon", remixicon: "RiCheckLine" },
  CheckCircle: { lucide: "CircleCheckIcon", tabler: "IconCircleCheck", hugeicons: "CheckmarkCircle02Icon", remixicon: "RiCheckboxCircleLine" },
  Code: { lucide: "CodeIcon", tabler: "IconCode", hugeicons: "SourceCodeIcon", remixicon: "RiCodeLine" },
  Copy: { lucide: "CopyIcon", tabler: "IconCopy", hugeicons: "Copy01Icon", remixicon: "RiFileCopyLine" },
  CopySimple: { lucide: "CopyIcon", tabler: "IconCopy", hugeicons: "Copy01Icon", remixicon: "RiFileCopyLine" },
  DotsThree: { lucide: "EllipsisIcon", tabler: "IconDots", hugeicons: "MoreHorizontalIcon", remixicon: "RiMoreLine" },
  DotsThreeVertical: { lucide: "EllipsisVerticalIcon", tabler: "IconDotsVertical", hugeicons: "MoreVerticalIcon", remixicon: "RiMore2Line" },
  DownloadSimple: { lucide: "DownloadIcon", tabler: "IconDownload", hugeicons: "Download01Icon", remixicon: "RiDownloadLine" },
  Eye: { lucide: "EyeIcon", tabler: "IconEye", hugeicons: "ViewIcon", remixicon: "RiEyeLine" },
  EyeSlash: { lucide: "EyeOffIcon", tabler: "IconEyeOff", hugeicons: "ViewOffIcon", remixicon: "RiEyeOffLine" },
  File: { lucide: "FileIcon", tabler: "IconFile", hugeicons: "File01Icon", remixicon: "RiFileLine" },
  FilePlus: { lucide: "FilePlusIcon", tabler: "IconFilePlus", hugeicons: "FileAddIcon", remixicon: "RiFileAddLine" },
  Folder: { lucide: "FolderIcon", tabler: "IconFolder", hugeicons: "Folder01Icon", remixicon: "RiFolderLine" },
  GitBranch: { lucide: "GitBranchIcon", tabler: "IconGitBranch", hugeicons: "GitBranchIcon", remixicon: "RiGitBranchLine" },
  GitCommit: { lucide: "GitCommitHorizontalIcon", tabler: "IconGitCommit", hugeicons: "GitCommitIcon", remixicon: "RiGitCommitLine" },
  // Remix Icon has no compare icon; its pull-request glyph has the same two-node shape.
  GitDiff: { lucide: "GitCompareIcon", tabler: "IconGitCompare", hugeicons: "GitCompareIcon", remixicon: "RiGitPullRequestLine" },
  GitFork: { lucide: "GitForkIcon", tabler: "IconGitFork", hugeicons: "GitForkIcon", remixicon: "RiGitForkLine" },
  GlobeHemisphereWest: { lucide: "EarthIcon", tabler: "IconWorld", hugeicons: "Globe02Icon", remixicon: "RiEarthLine" },
  Info: { lucide: "InfoIcon", tabler: "IconInfoCircle", hugeicons: "InformationCircleIcon", remixicon: "RiInformationLine" },
  LockSimple: { lucide: "LockIcon", tabler: "IconLock", hugeicons: "LockIcon", remixicon: "RiLockLine" },
  MagnifyingGlass: { lucide: "SearchIcon", tabler: "IconSearch", hugeicons: "Search01Icon", remixicon: "RiSearchLine" },
  Minus: { lucide: "MinusIcon", tabler: "IconMinus", hugeicons: "MinusSignIcon", remixicon: "RiSubtractLine" },
  Plus: { lucide: "PlusIcon", tabler: "IconPlus", hugeicons: "PlusSignIcon", remixicon: "RiAddLine" },
  Prohibit: { lucide: "BanIcon", tabler: "IconBan", hugeicons: "UnavailableIcon", remixicon: "RiForbidLine" },
  Terminal: { lucide: "TerminalIcon", tabler: "IconTerminal", hugeicons: "ComputerTerminal01Icon", remixicon: "RiTerminalLine" },
  Trash: { lucide: "TrashIcon", tabler: "IconTrash", hugeicons: "Delete02Icon", remixicon: "RiDeleteBinLine" },
  TreeStructure: { lucide: "NetworkIcon", tabler: "IconSitemap", hugeicons: "HierarchyIcon", remixicon: "RiNodeTree" },
  Warning: { lucide: "TriangleAlertIcon", tabler: "IconAlertTriangle", hugeicons: "Alert02Icon", remixicon: "RiAlertLine" },
  WarningCircle: { lucide: "CircleAlertIcon", tabler: "IconAlertCircle", hugeicons: "AlertCircleIcon", remixicon: "RiErrorWarningLine" },
  WarningOctagon: { lucide: "OctagonAlertIcon", tabler: "IconAlertOctagon", hugeicons: "OctagonAlertIcon", remixicon: "RiSpam2Line" },
  X: { lucide: "XIcon", tabler: "IconX", hugeicons: "Cancel01Icon", remixicon: "RiCloseLine" },
};

export function iconNames(key: string): Record<IconLibrary, string> | undefined {
  const entry = ICONS[key];
  return entry && { ...entry, phosphor: `${key}Icon` };
}

// Non-icon names Kumo imports from @phosphor-icons/react that the shim
// provides itself.
export const SHIM_EXTRAS = new Set(["Icon", "IconProps", "IconWeight", "IconContext"]);
