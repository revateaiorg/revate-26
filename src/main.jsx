import { createRoot, hydrateRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import './index.css'
import App from './App.jsx'
import Demo from './components/Demo.jsx'

const container = document.getElementById('app');
const Page = window.location.pathname.replace(/\/$/, '') === '/demo' ? Demo : App;
const app = <StrictMode><Page /></StrictMode>;
// Hydrate production's pre-rendered content; Vite development starts empty.
if (container.querySelector('*')) hydrateRoot(container, app);
else createRoot(container).render(app);
