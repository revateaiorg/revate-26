import { createRoot, hydrateRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import './index.css'
import Home from './pages/Home.jsx'
import DemoPage from './pages/DemoPage.jsx'

const container = document.getElementById('app');
const Page = window.location.pathname.replace(/\/$/, '') === '/demo' ? DemoPage : Home;
const app = <StrictMode><Page /></StrictMode>;
// Hydrate production's pre-rendered content; Vite development starts empty.
if (container.querySelector('*')) hydrateRoot(container, app);
else createRoot(container).render(app);
