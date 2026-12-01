"use client";

import { AlertCircle, Check, Clock3, Search, ArrowUpRight } from "lucide-react";

const depts = [
  ["Public Works",7,0],["Health",0,0],["Education",0,0],["Civil Supplies",0,0],["Rural Development",0,0],["Irrigation",0,0],["Municipal Administration",0,0],["Agriculture",1,1]
] as const;

export default function Dashboard() {
  return (
    <main className="min-w-0 p-4 sm:p-6 lg:p-7">
      <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0"><div className="text-[11px] font-semibold text-[#247b78]">DISTRICT OPERATIONS</div><h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">Collector dashboard</h1></div>
        <div className="flex flex-wrap gap-2"><button className="min-h-11 flex-1 rounded-md border border-[#dfe6ea] bg-white px-3 text-xs sm:flex-none">Last 30 days</button><button className="min-h-11 flex-1 rounded-md bg-[#247b78] px-4 text-xs font-semibold text-white sm:flex-none">Create work record</button></div>
      </div>

      <section className="grid min-w-0 grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-5">
        {[
          [7,"Active tasks","Across all departments",Clock3,"#d97706"],
          [1,"Acknowledgement pending","Awaiting department response",AlertCircle,"#dc2626"],
          [2,"In progress","Updates in the register",ArrowUpRight,"#2563eb"],
          [1,"Completed","Reported as complete",Check,"#16865d"],
          [1,"Overdue / at risk","Past due or requiring follow-up",AlertCircle,"#dc2626"]
        ].map(([n,label,sub,Icon,color])=>{
          const I=Icon as typeof Clock3;
          return <div key={String(label)} className="min-h-28 min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5"><div className="flex items-start justify-between"><div className="text-2xl font-semibold">{String(n)}</div><I size={16} color={String(color)}/></div><div className="mt-3 text-xs font-semibold">{String(label)}</div><div className="mt-1 text-[10px] text-[#82909d]">{String(sub)}</div></div>
        })}
      </section>

      <section className="mt-4 grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-lg border border-[#e2e8f0] bg-white p-5">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h2 className="text-sm font-semibold">Department progress</h2><p className="mt-1 text-[10px] text-[#82909d]">Completion % calculated from the shared synthetic task register.</p></div><button className="min-h-11 shrink-0 text-[11px] text-[#247b78]">View report</button></div>
          {depts.map(([name,active,complete])=>(
            <div key={name} className="mb-4 grid grid-cols-[minmax(0,1fr)_42px] items-center gap-x-3 gap-y-2 last:mb-0 sm:grid-cols-[150px_minmax(0,1fr)_50px]">
              <div className="col-span-2 min-w-0 sm:col-span-1"><div className="text-[11px] font-semibold">{name}</div><div className="mt-0.5 text-[9px] text-[#82909d]">{active}/{active+complete} complete</div></div>
              <div className="h-2 min-w-0 rounded-full bg-[#edf1f3]"><div className={`h-full rounded-full ${name==="Agriculture"?"bg-[#247b78]":"bg-[#8faaa8]"}`} style={{width:name==="Agriculture"?"100%":"0%"}} /></div>
              <div className="text-right text-[10px] text-[#64748b]">{name==="Agriculture"?"100":"0"}%</div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-[#e2e8f0] bg-white p-5">
          <div className="mb-2 flex items-start justify-between gap-2"><div className="min-w-0"><h2 className="text-sm font-semibold">Requires attention</h2><p className="mt-1 text-[10px] text-[#82909d]">Items with a deadline, acknowledgement or verification concern.</p></div><button className="min-h-11 shrink-0 text-[11px] text-[#247b78]">View all →</button></div>
          {[
            ["Verify pending ration card applications","Civil Supplies · T-2040","Acknowledgement pending","#d97706"],
            ["Prepare school repair estimate","Education · T-2609","Clarification required","#d97706"],
            ["Clear blocked drains in Ward 6","Municipal Administration · T-2057","Overdue","#dc2626"],
            ["Complete crop loss verification","Agriculture · T-2608","Completed","#16865d"]
          ].map(([title,meta,status,color])=>(
            <button key={title} className="flex min-h-14 w-full items-start justify-between gap-3 border-b border-[#edf1f3] py-4 text-left last:border-0">
              <div className="flex min-w-0 items-start gap-3"><span className="mt-1.5 size-2 shrink-0 rounded-full" style={{background:color}}/><div className="min-w-0"><div className="text-[11px] font-semibold">{title}</div><div className="mt-1 text-[9px] text-[#82909d]">{meta}</div></div></div>
              <span className="shrink-0 rounded border px-2 py-1 text-[9px]" style={{borderColor:color,color}}>{status}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-[#e2e8f0] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><h2 className="text-sm font-semibold">Upcoming deadlines</h2><p className="mt-1 text-[10px] text-[#82909d]">Next due dates across the district.</p></div><button className="flex min-h-11 items-center gap-2 rounded-md border border-[#e2e8f0] px-3 text-[10px]"><Search size={12}/> Filter</button></div>
        {[
          ["8","NOV","Clear blocked drains in Ward 6","Municipal Administration","05 Nov 2026"],
          ["11","NOV","Submit primary health centre staffing position","Health","11 Nov 2026"],
          ["12","NOV","Prepare school repair estimate","Education","12 Nov 2026"]
        ].map(([day,month,title,dept,due])=>(
          <div key={title} className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 border-t border-[#edf1f3] py-3 sm:grid-cols-[45px_minmax(0,1fr)_180px_100px]">
            <div className="text-center"><div className="text-sm font-semibold">{day}</div><div className="text-[9px] text-[#82909d]">{month}</div></div>
            <div className="min-w-0"><div className="text-[11px] font-semibold">{title}</div><div className="mt-1 text-[9px] text-[#82909d]">{dept}</div></div>
            <div className="col-start-2 text-[10px] text-[#64748b] sm:col-start-auto">Due {due}</div><button className="col-start-2 min-h-11 justify-self-start text-[10px] font-semibold text-[#247b78] sm:col-start-auto">Open record</button>
          </div>
        ))}
      </section>
    </main>
  );
}
