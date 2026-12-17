import { useEffect, useState, useCallback } from 'react';
import usePolling from '../hooks/usePolling.js';
import TicketStub from '../components/TicketStub.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getErrorMessage } from '../services/api.js';
import {
  cancelMyTicket,
  createTicket,
  getMyHistory,
  getMyTicket,
  getQueueStatus,
} from '../services/queueService.js';

export default function CustomerDashboard() {
  // Both polls refresh every 5 seconds.
  const ticketPoll = usePolling(getMyTicket);
  const statusPoll = usePolling(getQueueStatus);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadHistory = useCallback(
    () => getMyHistory().then(setHistory).catch(() => setHistory([])),
    []
  );
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Refresh history whenever the active ticket changes state (e.g. served or cancelled).
  const ticketKey = ticketPoll.data ? `${ticketPoll.data._id}:${ticketPoll.data.status}` : 'none';
  useEffect(() => {
    loadHistory();
  }, [ticketKey, loadHistory]);

  const run = async (fn) => {
    setActionError('');
    setBusy(true);
    try {
      await fn();
      await Promise.all([ticketPoll.refresh(), statusPoll.refresh(), loadHistory()]);
    } catch (err) {
      setActionError(getErrorMessage(err));
      ticketPoll.refresh();
    } finally {
      setBusy(false);
    }
  };

  const onGetToken = () => run(createTicket);
  const onCancel = (ticket) => {
    if (window.confirm(`Cancel token ${ticket.tokenLabel}? You will lose your place in the queue.`)) {
      run(() => cancelMyTicket(ticket._id));
    }
  };

  const ticket = ticketPoll.data;
  const status = statusPoll.data;

  return (
    <div className="stack">
      <h2>My queue ticket</h2>
      {actionError && <p className="alert alert-error" role="alert">{actionError}</p>}
      {(ticketPoll.error || statusPoll.error) && (
        <div className="alert alert-error" role="alert">
          <div className="row between">
            <span>{ticketPoll.error || statusPoll.error}</span>
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => {
                ticketPoll.refresh();
                statusPoll.refresh();
                loadHistory();
              }}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {ticketPoll.loading ? (
        <p className="muted">Loading your ticket…</p>
      ) : ticket ? (
        <TicketStub
          ticket={ticket}
          avgMinutes={status?.avgServiceMinutes}
          onCancel={onCancel}
          cancelling={busy}
        />
      ) : (
        <div className="panel empty">
          <h3>You’re not in the queue</h3>
          <p className="muted">
            {status
              ? `${status.waiting} waiting now · now serving ${status.nowServing || 'nobody yet'}`
              : 'Checking the queue…'}
          </p>
          <button className="btn btn-primary btn-lg" onClick={onGetToken} disabled={busy}>
            {busy ? 'Getting your token…' : 'Get a token'}
          </button>
        </div>
      )}

      {status && ticket && (
        <p className="muted">
          Now serving <strong>{status.nowServing || '—'}</strong> · refreshes every 5 seconds
        </p>
      )}

      <section>
        <h3>My ticket history</h3>
        {history.length === 0 ? (
          <p className="muted">Your past tokens will show up here.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((t) => (
                  <tr key={t._id}>
                    <td>{t.tokenLabel}</td>
                    <td>{t.queueDate}</td>
                    <td><StatusBadge status={t.status} /></td>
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
