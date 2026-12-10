import { useState, useEffect } from 'react';

export const API_KEY_STORAGE_KEY = 'spoonacular_api_key';
export const PLACEHOLDER_API_KEY = 'PASTE_YOUR_SPOONACULAR_API_KEY_HERE';

function sanitizeApiKey(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed === PLACEHOLDER_API_KEY) return '';
  return trimmed;
}

export function getEnvApiKey() {
  return sanitizeApiKey(import.meta.env.VITE_SPOONACULAR_API_KEY);
}

export function getStoredApiKey() {
  try {
    return sanitizeApiKey(localStorage.getItem(API_KEY_STORAGE_KEY));
  } catch {
    return '';
  }
}

export function getSpoonacularApiKey() {
  return getEnvApiKey() || getStoredApiKey() || '';
}

export default function ApiKeyBar({ apiKey, isOpen, onClose, onApiKeyChange }) {
  const [inputValue, setInputValue] = useState(() => getStoredApiKey());
  const [showKey, setShowKey] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const envKey = getEnvApiKey();

  useEffect(() => {
    setInputValue(getStoredApiKey());
  }, [apiKey]);

  const shouldShow = !apiKey || isOpen;
  if (!shouldShow) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const cleaned = sanitizeApiKey(inputValue);
    if (!cleaned) {
      setStatusMessage('Please enter a valid Spoonacular API key.');
      return;
    }

    try {
      localStorage.setItem(API_KEY_STORAGE_KEY, cleaned);
    } catch {
      setStatusMessage('Could not save key to localStorage in this browser.');
      return;
    }

    const updatedKey = getSpoonacularApiKey();
    onApiKeyChange(updatedKey);
    setStatusMessage('API key saved to localStorage.');
  };

  const handleClear = () => {
    try {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    } catch {
      // Ignore storage errors when clearing
    }
    setInputValue('');
    const updatedKey = getSpoonacularApiKey();
    onApiKeyChange(updatedKey);
    setStatusMessage(
      envKey
        ? 'Cleared saved key. Environment key (.env.local) is still active.'
        : 'Saved API key cleared.'
    );
  };

  return (
    <section className="api-key-bar" aria-label="Spoonacular API Key configuration">
      <div className="container api-key-bar__inner">
        <div className="api-key-bar__header">
          <div>
            <h2 className="api-key-bar__title">
              {apiKey ? 'Spoonacular API Key Settings' : 'Spoonacular API Key Required'}
            </h2>
            <p className="api-key-bar__subtitle">
              {envKey ? (
                <>
                  Using key from <code>VITE_SPOONACULAR_API_KEY</code> environment variable.
                </>
              ) : (
                <>
                  Enter your Spoonacular API key below (saved locally in your browser via{' '}
                  <code>localStorage</code>) or set <code>VITE_SPOONACULAR_API_KEY</code> in{' '}
                  <code>.env.local</code>.
                </>
              )}
            </p>
          </div>
          {apiKey && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onClose}
              aria-label="Close API key banner"
            >
              Close
            </button>
          )}
        </div>

        <form className="api-key-bar__form" onSubmit={handleSave}>
          <label className="sr-only" htmlFor="spoonacular-api-key-input">
            Spoonacular API Key
          </label>
          <div className="api-key-bar__input-group">
            <input
              id="spoonacular-api-key-input"
              type={showKey ? 'text' : 'password'}
              className="input"
              placeholder="Paste your Spoonacular API key..."
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (statusMessage) setStatusMessage('');
              }}
              autoComplete="off"
            />
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setShowKey((prev) => !prev)}
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>

          <div className="api-key-bar__actions">
            <button type="submit" className="btn btn--primary">
              Save Key
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleClear}
              disabled={!getStoredApiKey() && !inputValue}
            >
              Clear Key
            </button>
          </div>
        </form>

        {statusMessage && (
          <p className="api-key-bar__status" role="status">
            {statusMessage}
          </p>
        )}
      </div>
    </section>
  );
}
