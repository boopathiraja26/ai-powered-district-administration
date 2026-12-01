"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  Activity,
  Archive,
  Bell,
  BookOpenText,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  FileCheck2,
  Files,
  LayoutDashboard,
  MapPinned,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  filterActivitiesToRecords,
  formatActivityTimestamp,
  getDefaultDepartment,
  roles,
  roleSections,
  setDepartment,
  setRole,
  useDemoState,
  type RoleId,
} from "@/lib/demo-store";

const departments = [
  "District Administration",
  "Public Works",
  "Municipal Administration",
  "Education",
  "Health",
  "Rural Development",
  "Agriculture",
  "Citizen Services",
];

const allNavigation = [
  { label: "District Operations Intelligence", name: "Operations overview", href: "/app/dashboard", icon: LayoutDashboard },
  { label: "Citizen Services", name: "Requests & grievances", href: "/app/grievances", icon: MessageSquareText },
  { label: "Citizen Services", name: "Certificates & licences", href: "/app/services", icon: FileCheck2 },
  { label: "Administrative Operations", name: "Instructions", href: "/app/instructions", icon: ClipboardList },
  { label: "Administrative Operations", name: "Coordination", href: "/app/coordination", icon: UsersRound },
  { label: "Administrative Operations", name: "Tasks & deadlines", href: "/app/tasks", icon: Activity },
  { label: "Administrative Operations", name: "Files & approvals", href: "/app/files", icon: Files },
  { label: "Administrative Operations", name: "Field inspections", href: "/app/field", icon: MapPinned },
  { label: "Administrative Operations", name: "Meetings & actions", href: "/app/meetings", icon: BriefcaseBusiness },
  { label: "Knowledge & AI Assistance", name: "Document library", href: "/app/knowledge", icon: BookOpenText },
  { label: "Knowledge & AI Assistance", name: "Knowledge search", href: "/app/search", icon: Search },
  { label: "District Operations Intelligence", name: "Reports & outcomes", href: "/app/reports", icon: Archive },
  { label: "District Operations Intelligence", name: "System administration", href: "/app/admin", icon: ShieldCheck },
];

const roleLabels: Record<RoleId, string> = {
  "District Collector / DM": "District Collector / DM",
  "Additional District Magistrate": "Additional District Magistrate",
  "Department Head": "Department Head",
  "Section Officer / Clerk": "Section Officer / Clerk",
  "Field Officer": "Field Officer",
  "IT Administrator": "IT / Administrator",
  Citizen: "Citizen",
};

type NavigationGroups = Record<string, typeof allNavigation>;

function NavigationLinks({
  groups,
  pathname,
  onNavigate,
}: {
  groups: NavigationGroups;
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <>
      {Object.entries(groups).map(([group, items]) => (
        <div key={group} className="mb-5">
          <div className="mb-2 px-2 text-[9px] font-bold tracking-[0.13em] text-[#8a9aa6]">
            {group.toUpperCase()}
          </div>
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`mb-1 flex min-h-11 items-center gap-3 rounded-md px-2 text-xs font-medium ${
                  active
                    ? "bg-[#edf4f4] text-[#247b78]"
                    : "text-[#526273] hover:bg-[#f7f9fa]"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

function RouteAwareNavigation({
  groups,
  onNavigate,
}: {
  groups: NavigationGroups;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  return (
    <NavigationLinks
      groups={groups}
      pathname={pathname}
      onNavigate={onNavigate}
    />
  );
}

function WorkspaceLayoutContent({ children }: { children: React.ReactNode }) {
  const state = useDemoState();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigation = allNavigation.filter((item) =>
    roleSections[state.role].includes(item.href.replace("/app/", "")),
  );
  const notificationRecords = state.records.filter((record) => {
    if (state.role === "Citizen") {
      return (
        ["grievance", "certificate"].includes(record.type) &&
        ["CIT-014", "DEMO-CITIZEN"].includes(record.details.citizenReference ?? "")
      );
    }
    return (
      ["District Collector / DM", "Additional District Magistrate", "IT Administrator"].includes(state.role) ||
      record.department === state.department
    );
  });
  const notificationActivities = filterActivitiesToRecords(
    state.activities,
    notificationRecords,
    state.role,
  );
  const groupedNavigation = navigation.reduce<NavigationGroups>(
    (groups, item) => {
      (groups[item.label] ??= []).push(item);
      return groups;
    },
    {},
  );
  const canChangeDepartment = [
    "Department Head",
    "Section Officer / Clerk",
    "Field Officer",
  ].includes(state.role);
  const departmentOptions = canChangeDepartment
    ? departments.filter((department) => department !== "District Administration")
    : state.role === "Citizen"
      ? ["Personal Services"]
      : state.role === "IT Administrator"
        ? ["System Administration"]
        : ["District Administration"];

  useEffect(() => {
    if (!drawerOpen) return;

    const scrollY = window.scrollY;
    const previousStyles = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    drawerRef.current?.querySelector<HTMLButtonElement>("[data-drawer-close]")?.focus();
    const handleDrawerKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", handleDrawerKeys);

    return () => {
      document.body.style.overflow = previousStyles.overflow;
      document.body.style.position = previousStyles.position;
      document.body.style.top = previousStyles.top;
      document.body.style.width = previousStyles.width;
      window.scrollTo(0, scrollY);
      document.removeEventListener("keydown", handleDrawerKeys);
    };
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#142b3d]">
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-[#142b3d]/40 lg:hidden"
          onClick={closeDrawer}
        />
      )}
      <aside
        ref={drawerRef}
        id="workspace-navigation"
        aria-label="Workspace navigation"
        aria-modal={drawerOpen ? true : undefined}
        role={drawerOpen ? "dialog" : undefined}
        className={`workspace-sidebar fixed inset-y-0 left-0 z-40 flex w-[min(20rem,calc(100vw-2.5rem))] flex-col border-r border-[#e2e8f0] bg-white transition-transform duration-200 ease-out lg:w-62.5 lg:translate-x-0 lg:transition-none ${
          drawerOpen
            ? "translate-x-0 visible pointer-events-auto shadow-xl"
            : "-translate-x-full invisible pointer-events-none"
        } lg:visible lg:pointer-events-auto`}
      >
        <div className="flex h-18 shrink-0 items-center gap-3 border-b border-[#edf1f3] px-5">
          <div className="grid size-9 place-items-center rounded-md bg-[#142b3d] text-white">
            <Building2 size={19} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold leading-none">District Administration</div>
            <div className="mt-1.5 text-[8px] font-bold tracking-[0.16em] text-[#247b78]">
              OPERATIONS PLATFORM
            </div>
          </div>
          <button
            type="button"
            aria-label="Close navigation menu"
            data-drawer-close
            className="ml-auto grid size-11 place-items-center rounded-md text-[#526273] hover:bg-[#f5f7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247b78] lg:hidden"
            onClick={closeDrawer}
          >
            <X size={20} />
          </button>
        </div>
        {roleSections[state.role].includes("search") && (
          <Link
            href="/app/search"
            onClick={() => setDrawerOpen(false)}
            className="mx-4 mt-4 flex h-11 shrink-0 items-center gap-2 rounded-md border border-[#edf1f3] bg-[#fafbfb] px-3 text-xs text-[#64748b] hover:border-[#b8c9ce] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247b78]"
          >
            <Search size={14} /> Search records and guidance
          </Link>
        )}
        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5">
          <Suspense
            fallback={
              <NavigationLinks
                groups={groupedNavigation}
                pathname=""
                onNavigate={() => setDrawerOpen(false)}
              />
            }
          >
            <RouteAwareNavigation
              groups={groupedNavigation}
              onNavigate={() => setDrawerOpen(false)}
            />
          </Suspense>
        </nav>
        <div className="shrink-0 border-t border-[#edf1f3] p-3">
          <label className="mb-2 flex items-center gap-3 rounded-md px-2 py-2">
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e8eef2]">
              <span className="text-[10px] font-bold" aria-hidden="true">
                {state.role === "Citizen" ? "C" : "DA"}
              </span>
            </div>
            <span className="min-w-0">
              <span className="block text-xs font-semibold">{roleLabels[state.role]}</span>
              <span className="mt-0.5 block truncate text-[10px] text-[#64748b]">
                {state.department}
              </span>
            </span>
          </label>
          <Link
            href="/"
            onClick={() => setDrawerOpen(false)}
            className="flex min-h-11 items-center gap-2 rounded-md px-2 text-xs text-[#64748b] hover:bg-[#f7f9fa]"
          >
            <Settings size={15} /> Exit demo
          </Link>
        </div>
      </aside>
      <div className="min-h-screen min-w-0 lg:ml-62.5">
        <header className="sticky top-0 z-30 flex min-h-18 items-center justify-between gap-2 border-b border-[#e5eaee] bg-white px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              ref={menuButtonRef}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="workspace-navigation"
              className="grid size-11 shrink-0 place-items-center rounded-md border border-[#e2e8f0] text-[#526273] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247b78] lg:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div className="hidden min-w-0 items-center gap-2 truncate text-xs text-[#64748b] sm:flex">
              <span>District Administration</span>
              <span>/</span>
              <b className="truncate text-[#142b3d]">Operations workspace</b>
            </div>
          </div>
          <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
            {canChangeDepartment ? (
              <>
                  <label className="sr-only" htmlFor="active-department">Department context</label>
                  <select
                    id="active-department"
                    aria-label="Department context"
                    value={departmentOptions.includes(state.department) ? state.department : getDefaultDepartment(state.role)}
                    onChange={(event) => setDepartment(event.target.value)}
                    className="h-11 max-w-[31vw] rounded-md border border-[#e2e8f0] bg-white px-2 text-[10px] text-[#526273] sm:max-w-48 sm:px-3 sm:text-xs"
                  >
                    {departmentOptions.map((department) => (
                      <option key={department} value={department}>{department}</option>
                    ))}
                  </select>
              </>
            ) : state.role !== "Citizen" ? (
              <span className="max-w-[31vw] truncate text-[9px] text-[#64748b] sm:max-w-none">
                  {state.department}
              </span>
            ) : null}
            <label className="sr-only" htmlFor="active-role">Switch workspace role</label>
            <select
              id="active-role"
              aria-label="Switch workspace role"
              value={state.role}
              onChange={(event) => {
                const selectedRole = roles.find((role) => role === event.target.value);
                if (selectedRole) setRole(selectedRole);
              }}
              className="h-11 max-w-[33vw] rounded-md border border-[#e2e8f0] bg-white px-2 text-[10px] font-medium text-[#526273] sm:max-w-56 sm:px-3 sm:text-xs"
            >
              {roles.map((role) => (
                <option key={role} value={role}>{roleLabels[role]}</option>
              ))}
            </select>
            {state.role === "IT Administrator" && (
              <span
                className={`hidden rounded-full px-2 py-1 text-[9px] font-semibold sm:inline ${
                  state.aiAvailable
                    ? "bg-[#e7f4ed] text-[#16865d]"
                    : "bg-[#fff4e5] text-[#a65c00]"
                }`}
              >
                AI {state.aiAvailable ? "available" : "offline"}
              </span>
            )}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative grid size-11 place-items-center rounded-md border border-[#e2e8f0] text-[#526273]"
              >
                <Bell size={16} />
                {notificationActivities.length > 0 && (
                  <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#dc2626]" />
                )}
              </button>
              {notificationsOpen && (
                <section
                  aria-label="Recent activity notifications"
                  className="absolute right-0 top-12 z-50 w-[min(21rem,calc(100vw-1.5rem))] rounded-lg border border-[#e2e8f0] bg-white p-3 shadow-xl"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-xs font-semibold">Recent activity</h2>
                    <button
                      type="button"
                      aria-label="Close notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="grid size-8 place-items-center rounded text-[#64748b] hover:bg-[#f5f7f8]"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  {notificationActivities.length === 0 ? (
                    <p className="py-3 text-xs text-[#64748b]">No activity recorded yet.</p>
                  ) : (
                    <ul className="max-h-64 divide-y divide-[#edf1f3] overflow-y-auto">
                      {notificationActivities.slice(0, 6).map((activity) => (
                        <li key={activity.id} className="py-2">
                          <p className="text-xs text-[#334b5b]">{activity.action}</p>
                          <p className="mt-1 text-[10px] text-[#82909d]">
                            {activity.actorRole} · {formatActivityTimestamp(activity.at)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          </div>
        </header>
        {state.storageWarning && (
          <div role="status" className="border-b border-[#f1d6a8] bg-[#fff9ed] px-4 py-2 text-xs text-[#805300]">
            {state.storageWarning}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceLayoutContent>{children}</WorkspaceLayoutContent>;
}
