import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, UsersRound, X, Check } from 'lucide-react';

interface Contact { _id: string; name: string; phone: string; }
interface Group { _id: string; name: string; description?: string; contacts: Contact[]; }

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Group | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [g, c] = await Promise.all([api.get('/groups'), api.get('/contacts')]);
    setGroups(g.data.groups);
    setContacts(c.data.contacts);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setSelectedContacts([]);
    setShowModal(true);
  };

  const openEdit = (g: Group) => {
    setEditing(g);
    setForm({ name: g.name, description: g.description || '' });
    setSelectedContacts(g.contacts.map(c => c._id));
    setShowModal(true);
  };

  const toggleContact = (id: string) =>
    setSelectedContacts(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const handleSave = async () => {
    if (!form.name) return toast.error('Group name required');
    setSaving(true);
    try {
      const payload = { ...form, contacts: selectedContacts };
      if (editing) {
        const { data } = await api.put(`/groups/${editing._id}`, payload);
        setGroups(gs => gs.map(g => g._id === editing._id ? data.group : g));
        toast.success('Group updated');
      } else {
        const { data } = await api.post('/groups', payload);
        setGroups(gs => [...gs, data.group]);
        toast.success('Group created');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this group?')) return;
    await api.delete(`/groups/${id}`);
    setGroups(gs => gs.filter(g => g._id !== id));
    toast.success('Group deleted');
  };

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Groups</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>{groups.length} groups</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Create Group</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading...</div>
      ) : !groups.length ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <UsersRound size={40} style={{ color: 'var(--text-faint)', marginBottom: 12 }} />
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No groups yet. Create a group to send bulk messages.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {groups.map(g => (
            <div key={g._id} className="card" style={{ padding: '20px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 38, height: 38, background: 'rgba(37,211,102,0.1)', border: '1px solid var(--border)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UsersRound size={17} color="var(--green)" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{g.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.contacts.length} contacts</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => openEdit(g)} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 7, padding: '6px', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => handleDelete(g._id)} className="btn-danger" style={{ padding: '6px', borderRadius: 7 }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              {g.description && <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 12px' }}>{g.description}</p>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {g.contacts.slice(0, 4).map(c => (
                  <span key={c._id} className="badge badge-gray" style={{ fontSize: 10 }}>{c.name}</span>
                ))}
                {g.contacts.length > 4 && <span className="badge badge-gray" style={{ fontSize: 10 }}>+{g.contacts.length - 4} more</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card fade-in" style={{ width: '100%', maxWidth: 520, padding: '28px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{editing ? 'Edit Group' : 'Create Group'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { key: 'name', label: 'Group Name *', placeholder: 'VIP Customers' },
                { key: 'description', label: 'Description', placeholder: 'Optional description' },
              ].map(({ key, label, placeholder }) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{label.toUpperCase()}</span>
                  <input className="input" placeholder={placeholder} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                </label>
              ))}

              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8 }}>SELECT CONTACTS ({selectedContacts.length} selected)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 240, overflow: 'auto', border: '1px solid var(--border)', borderRadius: 10, padding: 8 }}>
                  {contacts.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No contacts yet. Add contacts first.</div>
                  ) : contacts.map(c => (
                    <label key={c._id} style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
                      borderRadius: 8, cursor: 'pointer',
                      background: selectedContacts.includes(c._id) ? 'var(--green-glow)' : 'transparent',
                      border: `1px solid ${selectedContacts.includes(c._id) ? 'var(--border)' : 'transparent'}`,
                      transition: 'all 0.15s'
                    }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: 4, border: '1px solid var(--border)',
                        background: selectedContacts.includes(c._id) ? 'var(--green)' : 'var(--surface-2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}>
                        {selectedContacts.includes(c._id) && <Check size={11} color="#000" />}
                      </div>
                      <input type="checkbox" checked={selectedContacts.includes(c._id)} onChange={() => toggleContact(c._id)} style={{ display: 'none' }} />
                      <span style={{ fontSize: 13, flex: 1 }}>{c.name}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.phone}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Group'}</button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
