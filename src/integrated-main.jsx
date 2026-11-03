// The workspace keeps its financial services; OpenDesign's Apple-inspired
// presentation is applied through the final stylesheet without changing data.
import './workspace/styles.css';
import './workspace/intelligence.css';
import './workspace/downloads.css';
import './workspace/auth.css';
import './workspace/apple.css';
import { initAuth } from './workspace/auth.mjs';
initAuth().then(() => import('./workspace/app.mjs'));
