import StatusBadge from './StatusBadge.jsx';

/** The customer's ticket, drawn as a tear-off stub with a perforated divider. */
export default function TicketStub({ ticket, avgMinutes = 5, onCancel, cancelling }) {
  const waiting = ticket.status === 'waiting';
  return (
    <article className={`stub stub-${ticket.status}`}>
      <div className="stub-main">
        <div className="stub-top">
          <span className="muted">Your token</span>
          <StatusBadge status={ticket.status} />
        </div>
        <p className="stub-number">{ticket.tokenLabel}</p>
        <p className="muted">General help desk · {ticket.queueDate}</p>
      </div>
      <div className="stub-perf" aria-hidden="true" />
      <div className="stub-side">
        {waiting && (
          <>
            <div>
              <p className="stub-figure">{ticket.peopleAhead}</p>
              <p className="muted">{ticket.peopleAhead === 1 ? 'person ahead' : 'people ahead'}</p>
            </div>
            <div>
              <p className="stub-figure">{ticket.estimatedWaitMinutes} min</p>
              <p className="muted">estimated wait (about {avgMinutes} min each)</p>
            </div>
          </>
        )}
        {ticket.status === 'serving' && (
          <p className="stub-callout">It’s your turn. Please go to the service counter now.</p>
        )}
        {waiting && onCancel && (
          <button className="btn btn-danger-outline" onClick={() => onCancel(ticket)} disabled={cancelling}>
            {cancelling ? 'Cancelling…' : 'Cancel token'}
          </button>
        )}
      </div>
    </article>
  );
}
