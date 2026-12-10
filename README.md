# CPIT-405 Lab 9: Recipe Search & Details (React + Spoonacular API)

A Vite + React application built for **CPIT-405 Lab 9** demonstrating how to work with external REST APIs in React using `useState` + `fetch` on form submission, `useEffect` + `fetch` on route load, and client-side routing with `react-router-dom`.

## Features

- **Recipe Search (`/`)**: Search recipes on demand using `useState` and `fetch` when submitting the search form.
- **Recipe Details (`/recipe/:id`)**: Automatically loads full recipe information when the page mounts or when `:id` / API key changes using `useParams` and `useEffect`.
- **In-App & Env API Key Support**: Reads `VITE_SPOONACULAR_API_KEY` from Vite environment variables or falls back to a user-provided key stored in `localStorage` via the **API Key** bar.
- **Error Handling**: Clear feedback for missing keys, HTTP `401` (invalid key), HTTP `402` (daily quota reached), `404`, and network errors.

## Setup

### 1. Install dependencies & run locally

```bash
npm install
npm run dev
```

### 2. Configure your Spoonacular API Key

Get a free API key from [Spoonacular Food API](https://spoonacular.com/food-api). You can provide your key in either of two ways:

1. **Using `.env.local` (recommended for local development):**
   Copy `.env.example` to `.env.local` and replace the placeholder with your real key:
   ```env
   VITE_SPOONACULAR_API_KEY=your_actual_spoonacular_key
   ```
   Restart the Vite dev server after creating or editing `.env.local`.

2. **Using the UI API Key Bar (great for CodeSandbox or quick testing):**
   When no environment key is configured, the API Key banner opens automatically. You can also toggle it anytime from the **API Key** button in the top navigation bar to save or clear your key in `localStorage`.

> **Security Note:** Never commit `.env` or `.env.local` files containing real API keys. They are ignored by `.gitignore`.

## Spoonacular API Endpoints Used

1. **Complex Recipe Search** (called on form submit in `src/pages/Home.jsx`):
   ```
   GET https://api.spoonacular.com/recipes/complexSearch?apiKey={API_KEY}&query={QUERY}&number=12
   ```
2. **Recipe Information** (called on mount/update in `src/pages/RecipeDetails.jsx`):
   ```
   GET https://api.spoonacular.com/recipes/{id}/information?apiKey={API_KEY}
   ```

## Running on CodeSandbox.io

1. Push this `Lab9` folder (or your repository) to GitHub, or zip the `Lab9` directory (excluding `node_modules/` and `dist/`).
2. Go to [CodeSandbox.io](https://codesandbox.io/) and choose **Import from GitHub** (or **Create** -> **Import Project**).
3. Select the `Lab9` directory as the project root if importing from a monorepo.
4. CodeSandbox will detect Vite (`package.json` + `vite.config.js`), install dependencies, and start the dev server automatically.
5. In the running preview, paste your Spoonacular API key into the **API Key** banner (or add `VITE_SPOONACULAR_API_KEY` in CodeSandbox's **Environment Variables** settings).

## Build for Production

```bash
npm run build
```

This generates the production bundle in `dist/`.
