import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { changePassword } from '../services/authService.js';
import { getErrorMessage } from '../services/api.js';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [visible, setVisible] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  if (!user) return null;

  const onChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const toggleVisibility = (field) => {
    setVisible((current) => ({ ...current, [field]: !current[field] }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage({ type: '', text: '' });

    if (form.newPassword !== form.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (form.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters' });
      return;
    }

    setBusy(true);
    try {
      const result = await changePassword(form);
      setMessage({ type: 'ok', text: result.message });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  const passwordField = (name, label, autoComplete) => (
    <label>
      {label}
      <div className="password-field">
        <input
          name={name}
          type={visible[name] ? 'text' : 'password'}
          value={form[name]}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={name === 'currentPassword' ? undefined : 6}
          required
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible[name] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible[name]}
          onClick={() => toggleVisibility(name)}
        >
          {visible[name] ? 'Hide' : 'Show'}
        </button>
      </div>
    </label>
  );

  return (
    <section className="profile-panel">
      <div className="panel">
      <h2>User profile</h2>
      <dl className="profile-details">
        <div>
          <dt>Name</dt>
          <dd>{user.name}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user.email || 'Not available'}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{user.role === 'admin' ? 'Administrator' : 'Customer'}</dd>
        </div>
        <div>
          <dt>Account ID</dt>
          <dd>{user.id || user._id || 'Not available'}</dd>
        </div>
      </dl>
      </div>

      <form className="panel password-form" onSubmit={onSubmit}>
        <h3>Change password</h3>
        {message.text && (
          <p className={`alert ${message.type === 'ok' ? 'alert-ok' : 'alert-error'}`} role="status">
            {message.text}
          </p>
        )}
        {passwordField('currentPassword', 'Current password', 'current-password')}
        {passwordField('newPassword', 'New password', 'new-password')}
        {passwordField('confirmPassword', 'Confirm new password', 'new-password')}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Changing password…' : 'Change password'}
        </button>
      </form>
    </section>
  );
}
