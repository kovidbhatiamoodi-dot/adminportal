const navItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    id: 'users',
    label: 'Registrations',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: 'threads',
    label: 'Thread Moderation',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    id: 'submissions',
    label: 'Task Submissions',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    // Registrations from the /competitions page. Listed before multicity: it is
    // the compi team's main page and the one they land on after signing in.
    id: 'compi-portal',
    label: 'Compi Portal Regs',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-18h10v5a5 5 0 01-10 0V3zM7 5H4v1a3 3 0 003 3m10-4h3v1a3 3 0 01-3 3" />
      </svg>
    ),
  },
  {
    id: 'multicity',
    label: 'Multicity Regs',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    // Sits one line above "PR Approvals", which is a different queue
    // entirely, so the label has to carry that distinction on its own.
    id: 'pr-portal',
    label: 'PR Portal Regs',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    id: 'acco',
    label: 'Acco Regs',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 21V7a2 2 0 012-2h6a2 2 0 012 2v14M13 11h6a2 2 0 012 2v8M3 21h18M7 9h2m-2 4h2m-2 4h2" />
      </svg>
    ),
  },
  {
    id: 'cl',
    label: 'CL Applications',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.35 6.75 19.1l1-5.8L3.5 9.2l5.9-.9L12 3z" />
      </svg>
    ),
  },
  {
    id: 'aadhaar',
    label: 'Aadhaar Verification',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
      </svg>
    ),
  },
  {
    id: 'influencer',
    label: 'MI Creator Regs',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'pronites',
    label: 'Livewire + Soulstrings',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
      </svg>
    ),
  },
  {
    id: 'iap',
    label: 'IAP Registrations',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'points',
    label: 'Add Points',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6m15 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'brands',
    label: 'CCP Brands',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5a1.99 1.99 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
  },
  {
    id: 'pr',
    label: 'PR Approvals',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
  },
];

// Per-role branding. Was a boolean `isAdmin` when there were two roles; a third
// made every ternary a nested one, so the variants live in a table instead.
// compi gets its own colour deliberately — someone glancing at the screen
// should be able to tell they are in the multicity portal, not CCP's.
const ROLE_BRANDING = {
  superadmin: {
    title: 'MI Super Admin',
    fallbackUser: 'Super Admin',
    access: 'Full access — CCP + multicity',
    logo: 'from-amber-400 to-orange-600 shadow-amber-500/30',
    name: 'text-amber-300',
  },
  admin: {
    title: 'CCP Admin',
    fallbackUser: 'MI Admin',
    access: 'Full access',
    logo: 'from-indigo-500 to-purple-600 shadow-indigo-500/30',
    name: 'text-indigo-300',
  },
  coordinator: {
    title: 'CCP Coordinator',
    fallbackUser: 'Coordinator',
    access: 'Task approvals only',
    logo: 'from-teal-500 to-emerald-600 shadow-teal-500/30',
    name: 'text-teal-300',
  },
  compi: {
    title: 'Multicity Compi',
    fallbackUser: 'Compi',
    access: 'Compi portal + Multicity (compi + informals)',
    logo: 'from-rose-500 to-orange-600 shadow-rose-500/30',
    name: 'text-rose-300',
  },
  coordadmin: {
    title: 'Coordinators Admin',
    fallbackUser: 'Coord Admin',
    access: 'Aadhaar verification only',
    logo: 'from-sky-500 to-cyan-600 shadow-sky-500/30',
    name: 'text-sky-300',
  },
  media: {
    title: 'MI Creator Media',
    fallbackUser: 'Media',
    access: 'MI Creator registrations only',
    logo: 'from-pink-500 to-rose-600 shadow-pink-500/30',
    name: 'text-pink-300',
  },
  // Since 13 Dec 2026 informals and compi are merged: both see compi + informals
  // (everything except Vogue). Kept as its own entry so the login still shows
  // which account is signed in.
  informal: {
    title: 'Multicity Informals',
    fallbackUser: 'Informals',
    access: 'Compi portal + Multicity (compi + informals)',
    logo: 'from-violet-500 to-fuchsia-600 shadow-violet-500/30',
    name: 'text-violet-300',
  },
  // Vogue's own team: one competition's registrations, nothing else — not even
  // the rest of the Competitions portal.
  vogue: {
    title: 'Vogue',
    fallbackUser: 'Horizons',
    access: 'Vogue registrations only',
    logo: 'from-fuchsia-500 to-pink-600 shadow-fuchsia-500/30',
    name: 'text-fuchsia-300',
  },
  // The Pronites team: Livewire + Soulstrings registrations only.
  pronites: {
    title: 'Pronites',
    fallbackUser: 'Pronites',
    access: 'Livewire + Soulstrings only',
    logo: 'from-violet-500 to-indigo-600 shadow-violet-500/30',
    name: 'text-violet-300',
  },
  // The Indigo Art Project team: IAP registrations only.
  iap: {
    title: 'Indigo Art Project',
    fallbackUser: 'IAP',
    access: 'IAP registrations only',
    logo: 'from-pink-500 to-orange-500 shadow-pink-500/30',
    name: 'text-pink-300',
  },
  // The points team: adds points by MI number, nothing else.
  points: {
    title: 'Points',
    fallbackUser: 'Points',
    access: 'Add points only',
    logo: 'from-emerald-500 to-teal-600 shadow-emerald-500/30',
    name: 'text-emerald-300',
  },
};

export default function Sidebar({
  active,
  setActive,
  onLogout,
  allowedPages,
  role = 'admin',
  username,
  pendingCount,
  pendingSubmissionsCount,
  pendingPrCount,
}) {
  // Only the pages this role may open. The backend refuses the rest regardless;
  // hiding them keeps a coordinator from clicking into dead panels.
  const visibleItems = allowedPages
    ? navItems.filter((item) => allowedPages.includes(item.id))
    : navItems;

  const brand = ROLE_BRANDING[role] ?? ROLE_BRANDING.coordinator;

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#111118] border-r border-white/[0.07] flex flex-col z-50">
      {/* Logo */}
      <div className="shrink-0 px-6 py-6 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg ${brand.logo}`}>
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <p className="text-white font-bold text-sm font-[Outfit]">
              {brand.title}
            </p>
            <p className="text-slate-500 text-xs">Portal 2026</p>
          </div>
        </div>
      </div>

      {/* Nav — scrolls on its own when a role has more pages than fit (superadmin) */}
      <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-5 space-y-1">
        {visibleItems.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setActive(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className={isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'}>
                {item.icon}
              </span>
              {item.label}
              {item.id === 'threads' && pendingCount > 0 && (
                <span className="ml-auto bg-amber-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              )}
              {item.id === 'submissions' && pendingSubmissionsCount > 0 && (
                <span className="ml-auto bg-amber-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {pendingSubmissionsCount > 9 ? '9+' : pendingSubmissionsCount}
                </span>
              )}
              {item.id === 'pr' && pendingPrCount > 0 && (
                <span className="ml-auto bg-amber-500 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {pendingPrCount > 9 ? '9+' : pendingPrCount}
                </span>
              )}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-indigo-500 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="shrink-0 px-3 py-5 border-t border-white/[0.07]">
        <div className="bg-white/[0.03] rounded-xl px-4 py-3 mb-3">
          <p className="text-xs text-slate-500 mb-0.5">Signed in as</p>
          <p className={`text-sm font-semibold ${brand.name}`}>
            {username || brand.fallbackUser}
          </p>
          <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-0.5">
            {brand.access}
          </p>
        </div>
        <button
          id="logout-btn"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
