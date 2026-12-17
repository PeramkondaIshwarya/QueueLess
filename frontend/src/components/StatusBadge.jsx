const LABELS = { waiting: 'Waiting', serving: 'Serving', completed: 'Completed', cancelled: 'Cancelled' };

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{LABELS[status] || status}</span>;
}
