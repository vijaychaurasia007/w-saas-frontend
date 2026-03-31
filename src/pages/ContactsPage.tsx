import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Edit2, User, Phone, X, Check } from 'lucide-react';

interface Contact {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  tags?: string[];
  notes?: string;
}

function Modal({ title, onClose, onSave, saving, children }: any) {
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: 480, padding: '28px 28px', maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
        </div>
        {children}
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button className="btn-primary" onClick={onSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', tags: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/contacts').then(r => { setContacts(r.data.contacts); setLoading(false); });
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', phone: '', email: '', tags: '', notes: '' }); setShowModal(true); };
  const openEdit = (c: Contact) => { setEditing(c); setForm({ name: c.name, phone: c.phone, email: c.email || '', tags: c.tags?.join(', ') || '', notes: c.notes || '' }); setShowModal(true); };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSave = async () => {
    if (!form.name || !form.phone) return toast.error('Name and phone required');
    setSaving(true);
    try {
      const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (editing) {
        const { data } = await api.put(`/contacts/${editing._id}`, payload);
        setContacts(cs => cs.map(c => c._id === editing._id ? data.contact : c));
        toast.success('Contact updated');
      } else {
        const { data } = await api.post('/contacts', payload);
        setContacts(cs => [...cs, data.contact]);
        toast.success('Contact created');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this contact?')) return;
    await api.delete(`/contacts/${id}`);
    setContacts(cs => cs.filter(c => c._id !== id));
    toast.success('Contact deleted');
  };

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Contacts</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>{contacts.length} contacts</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Add Contact</button>
      </div>

      <div style={{ position: 'relative' }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
        <input className="input" style={{ paddingLeft: 36 }} placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading...</div>
      ) : !filtered.length ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <User size={40} style={{ color: 'var(--text-faint)', marginBottom: 12 }} />
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{search ? 'No contacts match your search' : 'No contacts yet. Add your first contact.'}</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px 160px auto', padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
            {['Name', 'Phone', 'Email', ''].map(h => (
              <span key={h} style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
            ))}
          </div>
          {filtered.map(c => (
            <div key={c._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '1fr 160px 160px auto', padding: '14px 20px', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{c.name}</div>
                {c.tags?.length ? (
                  <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                    {c.tags.map(t => <span key={t} className="badge badge-gray" style={{ fontSize: 10 }}>{t}</span>)}
                  </div>
                ) : null}
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.phone}</span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.email || '—'}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => openEdit(c)} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 7, padding: '6px', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(c._id)} className="btn-danger" style={{ padding: '6px', borderRadius: 7 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Contact' : 'Add Contact'} onClose={() => setShowModal(false)} onSave={handleSave} saving={saving}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { key: 'name', label: 'Name *', placeholder: 'John Doe' },
              { key: 'phone', label: 'Phone *', placeholder: '+919876543210' },
              { key: 'email', label: 'Email', placeholder: 'john@example.com' },
              { key: 'tags', label: 'Tags (comma separated)', placeholder: 'customer, vip' },
            ].map(({ key, label, placeholder }) => (
              <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{label.toUpperCase()}</span>
                <input className="input" placeholder={placeholder} value={(form as any)[key]} onChange={set(key)} />
              </label>
            ))}
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>NOTES</span>
              <textarea className="input" placeholder="Optional notes..." value={form.notes} onChange={set('notes')} rows={3} />
            </label>
          </div>
        </Modal>
      )}
    </div>
  );
}
