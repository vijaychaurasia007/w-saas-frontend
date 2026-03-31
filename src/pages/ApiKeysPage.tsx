import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Plus, Copy, Trash2, Key, ToggleLeft, ToggleRight, X, AlertTriangle } from 'lucide-react';

interface ApiKey {
  _id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  callCount: number;
  lastUsed?: string;
  createdAt: string;
  permissions: Record<string, boolean>;
}

const ALL_PERMISSIONS = [
  { key: 'sendMessage', label: 'Send Messages' },
  { key: 'sendTemplate', label: 'Send Templates' },
  { key: 'manageContacts', label: 'Manage Contacts' },
  { key: 'manageGroups', label: 'Manage Groups' },
  { key: 'viewAnalytics', label: 'View Analytics' },
  { key: 'manageTemplates', label: 'Manage Templates' },
];

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '' });
  const [permissions, setPermissions] = useState<Record<string, boolean>>({ sendMessage: true, sendTemplate: true });
  const [saving, setSaving] = useState(false);
  const [newKey, setNewKey] = useState<{ rawKey: string; apiKey: ApiKey } | null>(null);

  const load = () => api.get('/api-keys').then(r => { setKeys(r.data.keys); setLoading(false); });
  useEffect(() => { load(); }, []);

  const togglePerm = (p: string) => setPermissions(s => ({ ...s, [p]: !s[p] }));

  const handleCreate = async () => {
    if (!form.name) return toast.error('Name required');
    setSaving(true);
    try {
      const { data } = await api.post('/api-keys', { name: form.name, permissions });
      setKeys(ks => [data.apiKey, ...ks]);
      setNewKey(data);
      setShowCreate(false);
      setForm({ name: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Revoke this API key? This cannot be undone.')) return;
    await api.delete(`/api-keys/${id}`);
    setKeys(ks => ks.filter(k => k._id !== id));
    toast.success('API key revoked');
  };

  const handleToggle = async (key: ApiKey) => {
    const { data } = await api.put(`/api-keys/${key._id}`, { isActive: !key.isActive });
    setKeys(ks => ks.map(k => k._id === key._id ? data.apiKey : k));
    toast.success(data.apiKey.isActive ? 'Key activated' : 'Key deactivated');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>API Keys</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>Manage API keys for programmatic access</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}><Plus size={16} /> Generate Key</button>
      </div>

      {/* API Usage info */}
      <div className="card" style={{ padding: '20px 24px', background: 'rgba(37,211,102,0.04)' }}>
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Key size={15} color="var(--green)" /> Using the API
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Include your API key in requests as a header:</div>
          <div className="code-block">x-api-key: wsa_your_api_key_here</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Available endpoints:</div>
          <div className="code-block" style={{ lineHeight: 1.8 }}>
            POST /api/v1/messages/api/send — Send text message<br/>
            POST /api/v1/messages/api/send-template — Send template message
          </div>
        </div>
      </div>

      {/* Key created banner */}
      {newKey && (
        <div className="card fade-in" style={{ padding: '20px 24px', borderColor: 'rgba(37,211,102,0.4)', background: 'rgba(37,211,102,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontWeight: 700, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} /> Save this key now — it will not be shown again
            </div>
            <button onClick={() => setNewKey(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={16} /></button>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div className="code-block" style={{ flex: 1 }}>{newKey.rawKey}</div>
            <button className="btn-primary" onClick={() => copyToClipboard(newKey.rawKey)} style={{ flexShrink: 0 }}>
              <Copy size={14} /> Copy
            </button>
          </div>
        </div>
      )}

      {/* Keys list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading...</div>
      ) : !keys.length ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Key size={40} style={{ color: 'var(--text-faint)', marginBottom: 12 }} />
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No API keys yet. Generate your first key to enable API access.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {keys.map(k => (
            <div key={k._id} className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: k.isActive ? 'rgba(37,211,102,0.1)' : 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Key size={15} color={k.isActive ? 'var(--green)' : 'var(--text-faint)'} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                      {k.name}
                      <span className={`badge ${k.isActive ? 'badge-green' : 'badge-gray'}`}>{k.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: 3 }}>
                      {k.keyPrefix}••••••••••••••••••••••••••••••••
                    </div>
                    <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Calls: {k.callCount}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>
                        {k.lastUsed ? `Last used: ${new Date(k.lastUsed).toLocaleDateString('en-IN')}` : 'Never used'}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Created: {new Date(k.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                      {ALL_PERMISSIONS.filter(p => k.permissions[p.key]).map(p => (
                        <span key={p.key} className="badge badge-blue" style={{ fontSize: 10 }}>{p.label}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                  <button onClick={() => handleToggle(k)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: k.isActive ? 'var(--green)' : 'var(--text-faint)', display: 'flex' }}>
                    {k.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                  </button>
                  <button onClick={() => handleDelete(k._id)} className="btn-danger" style={{ padding: '7px' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="card fade-in" style={{ width: '100%', maxWidth: 480, padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Generate API Key</h2>
              <button onClick={() => setShowCreate(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>KEY NAME</span>
                <input className="input" placeholder="e.g. Production App, CRM Integration" value={form.name} onChange={e => setForm({ name: e.target.value })} />
              </label>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>PERMISSIONS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {ALL_PERMISSIONS.map(({ key, label }) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: 4, border: '1px solid var(--border)',
                        background: permissions[key] ? 'var(--green)' : 'var(--surface-2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer'
                      }} onClick={() => togglePerm(key)}>
                        {permissions[key] && <span style={{ color: '#000', fontSize: 12, fontWeight: 700 }}>✓</span>}
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--text)' }}>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Generating...' : 'Generate Key'}</button>
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
