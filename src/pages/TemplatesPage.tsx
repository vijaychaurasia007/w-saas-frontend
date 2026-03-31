import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Plus, RefreshCw, Trash2, FileText, X, CheckCircle, Clock, XCircle, MinusCircle } from 'lucide-react';

interface Template {
  _id: string;
  name: string;
  language: string;
  category: string;
  status: string;
  components: any[];
  metaTemplateId?: string;
  rejectionReason?: string;
  submittedAt: string;
}

const STATUS_CONFIG: Record<string, { label: string; cls: string; icon: any }> = {
  APPROVED: { label: 'Approved', cls: 'badge-green', icon: CheckCircle },
  PENDING: { label: 'Pending Review', cls: 'badge-yellow', icon: Clock },
  REJECTED: { label: 'Rejected', cls: 'badge-red', icon: XCircle },
  DISABLED: { label: 'Disabled', cls: 'badge-gray', icon: MinusCircle },
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', language: 'en_US', category: 'UTILITY',
    bodyText: '', headerText: '', footerText: ''
  });

  const load = () => api.get('/templates').then(r => { setTemplates(r.data.templates); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data } = await api.post('/templates/sync');
      toast.success(`Synced ${data.synced} templates from Meta`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Sync failed — check Meta config');
    } finally { setSyncing(false); }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.bodyText) return toast.error('Name and body text required');
    setSaving(true);
    try {
      const components: any[] = [{ type: 'BODY', text: form.bodyText }];
      if (form.headerText) components.unshift({ type: 'HEADER', format: 'TEXT', text: form.headerText });
      if (form.footerText) components.push({ type: 'FOOTER', text: form.footerText });

      const { data } = await api.post('/templates', {
        name: form.name.toLowerCase().replace(/\s+/g, '_'),
        language: form.language,
        category: form.category,
        components
      });
      setTemplates(ts => [data.template, ...ts]);
      if (data.metaError) toast.error(`Meta error: ${data.metaError}. Template saved locally.`);
      else toast.success('Template submitted to Meta for approval');
      setShowModal(false);
      setForm({ name: '', language: 'en_US', category: 'UTILITY', bodyText: '', headerText: '', footerText: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    await api.delete(`/templates/${id}`);
    setTemplates(ts => ts.filter(t => t._id !== id));
    toast.success('Template deleted');
  };

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Templates</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>Register and manage WhatsApp message templates</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-secondary" onClick={handleSync} disabled={syncing}>
            <RefreshCw size={15} style={{ animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
            {syncing ? 'Syncing...' : 'Sync from Meta'}
          </button>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Template
          </button>
        </div>
      </div>

      {/* hello_world built-in */}
      <div className="card" style={{ padding: '18px 22px', borderColor: 'rgba(37,211,102,0.3)', background: 'rgba(37,211,102,0.03)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{ fontWeight: 700, fontSize: 15, fontFamily: 'monospace', color: 'var(--text)' }}>hello_world</span>
          <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><CheckCircle size={10} /> Approved</span>
          <span className="badge badge-gray">UTILITY</span>
          <span className="badge badge-gray">en_US</span>
          <span className="badge badge-blue">Built-in default</span>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Welcome and congratulations!! This message demonstrates your ability to send a WhatsApp message notification from the Cloud API, hosted by Meta. Thank you for taking the time to test with us.
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 6 }}>
          Pre-approved by Meta • Always available • Used as default in all template sends
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading...</div>
      ) : !templates.length ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <FileText size={40} style={{ color: 'var(--text-faint)', marginBottom: 12 }} />
          <p style={{ color: 'var(--text-muted)', margin: '0 0 16px' }}>No templates yet. Create your first template to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {templates.map(t => {
            const s = STATUS_CONFIG[t.status] || { label: t.status, cls: 'badge-gray', icon: Clock };
            const SIcon = s.icon;
            const body = t.components.find((c: any) => c.type === 'BODY');
            const header = t.components.find((c: any) => c.type === 'HEADER');
            return (
              <div key={t._id} className="card" style={{ padding: '20px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 15, fontFamily: 'monospace', color: 'var(--text)' }}>{t.name}</span>
                      <span className={`badge ${s.cls}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <SIcon size={10} /> {s.label}
                      </span>
                      <span className="badge badge-gray">{t.category}</span>
                      <span className="badge badge-gray">{t.language}</span>
                    </div>
                    {header && <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{header.text}</div>}
                    {body && <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{body.text}</div>}
                    {t.rejectionReason && (
                      <div style={{ marginTop: 8, fontSize: 12, color: '#f87171', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, padding: '6px 10px' }}>
                        Reason: {t.rejectionReason}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 8 }}>
                      Submitted {new Date(t.submittedAt).toLocaleDateString('en-IN')}
                      {t.metaTemplateId && ` • Meta ID: ${t.metaTemplateId}`}
                    </div>
                  </div>
                  <button onClick={() => handleDelete(t._id)} className="btn-danger" style={{ padding: '7px', flexShrink: 0 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card fade-in" style={{ width: '100%', maxWidth: 560, padding: '28px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Register Template</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>TEMPLATE NAME</span>
                <input className="input" placeholder="welcome_message (only letters, numbers, underscores)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Spaces will be converted to underscores automatically</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>CATEGORY</span>
                  <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    <option value="UTILITY">Utility</option>
                    <option value="MARKETING">Marketing</option>
                    <option value="AUTHENTICATION">Authentication</option>
                  </select>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>LANGUAGE</span>
                  <select className="input" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                    <option value="en_US">English (US)</option>
                    <option value="en_GB">English (GB)</option>
                    <option value="hi">Hindi</option>
                    <option value="mr">Marathi</option>
                    <option value="gu">Gujarati</option>
                    <option value="ta">Tamil</option>
                    <option value="te">Telugu</option>
                    <option value="kn">Kannada</option>
                    <option value="bn">Bengali</option>
                    <option value="pa">Punjabi</option>
                  </select>
                </label>
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>HEADER TEXT (optional)</span>
                <input className="input" placeholder="Optional header text" value={form.headerText} onChange={e => setForm(f => ({ ...f, headerText: e.target.value }))} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>BODY TEXT *</span>
                <textarea className="input" rows={5} placeholder="Hello {{1}}, your order {{2}} has been confirmed!" value={form.bodyText} onChange={e => setForm(f => ({ ...f, bodyText: e.target.value }))} />
                <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Use {`{{1}}`}, {`{{2}}`} etc. for variable placeholders</span>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>FOOTER TEXT (optional)</span>
                <input className="input" placeholder="Optional footer text" value={form.footerText} onChange={e => setForm(f => ({ ...f, footerText: e.target.value }))} />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? 'Submitting...' : 'Submit to Meta'}</button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
