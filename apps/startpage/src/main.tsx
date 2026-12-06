import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ClerkProvider } from '@clerk/chrome-extension'
import { useAuth } from '@clerk/chrome-extension'
import { extensionUrl } from '../lib/browser'
import { PreviewAccessContext } from '../lib/preview-access'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const clerkSyncHost = import.meta.env.VITE_CLERK_SYNC_HOST

function AuthenticatedApp() {
  const { isSignedIn, getToken } = useAuth();
  return (
    <PreviewAccessContext.Provider value={{ enabled: isSignedIn === true, getToken }}>
      <App />
    </PreviewAccessContext.Provider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {publishableKey && extensionUrl ? (
      <ClerkProvider
        publishableKey={publishableKey}
        syncHost={clerkSyncHost}
        __experimental_syncHostListener
      >
        <AuthenticatedApp />
      </ClerkProvider>
    ) : (
      <PreviewAccessContext.Provider value={{ enabled: false }}>
        <App />
      </PreviewAccessContext.Provider>
    )}
  </StrictMode>,
)
