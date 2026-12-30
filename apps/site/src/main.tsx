import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
// Published package CSS (@steadyblocks/tokens@0.2.0 from npm): the site
// dogfoods the exact artifact users install, not workspace source.
import '@steadyblocks/tokens/tokens.css';
import '@steadyblocks/tokens/button.css';
import '@steadyblocks/tokens/input.css';
import '@steadyblocks/tokens/dialog.css';
import '@steadyblocks/tokens/card.css';
import '@steadyblocks/tokens/display.css';
import '@steadyblocks/tokens/form.css';
import '@steadyblocks/tokens/disclosure.css';
import '@steadyblocks/tokens/layout.css';
import '@steadyblocks/tokens/overlay.css';
import '@steadyblocks/tokens/form-advanced.css';
import '@steadyblocks/tokens/data.css';
import '@steadyblocks/tokens/navigation.css';
import '@steadyblocks/tokens/agent-chat.css';
import '@steadyblocks/tokens/feedback.css';
import '@steadyblocks/tokens/advanced-inputs.css';
import '@steadyblocks/tokens/final-components.css';
import './styles.css';
import App from './App';
import { ComfortProvider } from './comfort';
import { FrameworkProvider } from './framework';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ComfortProvider><FrameworkProvider>
      <App />
    </FrameworkProvider></ComfortProvider>
  </StrictMode>,
);
