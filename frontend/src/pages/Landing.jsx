import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import usePolling from '../hooks/usePolling.js';
import { getQueueStatus } from '../services/queueService.js';

export default function Landing() {
  const { user } = useAuth();
  const { data: status, error } = usePolling(getQueueStatus);
  const cta = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/register';

  return (
    <section className="hero">
      <div>
        <h1>Skip the line. Keep your place.</h1>
        <p className="lead">
          Get a digital token from your phone, watch how many people are ahead, and walk up to the
          counter when your turn is close.
        </p>
        <div className="row">
          <Link to={cta} className="btn btn-primary btn-lg">
            {user ? 'Open my dashboard' : 'Get a token'}
          </Link>
          {!user && (
            <Link to="/login" className="btn btn-ghost btn-lg">
              I already have an account
            </Link>
          )}
        </div>
      </div>

      <aside className="board" aria-live="polite">
        <p className="muted">Now serving</p>
        <p className="board-number">{status ? status.nowServing || '—' : '…'}</p>
        {error ? (
          <p className="error-text">{error}</p>
        ) : (
          <dl className="board-stats">
            <div>
              <dt>Waiting</dt>
              <dd>{status ? status.waiting : '…'}</dd>
            </div>
            <div>
              <dt>Done today</dt>
              <dd>{status ? status.completed : '…'}</dd>
            </div>
          </dl>
        )}
        <p className="muted small">Updates every 5 seconds</p>
      </aside>
    </section>
  );
}
