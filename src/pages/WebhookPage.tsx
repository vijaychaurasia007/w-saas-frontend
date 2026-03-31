import { useEffect, useState } from 'react';
import api from '../api/client';
import { Globe, MessageSquare, Activity, Copy, ChevronDown, ChevronRight, CheckCircle, Info, Terminal, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

interface WebhookEvent {
  _id: string;
  eventType: 'message' | 'status_update' | 'unknown';
  from: string;
  fromName?: string;
  messageBody?: string;
  messageType?: string;
  statusValue?: string;
  statusFor?: string;
  receivedAt: string;
  timestamp?: string;
}

interface Conversation {
  _id: string;
  fromName?: string;
  lastMessage: string;
  lastMessageAt: string;
  messageCount: number;
}

type SubTab = 'setup' | 'events' | 'conversations';

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => {
  const [open, setOpen] = useState(n === 1);
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', marginBottom: 10 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', width: '100%',
        background: 'var(--surface-2)', border: 'none', cursor: 'pointer', textAlign: 'left'
      }}>
        <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--green)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 12, flexShrink: 0 }}>{n}</div>
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: 'var(--text)', flex: 1 }}>{title}</span>
        {open ? <ChevronDown size={16} color="var(--text-muted)" /> : <ChevronRight size={16} color="var(--text-muted)" />}
      </button>
      {open && <div style={{ padding: '16px 18px', background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>{children}</div>}
    </div>
  );
};

const Code = ({ children, onCopy }: { children: string; onCopy?: () => void }) => (
  <div style={{ position: 'relative', marginTop: 8 }}>
    <div className="code-block" style={{ paddingRight: 44, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{children}</div>
    {onCopy && (
      <button onClick={onCopy} style={{ position: 'absolute', top: 8, right: 8, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
        <Copy size={12} /> Copy
      </button>
    )}
  </div>
);

const Note = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', gap: 8, background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 8, padding: '10px 12px', marginTop: 10 }}>
    <Info size={14} color="#60a5fa" style={{ flexShrink: 0, marginTop: 1 }} />
    <span style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{children}</span>
  </div>
);

export default function WebhookPage() {
  const [subTab, setSubTab]       = useState<SubTab>('setup');
  const [events, setEvents]       = useState<WebhookEvent[]>([]);
  const [convos, setConvos]       = useState<Conversation[]>([]);
  const [loading, setLoading]     = useState(false);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success('Copied!'); };

  useEffect(() => {
    if (subTab === 'events') {
      setLoading(true);
      api.get(`/webhook/events?page=${page}&limit=25`).then(r => {
        setEvents(r.data.events); setTotal(r.data.total); setLoading(false);
      });
    } else if (subTab === 'conversations') {
      setLoading(true);
      api.get('/webhook/events/conversations').then(r => {
        setConvos(r.data.conversations); setLoading(false);
      });
    }
  }, [subTab, page]);

  const webhookUrl = `${window.location.origin.replace(':5173', ':5050')}/api/v1/webhook`;

  return (
    <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Webhook</h1>
        <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>Receive real-time updates from WhatsApp — incoming messages, delivery status, read receipts</p>
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 4, gap: 4 }}>
        {([
          { key: 'setup', icon: Terminal, label: 'Setup Guide' },
          { key: 'events', icon: Activity, label: 'Event Log' },
          { key: 'conversations', icon: MessageSquare, label: 'Conversations' },
        ] as const).map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => setSubTab(key)} style={{
            flex: 1, padding: '10px', borderRadius: 9, border: 'none', cursor: 'pointer',
            background: subTab === key ? 'var(--surface-2)' : 'transparent',
            color: subTab === key ? 'var(--green)' : 'var(--text-muted)',
            fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            boxShadow: subTab === key ? '0 1px 4px rgba(0,0,0,0.3)' : 'none', transition: 'all 0.2s'
          }}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* ── SETUP GUIDE ── */}
      {subTab === 'setup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

          {/* Quick reference */}
          <div className="card" style={{ padding: '18px 22px', marginBottom: 20, borderColor: 'rgba(37,211,102,0.3)' }}>
            <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700, marginBottom: 10 }}>YOUR WEBHOOK URL</div>
            <Code onCopy={() => copy(webhookUrl)}>{webhookUrl}</Code>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
              Set <code style={{ color: 'var(--green)' }}>WEBHOOK_VERIFY_TOKEN</code> in your backend <code style={{ color: 'var(--green)' }}>.env</code> to any secret string — you'll enter the same value in Meta's dashboard.
            </div>
          </div>

          <Step n={1} title="Expose your backend to the internet">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px' }}>
              Meta requires a publicly accessible HTTPS URL to send webhook events to. During local development, use a tunneling tool.
            </p>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 6 }}>Option A — ngrok (recommended)</div>
            <Code onCopy={() => copy('ngrok http 5050')}>{`# Install ngrok from https://ngrok.com
ngrok http 5050

# You'll get a URL like:
# https://abc123.ngrok.io  ← use this as your base URL`}</Code>

            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginTop: 14, marginBottom: 6 }}>Option B — localtunnel</div>
            <Code onCopy={() => copy('npx localtunnel --port 5050')}>{`npx localtunnel --port 5050`}</Code>

            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginTop: 14, marginBottom: 6 }}>Option C — deploy to a server (production)</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Deploy backend to Railway, Render, DigitalOcean, or any VPS with a public IP + domain. Your webhook URL will be <code style={{ color: 'var(--green)' }}>https://yourdomain.com/api/v1/webhook</code></div>

            <Note>Your webhook endpoint must be HTTPS. Meta will reject plain HTTP URLs.</Note>
          </Step>

          <Step n={2} title="Set your verify token in .env">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px' }}>
              Open <code style={{ color: 'var(--green)' }}>backend/.env</code> and add:
            </p>
            <Code onCopy={() => copy('WEBHOOK_VERIFY_TOKEN=my_super_secret_token_123')}>{`WEBHOOK_VERIFY_TOKEN=my_super_secret_token_123`}</Code>
            <Note>Use any random secret string. You'll paste the same string into Meta's webhook configuration screen in Step 4.</Note>
          </Step>

          <Step n={3} title="Configure in Meta Business Manager">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 12px' }}>Follow these steps in Meta's developer portal:</p>
            <ol style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                <>Go to <a href="https://developers.facebook.com" target="_blank" rel="noreferrer" style={{ color: 'var(--green)' }}>developers.facebook.com <ExternalLink size={11} style={{ verticalAlign: 'middle' }} /></a></>,
                'Open your App → WhatsApp → Configuration',
                'Under "Webhook", click Edit',
                <>Paste your webhook URL: <code style={{ color: 'var(--green)' }}>{webhookUrl}</code></>,
                'Enter your Verify Token (same as WEBHOOK_VERIFY_TOKEN in .env)',
                'Click "Verify and Save"',
                'After verification succeeds, click "Manage" next to Webhook Fields',
                'Subscribe to: messages, message_deliveries, message_reads',
              ].map((step, i) => (
                <li key={i} style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{step}</li>
              ))}
            </ol>
            <Note>Meta will make a GET request to your webhook URL with hub.mode, hub.verify_token, and hub.challenge. Your server responds with the challenge value to confirm ownership.</Note>
          </Step>

          <Step n={4} title="Test the webhook">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px' }}>
              Send a WhatsApp message to your business number from any phone. Within seconds you should see it appear in the Event Log tab above.
            </p>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 6 }}>Manual test with curl:</div>
            <Code onCopy={() => copy(`curl -X POST ${webhookUrl} \\
  -H "Content-Type: application/json" \\
  -d '{
    "object": "whatsapp_business_account",
    "entry": [{
      "changes": [{
        "field": "messages",
        "value": {
          "metadata": { "phone_number_id": "YOUR_PHONE_NUMBER_ID" },
          "contacts": [{ "wa_id": "918004484739", "profile": { "name": "Test User" } }],
          "messages": [{
            "id": "wamid.test123",
            "from": "918004484739",
            "type": "text",
            "timestamp": "${Math.floor(Date.now()/1000)}",
            "text": { "body": "Hello from webhook test!" }
          }]
        }
      }]
    }]
  }'`)}>{`curl -X POST ${webhookUrl} \\
  -H "Content-Type: application/json" \\
  -d '{
    "object": "whatsapp_business_account",
    "entry": [{ "changes": [{ "field": "messages",
      "value": {
        "metadata": { "phone_number_id": "YOUR_PHONE_NUMBER_ID" },
        "contacts": [{ "wa_id": "918004484739", "profile": { "name": "Test User" } }],
        "messages": [{
          "id": "wamid.test123", "from": "918004484739",
          "type": "text", "timestamp": "${Math.floor(Date.now()/1000)}",
          "text": { "body": "Hello from webhook test!" }
        }]
      }
    }] }]
  }'`}</Code>
            <Note>Replace YOUR_PHONE_NUMBER_ID with the Phone Number ID from your Meta Settings. The event will be stored in MongoDB and appear in the Event Log tab.</Note>
          </Step>

          <Step n={5} title="What gets stored in MongoDB">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px' }}>
              Every incoming event is saved to the <code style={{ color: 'var(--green)' }}>webhookevents</code> collection with:
            </p>
            <Code>{`{
  user:         ObjectId,       // matched by phoneNumberId
  eventType:    "message" | "status_update",
  from:         "918004484739", // sender's phone
  fromName:     "John Doe",     // contact display name
  messageId:    "wamid.xxx",    // Meta message ID (unique)
  messageType:  "text" | "image" | "audio" | ...,
  messageBody:  "Hello!",       // extracted text
  statusFor:    "wamid.xxx",    // for status updates
  statusValue:  "delivered" | "read" | "failed" | "sent",
  timestamp:    ISODate,        // when Meta says it happened
  rawPayload:   { ... },        // full original Meta payload
  receivedAt:   ISODate         // when we received it
}`}</Code>
            <Note>Duplicate events (same messageId) are automatically skipped — Meta sometimes sends the same event more than once.</Note>
          </Step>

          <Step n={6} title="Supported message types">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
              {[
                ['text', 'Plain text messages'],
                ['image', 'Photos (with optional caption)'],
                ['document', 'Files (PDF, Word, etc.)'],
                ['audio', 'Voice notes & audio clips'],
                ['video', 'Video messages'],
                ['sticker', 'WhatsApp stickers'],
                ['location', 'Shared locations (lat/lng)'],
                ['interactive', 'Button & list replies'],
                ['contacts', 'Shared contact cards'],
                ['status', 'Delivered / read / failed'],
              ].map(([type, desc]) => (
                <div key={type} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <CheckCircle size={13} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <code style={{ color: 'var(--green)', fontSize: 12 }}>{type}</code>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Step>
        </div>
      )}

      {/* ── EVENT LOG ── */}
      {subTab === 'events' && (
        <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
          <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Incoming Events</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{total} total</span>
          </div>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : !events.length ? (
            <div style={{ padding: '60px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Globe size={36} style={{ marginBottom: 12, opacity: 0.4 }} />
              <p style={{ margin: 0 }}>No webhook events yet. Configure your webhook and send a test message.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 140px 1fr 120px 130px', padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
                {['Type', 'From', 'Content', 'Msg Type', 'Received At'].map(h => (
                  <span key={h} style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
                ))}
              </div>
              {events.map(ev => (
                <div key={ev._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '120px 140px 1fr 120px 130px', padding: '12px 20px', alignItems: 'center', gap: 4 }}>
                  <span className={`badge ${ev.eventType === 'message' ? 'badge-green' : 'badge-yellow'}`}>{ev.eventType === 'message' ? 'message' : 'status'}</span>
                  <div>
                    <div style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--text)' }}>{ev.from}</div>
                    {ev.fromName && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.fromName}</div>}
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ev.eventType === 'status_update'
                      ? <span className={`badge ${ev.statusValue === 'read' ? 'badge-blue' : ev.statusValue === 'delivered' ? 'badge-green' : ev.statusValue === 'failed' ? 'badge-red' : 'badge-gray'}`}>{ev.statusValue}</span>
                      : ev.messageBody}
                  </span>
                  <span className="badge badge-gray" style={{ fontSize: 10 }}>{ev.messageType || '—'}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {new Date(ev.receivedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {total > 25 && (
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', padding: '14px', borderTop: '1px solid var(--border)' }}>
                  <button className="btn-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '6px 14px', fontSize: 13 }}>← Prev</button>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {Math.ceil(total / 25)}</span>
                  <button className="btn-secondary" disabled={page * 25 >= total} onClick={() => setPage(p => p + 1)} style={{ padding: '6px 14px', fontSize: 13 }}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── CONVERSATIONS ── */}
      {subTab === 'conversations' && (
        <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
          <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Conversations</span>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Incoming messages grouped by sender</p>
          </div>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          ) : !convos.length ? (
            <div style={{ padding: '60px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <MessageSquare size={36} style={{ marginBottom: 12, opacity: 0.4 }} />
              <p style={{ margin: 0 }}>No conversations yet.</p>
            </div>
          ) : convos.map(c => (
            <div key={c._id} className="table-row" style={{ padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--green-glow)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne', fontWeight: 700, color: 'var(--green)', fontSize: 16, flexShrink: 0 }}>
                {(c.fromName || c._id)?.[0]?.toUpperCase() || '?'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{c.fromName || 'Unknown'}</div>
                <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-muted)' }}>{c._id}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.lastMessage}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(c.lastMessageAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                <span className="badge badge-gray" style={{ marginTop: 4 }}>{c.messageCount} msgs</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
