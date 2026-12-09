import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Threads from './pages/Threads';
import Tasks from './pages/Tasks';
import TaskSubmissions from './pages/TaskSubmissions';
import PrApprovals from './pages/PrApprovals';
import MulticityRegistrations from './pages/MulticityRegistrations';
import CompiPortalRegistrations from './pages/CompiPortalRegistrations';
import PrPortalRegistrations from './pages/PrPortalRegistrations';
import AccoRegistrations from './pages/AccoRegistrations';
import ClApplications from './pages/ClApplications';
import AadhaarVerification from './pages/AadhaarVerification';
import InfluencerRegistrations from './pages/InfluencerRegistrations';
import PronitesRegistrations from './pages/PronitesRegistrations';
import AddPoints from './pages/AddPoints';
import IapRegistrations from './pages/IapRegistrations';
import Sidebar from './components/Sidebar';
import { api } from './api';

// Which pages each role may open. This mirrors the role checks in the
// backend's admin.routes.js — it is not the security boundary. A coordinator
// who forces `activePage` to 'users' gets an empty table and a 403 from every
// request behind it; the server is what actually refuses.
//
// Note that admin does NOT include 'multicity', and compi includes nothing
// else. The two are separate teams and neither is authorised over the other's
// data; the backend enforces it in both directions.
//
// 'pr-portal' sits on the CCP side: superadmin (OCS) and admin (Hospi) only.
// coordinator and compi are left off it, and the backend refuses them too.
// 'acco' (accommodation registrations, hospitality's sheet) follows the same rule,
// and so does 'cl' (Contingent Leader applications from the /cl portal).
const PAGES_BY_ROLE = {
  superadmin: ['dashboard', 'users', 'threads', 'tasks', 'submissions', 'pr', 'pr-portal', 'acco', 'cl', 'aadhaar', 'influencer', 'multicity', 'compi-portal', 'pronites', 'points', 'iap'],
  admin: ['dashboard', 'users', 'threads', 'tasks', 'submissions', 'pr', 'pr-portal', 'acco', 'cl', 'aadhaar', 'influencer', 'iap'],
  coordinator: ['submissions'],
  // compi and informal open the SAME page. They are not the same data: the
  // backend scopes every multicity query by role, so compi gets everything
  // except the informal competitions and informal gets only those. The
  // page cannot tell the difference, and does not need to.
  //
  // 'compi-portal' (registrations from the /competitions page) is compi,
  // informal and superadmin only; admin is left off and the backend refuses it.
  // Same split as multicity: informal sees only Hysteria, She's Got The
  // Look, Mr & Ms Indigo, Cosplay and MI Got Talent there, compi sees everything else.
  //
  // The first entry is the landing page after sign-in (see applySession), so
  // the compi-portal page leads and multicity is one tap away in the sidebar.
  compi: ['compi-portal', 'multicity'],
  // The coordinators' admin: the Aadhaar verification page and nothing else.
  coordadmin: ['aadhaar'],
  informal: ['compi-portal', 'multicity'],
  // The media team: the MI Creator registrations and nothing else.
  media: ['influencer'],
  // The Vogue team: the compi-portal page only, and the backend scopes every
  // request on it down to Vogue's own rows (see genreScopeForRole in
  // admin_genre.controller.js) — not even the multicity side.
  vogue: ['compi-portal'],
  // The Pronites team: Livewire + Soulstrings registrations and nothing else.
  pronites: ['pronites'],
  // The points team: adding points by MI number, plus adding and deleting
  // tasks (editing existing tasks stays admin-only) — no registrations,
  // counts or exports.
  points: ['points', 'tasks'],
  // The Indigo Art Project team: the IAP registrations and nothing else.
  iap: ['iap'],
};

const PAGE_TITLES = {
  dashboard:   '📊 Dashboard',
  users:       '👥 Registrations',
  tasks:       '✅ Tasks',
  submissions: '📥 Task Submissions',
  pr:          '⭐ PR Approvals',
  'pr-portal': '🎤 PR Portal Registrations',
  acco:        '🏨 Accommodation Registrations',
  cl:          '🧭 Contingent Leader Applications',
  aadhaar:     '🪪 Aadhaar Verification',
  influencer:  '🎬 MI Creator Registrations',
  threads:     '💬 Thread Moderation',
  multicity:   '📍 Multicity Registrations',
  'compi-portal': '🏆 Competitions Portal Registrations',
  pronites:    '🎸 Livewire + Soulstrings Registrations',
  points:      '➕ Add Points',
  iap:         '🎨 IAP Registrations',
};

const ROLE_LABELS = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  coordinator: 'Coordinator',
  compi: 'Multicity Compi',
  informal: 'Informals',
  coordadmin: 'Coordinators Admin',
  media: 'Media',
  vogue: 'Vogue',
  pronites: 'Pronites',
  points: 'Points',
  iap: 'IAP',
};

export default function App() {
  const [authed, setAuthed]         = useState(false);
  const [adminUser, setAdminUser]   = useState('');
  const [role, setRole]             = useState('admin');
  const [activePage, setActivePage] = useState('dashboard');
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingSubmissionsCount, setPendingSubmissionsCount] = useState(0);
  const [pendingPrCount, setPendingPrCount] = useState(0);
  const [checking, setChecking]     = useState(true);

  const allowedPages = PAGES_BY_ROLE[role] ?? PAGES_BY_ROLE.coordinator;
  // Derived from the page list rather than `role === 'admin'`, so superadmin —
  // which is allowed these pages without being "admin" — fetches their badges
  // too instead of silently showing zero.
  const canSeeThreads = allowedPages.includes('threads');

  const applySession = (nextRole, username) => {
    setRole(nextRole);
    setAdminUser(username);
    setAuthed(true);
    setActivePage((PAGES_BY_ROLE[nextRole] ?? PAGES_BY_ROLE.coordinator)[0]);
  };

  // On mount: revalidate the stored token against /me, which also tells us
  // which role it carries — the token is the source of truth for that, never
  // anything else in localStorage.
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) { setChecking(false); return; }
    api.getMe()
      .then((data) => applySession(data.role, data.username))
      .catch(() => { localStorage.removeItem('admin_token'); })
      .finally(() => setChecking(false));
  }, []);

  // Sidebar badges. Each count is fetched only by roles allowed the page it
  // belongs to — otherwise the request 403s and logs noise on every sign-in.
  // compi reaches none of these, so it fetches none of them.
  const canSeeSubmissions = allowedPages.includes('submissions');

  useEffect(() => {
    if (!authed || !canSeeSubmissions) return;
    api.getTaskSubmissions(1, 'pending')
      .then((data) => setPendingSubmissionsCount(data.totalDocs ?? 0))
      .catch(() => {});
  }, [authed, canSeeSubmissions]);

  useEffect(() => {
    if (!authed || !canSeeThreads) return;
    api.getAllThreads(1, 'pending')
      .then((data) => setPendingCount(data.totalDocs ?? 0))
      .catch(() => {});
    api.getPrCandidates(1, 'pending')
      .then((data) => setPendingPrCount(data.totalDocs ?? 0))
      .catch(() => {});
  }, [authed, canSeeThreads]);

  const handleLogin = (data) => {
    localStorage.setItem('admin_token', data.token);
    applySession(data.role, data.username);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setAuthed(false);
    setAdminUser('');
    setRole('admin');
    setActivePage('dashboard');
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <svg className="animate-spin w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      </div>
    );
  }

  if (!authed) return <Login onLogin={handleLogin} />;

  // A page outside the role's list can only be reached by tampering; fall back
  // to the role's home rather than rendering a panel of failed requests.
  const page = allowedPages.includes(activePage) ? activePage : allowedPages[0];

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">
      {/* Ambient glow */}
      <div className="fixed top-[-10%] left-[20%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none z-0" />

      <Sidebar
        active={page}
        setActive={setActivePage}
        onLogout={handleLogout}
        allowedPages={allowedPages}
        role={role}
        username={adminUser}
        pendingCount={pendingCount}
        pendingSubmissionsCount={pendingSubmissionsCount}
        pendingPrCount={pendingPrCount}
      />

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen relative z-10">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/[0.06] px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-white capitalize">
              {PAGE_TITLES[page] ?? PAGE_TITLES.submissions}
            </h2>
            <p className="text-xs text-slate-500">
              CCP 2026 · Moodi Indigo {ROLE_LABELS[role] ?? ROLE_LABELS.coordinator}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.07] rounded-xl px-3 py-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-400">Live</span>
          </div>
        </div>

        {/* Page content */}
        <div className="px-8 py-8">
          {page === 'dashboard' && <Dashboard />}
          {page === 'users' && <Dashboard />}
          {page === 'tasks' && (
            <Tasks
              canEdit={role === 'admin' || role === 'superadmin'}
              canDelete={role === 'admin' || role === 'superadmin' || role === 'points'}
            />
          )}
          {page === 'submissions' && (
            <TaskSubmissions onPendingCountChange={setPendingSubmissionsCount} />
          )}
          {page === 'pr' && (
            <PrApprovals onPendingCountChange={setPendingPrCount} />
          )}
          {page === 'threads' && (
            <Threads onPendingCountChange={setPendingCount} />
          )}
          {page === 'pr-portal' && <PrPortalRegistrations />}
          {page === 'acco' && <AccoRegistrations />}
          {page === 'cl' && <ClApplications />}
          {page === 'aadhaar' && <AadhaarVerification />}
          {page === 'influencer' && <InfluencerRegistrations />}
          {page === 'multicity' && <MulticityRegistrations />}
          {page === 'compi-portal' && <CompiPortalRegistrations />}
          {page === 'pronites' && <PronitesRegistrations />}
          {page === 'points' && <AddPoints />}
          {page === 'iap' && <IapRegistrations />}
        </div>
      </main>
    </div>
  );
}
