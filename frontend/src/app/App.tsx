import { useEffect, useState } from 'react';
import { Link, Route, Routes, useParams, useLocation } from 'react-router-dom';
import { ArrowRight, BrainCircuit, ShieldCheck, Sparkles, TerminalSquare, Workflow, Code2, ClipboardCheck, Bug, Eye } from 'lucide-react';
import { features } from '../lib/features';
import Landing, { SiteHeader } from './Landing';
import SecretShield from '../secret-shield/SecretShield';
import ChangeImpactRadar from '../change-impact-radar/ChangeImpactRadar';

type Run = {
  id: number;
  title: string;
  description: string;
  repositoryUrl: string;
  status: string;
  mode: string;
  createdAt: string;
  resultJson: string;
};

function Workspace({ title }: { title: string }) {
  const [input, setInput] = useState('');
  const [issueUrl, setIssueUrl] = useState('');
  const [repo, setRepo] = useState('');
  const [runs, setRuns] = useState<Run[]>([]);
  const [selected, setSelected] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [online, setOnline] = useState(false);

  const refresh = async () => {
    try {
      const response = await fetch('/api/runs');

      if (!response.ok) {
        throw new Error('Backend unavailable');
      }

      const payload = await response.json();
      if (!Array.isArray(payload)) throw new Error("Invalid workflow history");
      setRuns(payload);
      setOnline(true);
    } catch {
      setOnline(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const loadIssue = async () => {
    setBusy(true);
    setError('');

    try {
      const r = await fetch(
        '/api/github/issue?url=' + encodeURIComponent(issueUrl),
      );
      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || 'Unable to load issue');
      }

      setInput(d.title + '\n\n' + d.description);
      setRepo(d.repositoryUrl);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError('');

    try {
      const r = await fetch('/api/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: input,
          repositoryUrl: repo,
        }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || 'Request failed');
      }

      setSelected(d);
      await refresh();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  let data: any = null;
  if (selected) {
    try {
      const parsed = JSON.parse(selected.resultJson);
      if (Array.isArray(parsed.plan) && Array.isArray(parsed.stages)) data = parsed;
    } catch { /* Unreadable saved report: show the error below. */ }
  }

  return (
    <main className="workspace-page">
      <Link to="/" className="workspace-back">
        ← Back to DevMind AI
      </Link>

      <span className="eyebrow">
        <i /> WORKFLOW / CONNECTED DEMO
      </span>

      <h1>{title}</h1>

      <p className="workspace-lead">
        Spring Boot connected workflow with persistent local history.{' '}
        <strong>
          {online ? '● Backend connected' : '○ Backend offline'}
        </strong>
        . This is a clearly labelled demonstration, not autonomous code
        execution.
      </p>

      <div className="workspace-panel">
        <div className="workspace-panel-head">
          <span>
            <TerminalSquare size={18} /> GitHub issue or development task
          </span>
          <span className="preview-badge">DEMO MODE</span>
        </div>

        <input
          className="dev-input"
          value={issueUrl}
          onChange={(e) => setIssueUrl(e.target.value)}
          aria-label="Public GitHub issue URL"
          placeholder="Public GitHub issue URL (optional)"
        />

        <button
          className="dev-secondary"
          disabled={busy || !issueUrl.trim()}
          onClick={loadIssue}
        >
          Import public issue
        </button>

        <input
          className="dev-input"
          value={repo}
          onChange={(e) => setRepo(e.target.value)}
          aria-label="Repository URL"
          placeholder="Repository URL (optional)"
        />

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Development task"
          placeholder="Example: Add JWT authentication to this Spring Boot project"
        />

        <div className="workspace-panel-footer">
          <span>Never paste secrets. Demo does not modify or push repository code.</span>

          <button
            className="button-primary"
            disabled={busy || !input.trim()}
            onClick={submit}
          >
            {busy ? 'Working…' : 'Run demo workflow'} <ArrowRight size={15} />
          </button>
        </div>

        {error && <div className="workspace-notice">{error}</div>}
      </div>

      {selected && !data && <div className="workspace-notice" role="alert">This saved report could not be read.</div>}
      {selected && data && (
        <div className="workspace-panel">
          <div className="workspace-panel-head">
            <strong>
              Run #{selected.id}: {selected.title}
            </strong>
            <span className="preview-badge">{selected.mode}</span>
          </div>

          <p>{data.summary}</p>

          <h3>Implementation plan</h3>
          <ol>
            {data.plan.map((x: string) => (
              <li key={x}>{x}</li>
            ))}
          </ol>

          <h3>Agent execution</h3>

          <div className="dev-stages">
            {data.stages.map(
              (x: { name: string; status: string; detail: string }) => (
                <article key={x.name}>
                  <strong>
                    {x.name} · {x.status}
                  </strong>
                  <p>{x.detail}</p>
                </article>
              ),
            )}
          </div>

          <p>
            <strong>Tests:</strong> {data.tests} · <strong>Pull request:</strong>{' '}
            {data.pullRequest}
          </p>

          <small>{data.note}</small>
        </div>
      )}

      <div className="workspace-panel">
        <h3>Saved workflow history</h3>

        {runs.length === 0 ? (
          <p>No saved runs yet.</p>
        ) : (
          runs.map((r) => (
            <button
              className="dev-history"
              key={r.id}
              onClick={() => setSelected(r)}
            >
              #{r.id} · {r.title}
              <small>
                {new Date(r.createdAt).toLocaleString()} · {r.mode}
              </small>
            </button>
          ))
        )}
      </div>

      <div className="workspace-hints">
        <div>
          <BrainCircuit size={18} />
          <strong>6 agents</strong>
          <span>Role-based demo pipeline</span>
        </div>

        <div>
          <ShieldCheck size={18} />
          <strong>Reviewable</strong>
          <span>Actual execution is never falsely reported</span>
        </div>

        <div>
          <Workflow size={18} />
          <strong>Persistent</strong>
          <span>Saved in backend H2 database</span>
        </div>
      </div>
    </main>
  );
}

const agentInfo = [
  {
    slug: 'codebase',
    name: 'Codebase Agent',
    description: 'Capture repository structure and relevant source context.',
    hint: 'Paste a Java project tree, pom.xml dependencies or repository notes.',
  },
  {
    slug: 'planner',
    name: 'Planner Agent',
    description: 'Break a GitHub issue into actionable engineering steps.',
    hint: 'Describe the issue and its acceptance criteria.',
  },
  {
    slug: 'developer',
    name: 'Developer Agent',
    description: 'Prepare a focused implementation brief and file-change checklist.',
    hint: 'Describe the intended code change and files.',
  },
  {
    slug: 'test',
    name: 'Test Agent',
    description: 'Prepare reproducible Maven and JUnit verification commands.',
    hint: 'Paste test cases, acceptance criteria or Maven output.',
  },
  {
    slug: 'debugger',
    name: 'Debugger Agent',
    description: 'Triage error messages with bounded debugging steps.',
    hint: 'Paste a stack trace or compiler error.',
  },
  {
    slug: 'reviewer',
    name: 'Reviewer Agent',
    description: 'Review change evidence and flag risks before human approval.',
    hint: 'Paste the diff or describe the change.',
  },
];

type AgentResult = {
  id: number;
  agent: string;
  input: string;
  output: string;
  mode?: string;
  createdAt: string;
};

function AgentPage() {
  const { slug } = useParams();
  const a = agentInfo.find((x) => x.slug === slug);

  const [input, setInput] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [importBusy, setImportBusy] = useState(false);
  const [out, setOut] = useState('');
  const [mode, setMode] = useState('');
  const [history, setHistory] = useState<AgentResult[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiStatus, setAiStatus] = useState<{
    available: boolean;
    model: string;
    provider: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!a) return;

    fetch('/api/agents/' + a.slug + '/history')
      .then((r) => { if (!r.ok) throw new Error("Backend unavailable"); return r.json(); })
      .then((data) => { if (!Array.isArray(data)) throw new Error("Invalid history"); setHistory(data); })
      .catch(() => setError('Backend unavailable. Start Spring Boot on port 8080.'));

    fetch('/api/ai/status')
      .then((r) => { if (!r.ok) throw new Error("Backend unavailable"); return r.json(); })
      .then(setAiStatus)
      .catch(() => setAiStatus(null));
  }, [slug]);

  if (!a) {
    return (
      <main className="agent-page">
        <Link to="/">← Home</Link>
        <h1>Agent not found</h1>
      </main>
    );
  }

  const importContext = async () => {
    if (!sourceUrl.trim()) return;

    setImportBusy(true);
    setError('');

    try {
      const endpoint =
        a.slug === 'codebase'
          ? '/api/github/repository?url='
          : '/api/github/issue?url=';

      const r = await fetch(endpoint + encodeURIComponent(sourceUrl.trim()));
      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || 'GitHub import failed');
      }

      if (a.slug === 'codebase') {
        setInput(JSON.stringify(d, null, 2));
      } else {
        setInput(
          'GitHub issue: ' +
            d.title +
            '\nRepository: ' +
            d.repositoryUrl +
            '\n\n' +
            (d.description || '(No issue description provided)'),
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setImportBusy(false);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError('');

    try {
      const r = await fetch('/api/agents/' + a.slug + '/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || 'Agent request failed');
      }

      setOut(d.output);
      setMode(d.mode || 'RULE_BASED_FALLBACK');
      setHistory((h) => [d, ...h]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const examples = {
    codebase: [
      'Analyze this repository context: Spring Boot 3, Java 21, React/Vite. backend has controller, service, repository layers.',
      'Repository URL: https://github.com/owner/repo — what context should I collect to map the codebase?',
    ],
    planner: [
      'Issue: Add JWT authentication. Acceptance: login endpoint, invalid token rejected, role-based access, unit tests.',
      'Issue: Add pagination to the products API. Requirements: page/size, stable sorting, invalid page validation.',
    ],
    developer: [
      'Implement a password reset flow in Spring Boot. Include proposed classes, pseudocode, validation, and tests.',
      'Add request rate limiting to the public API. Outline a safe implementation and likely file changes.',
    ],
    test: [
      'Feature: JWT authentication. Test successful login, invalid password, expired token, missing token, role authorization.',
      'Bug: pagination returns duplicate items. Suggest regression tests and Maven commands.',
    ],
    debugger: [
      'Error: java.lang.NullPointerException at UserService.java:42. It occurs after user lookup. Help triage.',
      'Build error: cannot find symbol method getUserId() in UserDto. Analyze likely causes and steps.',
    ],
    reviewer: [
      'Review this change: Controller accepts userId from request body and returns the account profile without checking ownership.',
      'Review diff/context: added SQL migration, modified login permissions, but no tests were added.',
    ],
  };

  const exampleList = (examples as Record<string, string[]>)[a.slug] || [];

  const AgentIcon = ({ code }: { code: string }) =>
    code === 'codebase' ? (
      <Code2 size={20} />
    ) : code === 'planner' ? (
      <BrainCircuit size={20} />
    ) : code === 'developer' ? (
      <Sparkles size={20} />
    ) : code === 'test' ? (
      <ClipboardCheck size={20} />
    ) : code === 'debugger' ? (
      <Bug size={20} />
    ) : (
      <Eye size={20} />
    );

  const descriptionBySlug: Record<string, string> = {
    codebase: 'Map architecture and understand the files and dependencies supplied as context.',
    planner: 'Convert an engineering issue into an ordered, reviewable implementation plan.',
    developer: 'Draft an implementation approach and sample code without claiming files were changed.',
    test: 'Build a test matrix and commands. Clearly separate proposed tests from executed tests.',
    debugger: 'Analyze stack traces and symptoms, rank likely causes, and give reproducible diagnosis steps.',
    reviewer: 'Review supplied code or change context for risks and actionable findings.',
  };

  return (
    <main className="agent-page">


      <div className="agent-title-row">
        <div className="agent-title-icon">
          <AgentIcon code={a.slug} />
        </div>

        <div>
          <span className="eyebrow">
            SPECIALIST WORKSPACE / {a.slug.toUpperCase()}
          </span>
          <h1>{a.name}</h1>
        </div>
      </div>

      <p className="agent-intro">
        {descriptionBySlug[a.slug] || a.description}
      </p>

      <div className="agent-status-row">
        <span
          className={
            'agent-ai-status ' +
            (aiStatus?.available ? 'is-online' : 'is-offline')
          }
        >
          {aiStatus?.available
            ? '● AI provider configured'
            : '○ AI provider not configured'}
        </span>

        <span>
          {aiStatus
            ? `${aiStatus.provider} · ${aiStatus.model}`
            : 'Provider status unavailable'}
        </span>

        <span className="agent-safe-note">
          AI output is a proposal — no repository is modified
        </span>
      </div>

      <div className="agent-workbench agent-workbench-enhanced">
        <section className="workspace-panel agent-input-panel">
          <div className="agent-panel-heading">

            <div>
              <h3>Context &amp; instructions</h3>
              <p>Provide relevant context for this specialist.</p>
            </div>
          </div>

          <div className="agent-example-pills">
            {exampleList.map((ex, i) => (
              <button key={i} onClick={() => setInput(ex)}>
                Use example {i + 1}
              </button>
            ))}
          </div>

          {(a.slug === 'codebase' || a.slug === 'planner') && (
            <div className="agent-import-row">
              <input
                aria-label="GitHub source URL"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder={
                  a.slug === 'codebase'
                    ? 'Public GitHub repository URL'
                    : 'Public GitHub issue URL'
                }
              />

              <button
                className="dev-secondary"
                disabled={!sourceUrl.trim() || importBusy}
                onClick={importContext}
              >
                {importBusy
                  ? 'Importing…'
                  : a.slug === 'codebase'
                    ? 'Import repository context'
                    : 'Import issue'}
              </button>
            </div>
          )}

          <textarea aria-label="Agent context and instructions" value={input} onChange={(e) => setInput(e.target.value)} placeholder={a.hint} />

          <div className="agent-input-footer">
            <small>
              {input.length.toLocaleString()} characters · Do not include real
              secrets
            </small>

            <button
              className="button-primary"
              disabled={!input.trim() || busy}
              onClick={submit}
            >
              {busy ? 'Analyzing…' : 'Run ' + a.name}
              <ArrowRight size={16} />
            </button>
          </div>

          {error && (
            <p className="agent-error" role="alert">
              {error}
            </p>
          )}

          <div className="agent-guardrail">
            <ShieldCheck size={17} />
            <span>
              Human approval required. This workspace does not clone, write,
              execute or push code.
            </span>
          </div>
        </section>

        <section className="workspace-panel agent-result-panel">
          <div className="agent-panel-heading">

            <div>
              <h3>Analysis output</h3>
              <p>Structured results and actionable recommendations.</p>
            </div>
          </div>

          {out ? (
            <>
              <div
                className={
                  'agent-result-mode ' +
                  (mode === 'AI_GENERATED' || mode === 'LOCAL_AI'
                    ? 'mode-ai'
                    : 'mode-fallback')
                }
              >
                {mode === 'AI_GENERATED' || mode === 'LOCAL_AI'
                  ? '✦ AI-generated response'
                  : '◇ Rule-based fallback · AI provider unavailable'}
              </div>

              <pre className="agent-output">{out}</pre>
            </>
          ) : (
            <div className="agent-empty-result">
              <div className="agent-empty-orbit">
                <AgentIcon code={a.slug} />
              </div>
              <strong>Your result will appear here</strong>
              <p>Enter context, then run this specialist agent.</p>
            </div>
          )}
        </section>
      </div>

      <section className="workspace-panel agent-history-panel">
        <div className="agent-panel-heading">

          <div>
            <h3>Saved execution history</h3>
            <p>{history.length} saved runs · stored in the local database</p>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="agent-history-empty">No runs saved yet.</p>
        ) : (
          history.map((h) => (
            <button
              className="dev-history agent-history-item"
              key={h.id}
              onClick={() => {
                setInput(h.input);
                setOut(h.output);
                setMode(h.mode || 'RULE_BASED_FALLBACK');
              }}
            >
              <span>
                <b>Run #{h.id}</b>
                <small>{new Date(h.createdAt).toLocaleString()}</small>
              </span>

              <span className="agent-history-mode">
                {h.mode === 'AI_GENERATED' || h.mode === 'LOCAL_AI'
                  ? 'AI GENERATED'
                  : 'FALLBACK'}
              </span>

              <span className="agent-history-preview">
                {h.input.slice(0, 120)}
                {h.input.length > 120 ? '…' : ''}
              </span>
            </button>
          ))
        )}
      </section>

      <div className="agent-nav">
        {agentInfo.map((x) => (
          <Link
            key={x.slug}
            className={x.slug === a.slug ? 'active-agent' : ''}
            to={'/agents/' + x.slug}
          >
            {x.name} ↗
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
    <SiteHeader />
    <Routes key={pathname}>
      <Route path="/" element={<Landing />} />

      <Route path="/agents/:slug" element={<AgentPage />} />

      <Route
        path="/tools/secrets"
        element={<SecretShield />}
      />

      <Route
        path="/tools/risk"
        element={<ChangeImpactRadar />}
      />

      <Route
        path="/dashboard"
        element={<Workspace title="Engineering workspace" />}
      />

      {features.map((f) => (
        <Route
          key={f.path}
          path={f.path}
          element={<Workspace title={f.title} />}
        />
      ))}

      <Route
        path="*"
        element={<Workspace title="Page not found" />}
      />
    </Routes>
    </>
  );
}