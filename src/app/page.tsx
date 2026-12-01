"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleGauge,
  FileText,
  Layers3,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

const stages = [
  {
    eyebrow: "01 / CITIZEN SERVICES",
    title: "Connected citizen services",
    copy: "Grievances, certificates, licences and citizen request tracking.",
  },
  {
    eyebrow: "02 / ADMINISTRATIVE OPERATIONS",
    title: "Coordinated departmental operations",
    copy: "Instructions, tasks, files, meetings and field activities.",
  },
  {
    eyebrow: "03 / KNOWLEDGE AND AI ASSISTANCE",
    title: "Evidence-informed administration",
    copy: "Document intelligence, knowledge retrieval and reviewed AI recommendations.",
  },
  {
    eyebrow: "04 / DISTRICT OPERATIONS INTELLIGENCE",
    title: "District operational visibility",
    copy: "Departmental progress, deadlines, pending approvals and verified outcomes.",
  },
] as const;

function Header() {
  return (
    <header className="landing-header">
      <div className="landing-nav">
        <Link href="/" className="brand" aria-label="District Administration home">
          <span className="brand-mark">D</span>
          <span>
            <strong>District Administration</strong>
            <small>OPERATIONS PLATFORM</small>
          </span>
        </Link>
        <nav aria-label="Primary navigation">
          <a href="#platform">Platform</a>
          <a href="#workflows">Workflows</a>
          <a href="#responsible-ai">Responsible AI</a>
          <Link className="nav-demo" href="/demo-access">
            Continue to demo <ArrowRight size={15} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function HeroPreview() {
  const capabilities = [
    ["Citizen Services", "Accessible, accountable public services."],
    ["Administrative Operations", "Connected responsibilities and departmental work."],
    ["Knowledge & AI Assistance", "Informed decisions, supported by evidence."],
    ["District Operations Intelligence", "Operational visibility and verified outcomes."],
  ];

  return (
    <div className="hero-preview">
      <div className="overview-rail" aria-label="Four connected platform capabilities">
        {capabilities.map(([title, copy], i) => (
          <div className="overview-capability" key={title}>
            <span className="overview-node" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <h2>{title}</h2>
            <p>{copy}</p>
          </div>
        ))}
      </div>
      <div className="overview-record"><span />Accountable Work Record · common structure</div>
      <p className="hero-principle">AI assists. Software executes. <strong>Authorised officers decide.</strong></p>
    </div>
  );
}

function CitizenVisual({compact = false}: {compact?: boolean}) {
  return (
    <div className={`stage-ui citizen-ui ${compact ? "compact-ui" : ""}`}>
      <div className="stage-toolbar">
        <div><span className="stage-icon"><UserRound size={14} /></span><b>Citizen grievance</b></div>
        <span className="live-pill">Illustrative</span>
      </div>
      <div className="citizen-grid">
        <article className="form-panel">
          <small>NEW REQUEST</small>
          <h4>Residence certificate request</h4>
          <p>“I would like to apply for a residence certificate and track its progress.”</p>
          <div className="field-line"><span>Service</span><b>Certificate</b></div>
          <div className="field-line"><span>Channel</span><b>Citizen portal</b></div>
        </article>
        <div className="flow-column">
          <div className="flow-node ai"><Sparkles size={13}/><div><small>ASSESSMENT</small><b>Application details</b><span>Ready for review</span></div></div>
          <span className="connector down"><i /></span>
          <div className="flow-node review"><ShieldCheck size={13}/><div><small>OFFICER REVIEW</small><b>Service delivery</b><span>Approve or return</span></div></div>
        </div>
      </div>
    </div>
  );
}

function OperationsVisual({compact = false}: {compact?: boolean}) {
  return (
    <div className={`stage-ui operations-ui ${compact ? "compact-ui" : ""}`}>
      <div className="stage-toolbar">
        <div><span className="stage-icon"><Layers3 size={14} /></span><b>Administrative coordination</b></div>
        <span className="live-pill">Illustrative workflow</span>
      </div>
      <div className="instruction-row">
        <div className="instruction-card"><small>ADMINISTRATIVE INSTRUCTION</small><b>Prepare a field activity brief</b><span>Responsibility and due date recorded</span></div>
        <ArrowRight className="instruction-arrow" size={20}/>
        <div className="task-card"><small>ASSIGNED RESPONSIBILITY</small><b>Coordinate field activity</b><span>Progress update required</span></div>
      </div>
      <div className="task-lanes">
        <div><span>Department task</span><b>Responsibility assigned</b><small>In progress</small></div>
        <span className="lane-line" />
        <div><span>Field activity</span><b>Progress recorded</b><small>Evidence attached</small></div>
        <span className="lane-line" />
        <div><span>Supervisory review</span><b>Verify progress</b><small>Review required</small></div>
      </div>
    </div>
  );
}

function KnowledgeVisual({compact = false}: {compact?: boolean}) {
  return (
    <div className={`stage-ui knowledge-ui ${compact ? "compact-ui" : ""}`}>
      <div className="stage-toolbar">
        <div><span className="stage-icon"><FileText size={14} /></span><b>Knowledge assistance</b></div>
        <span className="live-pill">Cited retrieval</span>
      </div>
      <div className="question-row"><Search size={14}/><span>Which guidance applies to a district field activity?</span></div>
      <div className="retrieval-grid">
        <article className="source-panel">
          <small>APPROVED SOURCE · DG-2026-18</small>
          <h4>District Field Activity Guidance</h4>
          <p>The relevant guidance identifies the required <mark>review steps</mark> before an activity is closed...</p>
          <p className="muted-source">Supporting documents remain available for officer review.</p>
        </article>
        <article className="answer-panel">
          <div className="answer-label"><Sparkles size={12}/> ILLUSTRATIVE AI OUTPUT</div>
          <h4>Evidence-backed recommendation</h4>
          <p>Relevant guidance and cited evidence are ready for officer review.</p>
          <span>Source: passage 0412</span>
          <button type="button" tabIndex={-1}>Review recommendation</button>
        </article>
      </div>
    </div>
  );
}

function IntelligenceVisual({compact = false}: {compact?: boolean}) {
  return (
    <div className={`stage-ui intelligence-ui ${compact ? "compact-ui" : ""}`}>
      <div className="stage-toolbar">
        <div><span className="stage-icon"><CircleGauge size={14} /></span><b>District operations intelligence</b></div>
        <span className="live-pill">Illustrative</span>
      </div>
      <div className="intelligence-metrics">
        <div><strong>6</strong><span>Departments reporting</span></div>
        <div><strong>2</strong><span>Pending approvals</span></div>
        <div><strong>8</strong><span>Verified outcomes</span></div>
      </div>
      <div className="intelligence-grid">
        <article className="awr-panel">
          <small>DEPARTMENT PROGRESS</small>
          <div><b>Responsibilities on track</b><span className="awr-track"><i style={{ width: "72%" }} /></span></div>
        </article>
        <article className="approval-panel">
          <small>APPROVALS AND OUTCOMES</small>
          <div><i className="warn-dot" /><b>Instruction review</b><span>Pending</span></div>
          <div><i className="warn-dot" /><b>Deadline extension</b><span>In review</span></div>
          <div><i className="success-dot" /><b>Verified outcome</b><span>Recorded</span></div>
        </article>
      </div>
    </div>
  );
}

function ProductCanvas({active}: {active: number}) {
  const scenes = [
    {
      label: "CITIZEN SERVICES",
      title: "Connected citizen services",
      copy: "Grievances, certificates, licences and citizen request tracking.",
      status: "Service delivery follows officer review",
      steps: ["Request received", "Assessment and review", "Service delivery"],
    },
    {
      label: "ADMINISTRATIVE OPERATIONS",
      title: "Coordinated departmental operations",
      copy: "Instructions, tasks, files, meetings and field activities.",
      status: "Progress ready for supervisory review",
      steps: ["Responsibility assigned", "Progress recorded", "Supervisory review"],
    },
    {
      label: "KNOWLEDGE AND AI ASSISTANCE",
      title: "Evidence-informed administration",
      copy: "Document intelligence, knowledge retrieval and reviewed AI recommendations.",
      status: "Relevant evidence ready for officer review",
      steps: ["Information requested", "Relevant evidence retrieved", "Officer review"],
    },
    {
      label: "DISTRICT OPERATIONS INTELLIGENCE",
      title: "District operational visibility",
      copy: "Departmental progress, deadlines, pending approvals and verified outcomes.",
      status: "Progress, approvals and verified outcomes in view",
      steps: ["Operational monitoring", "Approval review", "Verified outcomes"],
    },
  ] as const;
  const scene = scenes[active];

  return (
    <div className="sticky-frame" data-stage={active} aria-label={`${scene.label} illustrative workflow`}>
      <div className="product-canvas">
        <div className="canvas-header">
          <div><span className="canvas-mark" /><span>ACCOUNTABLE WORK RECORD STRUCTURE</span></div>
          <span className="canvas-synthetic">Illustrative · synthetic</span>
        </div>
        <div className="canvas-context">
          <span>{scene.label}</span>
          <h3>{scene.title}</h3>
          <p>{scene.copy}</p>
        </div>
        <div className="canvas-scene" key={active}>
          <div className={`canvas-steps canvas-steps-${scene.steps.length}`}>
            <div className="canvas-route"><i className="canvas-cursor" /></div>
            {scene.steps.map((step, i) => (
              <div className="canvas-step" key={step} style={{ animationDelay: `${i * 110}ms` }}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <b>{step}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="canvas-status"><i /><span>{scene.status}</span></div>
        <div className="canvas-footer">
          <span>Accountable Work Record · common structure</span>
          <span>Illustrative workflow · not live AI</span>
        </div>
      </div>
    </div>
  );
}

function Scrollytelling() {
  const [active, setActive] = useState(0);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(Number((visible.target as HTMLElement).dataset.stage));
      },
      { rootMargin: "-28% 0px -42% 0px", threshold: [0.15, 0.35, 0.6] }
    );
    stageRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="scrolly-section" id="workflows">
      <div className="scrolly-heading">
        <div><span>PRODUCT WORKFLOW</span><h2>How connected administration works.</h2></div>
        <p>Accountable Work Records provide a common structure for ownership, deadlines, evidence and decisions.</p>
      </div>
      <div className="scrolly-layout">
        <div className="sticky-column">
          <ProductCanvas active={active} />
          <div className="stage-progress" aria-label={`Stage ${active + 1} of 4`}>
            {stages.map((_, i) => <span key={i} aria-hidden="true" className={i === active ? "active" : ""} />)}
          </div>
        </div>
        <div className="stage-column">
          {stages.map((stage, i) => (
            <div
              className={`stage-story ${active === i ? "active" : ""}`}
              data-stage={i}
              key={stage.title}
              ref={(node) => { stageRefs.current[i] = node; }}
            >
              <span>{stage.eyebrow}</span>
              <h3>{stage.title}</h3>
              <p>{stage.copy}</p>
              {i === 0 && <CitizenVisual compact />}
              {i === 1 && <OperationsVisual compact />}
              {i === 2 && <KnowledgeVisual compact />}
              {i === 3 && <IntelligenceVisual compact />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="landing-page">
      <Header />
      <section className="hero">
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />
        <div className="hero-copy">
          <div className="eyebrow"><i /> AI-Powered District Administration</div>
          <h1>Connected administration.<br /><span>Accountable outcomes.</span></h1>
          <p className="hero-tagline">Understand every request. Coordinate every action. Verify every outcome.</p>
          <p className="hero-description">A connected platform for citizen services, departmental coordination and responsible AI.</p>
          <div className="hero-actions">
            <Link href="/demo-access" className="primary-cta">Continue to demo <ArrowRight size={16} /></Link>
            <a href="#platform" className="secondary-cta">Explore the platform</a>
          </div>
        </div>
        <HeroPreview />
      </section>

      <section className="platform-section" id="platform">
        <div className="section-inner">
          <div className="platform-intro">
            <div><span>THE PLATFORM</span><h2>Four connected capabilities.</h2></div>
            <p>Each activity has an Accountable Work Record for its responsibilities, evidence and decisions.</p>
          </div>
          <div className="capability-grid">
            {[
              [CircleGauge, "District Operations Intelligence", "See progress, pending approvals and operational exceptions across departments."],
              [Layers3, "Administrative Operations", "Connect tasks, deadlines, files, meetings and departmental coordination."],
              [ShieldCheck, "Knowledge & AI Assistance", "Retrieve approved guidance and provide cited, officer-reviewed assistance."],
              [CheckCircle2, "Citizen Services", "Support multilingual intake, routing, tracking and verified resolution."],
            ].map(([Icon, title, copy]) => (
              <article key={String(title)}>
                <div className="capability-icon">{Icon && <Icon size={19} />}</div>
                <h3>{String(title)}</h3><p>{String(copy)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Scrollytelling />

      <section className="connected-workflows">
        <div className="section-inner">
          <div className="section-heading">
            <div><span>CONNECTED WORKFLOWS</span><h2>Connected workflows. Accountable outcomes.</h2></div>
          </div>
          <div className="workflow-grid">
            <article>
              <div className="workflow-title"><span>01</span><b>Citizen service delivery</b></div>
              <div className="workflow-line">
                {["Request","Registration","Assessment","Officer review","Service delivery","Verified closure"].map((step, i) => (
                  <div key={step} className={i === 5 ? "workflow-node complete" : "workflow-node"}><i>{i + 1}</i><span>{step}</span></div>
                ))}
              </div>
            </article>
            <article>
              <div className="workflow-title"><span>02</span><b>Administrative operations</b></div>
              <div className="workflow-line">
                {["Instruction","Assignment","Progress and evidence","Supervisory verification"].map((step, i) => (
                  <div key={step} className={i === 3 ? "workflow-node complete" : "workflow-node"}><i>{i + 1}</i><span>{step}</span></div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="responsible-ai" id="responsible-ai">
        <div className="section-inner responsible-grid">
          <div>
            <span>RESPONSIBLE AI</span>
            <h2>Assistance, software and human authority stay distinct.</h2>
            <p>AI assists with language, extraction and recommendations. Software executes validated workflows. Authorised officers decide and verify outcomes.</p>
          </div>
          <div className="authority-panel">
            <div className="authority-row"><span><Sparkles size={16}/></span><div><b>AI assists</b><p>Classification · extraction · summarisation · retrieval</p></div></div>
            <i className="authority-arrow" />
            <div className="authority-row"><span><Layers3 size={16}/></span><div><b>Software executes</b><p>Validation · deadlines · notifications · audit records</p></div></div>
            <i className="authority-arrow" />
            <div className="authority-row officer"><span><ShieldCheck size={16}/></span><div><b>Authorised officers decide</b><p>Approve · correct · assign · verify · close</p></div></div>
          </div>
        </div>
        <div className="section-inner outage-row">
          <div><b>AI unavailable</b><span>Illustrative manual continuation</span></div>
          {["Registration remains available","Work record is created","Officer classifies and assigns","Human approval completes action"].map((item, i) => (
            <div className="outage-step" key={item}><i>{i + 1}</i><span>{item}</span></div>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <div className="final-inner">
          <div><span>SYNTHETIC DEMONSTRATION</span><h2>Experience connected district administration.</h2></div>
          <div>
            <Link href="/demo-access" className="final-button">Continue to demo <ArrowRight size={16}/></Link>
            <p>Role-aware prototype · synthetic records · no live government integration</p>
          </div>
        </div>
      </section>


    </main>
  );
}
