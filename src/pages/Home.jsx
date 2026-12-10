import { useState } from 'react';
import { Link } from 'react-router-dom';

const SUGGESTED_QUERIES = ['Pasta', 'Chicken', 'Salad', 'Salmon', 'Desserts'];

function getApiErrorMessage(status, serverMessage) {
  if (status === 401) {
    return 'Unauthorized (HTTP 401): Please check your Spoonacular API Key and make sure it is valid.';
  }
  if (status === 402) {
    return 'API Quota Reached (HTTP 402): Your Spoonacular daily request limit has been exceeded. Please check your Spoonacular API plan or try again later.';
  }
  if (status === 403) {
    return 'Access Forbidden (HTTP 403): Please verify your Spoonacular API Key permissions.';
  }
  if (status === 429) {
    return 'Too Many Requests (HTTP 429): Please wait a moment and try searching again.';
  }
  return serverMessage
    ? `Request failed (HTTP ${status}): ${serverMessage}`
    : `Failed to fetch recipes (HTTP ${status}). Please try again.`;
}

export default function Home({ apiKey }) {
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const searchRecipes = async (searchTerm) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setError('Please enter a keyword to search for recipes (e.g., pasta, chicken, salad).');
      return;
    }

    if (!apiKey) {
      setError(
        'No Spoonacular API key is configured. Please enter your API key in the banner above or in .env.local.'
      );
      return;
    }

    setLoading(true);
    setError('');
    setHasSearched(true);

    try {
      const response = await fetch(
        `https://api.spoonacular.com/recipes/complexSearch?apiKey=${apiKey}&query=${encodeURIComponent(
          trimmed
        )}&number=12`
      );

      if (!response.ok) {
        let serverMessage = '';
        try {
          const errorBody = await response.json();
          serverMessage = errorBody?.message || '';
        } catch {
          // Ignore non-JSON error responses
        }
        setRecipes([]);
        setError(getApiErrorMessage(response.status, serverMessage));
        return;
      }

      const data = await response.json();
      setRecipes(Array.isArray(data.results) ? data.results : []);
    } catch {
      setRecipes([]);
      setError(
        'Network error: Unable to reach the Spoonacular API. Please check your internet connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    searchRecipes(query);
  };

  const handleQuickSearch = (term) => {
    setQuery(term);
    searchRecipes(term);
  };

  return (
    <div className="container page">
      <section className="hero">
        <h1 className="hero__title">Discover Delicious Recipes</h1>
        <p className="hero__subtitle">
          Search thousands of recipes powered by the Spoonacular API. Click any recipe card to
          view ingredients and step-by-step cooking instructions.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="recipe-search-input">
            Search recipes
          </label>
          <input
            id="recipe-search-input"
            type="text"
            className="input search-form__input"
            placeholder="Search by dish or ingredient (e.g., pasta, chicken, avocado)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn btn--primary search-form__btn" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="suggestions" aria-label="Quick search suggestions">
          <span className="suggestions__label">Try:</span>
          {SUGGESTED_QUERIES.map((term) => (
            <button
              key={term}
              type="button"
              className="chip"
              onClick={() => handleQuickSearch(term)}
              disabled={loading}
            >
              {term}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="alert alert--error" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && (
        <div className="state-box" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Searching Spoonacular for recipes...</p>
        </div>
      )}

      {!loading && !error && hasSearched && recipes.length === 0 && (
        <div className="state-box">
          <p className="state-box__title">No recipes found</p>
          <p className="state-box__text">
            No results matched &ldquo;{query.trim()}&rdquo;. Try a different keyword or ingredient.
          </p>
        </div>
      )}

      {!loading && !error && !hasSearched && (
        <div className="state-box state-box--subtle">
          <p className="state-box__title">Ready to cook?</p>
          <p className="state-box__text">
            Enter a recipe name or ingredient above and click <strong>Search</strong> to fetch live
            results.
          </p>
        </div>
      )}

      {!loading && recipes.length > 0 && (
        <section aria-label="Search results">
          <div className="results-header">
            <h2 className="results-header__title">Results ({recipes.length})</h2>
          </div>

          <div className="recipe-grid">
            {recipes.map((recipe) => (
              <article key={recipe.id} className="recipe-card">
                <Link to={`/recipe/${recipe.id}`} className="recipe-card__link">
                  <div className="recipe-card__media">
                    {recipe.image ? (
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="recipe-card__image"
                        loading="lazy"
                      />
                    ) : (
                      <div className="recipe-card__placeholder">No image available</div>
                    )}
                  </div>
                  <div className="recipe-card__body">
                    <h3 className="recipe-card__title">{recipe.title}</h3>
                    <span className="recipe-card__cta">View Recipe →</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
