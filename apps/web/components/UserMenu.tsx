
import { UserButton, useUser } from "@clerk/nextjs";
import { ChevronsUpDown, CircleHelp } from "@/components/dashboard/pika-icons";

export function UserMenu({ expanded = false }: { expanded?: boolean }) {
  const { user } = useUser();

  return (
    <div className={expanded ? "relative w-full overflow-hidden rounded-lg border border-ctp-surface1/40 bg-ctp-base/60 shadow-sm shadow-black/10 transition-colors hover:bg-ctp-surface0/50 focus-within:bg-ctp-surface0/50" : undefined}>
    <UserButton appearance={{ elements: {
      userButtonAvatarBox: "size-9",
      ...(expanded ? {
        rootBox: { width: "100%" },
        userButtonBox: { width: "100%" },
        userButtonTrigger: { width: "100%", minHeight: "56px", justifyContent: "flex-start", padding: "10px" },
      } : {}),
    } }}>
      <UserButton.MenuItems>
        <UserButton.Link label="Help" labelIcon={<CircleHelp className="size-4" aria-hidden="true" />} href="/#faq" />
        <UserButton.Action label="manageAccount" />
        <UserButton.Action label="signOut" />
      </UserButton.MenuItems>
    </UserButton>
    {expanded ? (
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 left-14 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ctp-text">{user?.fullName || user?.username || "Your account"}</p>
          <p className="truncate text-xs text-ctp-subtext0">{user?.primaryEmailAddress?.emailAddress}</p>
        </div>
        <ChevronsUpDown className="size-4 shrink-0 text-ctp-subtext0" aria-hidden="true" />
      </div>
    ) : null}
    </div>
  );
}
