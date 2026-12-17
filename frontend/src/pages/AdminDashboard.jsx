import { useState } from 'react';
import usePolling from '../hooks/usePolling.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { getErrorMessage } from '../services/api.js';
import {
  adminCancelTicket,
  callNextTicket,
  completeTicket,
  getAdminDashboard,
  getAdminTickets,
} from '../services/queueService.js';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'serving', label: 'Serving' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminDashboard() {
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const { data, error, loading, refresh } = usePolling(
    async () => {
      const [dashboard, tickets] = await Promise.all([getAdminDashboard(), getAdminTickets(filter)]);
      return { dashboard, tickets };
    },
    5000
  );

  // Re-fetch right away when the filter changes.
  const changeFilter = (value) => {
    setFilter(value);
    setTimeout(refresh, 0);
  };

  const act = async (fn, okText) => {
    setBusy(true);
    setMessage({ type: '', text: '' });
    try {
      const result = await fn();
      setMessage({ type: 'ok', text: result?.message || okText });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
      refresh();
    }
  };

  if (loading) return <p className="muted">Loading the queue…</p>;
  if (!data) {
    return (
      <div className="stack">
        <h2>Queue management dashboard</h2>
        <p className="alert alert-error" role="alert">{error || 'Could not load the dashboard.'}</p>
        <button type="button" className="btn btn-primary" onClick={refresh}>Retry</button>
      </div>
    );
  }

  const { stats, nowServing, nextInQueue, queueDate } = data.dashboard;
  const { tickets } = data;

  return (
    <div className="stack">
      <div className="row between">
        <h2>Queue management</h2>
        <span className="muted">{queueDate} · refreshes every 5 seconds</span>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      {message.text && (
        <p className={`alert ${message.type === 'ok' ? 'alert-ok' : 'alert-error'}`} role="status">
          {message.text}
        </p>
      )}

      <div className="admin-grid">
        <section className="board board-wide">
          <p className="muted">Now serving</p>
          <p className="board-number">{nowServing ? nowServing.tokenLabel : '—'}</p>
          <p className="muted">
            {nowServing ? nowServing.userId?.name : 'No one is being served'}
            {' · '}
            {nextInQueue ? `Next in queue: ${nextInQueue.tokenLabel}` : 'Queue is empty'}
          </p>
          <div className="row">
            <button className="btn btn-primary btn-lg" onClick={() => act(callNextTicket)} disabled={busy}>
              {nowServing ? 'Complete and call next' : 'Call next customer'}
            </button>
            {nowServing && (
              <button
                className="btn btn-ghost btn-lg"
                onClick={() => act(() => completeTicket(nowServing._id), `${nowServing.tokenLabel} completed`)}
                disabled={busy}
              >
                Complete only
              </button>
            )}
          </div>
        </section>

        <div className="stat-col">
          <div className="stat"><p className="stat-n">{stats.waiting}</p><p className="muted">Waiting</p></div>
          <div className="stat"><p className="stat-n">{stats.completed}</p><p className="muted">Completed</p></div>
          <div className="stat"><p className="stat-n">{stats.cancelled}</p><p className="muted">Cancelled</p></div>
        </div>
      </div>

      <section>
        <div className="row between">
          <h3>Queue list</h3>
          <div className="chips" role="group" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={`chip ${filter === f.value ? 'chip-on' : ''}`}
                onClick={() => changeFilter(f.value)}
                aria-pressed={filter === f.value}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {tickets.length === 0 ? (
          <p className="muted">No tickets match this filter yet today.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id}>
                    <td><strong>{t.tokenLabel}</strong></td>
                    <td>{t.userId?.name}<span className="muted small block">{t.userId?.email}</span></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td className="actions">
                      {t.status === 'serving' && (
                        <button className="btn btn-small" disabled={busy} onClick={() => act(() => completeTicket(t._id), `${t.tokenLabel} completed`)}>
                          Complete
                        </button>
                      )}
                      {(t.status === 'waiting' || t.status === 'serving') && (
                        <button className="btn btn-small btn-danger-outline" disabled={busy} onClick={() => act(() => adminCancelTicket(t._id), `${t.tokenLabel} cancelled`)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
