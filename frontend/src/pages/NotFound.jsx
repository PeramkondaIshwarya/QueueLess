import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="panel empty">
      <h2>Page not found</h2>
      <p className="muted">The page you’re looking for doesn’t exist.</p>
      <Link to="/" className="btn btn-primary">Go to the home page</Link>
    </div>
  );
}
