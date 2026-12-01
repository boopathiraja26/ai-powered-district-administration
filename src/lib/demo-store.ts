"use client";

import { useEffect, useSyncExternalStore } from "react";

export const roleStorageKey = "district-admin-demo-role";
export const roleChangeEvent = "district-admin-demo-role-change";
const storageKey = "district-admin-prototype-v1";
export const demoAsOfDate = "2026-12-01";

export function formatActivityTimestamp(value: string) {
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) return "Unknown date";
  return `${timestamp.toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

export const roles = [
  "District Collector / DM",
  "Additional District Magistrate",
  "Department Head",
  "Section Officer / Clerk",
  "Field Officer",
  "IT Administrator",
  "Citizen",
] as const;

export type RoleId = (typeof roles)[number];
export type WorkRecordType =
  | "grievance"
  | "instruction"
  | "coordination"
  | "certificate"
  | "file"
  | "inspection"
  | "meeting";
export type WorkStatus =
  | "Received"
  | "Validated"
  | "Triaged"
  | "Approved"
  | "Assigned"
  | "In progress"
  | "Resolved"
  | "Verified"
  | "Closed"
  | "Clarification required"
  | "Escalated"
  | "Rejected";
export type Priority = "Low" | "Normal" | "High" | "Urgent";

function isWorkStatus(value: unknown): value is WorkStatus {
  return [
    "Received",
    "Validated",
    "Triaged",
    "Approved",
    "Assigned",
    "In progress",
    "Resolved",
    "Verified",
    "Closed",
    "Clarification required",
    "Escalated",
    "Rejected",
  ].includes(String(value));
}

export interface EvidenceItem {
  id: string;
  name: string;
  submittedBy: string;
  submittedAt: string;
}

export interface ActivityEntry {
  id: string;
  recordId?: string;
  action: string;
  actor: string;
  actorRole: RoleId;
  at: string;
  previousStatus?: WorkStatus;
  newStatus?: WorkStatus;
  reason?: string;
}

export interface WorkRecord {
  id: string;
  reference: string;
  type: WorkRecordType;
  title: string;
  description: string;
  source: string;
  department: string;
  responsibleOfficer: string;
  responsibleRole: RoleId;
  createdAt: string;
  updatedAt: string;
  dueAt: string;
  priority: Priority;
  status: WorkStatus;
  dependencies: string[];
  relatedRecordIds: string[];
  evidence: EvidenceItem[];
  approvalRequired: boolean;
  history: ActivityEntry[];
  details: Record<string, string>;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  department: string;
  category: string;
  version: string;
  effectiveDate: string;
  status: "Approved for demonstration";
  excerpt: string;
  tags: string[];
}

export interface DemoState {
  records: WorkRecord[];
  documents: KnowledgeDocument[];
  activities: ActivityEntry[];
  role: RoleId;
  department: string;
  aiAvailable: boolean;
  storageWarning: string;
}

export interface NewWorkRecord {
  type: WorkRecordType;
  title: string;
  description: string;
  source: string;
  department: string;
  responsibleOfficer: string;
  responsibleRole: RoleId;
  dueAt: string;
  priority: Priority;
  relatedRecordIds?: string[];
  dependencies?: string[];
  details?: Record<string, string>;
}

export function filterActivitiesToRecords(
  activities: ActivityEntry[],
  records: WorkRecord[],
  role: RoleId,
) {
  const recordIds = new Set(records.map((record) => record.id));
  return activities.filter((activity) =>
    activity.recordId
      ? recordIds.has(activity.recordId)
      : activity.actorRole === role,
  );
}

export function canCreateWorkRecord(type: WorkRecordType, role: RoleId) {
  const permissions: Record<WorkRecordType, RoleId[]> = {
    grievance: ["Citizen", "Section Officer / Clerk"],
    certificate: ["Citizen", "Section Officer / Clerk"],
    instruction: [
      "District Collector / DM",
      "Additional District Magistrate",
      "Department Head",
    ],
    coordination: [
      "District Collector / DM",
      "Additional District Magistrate",
      "Department Head",
    ],
    file: [
      "Section Officer / Clerk",
      "Department Head",
      "Additional District Magistrate",
      "District Collector / DM",
    ],
    inspection: [
      "Field Officer",
      "Department Head",
      "Additional District Magistrate",
    ],
    meeting: [
      "District Collector / DM",
      "Additional District Magistrate",
      "Department Head",
    ],
  };
  return permissions[type].includes(role);
}

export const roleSections: Record<RoleId, string[]> = {
  "District Collector / DM": [
    "dashboard", "grievances", "services", "instructions", "coordination",
    "tasks", "files", "field", "meetings", "knowledge", "search", "reports",
  ],
  "Additional District Magistrate": [
    "dashboard", "instructions", "coordination", "tasks", "files", "field",
    "meetings", "grievances", "knowledge", "search", "reports",
  ],
  "Department Head": [
    "dashboard", "tasks", "instructions", "coordination", "files", "field",
    "meetings", "grievances", "reports",
  ],
  "Section Officer / Clerk": [
    "dashboard", "grievances", "services", "instructions", "files", "tasks",
    "knowledge", "search",
  ],
  "Field Officer": ["dashboard", "field", "tasks"],
  "IT Administrator": ["dashboard", "admin", "reports", "knowledge", "search"],
  Citizen: ["dashboard", "grievances", "services"],
};

export function canAccessSection(role: RoleId, section: string) {
  return roleSections[role].includes(section);
}

const departmentForRole: Record<RoleId, string> = {
  "District Collector / DM": "District Administration",
  "Additional District Magistrate": "District Administration",
  "Department Head": "Public Works",
  "Section Officer / Clerk": "Citizen Services",
  "Field Officer": "Public Works",
  "IT Administrator": "System Administration",
  Citizen: "Personal Services",
};

const initialDocuments: KnowledgeDocument[] = [
  {
    id: "DOC-01",
    title: "Illustrative District File Handling Guide",
    department: "District Administration",
    category: "Procedure",
    version: "Demo 1.2",
    effectiveDate: "2026-10-01",
    status: "Approved for demonstration",
    excerpt:
      "A file movement should identify the current custodian, the receiving officer, the purpose of transfer and the review date. The receiving officer records acceptance before the next action.",
    tags: ["file", "custodian", "movement", "review"],
  },
  {
    id: "DOC-02",
    title: "Illustrative Field Inspection Checklist",
    department: "Public Works",
    category: "Checklist",
    version: "Demo 1.0",
    effectiveDate: "2026-09-15",
    status: "Approved for demonstration",
    excerpt:
      "Record the inspection location, date, observed condition, work performed and supporting evidence. A supervisor reviews the findings before the associated work record is verified.",
    tags: ["inspection", "evidence", "supervision", "field"],
  },
  {
    id: "DOC-03",
    title: "Illustrative Citizen Request Review",
    department: "Citizen Services",
    category: "Guidance",
    version: "Demo 1.1",
    effectiveDate: "2026-08-20",
    status: "Approved for demonstration",
    excerpt:
      "Review the request category and location, identify the responsible service area, record any missing information and present proposed routing to an authorised officer for review.",
    tags: ["citizen", "request", "routing", "clarification"],
  },
  {
    id: "DOC-04",
    title: "Illustrative Meeting Action Record",
    department: "District Administration",
    category: "Template",
    version: "Demo 1.0",
    effectiveDate: "2026-07-10",
    status: "Approved for demonstration",
    excerpt:
      "A proposed meeting action includes a concise decision, responsible department, accountable officer, due date and any dependency. An authorised officer reviews the proposal before it becomes an assigned work record.",
    tags: ["meeting", "action", "deadline", "assignment"],
  },
];

function seedRecord(
  input: Omit<WorkRecord, "createdAt" | "updatedAt" | "history"> & {
    createdAt?: string;
  },
): WorkRecord {
  const createdAt = input.createdAt ?? "2026-11-24T09:00:00.000Z";
  return {
    ...input,
    createdAt,
    updatedAt: createdAt,
    history: [
      {
        id: `${input.id}-event-1`,
        recordId: input.id,
        action: "Synthetic demonstration record registered",
        actor: input.responsibleOfficer,
        actorRole: input.responsibleRole,
        at: createdAt,
        newStatus: input.status,
        reason: "Illustrative prototype data",
      },
    ],
  };
}

function initialRecords(): WorkRecord[] {
  return [
    seedRecord({
      id: "wrk-gr-26041",
      reference: "GR-26041",
      type: "grievance",
      title: "Street lighting outage near the community clinic",
      description:
        "Several street lights are not working along the approach to the clinic.",
      source: "Citizen portal · illustrative English intake",
      department: "Public Works",
      responsibleOfficer: "M. Rao",
      responsibleRole: "Field Officer",
      dueAt: "2026-12-05",
      priority: "High",
      status: "In progress",
      dependencies: [],
      relatedRecordIds: ["wrk-fo-26046"],
      evidence: [
        {
          id: "evidence-gr-1",
          name: "Illustrative site photograph",
          submittedBy: "M. Rao",
          submittedAt: "2026-11-27T11:30:00.000Z",
        },
      ],
      approvalRequired: true,
      details: {
        category: "Public infrastructure",
        location: "Ward 4 · fictional",
        language: "English",
        citizenReference: "CIT-014",
        routingRationale:
          "Street lighting maintenance is assigned to the Public Works demonstration team.",
      },
      createdAt: "2026-11-26T08:30:00.000Z",
    }),
    seedRecord({
      id: "wrk-gr-26042",
      reference: "GR-26042",
      type: "grievance",
      title: "Missed waste collection on the market road",
      description:
        "The scheduled collection was missed on two consecutive service days.",
      source: "Assisted desk registration · illustrative Tamil intake",
      department: "Municipal Administration",
      responsibleOfficer: "A. Selvi",
      responsibleRole: "Section Officer / Clerk",
      dueAt: "2026-12-08",
      priority: "Normal",
      status: "Received",
      dependencies: [],
      relatedRecordIds: [],
      evidence: [],
      approvalRequired: true,
      details: {
        category: "Waste collection",
        location: "Market Road · fictional",
        language: "Tamil",
        citizenReference: "CIT-027",
        routingRationale: "Awaiting officer review of the proposed service area.",
      },
    }),
    seedRecord({
      id: "wrk-in-26011",
      reference: "IN-26011",
      type: "instruction",
      title: "Prepare a public facility accessibility review",
      description:
        "Coordinate a short accessibility review and submit findings with evidence.",
      source: "District review meeting · illustrative instruction",
      department: "Rural Development",
      responsibleOfficer: "P. Nair",
      responsibleRole: "Department Head",
      dueAt: "2026-12-09",
      priority: "High",
      status: "Assigned",
      dependencies: [],
      relatedRecordIds: ["wrk-mt-26016"],
      evidence: [],
      approvalRequired: true,
      details: {
        acknowledgement: "Received",
        instructionSource: "District review meeting",
      },
    }),
    seedRecord({
      id: "wrk-co-26013",
      reference: "CO-26013",
      type: "coordination",
      title: "Coordinate school access and road inspection",
      description:
        "Public Works and Education will review access conditions before the school visit.",
      source: "Department coordination request",
      department: "Public Works",
      responsibleOfficer: "N. Iyer",
      responsibleRole: "Department Head",
      dueAt: "2026-12-07",
      priority: "Normal",
      status: "In progress",
      dependencies: ["wrk-fo-26014"],
      relatedRecordIds: ["wrk-in-26011"],
      evidence: [],
      approvalRequired: true,
      details: {
        requestingDepartment: "Education",
        supportingDepartment: "Public Works",
        blocker: "Awaiting the joint visit schedule.",
      },
    }),
    seedRecord({
      id: "wrk-fo-26014",
      reference: "FO-26014",
      type: "inspection",
      title: "Inspect school approach path",
      description:
        "Record the approach path condition and note any accessibility barriers.",
      source: "Linked coordination activity",
      department: "Public Works",
      responsibleOfficer: "M. Rao",
      responsibleRole: "Field Officer",
      dueAt: "2026-12-06",
      priority: "Normal",
      status: "Assigned",
      dependencies: [],
      relatedRecordIds: ["wrk-co-26013"],
      evidence: [],
      approvalRequired: true,
      details: {
        location: "Block 2 · fictional",
        scheduledDate: "2026-12-04",
        checklist: "Approach condition; access width; obstruction; photographs",
      },
    }),
    seedRecord({
      id: "wrk-ce-26015",
      reference: "CE-26015",
      type: "certificate",
      title: "Residence certificate assistance request",
      description:
        "Demonstration request awaiting an illustrative document completeness review.",
      source: "Citizen service workspace",
      department: "Citizen Services",
      responsibleOfficer: "A. Selvi",
      responsibleRole: "Section Officer / Clerk",
      dueAt: "2026-12-10",
      priority: "Normal",
      status: "Validated",
      dependencies: [],
      relatedRecordIds: [],
      evidence: [],
      approvalRequired: true,
      details: {
        serviceType: "Residence certificate assistance",
        checklist: "Identity proof; address evidence; application form",
        missingDocuments: "Address evidence",
        requirementsNotice:
          "Illustrative checklist only; not an authoritative government requirement.",
      },
    }),
    seedRecord({
      id: "wrk-fi-26016",
      reference: "FI-26016",
      type: "file",
      title: "Community facility accessibility review file",
      description:
        "Demonstration file for review of facility access observations and follow-up.",
      source: "Administrative file registration",
      department: "Rural Development",
      responsibleOfficer: "P. Nair",
      responsibleRole: "Department Head",
      dueAt: "2026-12-12",
      priority: "Normal",
      status: "In progress",
      dependencies: [],
      relatedRecordIds: ["wrk-in-26011"],
      evidence: [],
      approvalRequired: true,
      details: {
        custodian: "P. Nair",
        fileSubject: "Facility access review",
        movement: "Registered · awaiting review",
      },
    }),
    seedRecord({
      id: "wrk-mt-26016",
      reference: "MT-26016",
      type: "meeting",
      title: "District service coordination review",
      description:
        "Illustrative meeting record with a proposed accessibility follow-up action.",
      source: "Synthetic meeting register",
      department: "District Administration",
      responsibleOfficer: "R. Mehta",
      responsibleRole: "District Collector / DM",
      dueAt: "2026-12-11",
      priority: "Normal",
      status: "Triaged",
      dependencies: [],
      relatedRecordIds: ["wrk-in-26011"],
      evidence: [],
      approvalRequired: true,
      details: {
        meetingDate: "2026-11-25",
        participants: "Public Works; Rural Development; Education",
        agenda: "Review service access and agree follow-up responsibilities.",
        proposedAction:
          "Prepare a public facility accessibility review",
      },
    }),
    seedRecord({
      id: "wrk-gr-26043",
      reference: "GR-26043",
      type: "grievance",
      title: "Damaged rural road shoulder after recent rain",
      description:
        "A short section of road shoulder needs inspection and a safety review.",
      source: "Citizen portal · illustrative English intake",
      department: "Public Works",
      responsibleOfficer: "M. Rao",
      responsibleRole: "Field Officer",
      dueAt: "2026-11-29",
      priority: "Urgent",
      status: "Resolved",
      dependencies: [],
      relatedRecordIds: ["wrk-fo-26046"],
      evidence: [],
      approvalRequired: true,
      details: {
        category: "Road maintenance",
        location: "Rural link road · fictional",
        language: "English",
        citizenReference: "CIT-031",
        routingRationale:
          "Road inspection and repair are handled by the Public Works demonstration team.",
      },
    }),
    seedRecord({
      id: "wrk-fo-26046",
      reference: "FO-26046",
      type: "inspection",
      title: "Inspect streetlight and road maintenance reports",
      description:
        "Field visit for two linked public infrastructure reports.",
      source: "Field work queue",
      department: "Public Works",
      responsibleOfficer: "M. Rao",
      responsibleRole: "Field Officer",
      dueAt: "2026-12-06",
      priority: "High",
      status: "Assigned",
      dependencies: [],
      relatedRecordIds: ["wrk-gr-26041", "wrk-gr-26043"],
      evidence: [],
      approvalRequired: true,
      details: {
        location: "Ward 4 and rural link road · fictional",
        scheduledDate: "2026-12-03",
        checklist: "Asset condition; location; safety; photo evidence",
      },
    }),
  ];
}

function initialState(): DemoState {
  return {
    records: initialRecords(),
    documents: initialDocuments,
    activities: [],
    role: "District Collector / DM",
    department: departmentForRole["District Collector / DM"],
    aiAvailable: true,
    storageWarning: "",
  };
}

const serverState = initialState();
let state = serverState;
let hydrated = false;
let sequence = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function persist(next: DemoState) {
  if (typeof window === "undefined") return next;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    return { ...next, storageWarning: "" };
  } catch (error) {
    console.error("Unable to persist demonstration data in this browser.", error);
    return {
      ...next,
      storageWarning:
        "Changes remain available for this session, but this browser did not allow local storage.",
    };
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isActivityEntry(value: unknown): value is ActivityEntry {
  if (!isObject(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.action === "string" &&
    typeof value.actor === "string" &&
    isRoleId(value.actorRole) &&
    typeof value.at === "string" &&
    (value.previousStatus === undefined || isWorkStatus(value.previousStatus)) &&
    (value.newStatus === undefined || isWorkStatus(value.newStatus)) &&
    (value.recordId === undefined || typeof value.recordId === "string") &&
    (value.reason === undefined || typeof value.reason === "string")
  );
}

function isWorkRecord(value: unknown): value is WorkRecord {
  if (!isObject(value)) return false;
  const stringFields = [
    "id",
    "reference",
    "title",
    "description",
    "source",
    "department",
    "responsibleOfficer",
    "createdAt",
    "updatedAt",
    "dueAt",
  ];
  return (
    stringFields.every((field) => typeof value[field] === "string") &&
    ["grievance", "instruction", "coordination", "certificate", "file", "inspection", "meeting"].includes(
      String(value.type),
    ) &&
    isRoleId(value.responsibleRole) &&
    ["Low", "Normal", "High", "Urgent"].includes(String(value.priority)) &&
    isWorkStatus(value.status) &&
    Array.isArray(value.dependencies) &&
    value.dependencies.every((item) => typeof item === "string") &&
    Array.isArray(value.relatedRecordIds) &&
    value.relatedRecordIds.every((item) => typeof item === "string") &&
    Array.isArray(value.evidence) &&
    value.evidence.every(
      (item) =>
        isObject(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.submittedBy === "string" &&
        typeof item.submittedAt === "string",
    ) &&
    typeof value.approvalRequired === "boolean" &&
    Array.isArray(value.history) &&
    value.history.every(isActivityEntry) &&
    isObject(value.details) &&
    Object.values(value.details).every((item) => typeof item === "string")
  );
}

function isKnowledgeDocument(value: unknown): value is KnowledgeDocument {
  if (!isObject(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.department === "string" &&
    typeof value.category === "string" &&
    typeof value.version === "string" &&
    typeof value.effectiveDate === "string" &&
    value.status === "Approved for demonstration" &&
    typeof value.excerpt === "string" &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === "string")
  );
}

function isStoredDemoState(value: unknown): value is DemoState {
  return (
    isObject(value) &&
    Array.isArray(value.records) &&
    value.records.every(isWorkRecord) &&
    Array.isArray(value.documents) &&
    value.documents.every(isKnowledgeDocument) &&
    Array.isArray(value.activities) &&
    value.activities.every(isActivityEntry) &&
    isRoleId(value.role) &&
    typeof value.department === "string" &&
    typeof value.aiAvailable === "boolean" &&
    typeof value.storageWarning === "string"
  );
}

export function hydrateDemoState() {
  if (typeof window === "undefined" || hydrated) return;
  hydrated = true;
  let next = state;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (isStoredDemoState(parsed)) {
        const savedRole = window.localStorage.getItem(roleStorageKey);
        const role =
          isRoleId(savedRole) ? savedRole :
          parsed.role;
        const department =
          role === parsed.role && isDepartmentForRole(role, parsed.department)
            ? parsed.department
            : departmentForRole[role];
        next = {
          records: parsed.records,
          documents: parsed.documents,
          activities: parsed.activities,
          role,
          department,
          aiAvailable: parsed.aiAvailable,
          storageWarning: "",
        };
      } else {
        console.error("Saved demonstration data has an invalid structure.");
        const storedRole = window.localStorage.getItem(roleStorageKey);
        const role = isRoleId(storedRole) ? storedRole : state.role;
        next = {
          ...state,
          role,
          department: departmentForRole[role],
          storageWarning:
            "Saved demonstration data was invalid; the sample workspace is shown instead.",
        };
      }
    } else {
      const storedRole = window.localStorage.getItem(roleStorageKey);
      if (isRoleId(storedRole)) {
        next = {
          ...state,
          role: storedRole,
          department: departmentForRole[storedRole],
        };
      }
    }
  } catch (error) {
    console.error("Unable to read the saved demonstration workspace.", error);
    next = {
      ...state,
      storageWarning:
        "Saved demonstration data could not be read; the sample workspace is shown instead.",
    };
  }
  state = next;
  emit();

  window.addEventListener("storage", (event) => {
    if (event.key === roleStorageKey && isRoleId(event.newValue)) {
      setRole(event.newValue, false);
    }
  });
  window.addEventListener(roleChangeEvent, () => {
    const storedRole = window.localStorage.getItem(roleStorageKey);
    if (isRoleId(storedRole)) setRole(storedRole, false);
  });
}

function isRoleId(value: unknown): value is RoleId {
  return typeof value === "string" && roles.includes(value as RoleId);
}

function isDepartmentForRole(role: RoleId, department: string) {
  if (role === "District Collector / DM" || role === "Additional District Magistrate") {
    return department === "District Administration";
  }
  if (role === "IT Administrator") return department === "System Administration";
  if (role === "Citizen") return department === "Personal Services";
  return [
    "Public Works",
    "Municipal Administration",
    "Education",
    "Health",
    "Rural Development",
    "Agriculture",
    "Citizen Services",
  ].includes(department);
}

export function subscribeDemoState(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDemoState() {
  return state;
}

export function getServerDemoState() {
  return serverState;
}

export function useDemoState() {
  const snapshot = useSyncExternalStore(
    subscribeDemoState,
    getDemoState,
    getServerDemoState,
  );
  useEffect(hydrateDemoState, []);
  return snapshot;
}

export function getDefaultDepartment(role: RoleId) {
  return departmentForRole[role];
}

function write(next: DemoState) {
  state = persist(next);
  emit();
}

function hasActiveRole(actorRole: RoleId) {
  return actorRole === state.role;
}

function hasDepartmentAccess(record: WorkRecord, actorRole: RoleId) {
  return (
    ["District Collector / DM", "Additional District Magistrate", "IT Administrator"].includes(actorRole) ||
    record.department === state.department
  );
}

function now() {
  return new Date().toISOString();
}

function nextId(prefix: string) {
  sequence += 1;
  return `${prefix.toLowerCase()}-${Date.now()}-${sequence}`;
}

function addActivity(
  next: DemoState,
  entry: Omit<ActivityEntry, "id" | "at">,
) {
  const activity: ActivityEntry = {
    ...entry,
    id: nextId("activity"),
    at: now(),
  };
  next.activities = [activity, ...next.activities].slice(0, 250);
  if (activity.recordId) {
    next.records = next.records.map((record) =>
      record.id === activity.recordId
        ? { ...record, history: [activity, ...record.history], updatedAt: activity.at }
        : record,
    );
  }
  return activity;
}

export function setRole(role: RoleId, recordChange = true) {
  if (!roles.includes(role)) return;
  const next = {
    ...state,
    role,
    department:
      role === state.role ? state.department : departmentForRole[role],
  };
  if (recordChange && role !== state.role) {
    addActivity(next, {
      action: `Workspace role changed to ${role}`,
      actor: role,
      actorRole: role,
      reason: "Demonstration role switch",
    });
  }
  try {
    window.localStorage.setItem(roleStorageKey, role);
    if (recordChange) window.dispatchEvent(new Event(roleChangeEvent));
  } catch (error) {
    console.error("Unable to persist the selected demonstration role.", error);
  }
  write(next);
}

export function setDepartment(department: string) {
  const departmentRoles = [
    "Department Head",
    "Section Officer / Clerk",
    "Field Officer",
  ];
  if (
    !department.trim() ||
    !departmentRoles.includes(state.role) ||
    ![
      "Public Works",
      "Municipal Administration",
      "Education",
      "Health",
      "Rural Development",
      "Agriculture",
      "Citizen Services",
    ].includes(department)
  ) {
    return;
  }
  const next = { ...state, department };
  addActivity(next, {
    action: `Department context changed to ${department}`,
    actor: state.role,
    actorRole: state.role,
    reason: "Demonstration workspace context",
  });
  write(next);
}

export function setAiAvailability(available: boolean) {
  if (state.role !== "IT Administrator") return;
  if (state.aiAvailable === available) return;
  const next = { ...state, aiAvailable: available };
  addActivity(next, {
    action: `AI availability set to ${available ? "available" : "unavailable"}`,
    actor: state.role,
    actorRole: state.role,
    reason: "Simulated system administration control",
  });
  write(next);
}

export function createWorkRecord(input: NewWorkRecord) {
  if (!canCreateWorkRecord(input.type, state.role)) {
    throw new Error(`${state.role} cannot create ${input.type} work records.`);
  }
  const expectedDepartment = state.role === "Citizen" ? "Citizen Services" : state.department;
  if (
    !["District Collector / DM", "Additional District Magistrate"].includes(state.role) &&
    input.department !== expectedDepartment
  ) {
    throw new Error("Create this record within the active department context.");
  }
  const timestamp = now();
  const typePrefix: Record<WorkRecordType, string> = {
    grievance: "GR",
    instruction: "IN",
    coordination: "CO",
    certificate: "CE",
    file: "FI",
    inspection: "FO",
    meeting: "MT",
  };
  const prefix = typePrefix[input.type];
  const count = state.records.filter((record) => record.type === input.type).length + 1;
  const id = nextId(prefix);
  const reference = `${prefix}-26${String(100 + count).padStart(3, "0")}`;
  const record: WorkRecord = {
    id,
    reference,
    ...input,
    dependencies: input.dependencies ?? [],
    relatedRecordIds: input.relatedRecordIds ?? [],
    evidence: [],
    status: "Received",
    approvalRequired: true,
    createdAt: timestamp,
    updatedAt: timestamp,
    history: [],
    details: input.details ?? {},
  };
  const next = { ...state, records: [record, ...state.records] };
  addActivity(next, {
    recordId: id,
    action: `${record.type} work record registered`,
    actor: state.role === "Citizen" ? "Citizen" : "R. Mehta",
    actorRole: state.role,
    newStatus: "Received",
    reason: "Synthetic demonstration workflow",
  });
  write(next);
  return record;
}

const transitionRoles: Partial<Record<WorkStatus, RoleId[]>> = {
  Validated: ["Section Officer / Clerk"],
  Triaged: ["Section Officer / Clerk", "Additional District Magistrate"],
  Approved: ["District Collector / DM", "Additional District Magistrate"],
  Assigned: [
    "District Collector / DM",
    "Additional District Magistrate",
    "Department Head",
  ],
  "In progress": [
    "Department Head",
    "Section Officer / Clerk",
    "Field Officer",
  ],
  Resolved: ["Department Head", "Field Officer"],
  Verified: [
    "District Collector / DM",
    "Additional District Magistrate",
    "Department Head",
  ],
  Closed: ["District Collector / DM", "Additional District Magistrate"],
  "Clarification required": [
    "Section Officer / Clerk",
    "Department Head",
    "Additional District Magistrate",
    "District Collector / DM",
  ],
  Escalated: ["Additional District Magistrate", "District Collector / DM"],
  Rejected: ["Additional District Magistrate", "District Collector / DM"],
};

const allowedNext: Partial<Record<WorkStatus, WorkStatus[]>> = {
  Received: ["Validated", "Clarification required"],
  Validated: ["Triaged", "Clarification required"],
  Triaged: ["Approved", "Rejected", "Clarification required"],
  Approved: ["Assigned", "Clarification required"],
  Assigned: ["In progress", "Clarification required", "Escalated"],
  "In progress": ["Resolved", "Clarification required", "Escalated"],
  Resolved: ["Verified", "Clarification required"],
  Verified: ["Closed"],
  "Clarification required": ["Validated"],
  Escalated: ["Approved", "Assigned", "In progress"],
  Closed: [],
  Rejected: [],
};

export function availableTransitions(
  record: WorkRecord,
  actorRole: RoleId,
): WorkStatus[] {
  return (allowedNext[record.status] ?? []).filter((target) => {
    if (!transitionRoles[target]?.includes(actorRole)) return false;
    if (target === "Assigned" && record.details.assignmentConfirmed !== "true") {
      return false;
    }
    return target !== "Verified" || record.evidence.length > 0;
  });
}

export function transitionWorkRecord(
  recordId: string,
  target: WorkStatus,
  actorRole: RoleId,
  reason = "",
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before taking this action.",
    };
  }
  const record = state.records.find((item) => item.id === recordId);
  if (!record) return { ok: false as const, message: "Work record not found." };
  if (!hasDepartmentAccess(record, actorRole)) {
    return {
      ok: false as const,
      message: "This record is outside the active department context.",
    };
  }
  if (!allowedNext[record.status]?.includes(target)) {
    return {
      ok: false as const,
      message: `${target} is not an allowed next step from ${record.status}.`,
    };
  }
  if (!transitionRoles[target]?.includes(actorRole)) {
    return {
      ok: false as const,
      message: `${actorRole} cannot perform the ${target} action.`,
    };
  }
  if (
    (target === "Clarification required" || target === "Rejected") &&
    !reason.trim()
  ) {
    return {
      ok: false as const,
      message: "Add a reason before returning or rejecting this record.",
    };
  }
  if (target === "Verified" && record.evidence.length === 0) {
    return {
      ok: false as const,
      message: "Attach reviewable evidence before verifying the outcome.",
    };
  }
  if (target === "Assigned" && record.details.assignmentConfirmed !== "true") {
    return {
      ok: false as const,
      message: "Record an accountable officer assignment before assigning the work.",
    };
  }
  const previousStatus = record.status;
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId ? { ...item, status: target } : item,
    ),
  };
  addActivity(next, {
    recordId,
    action: `Status changed to ${target}`,
    actor: actorRole,
    actorRole,
    previousStatus,
    newStatus: target,
    reason: reason.trim() || undefined,
  });
  write(next);
  return { ok: true as const, message: `Record moved to ${target}.` };
}

export function reopenCitizenRecord(recordId: string, reason: string) {
  const record = state.records.find((item) => item.id === recordId);
  if (
    state.role !== "Citizen" ||
    !record ||
    !["grievance", "certificate"].includes(record.type) ||
    !["CIT-014", "DEMO-CITIZEN"].includes(record.details.citizenReference ?? "") ||
    !["Verified", "Closed"].includes(record.status) ||
    !reason.trim()
  ) {
    return {
      ok: false as const,
      message: "Only a completed personal service request can be reopened with a reason.",
    };
  }
  const previousStatus = record.status;
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId ? { ...item, status: "In progress" as const } : item,
    ),
  };
  addActivity(next, {
    recordId,
    action: "Citizen requested that the outcome be reopened",
    actor: "Citizen",
    actorRole: "Citizen",
    previousStatus,
    newStatus: "In progress",
    reason: reason.trim(),
  });
  write(next);
  return { ok: true as const, message: "The service request has been reopened for review." };
}

export function addEvidence(
  recordId: string,
  name: string,
  actorRole: RoleId,
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before adding evidence.",
    };
  }
  const record = state.records.find((item) => item.id === recordId);
  if (!record) return { ok: false as const, message: "Work record not found." };
  if (!hasDepartmentAccess(record, actorRole)) {
    return {
      ok: false as const,
      message: "This record is outside the active department context.",
    };
  }
  if (
    ![
      "District Collector / DM",
      "Additional District Magistrate",
      "Department Head",
      "Section Officer / Clerk",
      "Field Officer",
    ].includes(actorRole)
  ) {
    return { ok: false as const, message: "Your role cannot submit work evidence." };
  }
  const cleanName = name.trim();
  if (!cleanName) return { ok: false as const, message: "Enter an evidence description." };
  const evidence: EvidenceItem = {
    id: nextId("evidence"),
    name: cleanName,
    submittedBy: actorRole,
    submittedAt: now(),
  };
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId
        ? { ...item, evidence: [evidence, ...item.evidence] }
        : item,
    ),
  };
  addActivity(next, {
    recordId,
    action: `Evidence added: ${cleanName}`,
    actor: actorRole,
    actorRole,
    reason: "Synthetic evidence description",
  });
  write(next);
  return { ok: true as const, message: "Evidence added to the work record." };
}

export function updateRecordDetails(
  recordId: string,
  details: Record<string, string>,
  actorRole: RoleId,
  action: string,
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before updating this record.",
    };
  }
  const record = state.records.find((item) => item.id === recordId);
  if (!record) return { ok: false as const, message: "Work record not found." };
  if (!hasDepartmentAccess(record, actorRole)) {
    return {
      ok: false as const,
      message: "This record is outside the active department context.",
    };
  }
  const permittedRoles: Partial<Record<WorkRecordType, RoleId[]>> = {
    grievance: ["Section Officer / Clerk"],
    certificate: [
      "Section Officer / Clerk",
      "Department Head",
      "Additional District Magistrate",
      "District Collector / DM",
    ],
    inspection: ["Field Officer"],
  };
  if (!permittedRoles[record.type]?.includes(actorRole)) {
    return {
      ok: false as const,
      message: "Your role cannot update this record's review details.",
    };
  }
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId
        ? { ...item, details: { ...item.details, ...details } }
        : item,
    ),
  };
  addActivity(next, {
    recordId,
    action,
    actor: actorRole,
    actorRole,
    reason: "Updated demonstration work record",
  });
  write(next);
  return { ok: true as const, message: "Work record updated." };
}

export function linkWorkRecords(
  recordId: string,
  relatedRecordId: string,
  actorRole: RoleId,
  reason: string,
  dependency = false,
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before linking records.",
    };
  }
  if (recordId === relatedRecordId) {
    return { ok: false as const, message: "A record cannot be linked to itself." };
  }
  const record = state.records.find((item) => item.id === recordId);
  const related = state.records.find((item) => item.id === relatedRecordId);
  if (!record || !related) {
    return { ok: false as const, message: "Both work records must exist." };
  }
  if (
    !hasDepartmentAccess(record, actorRole) ||
    !hasDepartmentAccess(related, actorRole)
  ) {
    return {
      ok: false as const,
      message: "Both records must be in the active department context.",
    };
  }
  if (!reason.trim()) {
    return {
      ok: false as const,
      message: "Add a reason before linking these work records.",
    };
  }
  if (
    record.relatedRecordIds.includes(relatedRecordId) &&
    (!dependency || record.dependencies.includes(relatedRecordId))
  ) {
    return { ok: true as const, message: "These work records are already linked." };
  }
  if (
    ![
      "District Collector / DM",
      "Additional District Magistrate",
      "Department Head",
      "Section Officer / Clerk",
    ].includes(actorRole)
  ) {
    return {
      ok: false as const,
      message: "Your role cannot create an administrative record link.",
    };
  }
  const dependsOn = (sourceId: string, targetId: string, visited = new Set<string>()): boolean => {
    if (sourceId === targetId) return true;
    if (visited.has(sourceId)) return false;
    visited.add(sourceId);
    const source = state.records.find((item) => item.id === sourceId);
    return source?.dependencies.some((id) => dependsOn(id, targetId, visited)) ?? false;
  };
  if (dependency && dependsOn(relatedRecordId, recordId)) {
    return {
      ok: false as const,
      message: "This dependency would create a circular work sequence.",
    };
  }
  const next = {
    ...state,
    records: state.records.map((item) => {
      if (item.id === recordId) {
        return {
          ...item,
          relatedRecordIds: item.relatedRecordIds.includes(relatedRecordId)
            ? item.relatedRecordIds
            : [...item.relatedRecordIds, relatedRecordId],
          dependencies:
            dependency && !item.dependencies.includes(relatedRecordId)
              ? [...item.dependencies, relatedRecordId]
              : item.dependencies,
        };
      }
      if (item.id === relatedRecordId && !item.relatedRecordIds.includes(recordId)) {
        return { ...item, relatedRecordIds: [...item.relatedRecordIds, recordId] };
      }
      return item;
    }),
  };
  addActivity(next, {
    recordId,
    action: `Linked with ${related.reference}`,
    actor: actorRole,
    actorRole,
    reason,
  });
  write(next);
  return { ok: true as const, message: "Related work records linked." };
}

export function approveMeetingAction(
  meetingId: string,
  title: string,
  department: string,
  officer: string,
  dueAt: string,
  actorRole: RoleId,
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before approving an action.",
    };
  }
  if (!["District Collector / DM", "Additional District Magistrate"].includes(actorRole)) {
    return {
      ok: false as const,
      message: "Only an authorised district officer can approve a meeting action.",
    };
  }
  const meeting = state.records.find(
    (record) => record.id === meetingId && record.type === "meeting",
  );
  if (!meeting) return { ok: false as const, message: "Meeting record not found." };
  const existing = state.records.find(
    (record) => record.details.sourceMeetingId === meetingId,
  );
  if (existing) {
    return {
      ok: true as const,
      message: `This meeting action already exists as ${existing.reference}.`,
      record: existing,
    };
  }
  if (!["Triaged", "Approved"].includes(meeting.status)) {
    return {
      ok: false as const,
      message: "The meeting must reach officer review before an action can be approved.",
    };
  }
  if (!title.trim() || !department.trim() || !officer.trim() || !dueAt) {
    return {
      ok: false as const,
      message: "Provide an action, responsible department, officer and due date.",
    };
  }
  const timestamp = now();
  const id = nextId("meeting-action");
  const reference = `IN-26${String(state.records.filter((record) => record.type === "instruction").length + 101).padStart(3, "0")}`;
  const actionRecord: WorkRecord = {
    id,
    reference,
    type: "instruction",
    title: title.trim(),
    description: meeting.details.agenda || meeting.description,
    source: `Approved meeting action · ${meeting.reference}`,
    department: department.trim(),
    responsibleOfficer: officer.trim(),
    responsibleRole: "Department Head",
    createdAt: timestamp,
    updatedAt: timestamp,
    dueAt,
    priority: "Normal",
    status: "Received",
    dependencies: [],
    relatedRecordIds: [meetingId],
    evidence: [],
    approvalRequired: true,
    history: [],
    details: {
      instructionSource: `Meeting ${meeting.reference}`,
      sourceMeetingId: meetingId,
      acknowledgement: "Pending",
      meetingAction: "Approved once; duplicate approval is prevented.",
    },
  };
  const next = {
    ...state,
    records: [
      {
        ...meeting,
        relatedRecordIds: meeting.relatedRecordIds.includes(id)
          ? meeting.relatedRecordIds
          : [...meeting.relatedRecordIds, id],
      },
      actionRecord,
      ...state.records.filter((record) => record.id !== meetingId),
    ],
  };
  addActivity(next, {
    recordId: meetingId,
    action: `Meeting action approved and created as ${reference}`,
    actor: actorRole,
    actorRole,
    reason: "Officer-approved action; no automatic workflow decision.",
  });
  addActivity(next, {
    recordId: id,
    action: `Action created from meeting ${meeting.reference}`,
    actor: actorRole,
    actorRole,
    newStatus: "Received",
    reason: "Synthetic approved meeting action",
  });
  write(next);
  return {
    ok: true as const,
    message: `Approved action created as ${reference}.`,
    record: actionRecord,
  };
}

export function moveFileRecord(
  recordId: string,
  custodian: string,
  note: string,
  actorRole: RoleId,
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before moving this file.",
    };
  }
  const record = state.records.find((item) => item.id === recordId);
  if (!record || record.type !== "file") {
    return { ok: false as const, message: "Administrative file not found." };
  }
  if (!hasDepartmentAccess(record, actorRole)) {
    return {
      ok: false as const,
      message: "This file is outside the active department context.",
    };
  }
  if (
    ![
      "Section Officer / Clerk",
      "Department Head",
      "Additional District Magistrate",
      "District Collector / DM",
    ].includes(actorRole)
  ) {
    return { ok: false as const, message: "Your role cannot move this administrative file." };
  }
  if (!custodian.trim() || !note.trim()) {
    return {
      ok: false as const,
      message: "Enter the receiving custodian and movement purpose.",
    };
  }
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId
        ? {
            ...item,
            responsibleOfficer: custodian.trim(),
            details: {
              ...item.details,
              custodian: custodian.trim(),
              movement: note.trim(),
            },
          }
        : item,
    ),
  };
  addActivity(next, {
    recordId,
    action: `File forwarded to ${custodian.trim()}`,
    actor: actorRole,
    actorRole,
    reason: note.trim(),
  });
  write(next);
  return { ok: true as const, message: "File movement recorded in the work history." };
}

export function reassignWorkRecord(
  recordId: string,
  officer: string,
  department: string,
  responsibleRole: RoleId,
  actorRole: RoleId,
) {
  if (!hasActiveRole(actorRole)) {
    return {
      ok: false as const,
      message: "Switch to the selected workspace role before reassigning work.",
    };
  }
  const canAssign = [
    "District Collector / DM",
    "Additional District Magistrate",
    "Department Head",
  ].includes(actorRole);
  const cleanOfficer = officer.trim();
  if (!canAssign) {
    return { ok: false as const, message: "Your role cannot reassign work." };
  }
  if (actorRole === "Department Head" && department.trim() !== state.department) {
    return {
      ok: false as const,
      message: "Department Heads can only assign work within their active department.",
    };
  }
  if (!cleanOfficer || !department.trim()) {
    return { ok: false as const, message: "Choose an officer and department." };
  }
  const record = state.records.find((item) => item.id === recordId);
  if (!record) return { ok: false as const, message: "Work record not found." };
  if (!hasDepartmentAccess(record, actorRole)) {
    return {
      ok: false as const,
      message: "This record is outside the active department context.",
    };
  }
  const oldAssignment = `${record.responsibleOfficer} · ${record.department}`;
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId
        ? {
            ...item,
            responsibleOfficer: cleanOfficer,
            department: department.trim(),
            responsibleRole,
            details: { ...item.details, assignmentConfirmed: "true" },
          }
        : item,
    ),
  };
  addActivity(next, {
    recordId,
    action: `Responsibility assigned to ${cleanOfficer}`,
    actor: actorRole,
    actorRole,
    reason: `Previous assignment: ${oldAssignment}`,
  });
  write(next);
  return { ok: true as const, message: "Responsibility updated." };
}

export function submitCitizenFeedback(recordId: string, feedback: string) {
  const record = state.records.find((item) => item.id === recordId);
  const cleanFeedback = feedback.trim();
  if (!record || record.type !== "grievance" && record.type !== "certificate") {
    return { ok: false as const, message: "Citizen request not found." };
  }
  if (
    state.role !== "Citizen" ||
    !cleanFeedback ||
    !["CIT-014", "DEMO-CITIZEN"].includes(record.details.citizenReference ?? "")
  ) {
    return {
      ok: false as const,
      message: "Select the Citizen workspace and enter feedback.",
    };
  }
  const next = {
    ...state,
    records: state.records.map((item) =>
      item.id === recordId
        ? { ...item, details: { ...item.details, citizenFeedback: cleanFeedback } }
        : item,
    ),
  };
  addActivity(next, {
    recordId,
    action: "Citizen feedback received",
    actor: "Citizen",
    actorRole: "Citizen",
    reason: cleanFeedback,
  });
  write(next);
  return { ok: true as const, message: "Feedback added to the request timeline." };
}

export function resetDemoState() {
  if (state.role !== "IT Administrator") return;
  const fresh = initialState();
  fresh.role = state.role;
  fresh.department = departmentForRole[state.role];
  addActivity(fresh, {
    action: "Synthetic demonstration data reset",
    actor: state.role,
    actorRole: state.role,
    reason: "Confirmed reset from the System Administration workspace",
  });
  write(fresh);
}
