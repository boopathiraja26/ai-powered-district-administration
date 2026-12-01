"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, FileCheck2 } from "lucide-react";

export default function DemoAccess() {
  const router = useRouter();
  const [role, setRole] = useState("District Collector / DM");
  const [department, setDepartment] = useState("District Administration");
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.08fr_.92fr]">
      <section className="relative hidden overflow-hidden bg-[#142b3d] text-white lg:block">
        <div className="absolute inset-0 opacity-[0.06]" style={{backgroundImage:"linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",backgroundSize:"48px 48px"}} />
        <div className="relative mx-auto flex h-full max-w-[650px] flex-col justify-between px-12 py-10">
          <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-md bg-white text-sm font-bold text-[#142b3d]">D</div><div><div className="text-sm font-bold">District Administration</div><div className="mt-1 text-[9px] tracking-[0.18em] text-[#a9bcc9]">OPERATIONS PLATFORM</div></div></div>
          <div className="pb-16">
            <div className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#82bbb7]"><span className="h-px w-8 bg-[#82bbb7]" /> DEMO WORKSPACE</div>
            <h1 className="max-w-[560px] text-[58px] font-semibold leading-[1.03] tracking-[-0.04em]">One view of the work that moves a district forward.</h1>
            <p className="mt-7 max-w-[520px] text-base leading-7 text-[#bed0dc]">Coordinate instructions, departments, field updates and decisions in one practical workspace.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#a9bcc9]"><span className="size-2 rounded-full bg-[#247b78]" /> Synthetic demonstration environment</div>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-[440px] rounded-lg border border-[#dde5e9] bg-white p-8 shadow-[0_12px_40px_rgba(20,43,61,.06)]">
          <div className="mb-8 lg:hidden flex items-center gap-3"><div className="grid size-9 place-items-center rounded-md bg-[#142b3d] text-xs font-bold text-white">D</div><b>District Administration</b></div>
          <div className="mb-7 flex size-11 items-center justify-center rounded-md bg-[#eaf2f3] text-[#247b78]"><Building2 size={21}/></div>
          <div className="text-xs font-bold tracking-[0.14em] text-[#247b78]">DEMO ACCESS</div>
          <h2 className="mt-3 text-[30px] font-semibold tracking-[-0.03em]">Enter the workspace</h2>
          <p className="mt-2 text-sm text-[#64748b]">Select a role to explore the role-aware prototype.</p>
          <label className="mt-7 block">
            <span className="mb-2 block text-xs font-semibold text-[#526273]">Demo role</span>
            <select value={role} onChange={e=>setRole(e.target.value)} className="h-12 w-full rounded-md border border-[#cfd9df] bg-white px-3 text-sm outline-none focus:border-[#247b78] focus:ring-2 focus:ring-[#247b78]/10">
              <option>District Collector / DM</option><option>Additional District Magistrate</option><option>Department Head</option><option>Section Officer / Clerk</option><option>Field Officer</option><option>IT Administrator</option><option>Citizen</option>
            </select>
          </label>
          <label className="mt-5 block">
            <span className="mb-2 block text-xs font-semibold text-[#526273]">Department context</span>
            <select value={department} onChange={e=>setDepartment(e.target.value)} className="h-12 w-full rounded-md border border-[#cfd9df] bg-white px-3 text-sm outline-none focus:border-[#247b78] focus:ring-2 focus:ring-[#247b78]/10">
              <option>District Administration</option><option>Revenue</option><option>Public Works</option><option>Health</option><option>Education</option><option>Civil Supplies</option><option>Rural Development</option><option>Agriculture</option><option>Irrigation</option><option>Municipal Administration</option>
            </select>
          </label>
          <button onClick={()=>router.push("/app/dashboard")} className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#247b78] text-sm font-semibold text-white hover:bg-[#1e6966]">
            Continue to demo <ArrowRight size={16}/>
          </button>
          <div className="mt-6 flex gap-3 rounded-md border border-[#edf1f3] bg-[#fafbfb] p-3 text-xs leading-5 text-[#64748b]"><FileCheck2 className="mt-0.5 shrink-0 text-[#8497a5]" size={16}/><span>This environment uses synthetic data. Role access is simulated and no document or government integration is live.</span></div>
        </div>
      </section>
    </main>
  );
}
