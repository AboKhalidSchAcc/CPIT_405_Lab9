import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ hasApiKey, showApiKeyBar, onToggleApiKeyBar }) {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <span className="navbar__logo" aria-hidden="true">
            🍳
          </span>
          <div>
            <span className="navbar__title">Recipe Explorer</span>
            <span className="navbar__tag">CPIT-405 Lab 9</span>
          </div>
        </Link>

        <nav className="navbar__nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Search Recipes
          </NavLink>

          <button
            type="button"
            className={`btn btn--sm ${hasApiKey ? 'btn--ghost' : 'btn--warning'}`}
            onClick={onToggleApiKeyBar}
            aria-expanded={showApiKeyBar || !hasApiKey}
          >
            <span
              className={`status-dot ${hasApiKey ? 'status-dot--ok' : 'status-dot--missing'}`}
              aria-hidden="true"
            />
            API Key
          </button>
        </nav>
      </div>
    </header>
  );
}
