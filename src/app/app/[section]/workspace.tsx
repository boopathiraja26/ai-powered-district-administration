"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  CircleAlert,
  FileSearch,
  FileText,
  Link2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  addEvidence,
  approveMeetingAction,
  availableTransitions,
  canAccessSection,
  canCreateWorkRecord,
  createWorkRecord,
  demoAsOfDate,
  filterActivitiesToRecords,
  formatActivityTimestamp,
  linkWorkRecords,
  moveFileRecord,
  reopenCitizenRecord,
  reassignWorkRecord,
  resetDemoState,
  setAiAvailability,
  submitCitizenFeedback,
  transitionWorkRecord,
  updateRecordDetails,
  useDemoState,
  type Priority,
  type RoleId,
  type WorkRecord,
  type WorkRecordType,
  type WorkStatus,
} from "@/lib/demo-store";

interface PageDefinition {
  title: string;
  description: string;
  capability: string;
}

const pageDefinitions: Record<string, PageDefinition> = {
  grievances: {
    title: "Citizen requests & grievances",
    description: "Register service requests, review proposed routing and follow accountable outcomes.",
    capability: "Citizen Services",
  },
  services: {
    title: "Certificate & licence assistance",
    description: "Track application completeness and officer-reviewed service decisions.",
    capability: "Citizen Services",
  },
  instructions: {
    title: "Administrative instructions",
    description: "Record ownership, deadlines, acknowledgements and verified follow-up.",
    capability: "Administrative Operations",
  },
  coordination: {
    title: "Interdepartmental coordination",
    description: "Connect a shared objective to responsible departments and dependencies.",
    capability: "Administrative Operations",
  },
  tasks: {
    title: "Work records & deadlines",
    description: "Review responsibilities, due dates, evidence and controlled workflow actions.",
    capability: "Administrative Operations",
  },
  files: {
    title: "Administrative files",
    description: "Register files, maintain current custody and record each movement for review.",
    capability: "Administrative Operations",
  },
  field: {
    title: "Field inspections",
    description: "Complete assigned visits, record findings and submit evidence for verification.",
    capability: "Administrative Operations",
  },
  meetings: {
    title: "Meetings & actions",
    description: "Convert reviewed meeting decisions into owned, linked operational records.",
    capability: "Administrative Operations",
  },
  knowledge: {
    title: "Document library",
    description: "Browse approved-for-demonstration guidance and review illustrative extracted fields.",
    capability: "Knowledge & AI Assistance",
  },
  search: {
    title: "Knowledge assistance",
    description: "Search the local demonstration library and inspect source passages before using an answer.",
    capability: "Knowledge & AI Assistance",
  },
  reports: {
    title: "Operational intelligence",
    description: "Review calculated workload, lifecycle, deadline and verified-outcome measures.",
    capability: "District Operations Intelligence",
  },
  admin: {
    title: "System administration",
    description: "Manage simulated AI availability and demonstration data; these controls are not production security.",
    capability: "District Operations Intelligence",
  },
};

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

const recordTypes: Record<string, WorkRecordType[]> = {
  grievances: ["grievance"],
  services: ["certificate"],
  instructions: ["instruction"],
  coordination: ["coordination"],
  tasks: ["grievance", "instruction", "coordination", "certificate", "inspection", "meeting"],
  files: ["file"],
  field: ["inspection"],
  meetings: ["meeting"],
};

function isCitizenRecord(record: WorkRecord) {
  return (
    (record.type === "grievance" || record.type === "certificate") &&
    (record.details.citizenReference === "CIT-014" ||
      record.details.citizenReference === "DEMO-CITIZEN")
  );
}

function statusClass(status: string) {
  if (status === "Verified" || status === "Closed") return "bg-[#e7f4ed] text-[#16865d]";
  if (status === "Urgent" || status === "Escalated") return "bg-[#fdecec] text-[#b42318]";
  if (status === "Clarification required") return "bg-[#fff4e5] text-[#a65c00]";
  return "bg-[#edf3f7] text-[#526273]";
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-lg border border-[#e2e8f0] bg-white p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="mt-1 text-[10px] leading-4 text-[#82909d]">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Notice({ message, error = false }: { message: string; error?: boolean }) {
  if (!message) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={`mt-3 rounded-md px-3 py-2 text-xs ${
        error ? "bg-[#fdecec] text-[#a61b1b]" : "bg-[#e7f4ed] text-[#176b4a]"
      }`}
    >
      {message}
    </p>
  );
}

function RecordCreator({
  type,
  role,
  onCreated,
}: {
  type: WorkRecordType;
  role: RoleId;
  onCreated: (record: WorkRecord) => void;
}) {
  const appState = useDemoState();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState(
    role === "Citizen" ? "Citizen Services" : appState.department,
  );
  const [category, setCategory] = useState(
    type === "grievance" ? "Public infrastructure" : "",
  );
  const [location, setLocation] = useState("");
  const [language, setLanguage] = useState("English");
  const [dueAt, setDueAt] = useState("2026-12-12");
  const [priority, setPriority] = useState<Priority>("Normal");
  const [action, setAction] = useState("");
  const [notice, setNotice] = useState("");

  const aiSuggestion = useMemo(() => {
    if (!title && !description) return "";
    const text = `${title} ${description}`.toLowerCase();
    if (/light|road|drain|access|infrastructure/.test(text)) return "Public Works";
    if (/waste|collection|street clean/.test(text)) return "Municipal Administration";
    if (/school|classroom|education/.test(text)) return "Education";
    if (/clinic|health|medical/.test(text)) return "Health";
    return "Needs officer review";
  }, [description, title]);
  const departmentChoices = [
    "District Collector / DM",
    "Additional District Magistrate",
  ].includes(role)
    ? departments
    : [role === "Citizen" ? "Citizen Services" : appState.department];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) {
      setNotice("Enter a concise title and description.");
      return;
    }
    const details: Record<string, string> = {};
    if (type === "grievance") {
      details.category = category;
      details.location = location || "Location to be confirmed";
      details.language = language;
      details.citizenReference = role === "Citizen" ? "DEMO-CITIZEN" : "CIT-048";
      details.routingRationale = "Illustrative routing suggestion; officer review required.";
    }
    if (type === "certificate") {
      details.serviceType = category || "Certificate assistance";
      details.checklist = "Identity proof; service-specific illustrative document";
      details.missingDocuments = "Awaiting officer completeness review";
      details.requirementsNotice =
        "Illustrative checklist only; not an authoritative government requirement.";
      details.citizenReference = role === "Citizen" ? "DEMO-CITIZEN" : "CIT-048";
    }
    if (type === "instruction") {
      details.instructionSource = "Demonstration instruction register";
      details.acknowledgement = "Pending";
    }
    if (type === "coordination") {
      details.requestingDepartment = department;
      details.supportingDepartment = "District Administration";
    }
    if (type === "file") {
      details.custodian = role;
      details.fileSubject = title.trim();
      details.movement = "Registered";
    }
    if (type === "inspection") {
      details.location = location || "Location to be confirmed";
      details.scheduledDate = dueAt;
      details.checklist = "Condition; location; safety; evidence";
    }
    if (type === "meeting") {
      details.meetingDate = dueAt;
      details.agenda = description.trim();
      details.proposedAction = action.trim();
    }
    const record = createWorkRecord({
      type,
      title: title.trim(),
      description: description.trim(),
      source:
        role === "Citizen"
          ? "Citizen service portal · synthetic request"
          : "Staff-assisted demonstration registration",
      department,
      responsibleOfficer: role === "Citizen" ? "Citizen Service Desk" : role,
      responsibleRole: role === "Citizen" ? "Section Officer / Clerk" : role,
      dueAt,
      priority,
      details,
    });
    onCreated(record);
    setTitle("");
    setDescription("");
    setNotice(`${record.reference} was registered in the shared work record.`);
  }

  return (
    <Panel
      title={
        type === "grievance"
          ? "Register a service request"
          : type === "certificate"
            ? "Request certificate or licence assistance"
            : type === "instruction"
              ? "Issue an administrative instruction"
              : type === "coordination"
                ? "Create a coordination request"
                : type === "file"
                  ? "Register an administrative file"
                  : type === "inspection"
                    ? "Schedule a field inspection"
                    : "Register a meeting"
      }
      description="Creates a synthetic Accountable Work Record. No live government service is connected."
    >
      <form className="space-y-3" onSubmit={handleSubmit}>
        {type === "certificate" && (
          <label className="block text-[10px] font-semibold text-[#526273]">
            Service type
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
              className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
            >
              <option value="">Select illustrative service</option>
              <option>Residence certificate assistance</option>
              <option>Small business licence assistance</option>
              <option>Community service application</option>
            </select>
          </label>
        )}
        {type === "grievance" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-[10px] font-semibold text-[#526273]">
              Request category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
              >
                {["Public infrastructure", "Waste collection", "School facility", "Public health", "Other service"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="text-[10px] font-semibold text-[#526273]">
              Intake language
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
              >
                {["English", "Tamil", "Hindi", "Other"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
        )}
        <label className="block text-[10px] font-semibold text-[#526273]">
          {type === "meeting" ? "Meeting subject" : "Title"}
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            required
            className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] px-3 text-xs"
            placeholder="Write a concise subject"
          />
        </label>
        <label className="block text-[10px] font-semibold text-[#526273]">
          {type === "meeting" ? "Notes and agenda" : "Description"}
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={1000}
            required
            rows={3}
            className="mt-1.5 w-full resize-y rounded-md border border-[#dfe6ea] px-3 py-2.5 text-xs leading-5"
            placeholder="Describe the request, responsibility or outcome needed"
          />
        </label>
        {(type === "grievance" || type === "inspection") && (
          <label className="block text-[10px] font-semibold text-[#526273]">
            Location
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={120}
              className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] px-3 text-xs"
              placeholder="Fictional ward, block or facility"
            />
          </label>
        )}
        {type === "meeting" && (
          <label className="block text-[10px] font-semibold text-[#526273]">
            Proposed follow-up action
            <input
              value={action}
              onChange={(event) => setAction(event.target.value)}
              maxLength={160}
              className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] px-3 text-xs"
              placeholder="Optional action for officer review"
            />
          </label>
        )}
        {role === "Citizen" ? (
          <p className="rounded-md bg-[#f7f9fa] p-3 text-[10px] leading-4 text-[#64748b]">
            The Citizen Services team will review and route this request. Deadlines and priority are set during officer review.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-[10px] font-semibold text-[#526273]">
                Department
                <select
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
                >
                  {departmentChoices.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="text-[10px] font-semibold text-[#526273]">
                Due date
                <input
                  type="date"
                  value={dueAt}
                  onChange={(event) => setDueAt(event.target.value)}
                  required
                  className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
                />
              </label>
            </div>
            <label className="block text-[10px] font-semibold text-[#526273]">
              Priority
              <select
                value={priority}
                onChange={(event) => setPriority(event.target.value as Priority)}
                className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
              >
                {(["Low", "Normal", "High", "Urgent"] as const).map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </>
        )}
        {type === "grievance" && (
          <div className="rounded-md border border-[#e2e8f0] bg-[#f7f9fa] p-3">
            <div className="flex items-center gap-2 text-[10px] font-bold text-[#247b78]">
              <Sparkles size={13} /> {appState.aiAvailable ? "ASSISTED REVIEW" : "MANUAL INTAKE"}
            </div>
            <p className="mt-1 text-[10px] leading-4 text-[#64748b]">
              {!appState.aiAvailable
                ? "Manual classification remains available. No request is blocked."
                : aiSuggestion || "Enter details to preview an illustrative category suggestion."}
            </p>
            <p className="mt-1 text-[9px] text-[#82909d]">
              Illustrative keyword suggestion only; an authorised officer reviews routing.
            </p>
          </div>
        )}
        <button
          type="submit"
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#142b3d] px-4 text-xs font-semibold text-white hover:bg-[#1c3a50]"
        >
          <Plus size={14} /> Register in shared work record
        </button>
        <Notice message={notice} />
      </form>
    </Panel>
  );
}

function RecordDetail({
  record,
  role,
  citizen,
  onUpdated,
}: {
  record: WorkRecord;
  role: RoleId;
  citizen: boolean;
  onUpdated: (message: string, error?: boolean) => void;
}) {
  const [reason, setReason] = useState("");
  const [evidenceName, setEvidenceName] = useState("");
  const [custodian, setCustodian] = useState("");
  const [assignmentOfficer, setAssignmentOfficer] = useState("");
  const [assignmentDepartment, setAssignmentDepartment] = useState(record.department);
  const [assignmentRole, setAssignmentRole] = useState<RoleId>("Field Officer");
  const [feedback, setFeedback] = useState("");
  const allowed = availableTransitions(record, role);
  const permittedToAddEvidence = [
    "District Collector / DM",
    "Additional District Magistrate",
    "Department Head",
    "Section Officer / Clerk",
    "Field Officer",
  ].includes(role);

  function performTransition(status: WorkStatus) {
    const result = transitionWorkRecord(record.id, status, role, reason);
    onUpdated(result.message, !result.ok);
    if (result.ok) setReason("");
  }

  function submitEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = addEvidence(record.id, evidenceName, role);
    onUpdated(result.message, !result.ok);
    if (result.ok) setEvidenceName("");
  }

  function moveFile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = moveFileRecord(
      record.id,
      custodian,
      reason,
      role,
    );
    onUpdated(result.message, !result.ok);
    if (result.ok) {
      setCustodian("");
      setReason("");
    }
  }

  function sendFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = submitCitizenFeedback(record.id, feedback);
    onUpdated(result.message, !result.ok);
    if (result.ok) setFeedback("");
  }

  function requestReopen() {
    const result = reopenCitizenRecord(record.id, reason);
    onUpdated(result.message, !result.ok);
    if (result.ok) setReason("");
  }

  function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = reassignWorkRecord(
      record.id,
      assignmentOfficer,
      assignmentDepartment,
      assignmentRole,
      role,
    );
    onUpdated(result.message, !result.ok);
    if (result.ok) setAssignmentOfficer("");
  }

  return (
    <Panel title={citizen ? "Request status" : "Accountable Work Record"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[9px] font-bold tracking-[0.12em] text-[#247b78]">
            {record.reference} · {record.type.toUpperCase()}
          </div>
          <h3 className="mt-1 text-base font-semibold leading-6">{record.title}</h3>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${statusClass(record.status)}`}>
          {record.status}
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#526273]">{record.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-md bg-[#f7f9fa] p-3">
        <div>
          <dt className="text-[9px] text-[#82909d]">Department</dt>
          <dd className="mt-1 text-[10px] font-medium">{record.department}</dd>
        </div>
        <div>
          <dt className="text-[9px] text-[#82909d]">Due date</dt>
          <dd className="mt-1 text-[10px] font-medium">{record.dueAt}</dd>
        </div>
        {!citizen && (
          <>
            <div>
              <dt className="text-[9px] text-[#82909d]">Responsible officer</dt>
              <dd className="mt-1 text-[10px] font-medium">{record.responsibleOfficer}</dd>
            </div>
            <div>
              <dt className="text-[9px] text-[#82909d]">Priority</dt>
              <dd className="mt-1 text-[10px] font-medium">{record.priority}</dd>
            </div>
            {record.type === "grievance" && (
              <>
                <div>
                  <dt className="text-[9px] text-[#82909d]">Category</dt>
                  <dd className="mt-1 text-[10px] font-medium">{record.details.category}</dd>
                </div>
                <div>
                  <dt className="text-[9px] text-[#82909d]">Location</dt>
                  <dd className="mt-1 text-[10px] font-medium">{record.details.location}</dd>
                </div>
              </>
            )}
          </>
        )}
      </dl>

      {citizen ? (
        <div className="mt-4 space-y-3">
          <div className="rounded-md border border-[#edf1f3] p-3">
            <p className="text-[10px] font-semibold">Request timeline</p>
            <p className="mt-1 text-xs text-[#526273]">
              {record.status === "Closed" || record.status === "Verified"
                ? "The service team has recorded an outcome for review."
                : "Your request is progressing through registration, officer review and service follow-up."}
            </p>
          </div>
          {["Verified", "Closed"].includes(record.status) ? (
            <form onSubmit={sendFeedback} className="space-y-2">
              <label className="block text-[10px] font-semibold text-[#526273]">
                Feedback on the outcome
                <textarea
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  required
                  rows={2}
                  className="mt-1.5 w-full rounded-md border border-[#dfe6ea] px-3 py-2 text-xs"
                />
              </label>
              <button className="min-h-10 rounded-md bg-[#142b3d] px-3 text-xs font-semibold text-white">
                Submit feedback
              </button>
            </form>
          ) : null}
          {["Verified", "Closed"].includes(record.status) && (
            <div className="space-y-2">
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={2}
                aria-label="Reason for requesting reopening"
                className="w-full rounded-md border border-[#dfe6ea] px-3 py-2 text-xs"
                placeholder="Reason for requesting a review"
              />
              <button
                type="button"
                onClick={requestReopen}
                disabled={!reason.trim()}
                className="min-h-10 rounded-md border border-[#dfe6ea] px-3 text-xs font-semibold disabled:opacity-50"
              >
                Request reopening
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mt-4">
            <h4 className="text-[10px] font-bold tracking-[0.1em] text-[#526273]">PERMITTED NEXT ACTIONS</h4>
            {allowed.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {allowed.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => performTransition(status)}
                    disabled={
                      (status === "Clarification required" || status === "Rejected") &&
                      !reason.trim()
                    }
                    className="min-h-10 rounded-md border border-[#dfe6ea] bg-white px-3 text-[10px] font-semibold text-[#334b5b] hover:border-[#247b78] hover:text-[#247b78] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {status === "Clarification required"
                      ? "Return with clarification"
                      : status === "Verified"
                        ? "Verify outcome"
                        : status === "Rejected"
                          ? "Reject with reason"
                          : status}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-[10px] text-[#82909d]">
                No status action is available to this role at the current stage.
              </p>
            )}
            {allowed.some((status) => ["Clarification required", "Rejected"].includes(status)) && (
              <label className="mt-3 block text-[10px] font-semibold text-[#526273]">
                Review reason
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows={2}
                  className="mt-1.5 w-full rounded-md border border-[#dfe6ea] px-3 py-2 text-xs"
                  placeholder="Explain the return or rejection"
                />
              </label>
            )}
            {record.status === "Resolved" && record.evidence.length === 0 && (
              <p className="mt-2 text-[10px] text-[#a65c00]">
                Outcome verification becomes available after reviewable evidence is attached.
              </p>
            )}
          </div>
          {record.type === "file" && ["Department Head", "Additional District Magistrate", "District Collector / DM"].includes(role) && (
            <form onSubmit={moveFile} className="mt-4 grid gap-2 border-t border-[#edf1f3] pt-4 sm:grid-cols-[1fr_1.2fr_auto]">
              <input
                value={custodian}
                onChange={(event) => setCustodian(event.target.value)}
                aria-label="Receiving file custodian"
                className="h-10 min-w-0 rounded-md border border-[#dfe6ea] px-3 text-[10px]"
                placeholder="Receiving custodian"
                required
              />
              <input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                aria-label="File movement purpose"
                className="h-10 min-w-0 rounded-md border border-[#dfe6ea] px-3 text-[10px]"
                placeholder="Movement purpose"
                required
              />
              <button className="min-h-10 rounded-md bg-[#142b3d] px-3 text-[10px] font-semibold text-white">
                Forward file
              </button>
            </form>
          )}
          {["District Collector / DM", "Additional District Magistrate", "Department Head"].includes(role) &&
            ["Approved", "Assigned", "In progress"].includes(record.status) && (
              <form onSubmit={saveAssignment} className="mt-4 grid gap-2 border-t border-[#edf1f3] pt-4 sm:grid-cols-2">
                <h4 className="text-[10px] font-bold tracking-[0.1em] text-[#526273] sm:col-span-2">ASSIGN OR REASSIGN RESPONSIBILITY</h4>
                <input
                  value={assignmentOfficer}
                  onChange={(event) => setAssignmentOfficer(event.target.value)}
                  aria-label="Responsible officer"
                  className="h-10 min-w-0 rounded-md border border-[#dfe6ea] px-3 text-[10px]"
                  placeholder="Officer name"
                  required
                />
                <select
                  value={assignmentRole}
                  onChange={(event) => setAssignmentRole(event.target.value as RoleId)}
                  aria-label="Responsible role"
                  className="h-10 min-w-0 rounded-md border border-[#dfe6ea] bg-white px-3 text-[10px]"
                >
                  {(["Department Head", "Section Officer / Clerk", "Field Officer"] as const).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <select
                  value={assignmentDepartment}
                  onChange={(event) => setAssignmentDepartment(event.target.value)}
                  aria-label="Assignment department"
                  className="h-10 min-w-0 rounded-md border border-[#dfe6ea] bg-white px-3 text-[10px] sm:col-span-1"
                >
                  {departments.map((item) => <option key={item}>{item}</option>)}
                </select>
                <button className="min-h-10 rounded-md border border-[#dfe6ea] px-3 text-[10px] font-semibold">
                  Save responsibility
                </button>
              </form>
            )}
          {permittedToAddEvidence && record.status !== "Closed" && (
            <form onSubmit={submitEvidence} className="mt-4 flex flex-wrap gap-2 border-t border-[#edf1f3] pt-4">
              <input
                value={evidenceName}
                onChange={(event) => setEvidenceName(event.target.value)}
                aria-label="Evidence description"
                className="h-10 min-w-0 flex-1 rounded-md border border-[#dfe6ea] px-3 text-[10px]"
                placeholder="Evidence description (no real file upload)"
                required
              />
              <button className="min-h-10 rounded-md border border-[#dfe6ea] px-3 text-[10px] font-semibold">
                Add evidence
              </button>
            </form>
          )}
        </>
      )}

      {!citizen && (
        <>
          {record.evidence.length > 0 && (
            <div className="mt-4 border-t border-[#edf1f3] pt-3">
              <h4 className="text-[10px] font-bold tracking-[0.1em] text-[#526273]">EVIDENCE</h4>
              <ul className="mt-2 space-y-2">
                {record.evidence.map((evidence) => (
                  <li key={evidence.id} className="flex items-start gap-2 text-[10px] text-[#526273]">
                    <FileText size={13} className="mt-0.5 shrink-0 text-[#247b78]" />
                    <span>{evidence.name} · {evidence.submittedBy}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {record.relatedRecordIds.length > 0 && (
            <div className="mt-4 border-t border-[#edf1f3] pt-3">
              <h4 className="text-[10px] font-bold tracking-[0.1em] text-[#526273]">LINKED WORK</h4>
              <ul className="mt-2 space-y-1">
                {record.relatedRecordIds.map((id) => (
                  <li key={id} className="flex items-center gap-2 text-[10px] text-[#247b78]">
                    <Link2 size={12} /> {id}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-4 border-t border-[#edf1f3] pt-3">
            <h4 className="text-[10px] font-bold tracking-[0.1em] text-[#526273]">ACTIVITY HISTORY</h4>
            <ol className="mt-2 max-h-52 space-y-3 overflow-y-auto">
              {record.history.slice(0, 10).map((activity) => (
                <li key={activity.id} className="border-l-2 border-[#b8d5d0] pl-3">
                  <p className="text-[10px] font-medium">{activity.action}</p>
                  <p className="mt-1 text-[9px] text-[#82909d]">
                    {activity.actorRole} · {formatActivityTimestamp(activity.at)}
                  </p>
                  {activity.reason && (
                    <p className="mt-1 text-[9px] leading-4 text-[#64748b]">{activity.reason}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </Panel>
  );
}

function KnowledgeWorkspace() {
  const state = useDemoState();
  const [query, setQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [extractId, setExtractId] = useState<string | null>(null);
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = state.documents.filter((document) => {
    const content = `${document.title} ${document.department} ${document.category} ${document.excerpt} ${document.tags.join(" ")}`.toLowerCase();
    return terms.every((term) => content.includes(term));
  });
  const selected = state.documents.find((document) => document.id === selectedId) ?? filtered[0] ?? state.documents[0];
  const questionTerms = question.toLowerCase().split(/\s+/).filter((term) => term.length > 3);
  const citedDocuments = questionTerms.length
    ? state.documents.filter((document) => {
        const content = `${document.title} ${document.excerpt} ${document.tags.join(" ")}`.toLowerCase();
        return questionTerms.some((term) => content.includes(term));
      })
    : [];
  const [reviewMessage, setReviewMessage] = useState("");

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(21rem,.9fr)]">
      <Panel
        title="Approved demonstration documents"
        description="Local synthetic library. No official government circular or live OCR source is represented."
      >
        <label className="relative block">
          <Search size={14} className="absolute left-3 top-3.5 text-[#82909d]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search demonstration documents"
            className="h-11 w-full rounded-md border border-[#dfe6ea] pl-9 pr-3 text-xs"
            placeholder="Search title, department, passage or tag"
          />
        </label>
        <ul className="mt-3 divide-y divide-[#edf1f3]">
          {filtered.map((document) => (
            <li key={document.id}>
              <button
                type="button"
                onClick={() => setSelectedId(document.id)}
                aria-pressed={selected.id === document.id}
                className={`flex min-h-14 w-full items-start justify-between gap-3 rounded-md px-2 py-3 text-left ${
                  selected.id === document.id ? "bg-[#f1f7f6]" : "hover:bg-[#f7f9fa]"
                }`}
              >
                <span className="flex min-w-0 items-start gap-2">
                  <BookOpenText size={15} className="mt-0.5 shrink-0 text-[#247b78]" />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold">{document.title}</span>
                    <span className="mt-1 block text-[9px] text-[#82909d]">
                      {document.department} · {document.category} · {document.version}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-[#e7f4ed] px-2 py-1 text-[8px] font-semibold text-[#16865d]">
                  Demo approved
                </span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="py-6 text-center text-xs text-[#64748b]">
              No demonstration document matches this search.
            </li>
          )}
        </ul>
        {filtered.length > 0 && (
          <div className="mt-4 rounded-md border border-[#edf1f3] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10px] font-bold text-[#247b78]">
                <FileSearch size={14} /> {selected.id} · Illustrative extraction preview
              </div>
              <button
                type="button"
                onClick={() => setExtractId(extractId === selected.id ? null : selected.id)}
                className="min-h-9 rounded border border-[#dfe6ea] px-3 text-[9px] font-semibold"
              >
                {extractId === selected.id ? "Hide fields" : "Review extracted fields"}
              </button>
            </div>
            <h3 className="mt-3 text-sm font-semibold">{selected.title}</h3>
            <p className="mt-2 text-xs leading-5 text-[#526273]">{selected.excerpt}</p>
            <p className="mt-2 text-[9px] text-[#82909d]">
              Effective {selected.effectiveDate} · {selected.status} · synthetic content
            </p>
            {extractId === selected.id && (
              <dl className="mt-3 grid grid-cols-2 gap-2 rounded-md bg-[#f7f9fa] p-3 text-[10px]">
                <div><dt className="text-[#82909d]">Title</dt><dd className="mt-1 font-medium">{selected.title}</dd></div>
                <div><dt className="text-[#82909d]">Department</dt><dd className="mt-1 font-medium">{selected.department}</dd></div>
                <div><dt className="text-[#82909d]">Version</dt><dd className="mt-1 font-medium">{selected.version}</dd></div>
                <div><dt className="text-[#82909d]">Effective date</dt><dd className="mt-1 font-medium">{selected.effectiveDate}</dd></div>
              </dl>
            )}
          </div>
        )}
      </Panel>

      <Panel
        title="Evidence-grounded question"
        description="Illustrative local keyword retrieval. Review the cited passages; this is not production AI or RAG."
      >
        {!state.aiAvailable && (
          <div role="status" className="mb-3 rounded-md bg-[#fff4e5] p-3 text-[10px] text-[#805300]">
            AI assistance is unavailable. The document library remains searchable for manual review.
          </div>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setReviewMessage("");
          }}
          className="space-y-2"
        >
          <label htmlFor="knowledge-question" className="text-[10px] font-semibold text-[#526273]">
            Ask about the demonstration library
          </label>
          <textarea
            id="knowledge-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            rows={3}
            className="w-full rounded-md border border-[#dfe6ea] px-3 py-2 text-xs leading-5"
            placeholder="For example: What evidence should accompany a field inspection?"
          />
          <button
            type="submit"
            disabled={!question.trim()}
            className="flex min-h-10 items-center gap-2 rounded-md bg-[#142b3d] px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            <Search size={14} /> Search sources
          </button>
        </form>
        {question && (
          <div className="mt-4 rounded-md border border-[#edf1f3] p-3">
            <div className="text-[9px] font-bold tracking-[0.1em] text-[#247b78]">
              {state.aiAvailable ? "ILLUSTRATIVE RETRIEVAL" : "MANUAL SOURCE SEARCH"}
            </div>
            {citedDocuments.length === 0 ? (
              <p className="mt-2 text-xs leading-5 text-[#526273]">
                No supporting passage was found in the available demonstration documents. The assistant abstains rather than inventing a source.
              </p>
            ) : (
              <>
                <p className="mt-2 text-xs leading-5 text-[#526273]">
                  Relevant passages were located. Review the cited material before making an administrative decision.
                </p>
                <ul className="mt-3 space-y-2">
                  {citedDocuments.map((document) => (
                    <li key={document.id} className="rounded-md bg-[#f7f9fa] p-3">
                      <p className="text-[10px] font-semibold">{document.title} · {document.id}</p>
                      <p className="mt-1 text-[10px] leading-4 text-[#64748b]">{document.excerpt}</p>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setReviewMessage("The cited passages are marked for officer review only; no record decision was executed.")}
                  className="mt-3 min-h-10 rounded-md border border-[#dfe6ea] px-3 text-[10px] font-semibold"
                >
                  Mark for officer review
                </button>
              </>
            )}
            <Notice message={reviewMessage} />
          </div>
        )}
      </Panel>
    </div>
  );
}

function ReportsWorkspace() {
  const state = useDemoState();
  const [department, setDepartment] = useState("All departments");
  const [recordType, setRecordType] = useState("All types");
  const filtered = state.records.filter(
    (record) =>
      (["District Collector / DM", "Additional District Magistrate", "IT Administrator"].includes(state.role) ||
        record.department === state.department) &&
      (department === "All departments" || record.department === department) &&
      (recordType === "All types" || record.type === recordType),
  );
  const reportActivities = filterActivitiesToRecords(
    state.activities,
    filtered,
    state.role,
  );
  const open = filtered.filter((record) => !["Closed", "Rejected"].includes(record.status));
  const pending = filtered.filter((record) =>
    ["Received", "Triaged", "Resolved", "Escalated"].includes(record.status),
  );
  const overdue = open.filter(
    (record) =>
      record.dueAt < demoAsOfDate &&
      record.status !== "Verified",
  );
  const completed = filtered.filter((record) =>
    ["Verified", "Closed"].includes(record.status),
  );
  const departmentStats = departments
    .map((name) => {
      const items = filtered.filter((record) => record.department === name);
      const done = items.filter((record) =>
        ["Verified", "Closed"].includes(record.status),
      ).length;
      return {
        name,
        total: items.length,
        done,
        rate: items.length ? Math.round((done / items.length) * 100) : null,
      };
    })
    .filter((item) => department === "All departments" || item.name === department);
  const recordTypeCounts = [
    "grievance",
    "instruction",
    "coordination",
    "certificate",
    "file",
    "inspection",
    "meeting",
  ].map((type) => ({
    type,
    count: filtered.filter((record) => record.type === type).length,
  }));
  const maxTypeCount = Math.max(1, ...recordTypeCounts.map((item) => item.count));

  return (
    <div className="space-y-4">
      <Panel
        title="Report scope"
        description="Every measure below is calculated from the shared synthetic work-record register."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[10px] font-semibold text-[#526273]">
            Department
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
            >
              <option>All departments</option>
              {departments.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-[10px] font-semibold text-[#526273]">
            Record type
            <select
              value={recordType}
              onChange={(event) => setRecordType(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
            >
              <option>All types</option>
              {recordTypeCounts.map(({ type }) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
        </div>
      </Panel>
      <section className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {[
          ["Open records", open.length, "Not closed or rejected"],
          ["Pending decisions", pending.length, "Awaiting a permitted review action"],
          ["Overdue responsibilities", overdue.length, "Calculated against current due dates"],
          ["Verified outcomes", completed.length, "Verified or closed; not merely resolved"],
        ].map(([label, count, note]) => (
          <article key={String(label)} className="rounded-lg border border-[#e2e8f0] bg-white p-4">
            <p className="text-2xl font-semibold">{String(count)}</p>
            <h2 className="mt-2 text-xs font-semibold">{String(label)}</h2>
            <p className="mt-1 text-[9px] text-[#82909d]">{String(note)}</p>
          </article>
        ))}
      </section>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Panel title="Records by type">
          <div className="space-y-3">
            {recordTypeCounts.map(({ type, count }) => (
              <div key={type} className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3">
                <span className="truncate text-[10px] capitalize text-[#526273]">{type}</span>
                <div className="h-2 overflow-hidden rounded-full bg-[#edf1f3]">
                  <div className="h-full rounded-full bg-[#247b78]" style={{ width: `${(count / maxTypeCount) * 100}%` }} />
                </div>
                <span className="text-right text-[10px] font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          title="Department outcomes"
          description="Verified/closed records divided by all records in the selected department."
        >
          <div className="space-y-3">
            {departmentStats.map((item) => (
              <div key={item.name} className="rounded-md border border-[#edf1f3] p-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[10px] font-semibold">{item.name}</span>
                  <span className="text-[9px] text-[#64748b]">
                    {item.rate === null
                      ? "No records"
                      : `${item.done}/${item.total} verified · ${item.rate}%`}
                  </span>
                </div>
                {item.rate !== null && (
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#edf1f3]">
                    <div className="h-full rounded-full bg-[#247b78]" style={{ width: `${item.rate}%` }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title="Attention and activity">
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-[10px] font-bold tracking-[0.1em] text-[#526273]">OVERDUE WORK</h3>
            {overdue.length === 0 ? (
              <p className="rounded-md bg-[#f7f9fa] p-3 text-[10px] text-[#64748b]">No overdue records in this report scope.</p>
            ) : (
              <ul className="divide-y divide-[#edf1f3]">
                {overdue.map((record) => (
                  <li key={record.id} className="flex justify-between gap-3 py-2.5">
                    <span className="min-w-0 text-[10px]">{record.reference} · {record.title}</span>
                    <span className="shrink-0 text-[9px] text-[#b42318]">{record.dueAt}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="mb-2 text-[10px] font-bold tracking-[0.1em] text-[#526273]">RECENT RECORDED ACTIONS</h3>
            {reportActivities.length === 0 ? (
              <p className="rounded-md bg-[#f7f9fa] p-3 text-[10px] text-[#64748b]">Actions appear after a record is changed.</p>
            ) : (
              <ul className="divide-y divide-[#edf1f3]">
                {reportActivities.slice(0, 6).map((activity) => (
                  <li key={activity.id} className="py-2.5">
                    <p className="text-[10px]">{activity.action}</p>
                    <p className="mt-1 text-[9px] text-[#82909d]">{activity.actorRole} · {formatActivityTimestamp(activity.at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
}

function AdminWorkspace() {
  const state = useDemoState();
  if (state.role !== "IT Administrator") {
    return (
      <Panel title="System administration is not in this role's workspace">
        <p className="text-xs leading-5 text-[#64748b]">
          Switch to the IT / Administrator demonstration role using the workspace selector to inspect simulated platform controls.
        </p>
      </Panel>
    );
  }
  return <AdminControls />;
}

function ClassificationPanel({
    record,
    role,
  }: {
    record: WorkRecord;
    role: RoleId;
  }) {
    const state = useDemoState();
    const [department, setDepartment] = useState(
      record.details.suggestedDepartment || record.department,
    );
    const [message, setMessage] = useState("");
    const canClassify =
      role === "Section Officer / Clerk" &&
      record.type === "grievance" &&
      ["Received", "Validated", "Clarification required"].includes(record.status);
    if (!canClassify) return null;

    const text = `${record.title} ${record.description} ${record.details.category ?? ""}`.toLowerCase();
    const suggestion =
      /light|road|drain|access|infrastructure/.test(text)
        ? "Public Works"
        : /waste|collection|street clean/.test(text)
          ? "Municipal Administration"
          : /school|classroom|education/.test(text)
            ? "Education"
            : /clinic|health|medical/.test(text)
              ? "Health"
              : "";
    const selectedSuggestion = suggestion || department;

    return (
      <Panel
        title={state.aiAvailable ? "Routing recommendation" : "Manual classification"}
        description="Classification is a proposal. It does not assign or approve the request."
      >
        {state.aiAvailable ? (
          <div className="rounded-md bg-[#f1f7f6] p-3">
            <div className="flex items-center gap-2 text-[10px] font-bold text-[#247b78]">
              <Sparkles size={13} /> ILLUSTRATIVE KEYWORD ASSISTANCE
            </div>
            <p className="mt-2 text-xs font-semibold">{selectedSuggestion}</p>
            <p className="mt-1 text-[10px] leading-4 text-[#64748b]">
              {suggestion
                ? `Matched the request wording to the ${selectedSuggestion} demonstration service area.`
                : "No clear category match; choose a route manually and review it."}
            </p>
          </div>
        ) : (
          <p className="rounded-md bg-[#fff4e5] p-3 text-[10px] leading-4 text-[#805300]">
            AI assistance is unavailable. Requests can still be classified and routed by officers.
          </p>
        )}
        <label className="mt-3 block text-[10px] font-semibold text-[#526273]">
          Proposed department
          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
          >
            {departments.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            const result = updateRecordDetails(
              record.id,
              {
                suggestedDepartment: department,
                routingRationale: state.aiAvailable
                  ? `Illustrative suggestion reviewed by ${role}. Officer approval and assignment remain separate actions.`
                  : `Manual classification prepared by ${role}.`,
              },
              role,
              "Routing proposal saved for officer review",
            );
            setMessage(result.message);
          }}
          className="mt-3 min-h-10 rounded-md border border-[#dfe6ea] px-3 text-[10px] font-semibold"
        >
          Save routing proposal
        </button>
        <Notice message={message} />
      </Panel>
    );
  }

  function DuplicateReview({
    record,
    records,
    role,
  }: {
    record: WorkRecord;
    records: WorkRecord[];
    role: RoleId;
  }) {
    const [message, setMessage] = useState("");
    if (record.type !== "grievance" || role === "Citizen") return null;
    const locationWords = (record.details.location ?? "").toLowerCase().split(/\W+/).filter((word) => word.length > 2);
    const category = (record.details.category ?? "").toLowerCase();
    const candidates = records
      .filter((other) => other.id !== record.id && other.type === "grievance")
      .map((other) => {
        const otherCategory = (other.details.category ?? "").toLowerCase();
        const otherLocation = (other.details.location ?? "").toLowerCase();
        const categoryMatch = category !== "" && category === otherCategory;
        const locationMatch = locationWords.some((word) => otherLocation.includes(word));
        const sharedTerms = `${other.title} ${other.description}`.toLowerCase();
        const descriptionMatch = record.title.toLowerCase().split(/\W+/).some(
          (word) => word.length > 4 && sharedTerms.includes(word),
        );
        return {
          record: other,
          matches: [categoryMatch, locationMatch, descriptionMatch].filter(Boolean).length,
          explanation: [
            categoryMatch ? "same request category" : "",
            locationMatch ? "similar location" : "",
            descriptionMatch ? "overlapping description terms" : "",
          ].filter(Boolean),
        };
      })
      .filter((candidate) => candidate.matches > 0)
      .sort((a, b) => b.matches - a.matches)
      .slice(0, 3);

    return (
      <Panel
        title="Related request review"
        description="Deterministic category, location and text checks. A clerk decides whether to link; records are never merged."
      >
        {candidates.length === 0 ? (
          <p className="text-[10px] text-[#64748b]">No related request candidates found in the synthetic register.</p>
        ) : (
          <ul className="space-y-2">
            {candidates.map(({ record: candidate, explanation }) => (
              <li key={candidate.id} className="rounded-md border border-[#edf1f3] p-3">
                <p className="text-[10px] font-semibold">{candidate.reference} · {candidate.title}</p>
                <p className="mt-1 text-[9px] text-[#64748b]">
                  Possible match: {explanation.join("; ")}. Separate citizen reference and outcome retained.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const result = linkWorkRecords(
                      record.id,
                      candidate.id,
                      role,
                      "Officer-confirmed related-request link; records remain separate.",
                    );
                    setMessage(result.message);
                  }}
                  disabled={record.relatedRecordIds.includes(candidate.id)}
                  className="mt-2 min-h-9 rounded-md border border-[#dfe6ea] px-3 text-[9px] font-semibold disabled:opacity-50"
                >
                  {record.relatedRecordIds.includes(candidate.id) ? "Linked for context" : "Confirm related records"}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Notice message={message} error={message.startsWith("Your") || message.startsWith("Both")} />
      </Panel>
    );
  }

  function CertificateReview({
    record,
    role,
  }: {
    record: WorkRecord;
    role: RoleId;
  }) {
    const [message, setMessage] = useState("");
    const [missing, setMissing] = useState(record.details.missingDocuments ?? "");
    if (
      record.type !== "certificate" ||
      !["Section Officer / Clerk", "Department Head", "Additional District Magistrate", "District Collector / DM"].includes(role)
    ) {
      return null;
    }
    return (
      <Panel
        title="Document completeness review"
        description={record.details.requirementsNotice ?? "Illustrative document checklist; verify against applicable official requirements."}
      >
        <p className="rounded-md bg-[#f7f9fa] p-3 text-[10px] leading-4 text-[#64748b]">
          {record.details.checklist || "Identity proof; service-specific illustrative document"}
        </p>
        <label className="mt-3 block text-[10px] font-semibold text-[#526273]">
          Missing or unclear items
          <textarea
            value={missing}
            onChange={(event) => setMissing(event.target.value)}
            rows={2}
            className="mt-1.5 w-full rounded-md border border-[#dfe6ea] px-3 py-2 text-xs"
            placeholder="Enter missing items, or leave blank when checklist review is complete"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            const result = updateRecordDetails(
              record.id,
              {
                missingDocuments: missing.trim() || "None identified in illustrative review",
                documentReview: missing.trim() ? "Clarification required" : "Checklist reviewed",
              },
              role,
              missing.trim()
                ? "Illustrative document review recorded; clarification needed"
                : "Illustrative document checklist reviewed",
            );
            setMessage(result.message);
          }}
          className="mt-3 min-h-10 rounded-md bg-[#142b3d] px-3 text-[10px] font-semibold text-white"
        >
          Save document review
        </button>
        <Notice message={message} />
        <p className="mt-3 text-[9px] text-[#82909d]">
          This prototype does not legally issue certificates or licences.
        </p>
      </Panel>
    );
  }

  function CoordinationReview({
    record,
    records,
    role,
  }: {
    record: WorkRecord;
    records: WorkRecord[];
    role: RoleId;
  }) {
    const [prerequisite, setPrerequisite] = useState("");
    const [message, setMessage] = useState("");
    if (
      record.type !== "coordination" ||
      !["District Collector / DM", "Additional District Magistrate", "Department Head", "Section Officer / Clerk"].includes(role)
    ) {
      return null;
    }
    const choices = records.filter((item) => item.id !== record.id && item.status !== "Closed");
    return (
      <Panel
        title="Coordination dependency"
        description="Link a prerequisite and track its effect on the shared objective."
      >
        {record.dependencies.length > 0 ? (
          <ul className="mb-3 space-y-2">
            {record.dependencies.map((id) => {
              const dependency = records.find((item) => item.id === id);
              return (
                <li key={id} className="rounded-md bg-[#f7f9fa] p-3 text-[10px]">
                  <span className="font-semibold">{dependency?.reference ?? id}</span>
                  <span className="ml-2 text-[#64748b]">{dependency?.title ?? "Linked prerequisite"} · {dependency?.status ?? "Unknown"}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mb-3 text-[10px] text-[#64748b]">No prerequisite has been recorded.</p>
        )}
        <label className="block text-[10px] font-semibold text-[#526273]">
          Add prerequisite
          <select
            value={prerequisite}
            onChange={(event) => setPrerequisite(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs"
          >
            <option value="">Select a work record</option>
            {choices.map((item) => <option key={item.id} value={item.id}>{item.reference} · {item.title}</option>)}
          </select>
        </label>
        <button
          type="button"
          disabled={!prerequisite || record.dependencies.includes(prerequisite)}
          onClick={() => {
            const result = linkWorkRecords(
              record.id,
              prerequisite,
              role,
              "Coordination prerequisite recorded.",
              true,
            );
            setMessage(result.message);
            if (result.ok) setPrerequisite("");
          }}
          className="mt-3 min-h-10 rounded-md border border-[#dfe6ea] px-3 text-[10px] font-semibold disabled:opacity-50"
        >
          Record dependency
        </button>
        <Notice message={message} error={message.includes("circular") || message.includes("cannot")} />
      </Panel>
    );
  }

  function MeetingActionReview({
    record,
    role,
  }: {
    record: WorkRecord;
    role: RoleId;
  }) {
    const state = useDemoState();
    const [title, setTitle] = useState(record.details.proposedAction ?? "");
    const [department, setDepartment] = useState("Public Works");
    const [officer, setOfficer] = useState("");
    const [dueAt, setDueAt] = useState("2026-12-15");
    const [summary, setSummary] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);
    if (record.type !== "meeting") return null;
    const alreadyCreated = state.records.some((item) => item.details.sourceMeetingId === record.id);
    const canApprove =
      ["District Collector / DM", "Additional District Magistrate"].includes(role) &&
      ["Triaged", "Approved"].includes(record.status);
    return (
      <Panel
        title="Meeting intelligence & action review"
        description="Draft assistance is illustrative. An authorised officer must approve each action."
      >
        <div className="rounded-md bg-[#f7f9fa] p-3 text-[10px] leading-4 text-[#526273]">
          <strong>Agenda:</strong> {record.details.agenda || record.description}
          <p className="mt-1"><strong>Participants:</strong> {record.details.participants || "Not recorded"}</p>
        </div>
        {state.aiAvailable && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => {
                setSummary(`Illustrative meeting summary: ${record.details.agenda || record.description}`);
                setMessage("A draft summary is ready for officer review; no action was created.");
              }}
              className="min-h-10 rounded-md border border-[#dfe6ea] px-3 text-[10px] font-semibold"
            >
              Prepare illustrative summary
            </button>
            {summary && <p className="mt-2 rounded-md border border-[#edf1f3] p-3 text-[10px] leading-4">{summary}</p>}
          </div>
        )}
        <div className="mt-4 border-t border-[#edf1f3] pt-4">
          <h3 className="text-[10px] font-bold tracking-[0.1em] text-[#526273]">PROPOSED ACTION</h3>
          {alreadyCreated ? (
            <p className="mt-2 rounded-md bg-[#e7f4ed] p-3 text-[10px] text-[#176b4a]">
              An approved action already exists: {state.records.find((item) => item.details.sourceMeetingId === record.id)?.reference}. Repeat approval will not create a duplicate.
            </p>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const result = approveMeetingAction(record.id, title, department, officer, dueAt, role);
                setMessage(result.message);
                setError(!result.ok);
              }}
              className="mt-2 space-y-2"
            >
              <label className="block text-[10px] font-semibold">
                Action
                <input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={140} className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] px-3 text-xs" />
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-[10px] font-semibold">
                  Department
                  <select value={department} onChange={(event) => setDepartment(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs">
                    {departments.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label className="text-[10px] font-semibold">
                  Due date
                  <input type="date" value={dueAt} onChange={(event) => setDueAt(event.target.value)} required className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs" />
                </label>
              </div>
              <label className="block text-[10px] font-semibold">
                Responsible officer
                <input value={officer} onChange={(event) => setOfficer(event.target.value)} required className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] px-3 text-xs" />
              </label>
              <button disabled={!canApprove} className="min-h-11 rounded-md bg-[#142b3d] px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                {canApprove ? "Approve and create shared work record" : "Awaiting authorised officer review"}
              </button>
            </form>
          )}
        </div>
        <Notice message={message} error={error} />
        <p className="mt-2 text-[9px] text-[#82909d]">
          With AI unavailable, enter the action manually; record creation and approval remain available to the authorised roles.
        </p>
      </Panel>
    );
  }

  function InspectionReport({
    record,
    role,
  }: {
    record: WorkRecord;
    role: RoleId;
  }) {
    const [findings, setFindings] = useState(record.details.findings ?? "");
    const [message, setMessage] = useState("");
    if (record.type !== "inspection" || role !== "Field Officer") return null;
    return (
      <Panel
        title="Field report"
        description="Record observations in the synthetic inspection record. Attach evidence separately before supervisory verification."
      >
        <div className="grid gap-2 rounded-md bg-[#f7f9fa] p-3 text-[10px] sm:grid-cols-2">
          <p><span className="text-[#82909d]">Location:</span> {record.details.location}</p>
          <p><span className="text-[#82909d]">Scheduled:</span> {record.details.scheduledDate}</p>
          <p className="sm:col-span-2"><span className="text-[#82909d]">Checklist:</span> {record.details.checklist}</p>
        </div>
        <label className="mt-3 block text-[10px] font-semibold">
          Inspection findings
          <textarea
            value={findings}
            onChange={(event) => setFindings(event.target.value)}
            rows={4}
            className="mt-1.5 w-full rounded-md border border-[#dfe6ea] px-3 py-2 text-xs leading-5"
            placeholder="Describe observed conditions and follow-up needed"
          />
        </label>
        <button
          type="button"
          disabled={!findings.trim()}
          onClick={() => {
            const result = updateRecordDetails(
              record.id,
              { findings: findings.trim() },
              role,
              "Field inspection findings recorded",
            );
            setMessage(result.message);
          }}
          className="mt-3 min-h-10 rounded-md bg-[#142b3d] px-3 text-[10px] font-semibold text-white disabled:opacity-50"
        >
          Save field findings
        </button>
        <Notice message={message} />
      </Panel>
    );
  }

  function OperationalRecords({
    section,
  }: {
    section: string;
  }) {
    const state = useDemoState();
    const definition = pageDefinitions[section] ?? {
      title: "District operations",
      description: "Review synthetic work records and permitted workflow actions.",
      capability: "District Administration",
    };
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All statuses");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const [noticeError, setNoticeError] = useState(false);
    const [dependencyId, setDependencyId] = useState("");
    const types = recordTypes[section] ?? [];
    const citizen = state.role === "Citizen";
    const districtWide = [
      "District Collector / DM",
      "Additional District Magistrate",
      "IT Administrator",
    ].includes(state.role);
    const scopedRecords = state.records.filter((record) => {
      if (citizen) return isCitizenRecord(record);
      if (!types.includes(record.type)) return false;
      if (districtWide) return true;
      return record.department === state.department;
    });
    const queryTerms = query.toLowerCase().trim();
    const filteredRecords = scopedRecords.filter((record) => {
      const matchesText =
        !queryTerms ||
        `${record.reference} ${record.title} ${record.description} ${record.department} ${record.responsibleOfficer}`
          .toLowerCase()
          .includes(queryTerms);
      return (
        matchesText &&
        (statusFilter === "All statuses" || record.status === statusFilter)
      );
    });
    const selectedRecord =
      filteredRecords.find((record) => record.id === selectedId) ??
      filteredRecords[0];
    const creatorType = types[0];
    const canCreate =
      section !== "tasks" &&
      creatorType !== undefined &&
      canCreateWorkRecord(creatorType, state.role);
    const eligibleDependencies = state.records.filter(
      (record) =>
        record.status !== "Closed" &&
        (districtWide || record.department === state.department),
    );

    if (types.length === 0) {
      return (
        <main className="min-w-0 space-y-4 p-4 sm:p-6 lg:p-7">
          <header>
            <div className="text-[10px] font-bold tracking-[0.15em] text-[#247b78]">{definition.capability.toUpperCase()}</div>
            <h1 className="mt-1 text-2xl font-semibold">{definition.title}</h1>
            <p className="mt-2 text-xs text-[#64748b]">{definition.description}</p>
          </header>
          {section === "knowledge" || section === "search" ? (
            <KnowledgeWorkspace />
          ) : section === "reports" ? (
            <ReportsWorkspace />
          ) : section === "admin" ? (
            <AdminWorkspace />
          ) : (
            <Panel title="Workspace not available">
              <p className="text-xs text-[#64748b]">This route is not configured in the prototype.</p>
            </Panel>
          )}
        </main>
      );
    }

    return (
      <main className="min-w-0 space-y-4 p-4 sm:space-y-5 sm:p-6 lg:p-7">
        <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <div className="text-[10px] font-bold tracking-[0.15em] text-[#247b78]">{definition.capability.toUpperCase()}</div>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">{definition.title}</h1>
            <p className="mt-2 max-w-3xl text-xs leading-5 text-[#64748b]">{definition.description}</p>
          </div>
          <span className="w-fit rounded-full border border-[#dfe6ea] bg-white px-3 py-2 text-[9px] font-semibold text-[#64748b]">
            Synthetic demonstration · {scopedRecords.length} records
          </span>
        </header>

        {section === "coordination" && canCreate && (
          <Panel title="Link a prerequisite while registering" description="Dependencies are explicit links, not combined records.">
            <label className="block text-[10px] font-semibold text-[#526273]">
              Optional prerequisite record for the next coordination request
              <select
                value={dependencyId}
                onChange={(event) => setDependencyId(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs sm:max-w-2xl"
              >
                <option value="">No prerequisite</option>
                {eligibleDependencies.map((record) => (
                  <option key={record.id} value={record.id}>{record.reference} · {record.title}</option>
                ))}
              </select>
            </label>
          </Panel>
        )}

        <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(22rem,.95fr)]">
          <Panel
            title={citizen ? "Your requests" : "Work record register"}
            description={citizen ? "Only your synthetic service requests are shown." : "Use the filters to find a record in the current role scope."}
          >
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <label className="relative block">
                <Search size={14} className="absolute left-3 top-3.5 text-[#82909d]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Search work records"
                  placeholder="Search title, reference or department"
                  className="h-11 w-full rounded-md border border-[#dfe6ea] pl-9 pr-3 text-xs"
                />
              </label>
              <label>
                <span className="sr-only">Filter by status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by status"
                  className="h-11 w-full rounded-md border border-[#dfe6ea] bg-white px-3 text-xs sm:w-48"
                >
                  <option>All statuses</option>
                  {[...new Set(scopedRecords.map((record) => record.status))].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
            </div>
            <ul className="mt-3 divide-y divide-[#edf1f3]">
              {filteredRecords.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    aria-pressed={selectedRecord?.id === record.id}
                    onClick={() => setSelectedId(record.id)}
                    className={`flex min-h-[72px] w-full items-start justify-between gap-3 rounded-md px-2 py-3 text-left ${
                      selectedRecord?.id === record.id ? "bg-[#f1f7f6]" : "hover:bg-[#f7f9fa]"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] font-bold text-[#247b78]">{record.reference}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[8px] font-semibold ${statusClass(record.status)}`}>{record.status}</span>
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold leading-4">{record.title}</span>
                      <span className="mt-1 block text-[9px] text-[#82909d]">
                        {citizen ? `Due ${record.dueAt}` : `${record.department} · Due ${record.dueAt}`}
                      </span>
                    </span>
                    <ArrowRight size={14} className="mt-1 shrink-0 text-[#82909d]" />
                  </button>
                </li>
              ))}
              {filteredRecords.length === 0 && (
                <li className="py-8 text-center">
                  <CheckCircle2 size={22} className="mx-auto text-[#8a9aa6]" />
                  <p className="mt-2 text-xs font-medium">No matching records</p>
                  <p className="mt-1 text-[10px] text-[#82909d]">Clear filters or register a new synthetic record.</p>
                </li>
              )}
            </ul>
          </Panel>

          {selectedRecord ? (
            <div className="space-y-4">
              <RecordDetail
                key={selectedRecord.id}
                record={selectedRecord}
                role={state.role}
                citizen={citizen}
                onUpdated={(message, error = false) => {
                  setNotice(message);
                  setNoticeError(error);
                }}
              />
              <Notice message={notice} error={noticeError} />
              <ClassificationPanel record={selectedRecord} role={state.role} />
              <DuplicateReview record={selectedRecord} records={scopedRecords} role={state.role} />
              <CertificateReview record={selectedRecord} role={state.role} />
              <CoordinationReview record={selectedRecord} records={state.records} role={state.role} />
              <InspectionReport record={selectedRecord} role={state.role} />
              <MeetingActionReview record={selectedRecord} role={state.role} />
            </div>
          ) : (
            <Panel title="No record selected">
              <p className="text-xs text-[#64748b]">Register a record or broaden the current filter.</p>
            </Panel>
          )}
        </div>

        {section === "coordination" && dependencyId && (
          <p className="flex items-center gap-2 text-[10px] text-[#64748b]">
            <ArrowDownRight size={14} /> New coordination requests can be linked to the selected prerequisite.
          </p>
        )}
        {canCreate && creatorType && (
          <RecordCreator
            key={`${state.role}:${state.department}`}
            type={creatorType}
            role={state.role}
            onCreated={(record) => {
              setSelectedId(record.id);
              if (section === "coordination" && dependencyId) {
                const result = linkWorkRecords(
                  record.id,
                  dependencyId,
                  state.role,
                  "Prerequisite for interdepartmental coordination.",
                  true,
                );
                setNotice(result.message);
                setNoticeError(!result.ok);
              }
            }}
          />
        )}
        {!canCreate && (
          <p className="rounded-md border border-[#edf1f3] bg-white p-3 text-[10px] text-[#82909d]">
            Record creation is not available in the {state.role} demonstration workspace.
          </p>
        )}
        {section === "grievances" && state.aiAvailable && (
          <p className="text-[9px] text-[#82909d]">
            Proposed classification is deterministic illustrative assistance; multilingual live translation is not implemented.
          </p>
        )}
        {section === "files" && (
          <p className="text-[9px] text-[#82909d]">
            File movements and review notes are synthetic activity entries, not an immutable audit trail.
          </p>
        )}
        {section === "meetings" && (
          <p className="text-[9px] text-[#82909d]">
            Meeting summary and action suggestions are illustrative drafts; no AI service is connected.
          </p>
        )}
      </main>
    );
  }

  export default function SectionWorkspace({ section }: { section: string }) {
    const state = useDemoState();
    if (!canAccessSection(state.role, section)) {
      return (
        <main className="min-w-0 p-4 sm:p-6 lg:p-7">
          <Panel title="This workspace is not available in the selected role">
            <p className="text-xs leading-5 text-[#64748b]">
              Switch to a role with access to this demonstration workspace.
            </p>
          </Panel>
        </main>
      );
    }
    if (section === "knowledge" || section === "search") {
      const definition = pageDefinitions[section];
      return (
        <main className="min-w-0 space-y-4 p-4 sm:p-6 lg:p-7">
          <header>
            <div className="text-[10px] font-bold tracking-[0.15em] text-[#247b78]">{definition.capability.toUpperCase()}</div>
            <h1 className="mt-1 text-2xl font-semibold">{definition.title}</h1>
            <p className="mt-2 text-xs text-[#64748b]">{definition.description}</p>
          </header>
          <KnowledgeWorkspace />
        </main>
      );
    }
    if (section === "reports") {
      const definition = pageDefinitions.reports;
      return (
        <main className="min-w-0 space-y-4 p-4 sm:p-6 lg:p-7">
          <header>
            <div className="text-[10px] font-bold tracking-[0.15em] text-[#247b78]">{definition.capability.toUpperCase()}</div>
            <h1 className="mt-1 text-2xl font-semibold">{definition.title}</h1>
            <p className="mt-2 text-xs text-[#64748b]">{definition.description}</p>
          </header>
          <ReportsWorkspace />
        </main>
      );
    }
    if (section === "admin") {
      const definition = pageDefinitions.admin;
      return (
        <main className="min-w-0 space-y-4 p-4 sm:p-6 lg:p-7">
          <header>
            <div className="text-[10px] font-bold tracking-[0.15em] text-[#247b78]">{definition.capability.toUpperCase()}</div>
            <h1 className="mt-1 text-2xl font-semibold">{definition.title}</h1>
            <p className="mt-2 text-xs text-[#64748b]">{definition.description}</p>
          </header>
          <AdminWorkspace />
        </main>
      );
    }
    return <OperationalRecords section={section} />;
}

function AdminControls() {
  const state = useDemoState();
  const [confirmReset, setConfirmReset] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const aiQueue = state.records.filter(
    (record) =>
      ["grievance", "certificate"].includes(record.type) &&
      ["Received", "Validated"].includes(record.status),
  );
  const roleDescriptions: Record<RoleId, string> = {
    "District Collector / DM": "District oversight and final review",
    "Additional District Magistrate": "Coordination and supervisory review",
    "Department Head": "Department assignments and progress",
    "Section Officer / Clerk": "Registration and document processing",
    "Field Officer": "Inspection progress and evidence",
    "IT Administrator": "Simulated platform administration",
    Citizen: "Personal service requests only",
  };
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[#f1d6a8] bg-[#fff9ed] p-4 text-xs leading-5 text-[#805300]">
        Demonstration controls only. This prototype does not implement production authentication, secure role enforcement, immutable audit storage or real integrations.
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="AI service availability"
          description="Turning assistance off preserves record registration and all manual workflow steps."
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#f7f9fa] p-4">
            <div className="flex items-center gap-3">
              <span className={`grid size-9 place-items-center rounded-full ${state.aiAvailable ? "bg-[#e7f4ed] text-[#16865d]" : "bg-[#fff4e5] text-[#a65c00]"}`}>
                {state.aiAvailable ? <Sparkles size={17} /> : <CircleAlert size={17} />}
              </span>
              <div>
                <p className="text-xs font-semibold">{state.aiAvailable ? "AI assistance available" : "AI unavailable"}</p>
                <p className="mt-1 text-[9px] text-[#64748b]">Current manual-processing queue: {aiQueue.length}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAiAvailability(!state.aiAvailable);
                setAiMessage(`AI availability is now ${!state.aiAvailable ? "on" : "off"}.`);
              }}
              className={`min-h-11 rounded-md px-4 text-xs font-semibold ${
                state.aiAvailable
                  ? "border border-[#dfe6ea] bg-white text-[#334b5b]"
                  : "bg-[#142b3d] text-white"
              }`}
            >
              Turn AI {state.aiAvailable ? "off" : "on"}
            </button>
          </div>
          <p className="mt-3 text-[10px] leading-4 text-[#64748b]">
            Manual intake, human classification, assignments, approvals, field evidence and reporting continue to work in either mode.
          </p>
          <Notice message={aiMessage} />
        </Panel>
        <Panel
          title="Role and access overview"
          description="Informational simulation only; browser role selection is not a security boundary."
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left">
              <thead>
                <tr className="border-b border-[#edf1f3] text-[9px] text-[#82909d]">
                  <th className="py-2 pr-3 font-semibold">Workspace role</th>
                  <th className="py-2 font-semibold">Demonstration scope</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(roleDescriptions).map(([role, description]) => (
                  <tr key={role} className="border-b border-[#edf1f3] last:border-0">
                    <td className="py-2.5 pr-3 text-[10px] font-medium">{role}</td>
                    <td className="py-2.5 text-[10px] text-[#64748b]">{description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <Panel title="Demonstration data management">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold">Reset shared synthetic records</p>
            <p className="mt-1 text-[10px] leading-4 text-[#64748b]">
              Restores sample records, documents, workflow history and AI availability. Your current workspace role is retained.
            </p>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-11 rounded-md border border-[#d7a4a4] px-4 text-xs font-semibold text-[#a61b1b]"
            >
              Reset demo data
            </button>
          ) : (
            <div role="group" aria-label="Confirm reset demo data" className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoState();
                  setConfirmReset(false);
                  setResetMessage("Synthetic data has been reset.");
                }}
                className="min-h-11 rounded-md bg-[#a61b1b] px-4 text-xs font-semibold text-white"
              >
                Confirm reset
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="min-h-11 rounded-md border border-[#dfe6ea] px-4 text-xs">
                Cancel
              </button>
            </div>
          )}
        </div>
        <Notice message={resetMessage} />
        {state.activities.length > 0 && (
          <div className="mt-4 border-t border-[#edf1f3] pt-3">
            <h3 className="mb-2 text-[10px] font-bold tracking-[0.1em] text-[#526273]">SIMULATED ADMIN HISTORY</h3>
            <ul className="divide-y divide-[#edf1f3]">
              {state.activities.slice(0, 5).map((activity) => (
                <li key={activity.id} className="py-2 text-[10px]">
                  {activity.action}
                  <span className="ml-2 text-[9px] text-[#82909d]">{activity.actorRole} · {formatActivityTimestamp(activity.at)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
      <p className="flex items-center gap-2 text-[10px] text-[#82909d]">
        <ShieldCheck size={14} /> System availability and access indicators are locally simulated.
      </p>
    </div>
  );
}
