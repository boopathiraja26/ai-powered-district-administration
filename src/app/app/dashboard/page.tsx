"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FilePlus2,
  ShieldAlert,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  demoAsOfDate,
  filterActivitiesToRecords,
  formatActivityTimestamp,
  useDemoState,
  type WorkRecord,
} from "@/lib/demo-store";

const roleCopy = {
  "District Collector / DM": {
    title: "District operations",
    summary: "Review delivery, decisions and verified outcomes across the district.",
    primary: "Issue an instruction",
    primaryHref: "/app/instructions",
    secondary: "Review reports",
    secondaryHref: "/app/reports",
  },
  "Additional District Magistrate": {
    title: "Coordination & review",
    summary: "Resolve dependencies, escalations and supervisory decisions.",
    primary: "Review coordination",
    primaryHref: "/app/coordination",
    secondary: "Open decision queue",
    secondaryHref: "/app/tasks",
  },
  "Department Head": {
    title: "Department workspace",
    summary: "Acknowledge responsibilities, assign work and review progress.",
    primary: "Review assignments",
    primaryHref: "/app/tasks",
    secondary: "Open department activity",
    secondaryHref: "/app/coordination",
  },
  "Section Officer / Clerk": {
    title: "Service processing",
    summary: "Register requests, check documents and prepare work for officer review.",
    primary: "Register a request",
    primaryHref: "/app/grievances",
    secondary: "Review service applications",
    secondaryHref: "/app/services",
  },
  "Field Officer": {
    title: "Field work queue",
    summary: "Review assigned inspections, submit evidence and report progress.",
    primary: "Open inspections",
    primaryHref: "/app/field",
    secondary: "View related work",
    secondaryHref: "/app/tasks",
  },
  "IT Administrator": {
    title: "Platform operations",
    summary: "Review simulated system availability, AI mode and activity history.",
    primary: "Open system controls",
    primaryHref: "/app/admin",
    secondary: "Review audit activity",
    secondaryHref: "/app/reports",
  },
  Citizen: {
    title: "Your service requests",
    summary: "Submit a request, follow its progress and provide feedback.",
    primary: "Submit a service request",
    primaryHref: "/app/grievances",
    secondary: "Request certificate assistance",
    secondaryHref: "/app/services",
  },
} as const;

const isComplete = (record: WorkRecord) =>
  record.status === "Verified" || record.status === "Closed";
const isOpen = (record: WorkRecord) =>
  record.status !== "Closed" && record.status !== "Rejected";

function Metric({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  note: string;
  icon: LucideIcon;
}) {
  return (
    <article className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <Icon size={17} className="mt-1 shrink-0 text-[#247b78]" aria-hidden="true" />
      </div>
      <h2 className="mt-3 text-xs font-semibold">{label}</h2>
      <p className="mt-1 text-[10px] leading-4 text-[#82909d]">{note}</p>
    </article>
  );
}

function statusStyle(status: string) {
  if (status === "Verified" || status === "Closed") return "bg-[#e7f4ed] text-[#16865d]";
  if (status === "Urgent" || status === "Escalated") return "bg-[#fdecec] text-[#b42318]";
  if (status === "Clarification required") return "bg-[#fff4e5] text-[#a65c00]";
  return "bg-[#edf3f7] text-[#526273]";
}

export default function Dashboard() {
  const state = useDemoState();
  const citizen = state.role === "Citizen";
  const districtWide = [
    "District Collector / DM",
    "Additional District Magistrate",
    "IT Administrator",
  ].includes(state.role);
  const relevantRecords = state.records.filter((record) => {
    if (citizen) {
      return (
        (record.type === "grievance" || record.type === "certificate") &&
        (record.details.citizenReference === "CIT-014" ||
          record.details.citizenReference === "DEMO-CITIZEN")
      );
    }
    return districtWide || record.department === state.department;
  });
  const openRecords = relevantRecords.filter(isOpen);
  const dueRecords = openRecords.filter(
    (record) =>
      record.dueAt < demoAsOfDate &&
      record.status !== "Verified",
  );
  const pendingDecisions = relevantRecords.filter((record) =>
    ["Received", "Triaged", "Resolved", "Escalated"].includes(record.status),
  );
  const verified = relevantRecords.filter(isComplete);
  const overdue = dueRecords.length;
  const copy = roleCopy[state.role];
  const pipeline = [
    "Received",
    "Validated",
    "Triaged",
    "Approved",
    "Assigned",
    "In progress",
    "Resolved",
    "Verified",
    "Closed",
  ] as const;
  const roleActivities = filterActivitiesToRecords(
    state.activities,
    relevantRecords,
    state.role,
  );
  const departments = [
    ...new Set(relevantRecords.map((record) => record.department)),
  ];

  return (
    <main className="min-w-0 space-y-4 p-4 sm:space-y-5 sm:p-6 lg:p-7">
      <section className="grid gap-5 rounded-xl bg-[#142b3d] p-5 text-white sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:p-7">
        <div className="min-w-0">
          <div className="text-[10px] font-bold tracking-[0.16em] text-[#9bc9c5]">
            {citizen ? "CITIZEN SERVICE WORKSPACE" : state.department.toUpperCase()}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-[30px]">
            {copy.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#d0dbe1]">
            {copy.summary}
          </p>
          <p className="mt-4 text-[10px] text-[#adbdc7]">
            Signed in for demonstration as {state.role}. Synthetic records only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Link
            href={copy.primaryHref}
            className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-white px-4 text-xs font-semibold text-[#142b3d] hover:bg-[#edf4f4]"
          >
            <FilePlus2 size={15} /> {copy.primary}
          </Link>
          <Link
            href={copy.secondaryHref}
            className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-white/30 px-4 text-xs font-semibold text-white hover:bg-white/10"
          >
            {copy.secondary} <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {state.role === "IT Administrator" && (
        <section
          className={`flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center ${
            state.aiAvailable
              ? "border-[#b7dfcc] bg-[#f1faf5]"
              : "border-[#f1d6a8] bg-[#fff9ed]"
          }`}
        >
          <div>
            <h2 className="text-sm font-semibold">Simulated AI availability</h2>
            <p className="mt-1 text-xs text-[#64748b]">
              AI assistance is {state.aiAvailable ? "available" : "off"}; request
              registration and manual processing remain available.
            </p>
          </div>
          <Link href="/app/admin" className="min-h-11 self-start rounded-md border border-[#dfe6ea] bg-white px-4 py-3 text-xs font-semibold sm:self-auto">
            Manage system controls
          </Link>
        </section>
      )}

      <section className="grid min-w-0 grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <Metric label={citizen ? "Your open requests" : "Open work records"} value={openRecords.length} note="Current shared register" icon={ClipboardCheck} />
        <Metric label="Pending decisions" value={pendingDecisions.length} note="Requires a permitted review action" icon={ShieldAlert} />
        <Metric label="Overdue responsibilities" value={overdue} note="Calculated from due date and current state" icon={Clock3} />
        <Metric label="Verified outcomes" value={verified.length} note="Verified and closed records" icon={CheckCircle2} />
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,.85fr)]">
        <article className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Work lifecycle</h2>
              <p className="mt-1 text-[10px] text-[#82909d]">
                Records are counted from the current role and department scope.
              </p>
            </div>
            <span className="rounded-full bg-[#edf4f4] px-2.5 py-1 text-[9px] font-semibold text-[#247b78]">
              {relevantRecords.length} records
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {pipeline.map((status) => {
              const count = relevantRecords.filter((record) => record.status === status).length;
              return (
                <div key={status} className="flex min-w-0 items-center justify-between gap-2 rounded-md border border-[#edf1f3] px-3 py-2.5">
                  <span className="truncate text-[10px] text-[#526273]">{status}</span>
                  <span className="text-xs font-semibold">{count}</span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">
                {citizen ? "Your request tracking" : "Decision queue"}
              </h2>
              <p className="mt-1 text-[10px] text-[#82909d]">
                {citizen ? "Latest status for your synthetic requests." : "Review before the next workflow step."}
              </p>
            </div>
            <ShieldAlert size={17} className="shrink-0 text-[#247b78]" />
          </div>
          {pendingDecisions.length === 0 ? (
            <p className="rounded-md bg-[#f7f9fa] p-3 text-xs text-[#64748b]">
              No records currently require a decision.
            </p>
          ) : (
            <ul className="divide-y divide-[#edf1f3]">
              {pendingDecisions.slice(0, 5).map((record) => (
                <li key={record.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold">{record.title}</p>
                    <p className="mt-1 text-[9px] text-[#82909d]">
                      {record.reference} · {record.department}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${statusStyle(record.status)}`}>
                    {record.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link href={copy.secondaryHref} className="mt-3 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#247b78]">
            Open workspace <ArrowRight size={14} />
          </Link>
        </article>
      </section>

      <section className="grid min-w-0 gap-4 xl:grid-cols-2">
        {!citizen && (
          <article className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <UsersRound size={17} className="text-[#247b78]" />
              <h2 className="text-sm font-semibold">Department workload</h2>
            </div>
            {departments.length === 0 ? (
              <p className="text-xs text-[#64748b]">No records in this department yet.</p>
            ) : (
              departments.map((department) => {
                const departmentRecords = relevantRecords.filter((record) => record.department === department);
                const completed = departmentRecords.filter(isComplete).length;
                const rate = departmentRecords.length
                  ? Math.round((completed / departmentRecords.length) * 100)
                  : 0;
                return (
                  <div key={department} className="mb-4 last:mb-0">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold">{department}</span>
                      <span className="text-[10px] text-[#64748b]">
                        {completed}/{departmentRecords.length} verified · {rate}%
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-[#edf1f3]"
                      role="progressbar"
                      aria-label={`${department} verified outcome rate`}
                      aria-valuenow={rate}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="h-full rounded-full bg-[#247b78]" style={{ width: `${rate}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </article>
        )}
        <article className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Recent activity</h2>
          <p className="mt-1 text-[10px] text-[#82909d]">
            Demonstration actions recorded against shared work records.
          </p>
          {roleActivities.length === 0 ? (
            <div className="mt-4 rounded-md bg-[#f7f9fa] p-3 text-xs text-[#64748b]">
              New actions will appear here as the workflow progresses.
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-[#edf1f3]">
              {roleActivities.slice(0, 5).map((activity) => (
                <li key={activity.id} className="py-2.5">
                  <p className="text-[11px] font-medium">{activity.action}</p>
                  <p className="mt-1 text-[9px] text-[#82909d]">
                    {activity.actorRole} · {formatActivityTimestamp(activity.at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </main>
  );
}
