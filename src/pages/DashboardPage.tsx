import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { MessageSquare, Key, BarChart3, TrendingUp, Send, Users, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Overview {
  totalMessages: number;
  totalApiCalls: number;
  apiKeyCount: number;
  messagesByType: { _id: string; count: number }[];
  messagesByChannel: { _id: string; count: number }[];
  dailyActivity: { _id: string; count: number }[];
  recentLogs: any[];
}

function StatCard({ icon: Icon, label, value, color = 'var(--green)', sub }: any) {
  return (
    <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
        <div style={{ width: 36, height: 36, background: `${color}18`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={17} color={color} />
        </div>
      </div>
      <div style={{ fontSize: 32, fontFamily: 'Syne, sans-serif', fontWeight: 800, color: 'var(--text)' }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { sent: 'badge-green', failed: 'badge-red', partial: 'badge-yellow' };
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
}

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = { single: 'badge-blue', group: 'badge-green', template: 'badge-yellow', api: 'badge-gray' };
  return <span className={`badge ${map[type] || 'badge-gray'}`}>{type}</span>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/overview').then(r => { setOverview(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div style={{ width: 36, height: 36, border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Dashboard</h1>
        <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>
          Welcome back, {user?.name}. Here's your activity overview.
        </p>
      </div>

      {/* Meta config warning */}
      {!user?.meta?.isConfigured && (
        <Link to="/settings" style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)',
          borderRadius: 12, padding: '14px 18px', textDecoration: 'none'
        }}>
          <AlertCircle size={18} color="#eab308" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ color: '#eab308', fontWeight: 600, fontSize: 14 }}>Meta configuration required</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Add your Meta Access Token, Phone Number ID, and WABA ID to start sending messages.</div>
          </div>
        </Link>
      )}

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <StatCard icon={MessageSquare} label="Total Messages Sent" value={overview?.totalMessages ?? 0} />
        <StatCard icon={BarChart3} label="Total API Calls" value={overview?.totalApiCalls ?? 0} color="#60a5fa" />
        <StatCard icon={Key} label="Active API Keys" value={overview?.apiKeyCount ?? 0} color="#a78bfa" />
        <StatCard icon={TrendingUp} label="7-Day Activity"
          value={overview?.dailyActivity?.reduce((a, d) => a + d.count, 0) ?? 0}
          color="#f59e0b" sub="messages in last 7 days" />
      </div>

      {/* Recent messages */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Recent Messages</h2>
          <Link to="/analytics" style={{ fontSize: 13, color: 'var(--green)', textDecoration: 'none' }}>View all →</Link>
        </div>
        {!overview?.recentLogs?.length ? (
          <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Send size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p style={{ margin: 0 }}>No messages yet. Start by sending your first message.</p>
            <Link to="/messages" className="btn-primary" style={{ marginTop: 16, textDecoration: 'none', display: 'inline-flex' }}>
              Send a Message
            </Link>
          </div>
        ) : (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 100px 80px 140px', padding: '10px 24px', borderBottom: '1px solid var(--border)' }}>
              {['Recipient(s)', 'Type', 'Channel', 'Status', 'Sent At'].map(h => (
                <span key={h} style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
              ))}
            </div>
            {overview.recentLogs.map((log: any) => (
              <div key={log._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '1fr 120px 100px 80px 140px', padding: '12px 24px', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {log.groupId?.name || log.to?.join(', ') || '—'}
                </span>
                <TypeBadge type={log.type} />
                <span className={`badge ${log.channel === 'api' ? 'badge-gray' : 'badge-blue'}`}>{log.channel}</span>
                <StatusBadge status={log.status} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {new Date(log.sentAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
