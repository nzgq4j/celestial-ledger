// BlueDeck entry (deck.html, served at /deck): administrators only; the server checks the role on every request.
import '@fontsource/work-sans/400.css';
import '@fontsource/work-sans/500.css';
import '@fontsource/work-sans/600.css';
import '@fontsource/work-sans/700.css';
import '@fontsource/work-sans/800.css';
import './deck.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Deck } from './Deck';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Deck />
  </StrictMode>,
);
