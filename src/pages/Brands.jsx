import { useEffect, useRef, useState } from 'react';
import { api, assetUrl } from '../api';

// The "Brands" panel on the CCP home page (my.moodi.org/ccp): pictures, each
// optionally a link. Open to the OCs (superadmin) and the points team; the
// backend enforces the same (brandsGate in admin.routes.js).
//
// CCP only — this is not the Mood Indigo app's announcements.

const MAX_MB = 8;

const inputClass =
  'w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50';
const buttonClass =
  'px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition disabled:opacity-40 disabled:cursor-not-allowed';
const smallButton =
  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition disabled:opacity-40 disabled:cursor-not-allowed';

const checkLink = (value) => {
  const text = value.trim();
  if (!text) return '';
  try {
    const url = new URL(text);
    return url.protocol === 'https:' ? '' : 'The link must start with https://';
  } catch {
    return 'Enter a full link, starting with https://';
  }
};

const checkFile = (file) => {
  if (!file) return 'Choose an image.';
  if (!file.type.startsWith('image/')) return 'That is not an image file.';
  if (file.size > MAX_MB * 1024 * 1024) return `Image is larger than ${MAX_MB} MB.`;
  return '';
};

function Card({ title, subtitle, children }) {
  return (
    <div className="bg-[#111118] border border-white/[0.07] rounded-2xl p-6">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function AddBrand({ onAdded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [link, setLink] = useState('');
  const [order, setOrder] = useState('0');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const linkError = checkLink(link);

  const submit = async (e) => {
    e.preventDefault();
    const problem = checkFile(file) || linkError;
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError('');
    try {
      await api.createBrand({ file, link: link.trim(), order });
      setFile(null);
      setLink('');
      setOrder('0');
      if (fileRef.current) fileRef.current.value = '';
      onAdded();
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card
      title="Add a brand"
      subtitle="Upload the picture and (optionally) where a click on it should go. It shows up on the CCP page within a minute."
    >
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-[1fr_220px]">
        <div className="space-y-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={(e) => { setFile(e.target.files?.[0] || null); setError(''); }}
            className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:text-white hover:file:bg-white/20"
          />
          <input
            className={inputClass}
            placeholder="Link (optional) — https://…"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          {link && linkError && <p className="text-xs text-red-400">{linkError}</p>}
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-400 shrink-0">Order</label>
            <input
              className={`${inputClass} max-w-[120px]`}
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            />
            <span className="text-xs text-slate-500">Lower shows first.</span>
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button type="submit" className={buttonClass} disabled={busy || !file || !!linkError}>
            {busy ? 'Uploading…' : 'Add brand'}
          </button>
        </div>
        <div className="rounded-xl border border-dashed border-white/10 bg-black/20 min-h-[140px] flex items-center justify-center overflow-hidden">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-full object-contain" />
          ) : (
            <span className="text-xs text-slate-600">Preview</span>
          )}
        </div>
      </form>
    </Card>
  );
}

function BrandRow({ brand, onChanged }) {
  const [link, setLink] = useState(brand.link);
  const [order, setOrder] = useState(String(brand.order));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const replaceRef = useRef(null);

  const linkError = checkLink(link);
  const dirty = link.trim() !== brand.link || Number(order) !== brand.order;

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      onChanged();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const save = () => run(() => api.updateBrand(brand._id, { link: link.trim(), order }));
  const toggle = () => run(() => api.updateBrand(brand._id, { active: !brand.active }));
  const remove = () => {
    if (!window.confirm('Delete this brand from the CCP page? This cannot be undone.')) return;
    run(() => api.deleteBrand(brand._id));
  };
  const replace = (file) => {
    const problem = checkFile(file);
    if (problem) { setError(problem); return; }
    run(() => api.updateBrand(brand._id, { file }));
  };

  return (
    <div className={`flex flex-col md:flex-row gap-4 p-4 rounded-xl border ${brand.active ? 'border-white/[0.08] bg-white/[0.02]' : 'border-white/[0.04] bg-black/30 opacity-60'}`}>
      <a href={assetUrl(brand.imageUrl)} target="_blank" rel="noreferrer" className="shrink-0">
        <img
          src={assetUrl(brand.imageUrl)}
          alt=""
          className="w-full md:w-48 max-h-48 object-contain rounded-lg border border-white/10 bg-black/30"
        />
      </a>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${brand.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-500/20 text-slate-400'}`}>
            {brand.active ? 'Live' : 'Hidden'}
          </span>
          <span className="text-[11px] text-slate-500">
            Added {new Date(brand.createdAt).toLocaleString()} {brand.createdBy && `by ${brand.createdBy}`}
          </span>
        </div>
        <input
          className={inputClass}
          placeholder="Link (optional) — https://…"
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
        {link && linkError && <p className="text-xs text-red-400">{linkError}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-slate-400">Order</label>
          <input
            className={`${inputClass} max-w-[100px] py-1.5`}
            type="number"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          />
          <button
            type="button"
            onClick={save}
            disabled={busy || !dirty || !!linkError}
            className={`${smallButton} border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10`}
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => replaceRef.current?.click()}
            disabled={busy}
            className={`${smallButton} border-white/15 text-slate-200 hover:bg-white/5`}
          >
            Replace image
          </button>
          <input
            ref={replaceRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) replace(f); }}
          />
          <button
            type="button"
            onClick={toggle}
            disabled={busy}
            className={`${smallButton} border-amber-500/40 text-amber-300 hover:bg-amber-500/10`}
          >
            {brand.active ? 'Hide' : 'Show'}
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className={`${smallButton} border-red-500/40 text-red-300 hover:bg-red-500/10`}
          >
            Delete
          </button>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    </div>
  );
}

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      setBrands((await api.getBrands()) || []);
    } catch (err) {
      setError(err.message || 'Could not load brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="max-w-4xl space-y-6">
      <AddBrand onAdded={load} />
      <Card
        title={`On the CCP page (${brands.filter((b) => b.active).length} live)`}
        subtitle="Shown top to bottom in this order inside the Brands panel; students scroll through them."
      >
        {loading && <p className="text-sm text-slate-500">Loading…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {!loading && !error && brands.length === 0 && (
          <p className="text-sm text-slate-500">No brands yet. Add the first one above.</p>
        )}
        <div className="space-y-3">
          {brands.map((b) => (
            <BrandRow key={`${b._id}-${b.updatedAt}`} brand={b} onChanged={load} />
          ))}
        </div>
      </Card>
    </div>
  );
}
