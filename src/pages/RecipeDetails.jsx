import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function stripHtmlToText(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body.textContent || '').replace(/\s+\n/g, '\n').trim();
  }
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function getDetailsErrorMessage(status, serverMessage) {
  if (status === 401) {
    return 'Unauthorized (HTTP 401): Please check your Spoonacular API Key and make sure it is valid.';
  }
  if (status === 402) {
    return 'API Quota Reached (HTTP 402): Your Spoonacular daily request limit has been exceeded.';
  }
  if (status === 404) {
    return 'Recipe Not Found (HTTP 404): This recipe ID could not be found on Spoonacular.';
  }
  return serverMessage
    ? `Request failed (HTTP ${status}): ${serverMessage}`
    : `Failed to load recipe details (HTTP ${status}).`;
}

export default function RecipeDetails({ apiKey }) {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!apiKey) {
      setRecipe(null);
      setLoading(false);
      setError(
        'No Spoonacular API key is configured. Please enter your API key in the banner above or in .env.local.'
      );
      return;
    }

    const controller = new AbortController();

    async function fetchRecipeDetails() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `https://api.spoonacular.com/recipes/${encodeURIComponent(
            id
          )}/information?apiKey=${apiKey}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          let serverMessage = '';
          try {
            const errorBody = await response.json();
            serverMessage = errorBody?.message || '';
          } catch {
            // Ignore non-JSON error responses
          }
          setRecipe(null);
          setError(getDetailsErrorMessage(response.status, serverMessage));
          return;
        }

        const data = await response.json();
        setRecipe(data);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setRecipe(null);
        setError(
          'Network error: Unable to load recipe details. Please check your internet connection and try again.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRecipeDetails();

    return () => {
      controller.abort();
    };
  }, [id, apiKey]);

  const instructionSections = Array.isArray(recipe?.analyzedInstructions)
    ? recipe.analyzedInstructions.filter(
        (section) => Array.isArray(section.steps) && section.steps.length > 0
      )
    : [];

  const plainTextInstructions =
    instructionSections.length === 0 ? stripHtmlToText(recipe?.instructions) : '';

  return (
    <div className="container page">
      <div className="details-nav">
        <Link to="/" className="btn btn--ghost">
          ← Back to Search
        </Link>
      </div>

      {loading && (
        <div className="state-box" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading recipe details...</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert--error" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && recipe && (
        <article className="recipe-details">
          <div className="recipe-details__hero">
            <div className="recipe-details__image-wrap">
              {recipe.image ? (
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  className="recipe-details__image"
                />
              ) : (
                <div className="recipe-card__placeholder">No image available</div>
              )}
            </div>

            <div className="recipe-details__summary">
              <h1 className="recipe-details__title">{recipe.title}</h1>

              <div className="recipe-details__meta">
                {typeof recipe.readyInMinutes === 'number' && (
                  <div className="meta-pill">
                    <span className="meta-pill__label">Ready in</span>
                    <span className="meta-pill__value">{recipe.readyInMinutes} mins</span>
                  </div>
                )}
                {typeof recipe.servings === 'number' && (
                  <div className="meta-pill">
                    <span className="meta-pill__label">Servings</span>
                    <span className="meta-pill__value">{recipe.servings}</span>
                  </div>
                )}
              </div>

              <div className="diet-tags">
                {recipe.vegetarian && <span className="tag">Vegetarian</span>}
                {recipe.vegan && <span className="tag">Vegan</span>}
                {recipe.glutenFree && <span className="tag">Gluten-Free</span>}
                {recipe.dairyFree && <span className="tag">Dairy-Free</span>}
              </div>
            </div>
          </div>

          <div className="recipe-details__content">
            <section className="panel" aria-labelledby="ingredients-heading">
              <h2 id="ingredients-heading" className="panel__title">
                Ingredients
              </h2>
              {Array.isArray(recipe.extendedIngredients) &&
              recipe.extendedIngredients.length > 0 ? (
                <ul className="ingredients-list">
                  {recipe.extendedIngredients.map((ingredient, index) => (
                    <li
                      key={`${ingredient.id ?? 'ing'}-${index}`}
                      className="ingredients-list__item"
                    >
                      {ingredient.original || ingredient.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No ingredients listed for this recipe.</p>
              )}
            </section>

            <section className="panel" aria-labelledby="instructions-heading">
              <h2 id="instructions-heading" className="panel__title">
                Instructions
              </h2>

              {instructionSections.length > 0 ? (
                <div className="instruction-sections">
                  {instructionSections.map((section, sectionIdx) => (
                    <div key={`${section.name || 'section'}-${sectionIdx}`}>
                      {section.name && (
                        <h3 className="instruction-section__title">{section.name}</h3>
                      )}
                      <ol className="steps-list">
                        {section.steps.map((step) => (
                          <li key={step.number} className="steps-list__item">
                            <span className="steps-list__num">{step.number}</span>
                            <span className="steps-list__text">{step.step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              ) : plainTextInstructions ? (
                <div className="plain-instructions">
                  {plainTextInstructions
                    .split(/\n+/)
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                </div>
              ) : (
                <p className="muted">No instructions provided for this recipe.</p>
              )}
            </section>
          </div>
        </article>
      )}
    </div>
  );
}
