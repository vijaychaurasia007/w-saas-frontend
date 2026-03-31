import { useEffect, useState } from 'react';
import api from '../api/client';
import { BarChart3, Activity, Clock, TrendingUp } from 'lucide-react';

interface ApiCall {
  _id: string;
  endpoint: string;
  method: string;
  statusCode: number;
  channel: string;
  calledAt: string;
  duration?: number;
  apiKey?: { name: string; keyPrefix: string };
}

interface Overview {
  totalMessages: number;
  totalApiCalls: number;
  apiKeyCount: number;
  messagesByType: { _id: string; count: number }[];
  messagesByChannel: { _id: string; count: number }[];
  dailyActivity: { _id: string; count: number }[];
}

function MiniBar({ value, max, color = 'var(--green)' }: any) {
  return (
    <div style={{ height: 4, background: 'var(--surface-2)', borderRadius: 2, overflow: 'hidden', marginTop: 4 }}>
      <div style={{ height: '100%', width: `${Math.round((value / max) * 100)}%`, background: color, borderRadius: 2, transition: 'width 0.5s ease' }} />
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = { GET: 'badge-blue', POST: 'badge-green', DELETE: 'badge-red', PUT: 'badge-yellow' };
  return <span className={`badge ${colors[method] || 'badge-gray'}`}>{method}</span>;
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [apiCalls, setApiCalls] = useState<ApiCall[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 20;

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get(`/analytics/api-calls?page=${page}&limit=${PAGE_SIZE}`)
    ]).then(([o, c]) => {
      setOverview(o.data);
      setApiCalls(c.data.logs);
      setTotal(c.data.total);
      setLoading(false);
    });
  }, [page]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div style={{ width: 36, height: 36, border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const maxDay = Math.max(...(overview?.dailyActivity?.map(d => d.count) || [1]));
  const typeColors: Record<string, string> = { single: '#60a5fa', group: 'var(--green)', template: '#f59e0b', api: '#a78bfa' };

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Analytics</h1>
        <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>Track API usage, call logs, and message delivery</p>
      </div>

      {/* Overview cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {[
          { label: 'Total Messages', value: overview?.totalMessages ?? 0, icon: Activity },
          { label: 'Total API Calls', value: overview?.totalApiCalls ?? 0, icon: BarChart3 },
          { label: 'Active API Keys', value: overview?.apiKeyCount ?? 0, icon: TrendingUp },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Icon size={15} color="var(--green)" />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Syne, sans-serif' }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Message by type */}
        <div className="card" style={{ padding: '20px 22px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700 }}>Messages by Type</h3>
          {(overview?.messagesByType || []).map(({ _id, count }) => (
            <div key={_id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontSize: 13, color: 'var(--text)', textTransform: 'capitalize' }}>{_id}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: typeColors[_id] || 'var(--text)' }}>{count}</span>
              </div>
              <MiniBar value={count} max={overview?.totalMessages || 1} color={typeColors[_id] || 'var(--green)'} />
            </div>
          ))}
          {!overview?.messagesByType?.length && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet</p>}
        </div>

        {/* 7-day activity */}
        <div className="card" style={{ padding: '20px 22px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700 }}>Last 7 Days Activity</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80 }}>
            {(overview?.dailyActivity || []).map(({ _id, count }) => (
              <div key={_id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: '100%', background: 'var(--green)',
                  height: `${Math.round((count / maxDay) * 60)}px`, minHeight: 4,
                  borderRadius: '3px 3px 0 0', opacity: 0.8
                }} />
                <span style={{ fontSize: 9, color: 'var(--text-faint)', textAlign: 'center' }}>
                  {new Date(_id).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                </span>
              </div>
            ))}
            {!overview?.dailyActivity?.length && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, alignSelf: 'center' }}>No activity yet</p>
            )}
          </div>
        </div>
      </div>

      {/* API Call Logs */}
      <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={16} color="var(--green)" /> API Call Logs
          </h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{total} total calls</span>
        </div>

        {!apiCalls.length ? (
          <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No API calls logged yet
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px 80px 80px 140px', padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
              {['Method', 'Endpoint', 'API Key', 'Channel', 'Status', 'Called At'].map(h => (
                <span key={h} style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
              ))}
            </div>
            {apiCalls.map(log => (
              <div key={log._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px 80px 80px 140px', padding: '11px 20px', alignItems: 'center', gap: 4 }}>
                <MethodBadge method={log.method} />
                <span style={{ fontSize: 12, color: 'var(--text)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {log.endpoint}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  {log.apiKey ? `${log.apiKey.keyPrefix}•••` : '—'}
                </span>
                <span className={`badge ${log.channel === 'api' ? 'badge-gray' : 'badge-blue'}`}>{log.channel}</span>
                <span className={`badge ${log.statusCode < 300 ? 'badge-green' : log.statusCode < 400 ? 'badge-yellow' : 'badge-red'}`}>
                  {log.statusCode || '—'}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {new Date(log.calledAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </>
        )}

        {/* Pagination */}
        {total > PAGE_SIZE && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '16px 24px', borderTop: '1px solid var(--border)' }}>
            <button className="btn-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '6px 14px', fontSize: 13 }}>← Prev</button>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {Math.ceil(total / PAGE_SIZE)}</span>
            <button className="btn-secondary" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)} style={{ padding: '6px 14px', fontSize: 13 }}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
