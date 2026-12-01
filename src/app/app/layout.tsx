"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BarChart3, Bell, BriefcaseBusiness, ClipboardCheck, FileText, LayoutDashboard, ListChecks, Menu, Search, Settings, UserRound, UsersRound, X } from "lucide-react";

const groups = [
  { label:"Overview", items:[
    {name:"Collector dashboard",href:"/app/dashboard",icon:LayoutDashboard,short:"DV"},
    {name:"Reports & analytics",href:"/app/reports",icon:BarChart3,short:"RA"},
  ]},
  { label:"Operations", items:[
    {name:"Tasks & deadlines",href:"/app/tasks",icon:ListChecks,short:"TK"},
    {name:"Department coordination",href:"/app/coordination",icon:UsersRound,short:"DC"},
    {name:"Grievances",href:"/app/grievances",icon:BriefcaseBusiness,short:"GR"},
    {name:"Meetings & actions",href:"/app/meetings",icon:ClipboardCheck,short:"MA"},
    {name:"Field operations",href:"/app/field",icon:UserRound,short:"FO"},
  ]},
  { label:"Knowledge", items:[
    {name:"Document intelligence",href:"/app/knowledge",icon:FileText,short:"DI"},
    {name:"Circular search",href:"/app/search",icon:Search,short:"CS"},
  ]},
];

export default function AppLayout({children}:{children:React.ReactNode}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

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
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
          drawerOpen ? "translate-x-0 visible pointer-events-auto shadow-xl" : "-translate-x-full invisible pointer-events-none"
        } lg:visible lg:pointer-events-auto`}
      >
        <div className="flex h-18 shrink-0 items-center gap-3 border-b border-[#edf1f3] px-5">
          <div className="grid size-9 place-items-center rounded-md bg-[#142b3d] text-sm font-bold text-white">D</div>
          <div><div className="text-sm font-bold leading-none">DistrictOps AI</div><div className="mt-1.5 text-[8px] font-bold tracking-[0.16em] text-[#247b78]">OPERATIONS PLATFORM</div></div>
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
        <button className="mx-4 mt-4 flex h-11 shrink-0 items-center gap-2 rounded-md border border-[#edf1f3] bg-[#fafbfb] px-3 text-xs text-[#82909d]"><Search size={14}/> Find a workspace</button>
        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5">
          {groups.map(group=>(
            <div key={group.label} className="mb-5">
              <div className="mb-2 px-2 text-[9px] font-bold tracking-[0.16em] text-[#8a9aa6]">{group.label.toUpperCase()}</div>
              {group.items.map(item=>{
                const active=pathname===item.href;
                return <Link key={item.href} href={item.href} aria-current={active?"page":undefined} onClick={() => setDrawerOpen(false)} className={`mb-1 flex min-h-11 items-center gap-3 rounded-md px-2 text-xs/4.5 font-medium ${active?"bg-[#edf4f4] text-[#247b78]":"text-[#526273] hover:bg-[#f7f9fa]"}`}><span className={`grid size-7 place-items-center rounded text-[9px] font-bold ${active?"bg-[#247b78] text-white":"bg-[#eef2f4] text-[#65798a]"}`}>{item.short}</span>{item.name}</Link>
              })}
            </div>
          ))}
        </nav>
        <div className="shrink-0 border-t border-[#edf1f3] p-3">
          <div className="mb-2 flex items-center gap-3 rounded-md px-2 py-2"><div className="grid size-8 place-items-center rounded-full bg-[#e8eef2] text-[11px] font-bold">RM</div><div><div className="text-xs font-semibold">R. Mehta</div><div className="mt-0.5 text-[10px] text-[#64748b]">District Collector / DM</div></div></div>
          <Link href="/" onClick={() => setDrawerOpen(false)} className="flex h-11 items-center gap-2 px-2 text-xs text-[#64748b]"><Settings size={14}/> Exit demo</Link>
        </div>
      </aside>
      <div className="min-h-screen min-w-0 lg:ml-62.5">
        <header className="sticky top-0 z-30 flex min-h-18 items-center justify-between gap-3 border-b border-[#e5eaee] bg-white px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-6 lg:px-8">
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
            <div className="flex min-w-0 max-w-[calc(100vw-17rem)] items-center gap-2 truncate text-[11px] text-[#64748b] sm:max-w-none sm:text-xs"><span className="hidden sm:inline">District administration</span><span className="hidden sm:inline">/</span><b className="truncate text-[#142b3d]">District workspace</b></div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">
            <button className="flex min-h-11 min-w-0 max-w-[32vw] items-center gap-1.5 truncate rounded-md border border-[#e2e8f0] px-2 text-[10px] sm:max-w-none sm:gap-2 sm:px-3 sm:text-xs"><span className="shrink-0">Department:</span><b className="min-w-0 truncate">District Administration</b></button>
            <button aria-label="Notifications" className="relative grid size-11 place-items-center rounded-md border border-[#e2e8f0]"><Bell size={16}/><span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#dc2626]" /></button>
            <div className="grid size-9 place-items-center rounded-md bg-[#eaf2f3] text-xs font-bold text-[#247b78]">RM</div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
