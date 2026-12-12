import { Link } from 'react-router-dom';

export function AccessRestricted({
  message = 'Access restricted for this role.',
}: {
  message?: string;
}) {
  return (
    <div className="form-page">
      <div className="panel form-panel restricted">
        <div className="panel-body">
          <h2>Access restricted</h2>
          <p className="muted">{message}</p>
          <Link className="btn" to="/">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
