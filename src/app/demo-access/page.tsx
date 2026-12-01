"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  CircleDashed,
  FileCheck2,
  MapPin,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const roleStorageKey = "district-admin-demo-role";
const roleChangeEvent = "district-admin-demo-role-change";

const roles = [
  {
    id: "District Collector / DM",
    label: "District Collector / DM",
    icon: BarChart3,
    description: "Review district performance, oversee instructions and approvals, and monitor operations.",
    href: "/app/dashboard",
    capabilities: [
      { label: "District performance", status: "Prototype" },
      { label: "Instructions and approvals", status: "Prototype" },
      { label: "Operational monitoring", status: "Prototype" },
    ],
  },
  {
    id: "Additional District Magistrate",
    label: "Additional District Magistrate",
    icon: ShieldCheck,
    description: "Coordinate departments, manage escalations and review supervisory decisions.",
    href: "/app/coordination",
    capabilities: [
      { label: "Department coordination", status: "Prototype" },
      { label: "Escalations", status: "Prototype" },
      { label: "Supervisory review", status: "Prototype" },
    ],
  },
  {
    id: "Department Head",
    label: "Department Head",
    icon: Building2,
    description: "Manage department tasks, monitor progress and review supporting evidence.",
    href: "/app/tasks",
    capabilities: [
      { label: "Task assignment", status: "Prototype" },
      { label: "Department progress", status: "Prototype" },
      { label: "Evidence review", status: "Prototype" },
    ],
  },
  {
    id: "Section Officer / Clerk",
    label: "Section Officer / Clerk",
    icon: FileCheck2,
    description: "Process citizen requests, move files and review official documents.",
    href: "/app/grievances",
    capabilities: [
      { label: "Citizen requests", status: "Prototype" },
      { label: "File movement", status: "Prototype" },
      { label: "Document review", status: "Prototype" },
    ],
  },
  {
    id: "Field Officer",
    label: "Field Officer",
    icon: MapPin,
    description: "Record inspections, submit progress updates and attach field evidence.",
    href: "/app/field",
    capabilities: [
      { label: "Inspections", status: "Prototype" },
      { label: "Progress updates", status: "Prototype" },
      { label: "Field evidence", status: "Prototype" },
    ],
  },
  {
    id: "IT Administrator",
    label: "IT / Administrator",
    icon: Settings,
    description: "Explore the planned administration controls for platform oversight.",
    href: "/app/reports",
    capabilities: [
      { label: "Access management", status: "Planned" },
      { label: "Audit history", status: "Planned" },
      { label: "AI availability", status: "Planned" },
    ],
  },
  {
    id: "Citizen",
    label: "Citizen",
    icon: UserRound,
    description: "Explore the planned citizen-facing service experience.",
    href: "/app/grievances",
    capabilities: [
      { label: "Submit requests", status: "Planned" },
      { label: "Track progress", status: "Planned" },
      { label: "Provide feedback", status: "Planned" },
    ],
  },
] as const;

type RoleId = (typeof roles)[number]["id"];

function isRoleId(value: string | null): value is RoleId {
  return roles.some((role) => role.id === value);
}

function subscribeToRole(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(roleChangeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(roleChangeEvent, onChange);
  };
}

function getStoredRole(): RoleId {
  const storedRoleId = window.localStorage.getItem(roleStorageKey);
  return isRoleId(storedRoleId) ? storedRoleId : roles[0].id;
}

function getServerRole(): RoleId {
  return roles[0].id;
}

export default function DemoAccess() {
  const router = useRouter();
  const selectedRoleId = useSyncExternalStore(subscribeToRole, getStoredRole, getServerRole);
  const roleButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const activeRole = roles.find((role) => role.id === selectedRoleId) ?? roles[0];
  const ActiveIcon = activeRole.icon;

  function selectRole(roleId: RoleId) {
    window.localStorage.setItem(roleStorageKey, roleId);
    window.dispatchEvent(new Event(roleChangeEvent));
  }

  function handleRoleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % roles.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + roles.length) % roles.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = roles.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectRole(roles[nextIndex].id);
    roleButtons.current[nextIndex]?.focus();
  }

  return (
    <main className="min-h-screen bg-[#f5f6f8] text-[#142b3d]">
      <header className="h-[72px] border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-full w-full max-w-[1100px] items-center gap-5 px-5">
          <div className="demo-header-marquee min-w-0 flex-1" aria-hidden="true">
            <div className="demo-header-marquee__track">
              {[0, 1, 2].map((copy) => (
                <div className="demo-header-marquee__sequence" key={copy}>
                  <span>District Administration</span>
                  <span className="demo-header-marquee__separator">·</span>
                  <span>Intelligent Operations</span>
                  <span className="demo-header-marquee__separator">·</span>
                  <span>Connected Citizen Services</span>
                </div>
              ))}
            </div>
          </div>
          <span className="sr-only">District Administration · Intelligent Operations · Connected Citizen Services</span>
          <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm text-xs font-semibold text-[#526273] transition-colors duration-200 hover:text-[#247b78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247b78] focus-visible:ring-offset-4 motion-reduce:transition-none">
            <ArrowLeft size={15} />
            Back to home
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1100px] px-5 pb-12 pt-10 sm:pt-14">
        <section className="text-center">
          <span className="text-[10px] font-extrabold tracking-[0.16em] text-[#247b78]">DEMO WORKSPACE</span>
          <h1 className="mt-3 text-[34px] font-semibold leading-tight tracking-[-0.04em] sm:text-[40px]">Explore district operations.</h1>
          <p className="mt-3 text-sm text-[#64748b] sm:text-[15px]">Choose a perspective to experience the connected platform.</p>
        </section>

        <section className="mt-9" aria-label="Choose a workspace role">
          <div
            role="radiogroup"
            aria-label="Workspace role"
            aria-orientation="horizontal"
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7"
          >
            {roles.map((role, index) => {
              const RoleIcon = role.icon;
              const selected = role.id === selectedRoleId;
              return (
                <button
                  key={role.id}
                  ref={(element) => { roleButtons.current[index] = element; }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectRole(role.id)}
                  onKeyDown={(event) => handleRoleKeyDown(event, index)}
                  className={`role-option flex min-h-[78px] flex-col items-center justify-center gap-2 rounded-md border px-2.5 py-3 text-center text-[11px] font-semibold leading-snug outline-none transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-[#247b78] focus-visible:ring-offset-2 motion-reduce:transition-none ${
                    selected
                      ? "border-[#142b3d] bg-[#142b3d] text-white shadow-sm"
                      : "border-[#dfe6ea] bg-white text-[#526273] hover:-translate-y-0.5 hover:border-[#b8c9ce] hover:text-[#142b3d]"
                  }`}
                >
                  <RoleIcon size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-5 overflow-hidden rounded-lg border border-[#dfe6ea] bg-white shadow-[0_8px_28px_rgba(20,43,61,.045)]" aria-label="Workspace preview">
          <div key={activeRole.id} className="role-preview-enter">
            <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
              <div className="flex min-w-0 items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#eaf2f3] text-[#247b78]">
                  <ActiveIcon size={21} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#247b78]">WORKSPACE PREVIEW</span>
                  <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.025em]" aria-live="polite">{activeRole.label}</h2>
                  <p className="mt-1.5 max-w-[650px] text-[13px] leading-5 text-[#64748b]">{activeRole.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push(activeRole.href)}
                className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#142b3d] px-5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#1c3a50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247b78] focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                Launch workspace <ArrowRight size={15} />
              </button>
            </div>

            <div className="border-t border-[#edf1f3] px-5 py-4 sm:px-7">
              <h3 className="mb-3 text-[9px] font-extrabold tracking-[0.13em] text-[#82909d]">OPERATIONAL CAPABILITIES</h3>
              <div className="grid gap-3 sm:grid-cols-3 sm:gap-0">
                {activeRole.capabilities.map((capability, index) => {
                  const CapabilityIcon = capability.status === "Planned" ? CircleDashed : CheckCircle2;
                  return (
                    <div
                      className={`flex min-w-0 items-start gap-2.5 ${index > 0 ? "sm:border-l sm:border-[#edf1f3] sm:pl-5" : ""} ${index < 2 ? "sm:pr-4" : ""}`}
                      key={capability.label}
                    >
                      <CapabilityIcon className={`mt-0.5 shrink-0 ${capability.status === "Planned" ? "text-[#94a3ad]" : "text-[#247b78]"}`} size={15} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold leading-5 text-[#334b5b]">{capability.label}</p>
                        <span className={`mt-1 inline-block text-[9px] font-semibold ${capability.status === "Planned" ? "text-[#82909d]" : "text-[#247b78]"}`}>{capability.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <p className="mt-4 flex items-start justify-center gap-2 text-center text-[10px] leading-4 text-[#718293]">
          <ShieldCheck className="mt-0.5 shrink-0 text-[#247b78]" size={13} aria-hidden="true" />
          <span>Synthetic records. Role access is simulated; capabilities marked Planned are not available in the prototype.</span>
        </p>
      </div>

      <style jsx>{`
        @keyframes rolePreviewEnter {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes demoHeaderMarquee {
          from { transform: translateX(-33.333333%); }
          to { transform: translateX(0); }
        }
        .demo-header-marquee {
          position: relative;
          height: 100%;
          overflow: hidden;
        }
        .demo-header-marquee::before,
        .demo-header-marquee::after {
          position: absolute;
          z-index: 1;
          top: 0;
          bottom: 0;
          width: 28px;
          content: "";
          pointer-events: none;
        }
        .demo-header-marquee::before {
          left: 0;
          background: linear-gradient(to right, #fff 20%, transparent);
        }
        .demo-header-marquee::after {
          right: 0;
          background: linear-gradient(to left, #fff 20%, transparent);
        }
        .demo-header-marquee__track {
          display: flex;
          width: max-content;
          height: 100%;
          animation: demoHeaderMarquee 23s linear infinite;
          will-change: transform;
        }
        .demo-header-marquee__sequence {
          display: flex;
          flex: none;
          align-items: center;
          gap: 0.65rem;
          padding-right: 2rem;
          color: #142b3d;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
          white-space: nowrap;
        }
        .demo-header-marquee__separator {
          color: #247b78;
        }
        .role-option { min-height: 78px; }
        .role-preview-enter { animation: rolePreviewEnter 220ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .demo-header-marquee__track {
            animation: none;
            transform: translateX(0);
            will-change: auto;
          }
          .role-preview-enter { animation: none; }
        }
      `}</style>
    </main>
  );
}
