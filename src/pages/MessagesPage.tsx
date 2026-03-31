import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Send, Users, User, FileText, CheckCircle, XCircle, AlertCircle, UsersRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

type Tab = 'single' | 'group' | 'single-template' | 'group-template';

interface Group { _id: string; name: string; contacts: any[]; }
interface Template { _id: string; name: string; language: string; status: string; }

const HELLO_WORLD_DEFAULT = { name: 'hello_world', language: 'en_US' };

const tabs: { key: Tab; icon: any; label: string }[] = [
  { key: 'single',          icon: User,       label: 'Single Text' },
  { key: 'group',           icon: UsersRound,  label: 'Group Text' },
  { key: 'single-template', icon: FileText,    label: 'Single Template' },
  { key: 'group-template',  icon: Users,       label: 'Group Template' },
];

export default function MessagesPage() {
  const { user } = useAuth();
  const [tab, setTab]         = useState<Tab>('single');
  const [groups, setGroups]   = useState<Group[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [sending, setSending] = useState(false);
  const [result, setResult]   = useState<any>(null);

  // Single text
  const [singleForm, setSingleForm] = useState({ to: '', message: '' });
  // Group text
  const [groupForm, setGroupForm]   = useState({ groupId: '', message: '' });
  // Single template
  const [stplForm, setStplForm]     = useState({ to: '918004484739', templateName: 'hello_world', language: 'en_US' });
  // Group template
  const [gtplForm, setGtplForm]     = useState({ groupId: '', templateName: 'hello_world', language: 'en_US' });

  useEffect(() => {
    api.get('/groups').then(r => setGroups(r.data.groups));
    api.get('/templates').then(r => {
      const approved = r.data.templates.filter((t: Template) => t.status === 'APPROVED');
      setTemplates(approved);
    });
  }, []);

  const isConfigured = !!(user?.meta?.accessToken && user?.meta?.phoneNumberId);

  const sendSingle = async () => {
    if (!singleForm.to || !singleForm.message) return toast.error('Phone and message required');
    setSending(true); setResult(null);
    try {
      const { data } = await api.post('/messages/single', singleForm);
      setResult(data);
      data.success ? toast.success('Message sent!') : toast.error(data.result?.error?.message || 'Failed');
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSending(false); }
  };

  const sendGroup = async () => {
    if (!groupForm.groupId || !groupForm.message) return toast.error('Group and message required');
    setSending(true); setResult(null);
    try {
      const { data } = await api.post('/messages/group', groupForm);
      setResult(data);
      toast.success(`Sent to ${data.total - data.failed}/${data.total} contacts`);
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSending(false); }
  };

  const sendSingleTemplate = async () => {
    if (!stplForm.to) return toast.error('Phone number required');
    setSending(true); setResult(null);
    try {
      const { data } = await api.post('/messages/template', {
        to: stplForm.to,
        templateName: stplForm.templateName || 'hello_world',
        language: stplForm.language || 'en_US'
      });
      setResult(data);
      data.success ? toast.success('Template sent!') : toast.error(data.result?.error?.message || 'Failed');
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSending(false); }
  };

  const sendGroupTemplate = async () => {
    if (!gtplForm.groupId) return toast.error('Please select a group');
    setSending(true); setResult(null);
    try {
      const { data } = await api.post('/messages/group-template', {
        groupId: gtplForm.groupId,
        templateName: gtplForm.templateName || 'hello_world',
        language: gtplForm.language || 'en_US'
      });
      setResult(data);
      toast.success(`Template sent to ${data.total - data.failed}/${data.total} contacts`);
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSending(false); }
  };

  const handleSend = () => {
    if (tab === 'single') sendSingle();
    else if (tab === 'group') sendGroup();
    else if (tab === 'single-template') sendSingleTemplate();
    else sendGroupTemplate();
  };

  // Auto-fill template selector
  const allTemplateOptions = [
    { name: 'hello_world', language: 'en_US', label: 'hello_world (default — always approved)' },
    ...templates.map(t => ({ name: t.name, language: t.language, label: `${t.name} (${t.language})` }))
  ];

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 720 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Send Messages</h1>
        <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>
          Send WhatsApp messages — text or template, to a single number or a group
        </p>
      </div>

      {!isConfigured && (
        <Link to="/settings" style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)',
          borderRadius: 12, padding: '14px 18px', textDecoration: 'none'
        }}>
          <AlertCircle size={18} color="#eab308" />
          <span style={{ color: '#eab308', fontSize: 14 }}>Configure Meta credentials in Settings before sending messages</span>
        </Link>
      )}

      {/* Tab switcher */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 4, gap: 4 }}>
        {tabs.map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => { setTab(key); setResult(null); }} style={{
            padding: '10px 8px', borderRadius: 9, border: 'none', cursor: 'pointer',
            background: tab === key ? 'var(--surface-2)' : 'transparent',
            color: tab === key ? 'var(--green)' : 'var(--text-muted)',
            fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            transition: 'all 0.2s',
            boxShadow: tab === key ? '0 1px 4px rgba(0,0,0,0.3)' : 'none'
          }}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Form card */}
      <div className="card" style={{ padding: '28px' }}>

        {/* ── Single Text ── */}
        {tab === 'single' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Send Text to a Single Number</h2>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>PHONE NUMBER</span>
              <input className="input" placeholder="918004484739 or +919876543210" value={singleForm.to}
                onChange={e => setSingleForm(f => ({ ...f, to: e.target.value }))} />
              <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Include country code without + (e.g. 918004484739)</span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>MESSAGE</span>
              <textarea className="input" rows={5} placeholder="Type your message here..." value={singleForm.message}
                onChange={e => setSingleForm(f => ({ ...f, message: e.target.value }))} />
              <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{singleForm.message.length} characters</span>
            </label>
          </div>
        )}

        {/* ── Group Text ── */}
        {tab === 'group' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Send Text to a Group</h2>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>SELECT GROUP</span>
              <select className="input" value={groupForm.groupId} onChange={e => setGroupForm(f => ({ ...f, groupId: e.target.value }))}>
                <option value="">— Choose a group —</option>
                {groups.map(g => <option key={g._id} value={g._id}>{g.name} ({g.contacts.length} contacts)</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>MESSAGE</span>
              <textarea className="input" rows={5} placeholder="Type your message..." value={groupForm.message}
                onChange={e => setGroupForm(f => ({ ...f, message: e.target.value }))} />
            </label>
            {groupForm.groupId && (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', background: 'var(--surface-2)', borderRadius: 8, padding: '8px 12px' }}>
                Message will be sent individually to {groups.find(g => g._id === groupForm.groupId)?.contacts.length || 0} contacts.
              </div>
            )}
          </div>
        )}

        {/* ── Single Template ── */}
        {tab === 'single-template' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Send Template to a Single Number</h2>

            {/* hello_world quick-fill info */}
            <div style={{ background: 'rgba(37,211,102,0.06)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', marginBottom: 4 }}>DEFAULT: hello_world template</div>
              <div className="code-block" style={{ fontSize: 12 }}>{`{ "messaging_product": "whatsapp", "to": "${stplForm.to}", "type": "template", "template": { "name": "hello_world", "language": { "code": "en_US" } } }`}</div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>PHONE NUMBER</span>
              <input className="input" placeholder="918004484739" value={stplForm.to}
                onChange={e => setStplForm(f => ({ ...f, to: e.target.value }))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>TEMPLATE NAME</span>
              <select className="input" value={stplForm.templateName}
                onChange={e => {
                  const tpl = allTemplateOptions.find(t => t.name === e.target.value);
                  setStplForm(f => ({ ...f, templateName: e.target.value, language: tpl?.language || 'en_US' }));
                }}>
                {allTemplateOptions.map(t => <option key={t.name} value={t.name}>{t.label}</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>LANGUAGE CODE</span>
              <input className="input" value={stplForm.language}
                onChange={e => setStplForm(f => ({ ...f, language: e.target.value }))} />
            </label>
          </div>
        )}

        {/* ── Group Template ── */}
        {tab === 'group-template' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Send Template to a Group</h2>

            {/* hello_world quick info */}
            <div style={{ background: 'rgba(37,211,102,0.06)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', marginBottom: 4 }}>DEFAULT: hello_world template</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Sends the <code style={{ color: 'var(--green)' }}>hello_world</code> template (always approved by Meta) to every contact in the selected group individually.
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>SELECT GROUP</span>
              <select className="input" value={gtplForm.groupId} onChange={e => setGtplForm(f => ({ ...f, groupId: e.target.value }))}>
                <option value="">— Choose a group —</option>
                {groups.map(g => <option key={g._id} value={g._id}>{g.name} ({g.contacts.length} contacts)</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>TEMPLATE NAME</span>
              <select className="input" value={gtplForm.templateName}
                onChange={e => {
                  const tpl = allTemplateOptions.find(t => t.name === e.target.value);
                  setGtplForm(f => ({ ...f, templateName: e.target.value, language: tpl?.language || 'en_US' }));
                }}>
                {allTemplateOptions.map(t => <option key={t.name} value={t.name}>{t.label}</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>LANGUAGE CODE</span>
              <input className="input" value={gtplForm.language}
                onChange={e => setGtplForm(f => ({ ...f, language: e.target.value }))} />
            </label>
            {gtplForm.groupId && (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', background: 'var(--surface-2)', borderRadius: 8, padding: '8px 12px' }}>
                Template <strong style={{ color: 'var(--text)' }}>{gtplForm.templateName}</strong> will be sent to{' '}
                <strong style={{ color: 'var(--text)' }}>{groups.find(g => g._id === gtplForm.groupId)?.contacts.length || 0}</strong> contacts.
              </div>
            )}
          </div>
        )}

        {/* Send button */}
        <button className="btn-primary" onClick={handleSend} disabled={sending || !isConfigured}
          style={{ marginTop: 20, alignSelf: 'flex-start', display: 'flex' }}>
          <Send size={15} />
          {sending ? 'Sending...' : tab === 'group' || tab === 'group-template' ? 'Send to Group' : 'Send Message'}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="card fade-in" style={{ padding: '20px 24px', borderColor: result.success ? 'rgba(37,211,102,0.3)' : 'rgba(239,68,68,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: result.results ? 12 : 0 }}>
            {result.success
              ? <CheckCircle size={18} color="var(--green)" />
              : <XCircle size={18} color="#f87171" />}
            <span style={{ fontWeight: 600, color: result.success ? 'var(--green)' : '#f87171' }}>
              {result.success ? 'Sent Successfully' : 'Send Failed'}
            </span>
          </div>
          {result.total !== undefined && (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              ✅ {result.total - result.failed} sent &nbsp;|&nbsp; ❌ {result.failed} failed &nbsp;|&nbsp; Total: {result.total}
            </div>
          )}
          {result.results && (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 200, overflow: 'auto' }}>
              {result.results.map((r: any, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                  {r.success ? <CheckCircle size={12} color="var(--green)" /> : <XCircle size={12} color="#f87171" />}
                  {r.contact} — {r.phone}
                  {!r.success && <span style={{ color: '#f87171' }}>({r.result?.error?.message})</span>}
                </div>
              ))}
            </div>
          )}
          {result.result?.error && (
            <div style={{ fontSize: 13, color: '#f87171', marginTop: 4 }}>{result.result.error.message}</div>
          )}
        </div>
      )}
    </div>
  );
}
