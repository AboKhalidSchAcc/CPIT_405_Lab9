import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ApiKeyBar, { getSpoonacularApiKey } from './components/ApiKeyBar';
import Home from './pages/Home';
import RecipeDetails from './pages/RecipeDetails';

export default function App() {
  const [apiKey, setApiKey] = useState(() => getSpoonacularApiKey());
  const [showApiKeyBar, setShowApiKeyBar] = useState(false);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          hasApiKey={Boolean(apiKey)}
          showApiKeyBar={showApiKeyBar}
          onToggleApiKeyBar={() => setShowApiKeyBar((prev) => !prev)}
        />
        <ApiKeyBar
          apiKey={apiKey}
          isOpen={showApiKeyBar}
          onClose={() => setShowApiKeyBar(false)}
          onApiKeyChange={(nextKey) => {
            setApiKey(nextKey);
            if (nextKey) {
              setShowApiKeyBar(false);
            }
          }}
        />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home apiKey={apiKey} />} />
            <Route path="/recipe/:id" element={<RecipeDetails apiKey={apiKey} />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="container footer__inner">
            <span>CPIT-405 Lab 9 — Working with APIs in React.js</span>
            <span>Powered by Spoonacular API</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
