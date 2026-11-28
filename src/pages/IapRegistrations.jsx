import { useEffect, useState, useCallback, Fragment } from 'react';
import { api } from '../api';

// Registrations from the Indigo Art Project (IAP) site. Read-only: the rows are
// written by the public IAP form, not by CCP.

const PAGE_SIZE = 50;

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
      })
    : '—';

const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// The applicant types these links, so only http(s) ones become clickable —
// anything else (javascript:, data:) is shown as plain text.
const isHttpUrl = (value) => /^https?:\/\//i.test(value || '');

function LinkCell({ href, label }) {
  if (!href) return <span className="text-slate-600">—</span>;
  if (!isHttpUrl(href)) return <span className="text-slate-400 break-all">{href}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="text-pink-300 hover:text-pink-200 underline underline-offset-2"
    >
      {label}
    </a>
  );
}

const artAreas = (r) =>
  (r.art_areas || [])
    .map((a) => (a === 'Other' && r.art_area_other ? `Other: ${r.art_area_other}` : a))
    .join(', ');

export default function IapRegistrations() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api.getIapRegistrations(page, search)
      .then((data) => {
        setRows(data.registrations ?? []);
        setTotal(data.total ?? 0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(load, [load]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
    setOpenId(null);
  };

  const runExport = async () => {
    setDownloading(true);
    try {
      const blob = await api.exportIapRegistrations(search);
      triggerDownload(blob, `iap-registrations_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (err) {
      alert('Export failed: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-pink-500/[0.06] border border-pink-500/20 rounded-2xl px-5 py-3">
        <p className="text-xs text-pink-200/90">
          Registrations from the <span className="font-semibold">Indigo Art Project</span> form. Click a row for the
          portfolio and the College ID / Aadhaar Drive links. Export CSV downloads whatever the current search matches.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111118] border border-white/[0.07] rounded-2xl px-5 py-4">
          <p className="text-xs text-slate-500 mb-1">{search ? 'Matching registrations' : 'Total registrations'}</p>
          <p className="text-2xl font-bold text-pink-300">{loading && !rows.length ? '—' : total}</p>
        </div>
      </div>

      <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[240px]">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, email, WhatsApp, college…"
            className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500/40"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-pink-600/20 border border-pink-500/30 text-pink-300 text-sm font-medium hover:bg-pink-600/30 transition-colors"
          >
            Search
          </button>
        </form>

        <button
          onClick={runExport}
          disabled={downloading}
          title="CSV of the rows matching the current search"
          className="px-4 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-sm font-medium hover:bg-emerald-600/30 transition-colors disabled:opacity-50"
        >
          {downloading ? 'Preparing…' : 'Export CSV'}
        </button>

        {search && (
          <button
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setPage(1);
            }}
            className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 text-sm font-medium hover:bg-white/[0.08] transition-colors"
          >
            Clear search
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-4 text-sm text-red-300">{error}</div>
      )}

      {loading ? (
        <p className="text-slate-500 text-sm">Loading registrations…</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500 text-sm">No registrations found.</p>
      ) : (
        <>
          <p className="text-xs text-slate-500">
            Showing {rows.length} of {total} · click a row for links and details
          </p>

          <div className="bg-[#111118] border border-white/[0.07] rounded-2xl overflow-x-auto">
            <table className="w-full text-sm min-w-[1000px]">
              <thead>
                <tr className="border-b border-white/[0.07] text-left">
                  {['Name', 'Contact', 'College', 'Course · Year', 'Art area(s)', 'Portfolio', 'Registered'].map((h) => (
                    <th key={h} className="px-4 py-3 text-[10px] uppercase tracking-wider text-slate-500 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const open = openId === r._id;
                  return (
                    <Fragment key={r._id}>
                      <tr
                        onClick={() => setOpenId(open ? null : r._id)}
                        className={`border-b border-white/[0.04] cursor-pointer transition-colors align-top ${
                          open ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="px-4 py-3 text-slate-200 font-medium">{r.name || '—'}</td>
                        <td className="px-4 py-3">
                          <p className="text-xs text-slate-300 whitespace-nowrap">{r.whatsapp || '—'}</p>
                          <p className="text-xs text-slate-500 break-all">{r.email || '—'}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          <p>{r.college || '—'}</p>
                          {r.college_location && <p className="text-slate-600">{r.college_location}</p>}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          <p>{r.course || '—'}</p>
                          {r.year_of_study && <p className="text-slate-600">{r.year_of_study}</p>}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">{artAreas(r) || '—'}</td>
                        <td className="px-4 py-3 text-xs"><LinkCell href={r.portfolio_link} label="Open portfolio" /></td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{formatDate(r.createdAt)}</td>
                      </tr>
                      {open && (
                        <tr className="border-b border-white/[0.04] bg-white/[0.03]">
                          <td colSpan={7} className="px-6 pb-4 pt-1">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                              <div>
                                <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">College ID (Drive)</p>
                                <LinkCell href={r.college_id_link} label="Open College ID" />
                              </div>
                              <div>
                                <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Aadhaar card (Drive)</p>
                                <LinkCell href={r.aadhaar_link} label="Open Aadhaar card" />
                              </div>
                              <div>
                                <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Portfolio / Behance</p>
                                <LinkCell href={r.portfolio_link} label={r.portfolio_link} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
