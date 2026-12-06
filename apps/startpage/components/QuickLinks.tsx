import { cn } from "../lib/cn";
import { ExternalLink, Folder } from "lucide-react";
import { memo } from "react";
import Favicon from "./Favicon";
import { ICON_MAP } from "../lib/quicklinks";

interface LinkItem {
  id: string;
  name: string;
  url?: string;
  isFolder?: boolean;
  iconId?: string;
}

interface QuickLinksProps {
  links?: LinkItem[];
  onFolderClick?: (id: string) => void;
  layout?: "cards" | "list";
  columns?: 2 | 3 | 4;
}

const QuickLinks = memo(function QuickLinks({
  links = [],
  onFolderClick,
  layout = "cards",
  columns = 4,
}: QuickLinksProps) {
  const isList = layout === "list";
  const cardGridColumns = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  }[columns];

  return (
    <div
      className={cn(
        isList
          ? cn("grid w-full mx-auto items-start gap-2 p-6", cardGridColumns)
          : cn("grid w-full mx-auto items-center justify-center gap-2 rounded-xl p-2", cardGridColumns),
      )}
    >
      {links.map((app) => {
        const IconComponent = app.iconId ? ICON_MAP[app.iconId] : null;

        const className = cn(
          "group flex w-full min-w-0 rounded-xl border border-ctp-surface1/50 bg-(--card)/60 leading-normal shadow-sm outline outline-1 outline-ctp-surface1/20 backdrop-blur-xl hover:bg-(--muted)/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-mauve motion-safe:transition-colors",
          "group-data-[custom-image=true]/page:bg-(--card)/60 group-data-[custom-image=true]/page:backdrop-blur-xl group-data-[custom-image=true]/page:hover:bg-(--muted)/70",
          isList ? "flex-row items-center gap-4 p-4 text-left" : "min-h-36 flex-col overflow-hidden p-0",
        );
        const listContent = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "flex shrink-0 items-center justify-center motion-safe:transition-transform motion-safe:group-hover:scale-110",
                isList ? "size-8" : "size-14",
              )}
            >
              {app.isFolder ? (
                <Folder className={cn("text-ctp-mauve", isList ? "size-6" : "size-10")} />
              ) : IconComponent ? (
                <IconComponent className="size-full" />
              ) : (
                <Favicon
                  url={app.url ?? ""}
                  alt=""
                  className="size-full object-contain"
                />
              )}
            </span>
            <span
              title={app.name}
              className={cn(
                "min-w-0 max-w-full truncate font-normal tracking-widest text-ctp-subtext0",
                isList ? "text-xs" : "text-center text-[10px]",
              )}
            >
              {app.name}
            </span>
          </>
        );
        const cardContent = (
          <>
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-ctp-surface1/50 bg-(--card)/60 p-2 shadow-inner backdrop-blur-xl">
              {app.isFolder ? (
                <div className="flex h-full items-center justify-center rounded-md border border-ctp-surface1/40 bg-(--card)/60 text-ctp-mauve shadow-sm backdrop-blur-md">
                  <Folder className="size-14" />
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-md border border-ctp-surface1/40 bg-(--card)/60 shadow-sm backdrop-blur-md">
                  <Favicon url={app.url ?? ""} alt="" preview className="size-full rounded-md object-contain" />
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-1">
              <span className="inline-flex min-w-0 items-center gap-1 p-2 text-base font-normal leading-snug text-ctp-text">
                {app.isFolder ? (
                  <Folder className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-mauve" aria-hidden="true" />
                ) : (
                  <Favicon url={app.url ?? ""} alt="" className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 object-contain" />
                )}
                <span aria-hidden="true" className="text-ctp-surface1">|</span>
                <span title={app.name} className="truncate">{app.name}</span>
                {!app.isFolder && <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden="true" />}
              </span>
            </div>
          </>
        );

        return app.isFolder ? (
          <button key={app.id} type="button" onClick={() => onFolderClick?.(app.id)} className={className}>
            {isList ? listContent : cardContent}
          </button>
        ) : (
          <a key={app.id || app.name} href={app.url} className={className}>
            {isList ? listContent : cardContent}
          </a>
        );
      })}
    </div>
  );
});

export default QuickLinks;
