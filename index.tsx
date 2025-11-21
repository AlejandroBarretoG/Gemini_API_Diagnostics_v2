import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Polyfill process.env for the provided API key to work immediately in the browser environment
// In a real production build, this would be handled by a bundler (Vite/Webpack).
(window as any).process = {
  env: {
    API_KEY: "AIzaSyCjk5g2nAAClXrTY4LOSxAzS0YNE8lsSgw"
  }
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);