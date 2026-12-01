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
    title: "Understand every request.",
    copy: "A citizen complaint is received in plain language, structured by the platform and presented for officer review before departmental routing.",
  },
  {
    eyebrow: "02 / ADMINISTRATIVE OPERATIONS",
    title: "Coordinate every action.",
    copy: "An approved instruction becomes owned tasks with deadlines, field inspections and evidence attached to the same accountable work record.",
  },
  {
    eyebrow: "03 / KNOWLEDGE & AI",
    title: "Make informed decisions.",
    copy: "Officers retrieve approved circulars, inspect cited passages and review an illustrative AI recommendation before taking action.",
  },
  {
    eyebrow: "04 / DISTRICT INTELLIGENCE",
    title: "Verify every outcome.",
    copy: "Department progress, exceptions and approvals remain connected to work records until an officer verifies the outcome.",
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
  return (
    <div className="hero-preview" aria-label="Read-only district operations preview">
      <div className="preview-shell">
        <div className="preview-topbar">
          <div className="preview-dots"><i /><i /><i /></div>
          <span>Coastal District · Collector workspace</span>
          <div className="preview-avatar">RM</div>
        </div>
        <div className="preview-body">
          <aside className="preview-sidebar" aria-hidden="true">
            <div className="mini-brand"><span>D</span><b>DistrictOps</b></div>
            {["Overview", "Grievances", "Tasks", "Departments", "Knowledge"].map((item, i) => (
              <div className={i === 0 ? "mini-nav active" : "mini-nav"} key={item}>{item}</div>
            ))}
          </aside>
          <section className="preview-main">
            <div className="preview-heading">
              <div><small>DISTRICT OPERATIONS</small><h3>Collector dashboard</h3></div>
              <span className="preview-filter">Last 30 days</span>
            </div>
            <div className="preview-metrics">
              <article><strong>7</strong><span>Active tasks</span><small>Across departments</small></article>
              <article><strong>1</strong><span>Pending review</span><small>Needs acknowledgement</small></article>
              <article><strong>2</strong><span>In progress</span><small>Updates recorded</small></article>
              <article><strong>1</strong><span>Completed</span><small>Officer verified</small></article>
            </div>
            <div className="preview-grid">
              <article className="progress-panel">
                <div className="panel-title"><b>Department progress</b><span>View report</span></div>
                {[
                  ["Public Works", "0", "0"],
                  ["Health", "0", "0"],
                  ["Education", "0", "0"],
                  ["Civil Supplies", "0", "0"],
                  ["Agriculture", "100", "1"],
                ].map(([name, value, count], i) => (
                  <div className="progress-row" key={name}>
                    <div><b>{name}</b><small>{count}/{i === 4 ? "1" : "1"} complete</small></div>
                    <div className="progress-track"><i style={{ width: `${value}%` }} /></div>
                    <em>{value}%</em>
                  </div>
                ))}
              </article>
              <article className="attention-panel">
                <div className="panel-title"><b>Requires attention</b><span>View all</span></div>
                {[
                  ["Verify ration card applications", "Acknowledgement pending", "warn"],
                  ["Prepare school repair estimate", "Clarification required", "warn"],
                  ["Clear blocked drains in Ward 6", "Overdue", "error"],
                  ["Complete crop loss verification", "Completed", "success"],
                ].map(([title, status, tone]) => (
                  <div className="attention-row" key={title}>
                    <i className={tone} />
                    <div><b>{title}</b><small>{status}</small></div>
                  </div>
                ))}
              </article>
            </div>
          </section>
        </div>
      </div>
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
          <h4>Drinking water unavailable</h4>
          <p>“No supply for five days in Ward 12. Residents cannot access drinking water.”</p>
          <div className="field-line"><span>Location</span><b>Ward 12</b></div>
          <div className="field-line"><span>Channel</span><b>Citizen assisted</b></div>
        </article>
        <div className="flow-column">
          <div className="flow-node ai"><Sparkles size={13}/><div><small>AI ASSIST</small><b>Drinking water</b><span>High urgency · 5 days</span></div></div>
          <span className="connector down"><i /></span>
          <div className="flow-node review"><ShieldCheck size={13}/><div><small>OFFICER REVIEW</small><b>Public Works</b><span>Approve routing</span></div></div>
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
        <span className="live-pill">AWR · T-2609</span>
      </div>
      <div className="instruction-row">
        <div className="instruction-card"><small>COLLECTOR INSTRUCTION</small><b>Prepare school repair estimate</b><span>Education department · due 12 Nov</span></div>
        <ArrowRight className="instruction-arrow" size={20}/>
        <div className="task-card"><small>CREATED TASK</small><b>Assigned to N. Iyer</b><span>Acknowledgement required</span></div>
      </div>
      <div className="task-lanes">
        <div><span>Department task</span><b>Estimate preparation</b><small>In progress</small></div>
        <span className="lane-line" />
        <div><span>Field inspection</span><b>Roof condition report</b><small>Evidence pending</small></div>
        <span className="lane-line" />
        <div><span>Supervisory review</span><b>Verify outcome</b><small>Awaiting officer</small></div>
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
      <div className="question-row"><Search size={14}/><span>Which department handles a five-day drinking-water outage?</span></div>
      <div className="retrieval-grid">
        <article className="source-panel">
          <small>APPROVED SOURCE · PWD-2026-18</small>
          <h4>Emergency Water Supply Procedure</h4>
          <p>For an interruption lasting more than <mark>72 hours</mark>, the district public works office coordinates...</p>
          <p className="muted-source">Field evidence must be recorded and submitted for supervisory verification.</p>
        </article>
        <article className="answer-panel">
          <div className="answer-label"><Sparkles size={12}/> ILLUSTRATIVE AI OUTPUT</div>
          <h4>Public Works</h4>
          <p>The retrieved circular identifies Public Works for coordination after a 72-hour outage.</p>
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
        <span className="live-pill">Verified records</span>
      </div>
      <div className="intelligence-metrics">
        <div><strong>7</strong><span>Active work</span></div>
        <div><strong>1</strong><span>At risk</span></div>
        <div><strong>1</strong><span>Verified</span></div>
      </div>
      <div className="intelligence-grid">
        <article className="awr-panel">
          <small>CONNECTED WORK RECORDS</small>
          {["Public Works · 7 tasks", "Health · 0 tasks", "Education · 0 tasks", "Agriculture · 1 complete"].map((item, i) => (
            <div key={item}><b>{item}</b><span className="awr-track"><i style={{ width: i === 3 ? "100%" : i === 0 ? "38%" : "0%" }} /></span></div>
          ))}
        </article>
        <article className="approval-panel">
          <small>PENDING APPROVALS</small>
          <div><i className="warn-dot" /><b>Ration card applications</b><span>Acknowledgement</span></div>
          <div><i className="warn-dot" /><b>School repair estimate</b><span>Clarification</span></div>
          <div><i className="success-dot" /><b>Crop loss verification</b><span>Verified</span></div>
        </article>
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

  const visual = [<CitizenVisual key="0"/>, <OperationsVisual key="1"/>, <KnowledgeVisual key="2"/>, <IntelligenceVisual key="3"/>][active];

  return (
    <section className="scrolly-section" id="workflows">
      <div className="scrolly-heading">
        <div><span>PRODUCT WORKFLOW</span><h2>How connected administration works.</h2></div>
        <p>One Accountable Work Record links requests, ownership, deadlines, evidence and decisions across departments.</p>
      </div>
      <div className="scrolly-layout">
        <div className="sticky-column">
          <div className="sticky-frame" key={active}>{visual}</div>
          <div className="stage-progress" aria-label={`Stage ${active + 1} of 4`}>
            {stages.map((_, i) => <button key={i} type="button" tabIndex={-1} className={i === active ? "active" : ""} aria-label={`Stage ${i + 1}`} />)}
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
            <p>Requests, responsibilities and evidence come together in one shared foundation: the Accountable Work Record.</p>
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
            <div><span>CONNECTED WORKFLOWS</span><h2>Two paths. One accountable record.</h2></div>
          </div>
          <div className="workflow-grid">
            <article>
              <div className="workflow-title"><span>01</span><b>Citizen grievance resolution</b></div>
              <div className="workflow-line">
                {["Submission","AI analysis","Officer approval","Department","Field evidence","Verified closure"].map((step, i) => (
                  <div key={step} className={i === 5 ? "workflow-node complete" : "workflow-node"}><i>{i + 1}</i><span>{step}</span></div>
                ))}
              </div>
            </article>
            <article>
              <div className="workflow-title"><span>02</span><b>Internal administrative coordination</b></div>
              <div className="workflow-line">
                {["Collector instruction","Departmental tasks","Progress & evidence","Supervisory verification"].map((step, i) => (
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

      <style jsx global>{`
        :root { --landing-navy:#142b3d; --landing-teal:#247b78; --landing-bg:#f5f6f8; --landing-border:#e2e8f0; --landing-muted:#64748b; }
        html { scroll-behavior:smooth; }
        .landing-page { overflow:hidden; background:#fdfdfc; color:var(--landing-navy); }
        .landing-header { position:sticky; top:0; z-index:50; height:72px; border-bottom:1px solid rgba(220,228,233,.92); background:rgba(255,255,255,.94); backdrop-filter:blur(14px); }
        .landing-nav { width:min(1180px,calc(100% - 48px)); height:100%; margin:auto; display:flex; align-items:center; justify-content:space-between; }
        .brand { display:flex; align-items:center; gap:11px; color:var(--landing-navy); text-decoration:none; }
        .brand-mark { width:38px; height:38px; display:grid; place-items:center; border-radius:7px; background:var(--landing-navy); color:white; font-size:15px; font-weight:800; }
        .brand strong { display:block; font-size:14px; line-height:1; }
        .brand small { display:block; margin-top:7px; color:#718293; font-size:8px; letter-spacing:.16em; font-weight:800; }
        .landing-nav nav { display:flex; align-items:center; gap:34px; }
        .landing-nav nav a { color:#526273; text-decoration:none; font-size:13px; font-weight:650; }
        .landing-nav nav a:hover { color:var(--landing-teal); }
        .landing-nav .nav-demo { height:40px; display:flex; align-items:center; gap:8px; border-radius:6px; background:var(--landing-navy); padding:0 15px; color:white; }
        .landing-nav .nav-demo:hover { color:white; background:#1c3a50; }
        .hero { position:relative; min-height:860px; overflow:hidden; padding:78px 24px 0; background:linear-gradient(145deg,#edf4f8 0%,#f8fafb 48%,#eaf3f1 100%); text-align:center; scroll-margin-top:72px; }
        .hero-glow { position:absolute; border-radius:50%; filter:blur(8px); pointer-events:none; }
        .glow-one { width:520px; height:520px; left:-220px; top:-280px; background:rgba(36,123,120,.12); }
        .glow-two { width:650px; height:650px; right:-300px; bottom:-360px; background:rgba(93,137,171,.12); }
        .hero-copy { position:relative; z-index:2; max-width:900px; margin:auto; animation:heroIn .75s ease-out both; }
        .eyebrow { width:max-content; max-width:100%; margin:0 auto 22px; display:flex; align-items:center; gap:8px; border:1px solid #d7e6e7; border-radius:999px; background:rgba(255,255,255,.72); padding:8px 12px; color:var(--landing-teal); font-size:11px; font-weight:800; letter-spacing:.04em; }
        .eyebrow i { width:7px; height:7px; border-radius:50%; background:var(--landing-teal); }
        .hero h1 { margin:0; color:var(--landing-navy); font-size:clamp(56px,5.3vw,72px); line-height:.98; letter-spacing:-.055em; font-weight:720; }
        .hero h1 span { color:var(--landing-teal); }
        .hero-tagline { margin:22px auto 0; font-size:17px; line-height:1.5; font-weight:650; }
        .hero-description { margin:7px auto 0; color:var(--landing-muted); font-size:14px; }
        .hero-actions { display:flex; justify-content:center; gap:10px; margin-top:28px; }
        .primary-cta,.secondary-cta { height:48px; display:flex; align-items:center; justify-content:center; border-radius:6px; padding:0 18px; font-size:13px; font-weight:750; text-decoration:none; transition:.18s ease; }
        .primary-cta { gap:9px; background:var(--landing-navy); color:white; box-shadow:0 8px 24px rgba(20,43,61,.12); }
        .primary-cta:hover { background:#1d3b52; transform:translateY(-1px); }
        .secondary-cta { border:1px solid #d9e2e7; background:rgba(255,255,255,.78); color:var(--landing-navy); }
        .secondary-cta:hover { border-color:#bccbd3; background:white; }
        .hero-preview { position:relative; z-index:2; width:min(1060px,88vw); height:460px; margin:54px auto 0; animation:previewIn .9s .12s ease-out both; }
        .preview-shell { height:100%; overflow:hidden; border:1px solid rgba(190,205,213,.95); border-bottom:0; border-radius:10px 10px 0 0; background:white; text-align:left; box-shadow:0 30px 80px rgba(27,57,78,.16); }
        .preview-topbar { height:44px; display:grid; grid-template-columns:100px 1fr 100px; align-items:center; border-bottom:1px solid #edf1f3; padding:0 14px; color:#7a8b99; font-size:9px; text-align:center; }
        .preview-dots { display:flex; gap:5px; } .preview-dots i { width:7px; height:7px; border-radius:50%; background:#dbe3e7; }
        .preview-avatar { justify-self:end; width:24px; height:24px; display:grid; place-items:center; border-radius:50%; background:#eaf2f3; color:var(--landing-teal); font-size:8px; font-weight:800; }
        .preview-body { height:416px; display:grid; grid-template-columns:150px 1fr; }
        .preview-sidebar { border-right:1px solid #edf1f3; padding:12px 10px; background:#fbfcfc; }
        .mini-brand { height:38px; display:flex; align-items:center; gap:8px; padding:0 8px; margin-bottom:12px; }
        .mini-brand span { width:24px; height:24px; display:grid; place-items:center; border-radius:5px; background:var(--landing-navy); color:white; font-size:9px; }
        .mini-brand b { font-size:10px; }
        .mini-nav { height:31px; display:flex; align-items:center; border-radius:5px; padding:0 9px; color:#7a8996; font-size:9px; }
        .mini-nav.active { background:#eaf2f3; color:var(--landing-teal); font-weight:800; }
        .preview-main { min-width:0; padding:18px 20px; }
        .preview-heading { display:flex; justify-content:space-between; align-items:center; }
        .preview-heading small { color:var(--landing-teal); font-size:7px; font-weight:800; letter-spacing:.12em; }
        .preview-heading h3 { margin:4px 0 0; font-size:16px; }
        .preview-filter { border:1px solid #e2e8f0; border-radius:5px; padding:7px 9px; color:#64748b; font-size:8px; }
        .preview-metrics { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-top:16px; }
        .preview-metrics article { height:74px; border:1px solid #e5eaee; border-radius:6px; padding:10px; }
        .preview-metrics strong { display:block; font-size:18px; } .preview-metrics span { display:block; margin-top:5px; font-size:8px; font-weight:800; } .preview-metrics small { display:block; margin-top:3px; color:#8a99a6; font-size:7px; }
        .preview-grid { display:grid; grid-template-columns:1.15fr .85fr; gap:8px; margin-top:8px; }
        .progress-panel,.attention-panel { height:215px; border:1px solid #e5eaee; border-radius:6px; padding:12px; }
        .panel-title { display:flex; justify-content:space-between; align-items:center; font-size:9px; } .panel-title span { color:var(--landing-teal); font-size:7px; }
        .progress-row { display:grid; grid-template-columns:104px 1fr 32px; align-items:center; gap:8px; height:33px; }
        .progress-row b { display:block; font-size:8px; } .progress-row small { display:block; margin-top:2px; color:#8a99a6; font-size:7px; }
        .progress-track { height:5px; border-radius:4px; background:#edf1f3; } .progress-track i { display:block; height:100%; border-radius:4px; background:var(--landing-teal); }
        .progress-row em { font-size:8px; color:#64748b; font-style:normal; text-align:right; }
        .attention-row { height:43px; display:flex; align-items:flex-start; gap:8px; border-bottom:1px solid #edf1f3; padding-top:9px; } .attention-row:last-child { border:0; }
        .attention-row>i { width:6px; height:6px; border-radius:50%; margin-top:3px; background:#d97706; } .attention-row>i.error { background:#dc2626; } .attention-row>i.success { background:#16865d; }
        .attention-row b { display:block; font-size:8px; } .attention-row small { display:block; margin-top:3px; color:#8796a3; font-size:7px; }
        .section-inner { width:min(1180px,calc(100% - 48px)); margin:auto; }
        .platform-section { padding:110px 0 100px; background:white; scroll-margin-top:72px; }
        .platform-intro,.scrolly-heading,.section-heading { display:flex; align-items:end; justify-content:space-between; }
        .platform-intro span,.scrolly-heading span,.section-heading span,.responsible-ai>div:first-child span,.final-cta span { color:var(--landing-teal); font-size:10px; font-weight:850; letter-spacing:.16em; }
        .platform-intro h2,.scrolly-heading h2,.section-heading h2 { margin:10px 0 0; font-size:42px; line-height:1.08; letter-spacing:-.04em; }
        .platform-intro p { width:410px; margin:0 0 5px; color:var(--landing-muted); font-size:14px; line-height:1.7; }
        .capability-grid { display:grid; grid-template-columns:repeat(4,1fr); margin-top:48px; border:1px solid var(--landing-border); border-radius:8px; overflow:hidden; }
        .capability-grid article { min-height:230px; border-right:1px solid var(--landing-border); background:white; padding:28px; } .capability-grid article:last-child { border:0; }
        .capability-icon { width:38px; height:38px; display:grid; place-items:center; border-radius:6px; background:#eaf2f3; color:var(--landing-teal); }
        .capability-grid h3 { margin:48px 0 10px; font-size:15px; } .capability-grid p { margin:0; color:var(--landing-muted); font-size:12px; line-height:1.65; }
        .scrolly-section { min-height:100vh; padding:100px 0 120px; background:#f7f9f9; scroll-margin-top:72px; }
        .scrolly-heading { width:min(1180px,calc(100% - 48px)); margin:auto; }
        .scrolly-heading p { width:390px; margin:0 0 5px; color:var(--landing-muted); font-size:13px; line-height:1.7; }
        .scrolly-layout { width:min(1180px,calc(100% - 48px)); margin:48px auto 0; display:grid; grid-template-columns:minmax(0,1.25fr) minmax(330px,.75fr); gap:70px; align-items:start; }
        .sticky-column { position:sticky; top:112px; height:590px; }
        .sticky-frame { height:520px; display:flex; align-items:center; justify-content:center; border:1px solid #dde6e9; border-radius:10px; background:#eef3f4; overflow:hidden; animation:stageIn .38s ease-out both; }
        .stage-progress { display:flex; justify-content:center; gap:7px; margin-top:18px; }
        .stage-progress button { width:28px; height:3px; border:0; border-radius:3px; background:#d5e0e3; padding:0; } .stage-progress button.active { background:var(--landing-teal); }
        .stage-column { padding-bottom:40px; }
        .stage-story { min-height:520px; padding:58px 0 70px; opacity:.38; transition:opacity .35s ease, transform .35s ease; }
        .stage-story.active { opacity:1; }
        .stage-story>span { color:var(--landing-teal); font-size:9px; font-weight:850; letter-spacing:.15em; }
        .stage-story h3 { max-width:420px; margin:12px 0 14px; font-size:34px; line-height:1.08; letter-spacing:-.035em; }
        .stage-story p { max-width:430px; margin:0; color:var(--landing-muted); font-size:14px; line-height:1.75; }
        .compact-ui { display:none; }
        .stage-ui { width:calc(100% - 44px); height:430px; border:1px solid #dfe7ea; border-radius:8px; background:white; box-shadow:0 18px 50px rgba(20,43,61,.08); overflow:hidden; }
        .stage-toolbar { height:52px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #edf1f3; padding:0 16px; }
        .stage-toolbar>div { display:flex; align-items:center; gap:8px; font-size:11px; }
        .stage-icon { width:28px; height:28px; display:grid; place-items:center; border-radius:5px; background:#eaf2f3; color:var(--landing-teal); }
        .live-pill { border-radius:999px; background:#edf4f4; color:var(--landing-teal); padding:5px 8px; font-size:8px; font-weight:800; }
        .citizen-grid { height:378px; display:grid; grid-template-columns:1fr 210px; gap:16px; padding:18px; }
        .form-panel { border:1px solid #e5eaee; border-radius:7px; padding:20px; }
        .form-panel>small,.source-panel>small,.awr-panel>small,.approval-panel>small { color:#82909d; font-size:8px; font-weight:800; letter-spacing:.08em; }
        .form-panel h4 { margin:30px 0 12px; font-size:18px; } .form-panel p { color:#64748b; font-size:11px; line-height:1.7; }
        .field-line { display:flex; justify-content:space-between; border-top:1px solid #edf1f3; padding:12px 0 0; margin-top:16px; color:#82909d; font-size:9px; } .field-line b { color:#263d4d; }
        .flow-column { display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .flow-node { width:190px; min-height:88px; display:flex; align-items:flex-start; gap:9px; border:1px solid #dce7e8; border-radius:7px; background:#f9fbfb; padding:12px; }
        .flow-node.ai { color:var(--landing-teal); } .flow-node.review { color:var(--landing-navy); }
        .flow-node div { display:flex; flex-direction:column; } .flow-node small { font-size:7px; font-weight:850; letter-spacing:.08em; } .flow-node b { margin-top:7px; color:#263d4d; font-size:10px; } .flow-node span { margin-top:4px; color:#82909d; font-size:8px; }
        .connector { width:1px; height:30px; background:#b9ccce; } .connector i { display:block; width:5px; height:5px; margin:27px 0 0 -2px; border-right:1px solid #799899; border-bottom:1px solid #799899; transform:rotate(45deg); }
        .instruction-row { height:150px; display:flex; align-items:center; justify-content:center; gap:14px; border-bottom:1px solid #edf1f3; }
        .instruction-card,.task-card { width:230px; height:105px; display:flex; flex-direction:column; border:1px solid #dfe7ea; border-radius:7px; padding:14px; }
        .instruction-card small,.task-card small { color:var(--landing-teal); font-size:8px; font-weight:850; } .instruction-card b,.task-card b { margin-top:12px; font-size:11px; } .instruction-card span,.task-card span { margin-top:6px; color:#82909d; font-size:8px; }
        .instruction-arrow { color:#94aaa9; }
        .task-lanes { display:grid; grid-template-columns:1fr 60px 1fr 60px 1fr; align-items:center; padding:32px 28px; }
        .task-lanes>div { height:100px; border:1px solid #dfe7ea; border-radius:7px; padding:12px; } .task-lanes span { display:block; color:#82909d; font-size:8px; } .task-lanes b { display:block; margin-top:13px; font-size:9px; } .task-lanes small { display:block; margin-top:8px; color:var(--landing-teal); font-size:8px; }
        .lane-line { height:1px; background:#b9ccce; }
        .question-row { height:52px; display:flex; align-items:center; gap:9px; margin:14px 18px 0; border:1px solid #dfe7ea; border-radius:6px; padding:0 12px; color:#526273; font-size:9px; }
        .retrieval-grid { height:312px; display:grid; grid-template-columns:1.08fr .92fr; gap:12px; padding:12px 18px 18px; }
        .source-panel,.answer-panel { border:1px solid #e2e8f0; border-radius:7px; padding:16px; } .source-panel h4 { margin:20px 0 10px; font-size:13px; } .source-panel p { font-size:9px; line-height:1.8; color:#526273; } .source-panel mark { background:#dcebea; color:#1e6260; } .muted-source { margin-top:12px; }
        .answer-label { display:flex; align-items:center; gap:6px; color:var(--landing-teal); font-size:8px; font-weight:850; } .answer-panel h4 { margin:18px 0 8px; font-size:20px; } .answer-panel p { color:#64748b; font-size:9px; line-height:1.65; } .answer-panel>span { display:block; color:#82909d; font-size:8px; } .answer-panel button { width:100%; height:34px; margin-top:18px; border:0; border-radius:5px; background:#edf4f4; color:var(--landing-teal); font-size:8px; font-weight:800; pointer-events:none; }
        .intelligence-metrics { height:92px; display:grid; grid-template-columns:repeat(3,1fr); gap:10px; padding:14px 18px 8px; } .intelligence-metrics div { border:1px solid #e2e8f0; border-radius:7px; padding:12px; } .intelligence-metrics strong { display:block; font-size:18px; } .intelligence-metrics span { display:block; margin-top:6px; color:#64748b; font-size:8px; }
        .intelligence-grid { height:230px; display:grid; grid-template-columns:1.1fr .9fr; gap:12px; padding:8px 18px 18px; } .awr-panel,.approval-panel { border:1px solid #e2e8f0; border-radius:7px; padding:14px; } .awr-panel>div { height:43px; display:grid; grid-template-columns:1fr 80px; align-items:center; } .awr-panel b { font-size:8px; } .awr-track { height:5px; border-radius:4px; background:#edf1f3; } .awr-track i { display:block; height:100%; border-radius:4px; background:var(--landing-teal); }
        .approval-panel>div { height:43px; display:grid; grid-template-columns:8px 1fr 62px; align-items:center; border-bottom:1px solid #edf1f3; } .approval-panel b { font-size:8px; } .approval-panel span { color:#82909d; font-size:7px; } .approval-panel i { width:5px; height:5px; border-radius:50%; } .warn-dot { background:#d97706; } .success-dot { background:#16865d; }
        .connected-workflows { padding:110px 0; background:white; }
        .workflow-grid { display:grid; grid-template-columns:1fr 1fr; gap:18px; margin-top:42px; } .workflow-grid article { min-height:220px; border:1px solid var(--landing-border); border-radius:8px; padding:24px; }
        .workflow-title { display:flex; align-items:center; gap:10px; } .workflow-title span { width:28px; height:28px; display:grid; place-items:center; border-radius:5px; background:#eaf2f3; color:var(--landing-teal); font-size:9px; } .workflow-title b { font-size:13px; }
        .workflow-line { display:grid; grid-template-columns:repeat(6,1fr); align-items:start; margin-top:45px; } .workflow-grid article:last-child .workflow-line { grid-template-columns:repeat(4,1fr); }
        .workflow-node { position:relative; display:flex; flex-direction:column; align-items:center; text-align:center; } .workflow-node:not(:last-child)::after { content:""; position:absolute; z-index:0; left:calc(50% + 14px); top:14px; width:calc(100% - 28px); height:1px; background:#bacdce; }
        .workflow-node i { position:relative; z-index:1; width:29px; height:29px; display:grid; place-items:center; border:1px solid #cddbdc; border-radius:50%; background:white; color:var(--landing-teal); font-size:8px; font-style:normal; } .workflow-node.complete i { border-color:var(--landing-teal); background:var(--landing-teal); color:white; }
        .workflow-node span { max-width:100px; margin-top:10px; color:#526273; font-size:9px; line-height:1.35; }
        .responsible-ai { padding:110px 0 80px; background:#142b3d; color:white; scroll-margin-top:72px; }
        .responsible-grid { display:grid; grid-template-columns:.85fr 1.15fr; align-items:center; gap:70px; }
        .responsible-ai h2 { margin:12px 0 18px; max-width:520px; font-size:42px; line-height:1.1; letter-spacing:-.04em; } .responsible-grid>div:first-child p { max-width:520px; margin:0; color:#bed0dc; font-size:14px; line-height:1.75; }
        .authority-panel { border:1px solid rgba(255,255,255,.12); border-radius:8px; background:rgba(255,255,255,.035); padding:18px 28px; }
        .authority-row { height:78px; display:flex; align-items:center; gap:14px; } .authority-row>span { width:36px; height:36px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.16); border-radius:6px; color:#82bbb7; } .authority-row b { font-size:13px; } .authority-row p { margin:5px 0 0; color:#a9bcc9; font-size:10px; } .authority-row.officer>span { background:#247b78; color:white; border:0; }
        .authority-arrow { width:1px; height:18px; display:block; margin-left:17px; background:rgba(130,187,183,.5); }
        .outage-row { height:94px; display:grid; grid-template-columns:180px repeat(4,1fr); align-items:center; margin-top:70px; border-top:1px solid rgba(255,255,255,.12); }
        .outage-row>div:first-child b { display:block; font-size:12px; } .outage-row>div:first-child span { display:block; margin-top:5px; color:#82bbb7; font-size:9px; }
        .outage-step { display:flex; align-items:center; gap:8px; color:#bed0dc; font-size:9px; } .outage-step i { width:24px; height:24px; display:grid; place-items:center; border-radius:50%; border:1px solid rgba(255,255,255,.18); font-style:normal; }
        .final-cta { padding:78px 0; background:white; }
        .final-inner { width:min(1180px,calc(100% - 48px)); margin:auto; display:flex; align-items:center; justify-content:space-between; }
        .final-inner h2 { margin:10px 0 0; font-size:38px; letter-spacing:-.04em; } .final-inner>div:last-child { text-align:right; }
        .final-button { height:48px; display:inline-flex; align-items:center; gap:8px; border-radius:6px; background:var(--landing-navy); padding:0 18px; color:white; text-decoration:none; font-size:13px; font-weight:800; }
        .final-inner p { margin:10px 0 0; color:#82909d; font-size:9px; }
        @keyframes heroIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        @keyframes previewIn { from { opacity:0; transform:translateY(26px) scale(.985); } to { opacity:1; transform:none; } }
        @keyframes stageIn { from { opacity:.3; transform:translateY(8px); } to { opacity:1; transform:none; } }
        @media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto; } .hero-copy,.hero-preview,.sticky-frame { animation:none !important; } .landing-page * { transition:none !important; } }
        @media (max-width:900px) {
          .landing-nav { width:calc(100% - 32px); } .landing-nav nav a:not(.nav-demo) { display:none; } .landing-nav nav { gap:0; }
          .hero { min-height:760px; padding:64px 16px 0; } .hero h1 { font-size:clamp(42px,10vw,58px); } .hero-tagline { font-size:15px; } .hero-description { font-size:13px; }
          .hero-preview { width:calc(100vw - 32px); height:380px; margin-top:42px; } .preview-shell { min-width:760px; transform-origin:top left; transform:scale(.72); } .hero-preview { overflow:hidden; }
          .platform-section,.connected-workflows { padding:80px 0; } .section-inner,.platform-intro,.scrolly-heading,.scrolly-layout,.final-inner { width:calc(100% - 32px); }
          .platform-intro,.scrolly-heading { display:block; } .platform-intro p,.scrolly-heading p { width:auto; max-width:520px; margin:18px 0 0; } .platform-intro h2,.scrolly-heading h2,.section-heading h2 { font-size:34px; }
          .capability-grid { grid-template-columns:1fr 1fr; } .capability-grid article:nth-child(2) { border-right:0; } .capability-grid article:nth-child(-n+2) { border-bottom:1px solid var(--landing-border); }
          .scrolly-layout { display:block; } .sticky-column { display:none; } .stage-column { padding:0; } .stage-story { min-height:auto; padding:70px 0; border-bottom:1px solid #e1e8ea; opacity:1; } .stage-story h3 { font-size:30px; }
          .compact-ui { display:block; width:100%; height:400px; margin-top:32px; } .compact-ui .citizen-grid { grid-template-columns:1fr 180px; }
          .workflow-grid { grid-template-columns:1fr; } .responsible-grid { grid-template-columns:1fr; gap:40px; } .outage-row { grid-template-columns:140px repeat(4,1fr); }
        }
        @media (max-width:620px) {
          .brand strong { font-size:12px; } .brand small { font-size:7px; } .landing-nav .nav-demo { width:40px; padding:0; justify-content:center; font-size:0; }
          .hero { min-height:690px; } .hero h1 { font-size:43px; } .hero-actions { flex-direction:column; align-items:center; } .primary-cta,.secondary-cta { width:min(280px,100%); }
          .hero-preview { height:250px; } .preview-shell { transform:scale(.48); } .platform-intro h2,.scrolly-heading h2,.section-heading h2,.responsible-ai h2,.final-inner h2 { font-size:32px; }
          .capability-grid { grid-template-columns:1fr; } .capability-grid article { min-height:180px; border-right:0; border-bottom:1px solid var(--landing-border); } .capability-grid article:nth-child(2) { border-right:0; }
          .capability-grid h3 { margin-top:30px; } .stage-story { padding:56px 0; } .citizen-ui.compact-ui { height:520px; } .compact-ui .citizen-grid { height:468px; grid-template-columns:1fr; } .flow-column { display:none; }
          .operations-ui.compact-ui { height:460px; } .instruction-row { height:170px; } .instruction-card { width:150px; } .task-card { width:150px; } .instruction-arrow { width:12px; }
          .task-lanes { grid-template-columns:1fr; gap:8px; padding:18px; } .task-lanes>div { height:82px; } .lane-line { display:none; }
          .knowledge-ui.compact-ui { height:520px; } .retrieval-grid { height:400px; grid-template-columns:1fr; } .answer-panel { display:none; }
          .intelligence-ui.compact-ui { height:520px; } .intelligence-grid { height:380px; grid-template-columns:1fr; } .approval-panel { display:none; }
          .workflow-grid article { padding:18px; } .workflow-line { overflow:hidden; } .workflow-node span { font-size:8px; }
          .responsible-ai { padding:80px 0 60px; } .authority-panel { padding:12px 16px; } .outage-row { height:auto; grid-template-columns:1fr; gap:18px; padding:28px 0; } .outage-step { margin-left:4px; }
          .final-inner { display:block; } .final-inner>div:last-child { margin-top:28px; text-align:left; } .final-button { width:100%; justify-content:center; }
        }
      `}</style>
    </main>
  );
}
