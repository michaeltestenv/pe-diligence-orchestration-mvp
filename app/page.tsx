"use client";

import { useMemo, useState } from 'react';

type Status = 'not_started' | 'in_progress' | 'blocked' | 'done';
type Priority = 'low' | 'medium' | 'high';

type Workstream = {
  id: string;
  name: string;
  owner: string;
  advisor: string;
  status: Status;
  completion: number;
  nextStep: string;
};

type RequestItem = {
  id: string;
  title: string;
  owner: string;
  due: string;
  source: string;
  priority: Priority;
  status: Status;
};

type RiskItem = {
  id: string;
  title: string;
  severity: Priority;
  stream: string;
  summary: string;
  mitigation: string;
};

const initialWorkstreams: Workstream[] = [
  { id: 'w1', name: 'Financial diligence', owner: 'Ava Chen', advisor: 'KPMG', status: 'in_progress', completion: 72, nextStep: 'Close net working capital normalization review' },
  { id: 'w2', name: 'Commercial diligence', owner: 'Marcus Hill', advisor: 'Bain', status: 'in_progress', completion: 58, nextStep: 'Validate churn drivers in SMB segment interviews' },
  { id: 'w3', name: 'Tech diligence', owner: 'Leah Patel', advisor: 'Crosslake', status: 'blocked', completion: 41, nextStep: 'Get architecture docs + incident history from target CTO' },
  { id: 'w4', name: 'Legal / compliance', owner: 'Noah Brooks', advisor: 'Latham', status: 'done', completion: 93, nextStep: 'Finalize red-flag memo for IC pack' },
];

const initialRequests: RequestItem[] = [
  { id: 'r1', title: 'Upload monthly cohort retention by customer size', owner: 'CFO', due: 'Today, 4:00 PM', source: 'Financial diligence', priority: 'high', status: 'in_progress' },
  { id: 'r2', title: 'Provide top 20 customer contract amendments', owner: 'Legal', due: 'Tomorrow, 11:00 AM', source: 'Commercial diligence', priority: 'medium', status: 'not_started' },
  { id: 'r3', title: 'Share last 12 months Sev-1 / Sev-2 incidents', owner: 'CTO', due: 'Overdue by 2 days', source: 'Tech diligence', priority: 'high', status: 'blocked' },
  { id: 'r4', title: 'Confirm GDPR subprocessors and data map', owner: 'General Counsel', due: 'Today, 6:00 PM', source: 'Legal / compliance', priority: 'medium', status: 'done' },
];

const initialRisks: RiskItem[] = [
  { id: 'k1', title: 'Customer concentration above target threshold', severity: 'high', stream: 'Commercial diligence', summary: 'Top 3 customers represent 34% of ARR; one contract renews this quarter.', mitigation: 'Model downside case and include renewal diligence gating item before LOI conversion.' },
  { id: 'k2', title: 'Infrastructure documentation gap', severity: 'high', stream: 'Tech diligence', summary: 'Architecture knowledge appears concentrated in 2 engineers; runbook coverage is thin.', mitigation: 'Require architecture walkthrough, backup ownership map, and 100-day ops plan.' },
  { id: 'k3', title: 'QoE adjustments still moving', severity: 'medium', stream: 'Financial diligence', summary: 'Normalization bridge changed twice this week due to contractor capitalization treatment.', mitigation: 'Lock adjustment policy and push single-source QoE tracker before IC.' },
];

const statusLabel: Record<Status, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  blocked: 'Blocked',
  done: 'Done',
};

function cls(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}

export default function HomePage() {
  const [workstreams] = useState(initialWorkstreams);
  const [requests, setRequests] = useState(initialRequests);
  const [selectedStream, setSelectedStream] = useState<string>('all');

  const filteredRequests = useMemo(() => {
    if (selectedStream === 'all') return requests;
    return requests.filter((item) => item.source === selectedStream);
  }, [requests, selectedStream]);

  const summary = useMemo(() => {
    const blocked = workstreams.filter((item) => item.status === 'blocked').length + requests.filter((item) => item.status === 'blocked').length;
    const done = workstreams.filter((item) => item.status === 'done').length;
    const avgCompletion = Math.round(workstreams.reduce((acc, item) => acc + item.completion, 0) / workstreams.length);
    return { blocked, done, avgCompletion };
  }, [requests, workstreams]);

  const toggleRequestStatus = (id: string) => {
    setRequests((current) => current.map((item) => {
      if (item.id !== id) return item;
      const next: Record<Status, Status> = { not_started: 'in_progress', in_progress: 'done', done: 'blocked', blocked: 'not_started' };
      return { ...item, status: next[item.status] };
    }));
  };

  return (
    <main className="mvp-shell">
      <section className="hero">
        <div>
          <div className="eyebrow">PE diligence orchestration MVP</div>
          <h1>Run one live deal without drowning in email, spreadsheets, and scattered advisor updates.</h1>
          <p>
            This MVP focuses on the core pain point from the research: coordinating diligence workstreams,
            requests, blockers, and IC-ready risk summaries in one shareable web app.
          </p>
        </div>
        <div className="hero-card">
          <div className="deal-label">Active deal</div>
          <div className="deal-name">Project Atlas / Vertical SaaS platform</div>
          <div className="deal-meta">Mid-market buyout · exclusivity week 3 · target close in 19 days</div>
          <div className="stat-grid">
            <StatCard label="Workstreams" value={String(workstreams.length)} hint={`${summary.done} effectively complete`} />
            <StatCard label="Average completion" value={`${summary.avgCompletion}%`} hint="Across all diligence streams" />
            <StatCard label="Open requests" value={String(requests.filter((item) => item.status !== 'done').length)} hint="Outstanding from target / advisors" />
            <StatCard label="Blocked items" value={String(summary.blocked)} hint="Needs partner attention" />
          </div>
        </div>
      </section>

      <section className="section-grid">
        <div className="panel span-8">
          <div className="section-head">
            <div>
              <h2>Workstream command center</h2>
              <p>See each diligence stream, the responsible owner, advisor, status, and next action.</p>
            </div>
          </div>
          <div className="workstream-list">
            {workstreams.map((stream) => (
              <article key={stream.id} className="workstream-card">
                <div className="card-top">
                  <div>
                    <div className="card-title">{stream.name}</div>
                    <div className="card-subtitle">Owner: {stream.owner} · Advisor: {stream.advisor}</div>
                  </div>
                  <span className={cls('status-pill', `status-${stream.status}`)}>{statusLabel[stream.status]}</span>
                </div>
                <div className="progress-row">
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${stream.completion}%` }} /></div>
                  <strong>{stream.completion}%</strong>
                </div>
                <div className="next-step"><span>Next step</span><strong>{stream.nextStep}</strong></div>
              </article>
            ))}
          </div>
        </div>

        <div className="panel span-4">
          <div className="section-head">
            <div>
              <h2>IC snapshot</h2>
              <p>The partner-ready summary view for what matters right now.</p>
            </div>
          </div>
          <ul className="snapshot-list">
            <li><span>Overall status</span><strong>Yellow — 2 critical issues need resolution before IC</strong></li>
            <li><span>Commercial</span><strong>Concentration risk requires downside case sensitivity</strong></li>
            <li><span>Technology</span><strong>Documentation gap is blocking third-party review</strong></li>
            <li><span>Financials</span><strong>QoE adjustments still moving, but risk appears containable</strong></li>
            <li><span>Recommended next move</span><strong>Escalate CTO request and lock customer renewal diligence this week</strong></li>
          </ul>
        </div>
      </section>

      <section className="section-grid lower-grid">
        <div className="panel span-7">
          <div className="section-head stack-mobile">
            <div>
              <h2>Request tracker</h2>
              <p>This is the core operating layer: every diligence request in one queue with owners and urgency.</p>
            </div>
            <select className="stream-filter" value={selectedStream} onChange={(e) => setSelectedStream(e.target.value)}>
              <option value="all">All workstreams</option>
              {workstreams.map((stream) => <option key={stream.id} value={stream.name}>{stream.name}</option>)}
            </select>
          </div>

          <div className="request-table">
            <div className="request-head request-row"><span>Request</span><span>Owner</span><span>Due</span><span>Status</span></div>
            {filteredRequests.map((item) => (
              <button key={item.id} className="request-row request-item" onClick={() => toggleRequestStatus(item.id)}>
                <div>
                  <div className="request-title">{item.title}</div>
                  <div className="request-source">{item.source} · {item.priority} priority</div>
                </div>
                <span>{item.owner}</span>
                <span>{item.due}</span>
                <span className={cls('status-pill', `status-${item.status}`)}>{statusLabel[item.status]}</span>
              </button>
            ))}
          </div>
          <p className="helper-text">Tip: click any request to cycle status. It’s a tiny interaction, but it shows the heart of the product.</p>
        </div>

        <div className="panel span-5">
          <div className="section-head">
            <div>
              <h2>Risk log</h2>
              <p>Capture the issues that should survive analyst notes and make it into decision-making.</p>
            </div>
          </div>
          <div className="risk-list">
            {initialRisks.map((risk) => (
              <article key={risk.id} className="risk-card">
                <div className="risk-top"><span className={cls('severity-pill', `severity-${risk.severity}`)}>{risk.severity} severity</span><span className="risk-stream">{risk.stream}</span></div>
                <div className="card-title" style={{ marginTop: 10 }}>{risk.title}</div>
                <p>{risk.summary}</p>
                <div className="mitigation"><span>Mitigation</span><strong>{risk.mitigation}</strong></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="panel footer-panel">
        <div>
          <h2>Why this MVP, specifically?</h2>
          <p>
            Because the research pointed to a sharp wedge: lean PE teams struggle most with diligence coordination,
            not just CRM. This MVP keeps the scope tight around orchestration instead of trying to be a full private
            markets operating system on day one.
          </p>
        </div>
        <div className="footer-bullets">
          <div>
            <strong>In scope</strong>
            <ul><li>Live deal dashboard</li><li>Workstream status tracking</li><li>Diligence request queue</li><li>Risk log + IC snapshot</li></ul>
          </div>
          <div>
            <strong>Next if users want more</strong>
            <ul><li>Email/data room ingestion</li><li>Advisor portal + nudges</li><li>AI-generated IC memos</li><li>Portfolio handoff after close</li></ul>
          </div>
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong><small>{hint}</small></div>;
}
