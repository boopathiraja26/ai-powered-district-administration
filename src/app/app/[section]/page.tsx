import { Filter, Plus, Search, SlidersHorizontal } from "lucide-react";

export const instant = false;

const titles:Record<string,{title:string;subtitle:string;columns:string[];rows:string[][]}> = {
 tasks:{title:"Tasks & deadlines",subtitle:"Accountable actions, owners and due dates across departments.",columns:["Reference","Task","Department","Owner","Due date","Status"],rows:[
 ["T-2609","Prepare school repair estimate","Education","N. Iyer","12 Nov","Clarification"],
 ["T-2608","Complete crop loss verification","Agriculture","K. Singh","08 Nov","Completed"],
 ["T-2057","Clear blocked drains in Ward 6","Municipal Administration","M. Rao","05 Nov","Overdue"],
 ]},
 coordination:{title:"Department coordination",subtitle:"Track cross-department dependencies, acknowledgements and progress.",columns:["Reference","Dependency","From","To","Updated","Status"],rows:[
 ["DC-104","Inspect drainage clearance","Municipal Administration","Public Works","Today","In progress"],
 ["DC-103","Verify staffing requirement","Health","District Administration","Yesterday","Acknowledged"],
 ]},
 grievances:{title:"Grievances",subtitle:"Citizen requests linked to evidence, routing and verified outcomes.",columns:["Reference","Issue","Location","Department","Officer","Status"],rows:[
 ["GR-2041","Drinking water unavailable","Ward 12","Public Health","A. Kumar","Triaged"],
 ["GR-2038","Damaged approach road","Ward 6","Public Works","M. Rao","In progress"],
 ]},
 meetings:{title:"Meetings & actions",subtitle:"Meeting decisions converted into owned actions and deadlines.",columns:["Reference","Decision","Meeting","Owner","Due date","Status"],rows:[
 ["MA-89","Repair higher secondary school roof","District Review","N. Iyer","12 Nov","Draft"],
 ["MA-88","Deploy medical camp","Health Coordination","A. Kumar","18 Nov","Assigned"],
 ]},
 field:{title:"Field operations",subtitle:"Inspections, field reports and supporting evidence.",columns:["Reference","Inspection","Location","Officer","Due date","Status"],rows:[
 ["FO-331","Drain blockage inspection","Ward 6","M. Rao","05 Nov","Overdue"],
 ["FO-330","Crop damage survey","Block 4","K. Singh","08 Nov","Completed"],
 ]},
 knowledge:{title:"Document intelligence",subtitle:"Search approved circulars and retrieve evidence-grounded guidance.",columns:["Document","Department","Type","Version","Effective","Status"],rows:[
 ["School Safety Maintenance Circular","Education","Circular","v4","01 Oct 2026","Approved"],
 ["Water Supply Emergency Procedure","Public Health","Procedure","v2","15 Sep 2026","Approved"],
 ]},
 search:{title:"Circular search",subtitle:"Find approved, jurisdiction-valid guidance with source passages.",columns:["Document","Subject","Department","Effective date","Source","Status"],rows:[
 ["EDU-2026-18","School infrastructure repairs","Education","01 Oct 2026","Circular","Current"],
 ["PWD-2026-42","Road inspection evidence","Public Works","12 Aug 2026","Directive","Current"],
 ]},
 reports:{title:"Reports & analytics",subtitle:"Operational trends and department performance.",columns:["Report","Period","Scope","Owner","Updated","Status"],rows:[
 ["Weekly district performance","Week 44","District","Collector Office","Today","Published"],
 ["Overdue work review","Week 44","All departments","Operations","Today","Ready"],
 ]}
};

export default async function SectionPage({params}:{params:Promise<{section:string}>}) {
  const {section}=await params;
  const key=section;
  const page=titles[key] ?? {title:key.charAt(0).toUpperCase()+key.slice(1),subtitle:"District operations workspace.",columns:["Reference","Item","Department","Owner","Updated","Status"],rows:[["DW-001","Synthetic operational record","District Administration","R. Mehta","Today","Active"]]};
  return (
    <main className="min-w-0 p-4 sm:p-6 lg:p-7">
      <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-end"><div className="min-w-0"><div className="text-[11px] font-semibold text-[#247b78]">DISTRICT OPERATIONS</div><h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">{page.title}</h1><p className="mt-2 text-xs text-[#64748b]">{page.subtitle}</p></div><button className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#247b78] px-4 text-xs font-semibold text-white"><Plus size={14}/> Add record</button></div>
      <div className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white">
        <div className="flex flex-col gap-2 border-b border-[#edf1f3] p-3 sm:h-14 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-0">
          <div className="flex h-11 w-full min-w-0 items-center gap-2 rounded-md border border-[#e2e8f0] px-3 text-xs text-[#82909d] sm:h-9 sm:w-65"><Search size={13}/> Search records</div>
          <div className="flex gap-2"><button className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-[#e2e8f0] px-3 text-[11px] sm:min-h-9 sm:flex-none"><Filter size={12}/> Filter</button><button aria-label="More table filters" className="grid size-11 shrink-0 place-items-center rounded-md border border-[#e2e8f0] sm:size-9"><SlidersHorizontal size={13}/></button></div>
        </div>
        <div className="max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead><tr>{page.columns.map(col=><th key={col} className="border-b border-[#edf1f3] bg-[#fafbfb] px-4 py-3 text-[10px] font-semibold text-[#64748b]">{col}</th>)}</tr></thead>
            <tbody>{page.rows.map(row=><tr key={row[0]} className="border-b border-[#edf1f3] last:border-0 hover:bg-[#fafcfc]">{row.map((cell,i)=><td key={i} className={`px-4 py-4 text-[11px] ${i===0?"font-semibold text-[#247b78]":i===row.length-1?"":"text-[#526273]"}`}>{i===row.length-1?<span className={`rounded-full px-2.5 py-1 text-[9px] ${cell==="Completed"?"bg-[#e7f4ed] text-[#16865d]":cell==="Overdue"?"bg-[#fdecec] text-[#dc2626]":"bg-[#edf3f7] text-[#2563eb]"}`}>{cell}</span>:cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 px-4 py-2 text-[10px] text-[#82909d]"><span>Showing {page.rows.length} records</span><div className="flex gap-1"><button className="min-h-10 rounded border border-[#e2e8f0] px-3 py-1">Previous</button><button className="min-h-10 rounded border border-[#e2e8f0] px-3 py-1">Next</button></div></div>
      </div>
    </main>
  );
}
