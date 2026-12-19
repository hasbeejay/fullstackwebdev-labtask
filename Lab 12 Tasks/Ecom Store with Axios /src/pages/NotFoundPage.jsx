import { Link } from 'react-router-dom';
import { ArrowRightIcon, SparklesIcon } from '../components/Icons';

export default function NotFoundPage() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="empty-state panel notfound-card">
          <div className="notfound-code" aria-hidden="true">
            4<span>0</span>4
          </div>
          <span className="kicker">
            <SparklesIcon size={14} /> Lost in the aisles
          </span>
          <h1 className="empty-title">We couldn&rsquo;t find that page</h1>
          <p className="empty-text">
            The page you were looking for may have been moved, or the link may
            be a little off. Let&rsquo;s get you back to the good stuff.
          </p>
          <div className="empty-actions">
            <Link to="/" className="btn btn-primary btn-lg">
              Back to the marketplace <ArrowRightIcon size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
