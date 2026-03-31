import { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Save, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ accessToken: '', phoneNumberId: '', wabaId: '' });
  const [showToken, setShowToken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (user?.meta) setForm({ accessToken: user.meta.accessToken || '', phoneNumberId: user.meta.phoneNumberId || '', wabaId: user.meta.wabaId || '' });
  }, [user]);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/meta/config', form);
      updateUser({ ...user!, meta: data.meta });
      toast.success('Meta configuration saved!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleVerify = async () => {
    if (!form.accessToken || !form.phoneNumberId) return toast.error('Token and Phone Number ID required');
    setVerifying(true);
    try {
      const { data } = await api.post('/meta/verify', { accessToken: form.accessToken, phoneNumberId: form.phoneNumberId });
      if (data.valid) toast.success('✅ Meta credentials are valid!');
      else toast.error(data.error || 'Invalid credentials');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Verification failed');
    } finally { setVerifying(false); }
  };

  const isConfigured = !!(form.accessToken && form.phoneNumberId && form.wabaId);

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 640 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Settings</h1>
        <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>Configure your Meta WhatsApp Business API credentials</p>
      </div>

      {/* Status badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {isConfigured
          ? <><CheckCircle size={16} color="var(--green)" /><span style={{ color: 'var(--green)', fontSize: 14 }}>Meta API Configured</span></>
          : <><AlertCircle size={16} color="#eab308" /><span style={{ color: '#eab308', fontSize: 14 }}>Not configured — messages cannot be sent</span></>
        }
      </div>

      <div className="card" style={{ padding: '28px 28px' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          Meta API Configuration
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>META ACCESS TOKEN</span>
            <div style={{ position: 'relative' }}>
              <input className="input" type={showToken ? 'text' : 'password'}
                placeholder="EAAxxxxxxx..." value={form.accessToken} onChange={set('accessToken')}
                style={{ paddingRight: 44 }} />
              <button onClick={() => setShowToken(s => !s)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)'
              }}>
                {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>From Meta Business Suite → WhatsApp → API Setup</span>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>PHONE NUMBER ID</span>
            <input className="input" placeholder="1234567890" value={form.phoneNumberId} onChange={set('phoneNumberId')} />
            <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Found in Meta Business Manager → WhatsApp Accounts</span>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>WABA ID (WhatsApp Business Account ID)</span>
            <input className="input" placeholder="9876543210" value={form.wabaId} onChange={set('wabaId')} />
            <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>Required for template management and syncing</span>
          </label>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
            <button className="btn-secondary" onClick={handleVerify} disabled={verifying}>
              <RefreshCw size={15} className={verifying ? 'spin' : ''} />
              {verifying ? 'Verifying...' : 'Verify Credentials'}
            </button>
          </div>
        </div>
      </div>

      {/* Account info */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 700 }}>Account Information</h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {[{ label: 'Name', value: user?.name }, { label: 'Email', value: user?.email }].map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
