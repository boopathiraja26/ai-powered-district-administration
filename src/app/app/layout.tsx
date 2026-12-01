"use client";

import Link from "next/link";
import { BarChart3, Bell, BriefcaseBusiness, ClipboardCheck, FileText, LayoutDashboard, ListChecks, Search, Settings, Sparkles, UserRound, UsersRound } from "lucide-react";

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
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#142b3d]">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col border-r border-[#e2e8f0] bg-white">
        <div className="flex h-[72px] items-center gap-3 border-b border-[#edf1f3] px-5">
          <div className="grid size-9 place-items-center rounded-md bg-[#142b3d] text-sm font-bold text-white">D</div>
          <div><div className="text-[14px] font-bold leading-none">DistrictOps AI</div><div className="mt-1.5 text-[8px] font-bold tracking-[0.16em] text-[#247b78]">OPERATIONS PLATFORM</div></div>
        </div>
        <button className="mx-4 mt-4 flex h-9 items-center gap-2 rounded-md border border-[#edf1f3] bg-[#fafbfb] px-3 text-xs text-[#82909d]"><Search size={14}/> Find a workspace</button>
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {groups.map(group=>(
            <div key={group.label} className="mb-5">
              <div className="mb-2 px-2 text-[9px] font-bold tracking-[0.16em] text-[#8a9aa6]">{group.label.toUpperCase()}</div>
              {group.items.map(item=>{
                const active=item.href.includes("dashboard");
                const Icon=item.icon;
                return <Link key={item.href} href={item.href} className={`mb-1 flex h-10 items-center gap-3 rounded-md px-2 text-[12px] font-medium ${active?"bg-[#edf4f4] text-[#247b78]":"text-[#526273] hover:bg-[#f7f9fa]"}`}><span className={`grid size-7 place-items-center rounded text-[9px] font-bold ${active?"bg-[#247b78] text-white":"bg-[#eef2f4] text-[#65798a]"}`}>{item.short}</span>{item.name}</Link>
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-[#edf1f3] p-3">
          <div className="mb-2 flex items-center gap-3 rounded-md px-2 py-2"><div className="grid size-8 place-items-center rounded-full bg-[#e8eef2] text-[11px] font-bold">RM</div><div><div className="text-xs font-semibold">R. Mehta</div><div className="mt-0.5 text-[10px] text-[#64748b]">District Collector / DM</div></div></div>
          <Link href="/" className="flex h-8 items-center gap-2 px-2 text-xs text-[#64748b]"><Settings size={14}/> Exit demo</Link>
        </div>
      </aside>
      <div className="ml-[250px] min-h-screen">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e5eaee] bg-white px-8">
          <div className="flex items-center gap-2 text-xs text-[#64748b]"><span>District administration</span><span>/</span><b className="text-[#142b3d]">District workspace</b></div>
          <div className="flex items-center gap-4">
            <button className="flex h-9 items-center gap-2 rounded-md border border-[#e2e8f0] px-3 text-xs">Department: <b>District Administration</b></button>
            <button className="relative grid size-9 place-items-center rounded-md border border-[#e2e8f0]"><Bell size={16}/><span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#dc2626]" /></button>
            <div className="grid size-9 place-items-center rounded-md bg-[#eaf2f3] text-xs font-bold text-[#247b78]">RM</div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
