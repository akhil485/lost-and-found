const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

/**
 * Ensure Google Identity Services script is loaded and oauth2 client is ready.
 */
export const loadGoogleGsiScript = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in the browser.'));
  }

  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google);
  }

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);

    const onReady = () => {
      if (window.google?.accounts?.oauth2) {
        resolve(window.google);
      } else {
        reject(new Error('Google Sign-In failed to initialize. Please try again.'));
      }
    };

    const onError = () => {
      reject(new Error('Unable to load Google Sign-In script. Check your internet connection or ad blocker.'));
    };

    if (existingScript) {
      // Wait briefly if script tag is already in DOM and loading
      let attempts = 0;
      const interval = setInterval(() => {
        attempts += 1;
        if (window.google?.accounts?.oauth2) {
          clearInterval(interval);
          resolve(window.google);
        } else if (attempts >= 50) {
          clearInterval(interval);
          onError();
        }
      }, 100);
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = onReady;
    script.onerror = onError;
    document.head.appendChild(script);
  });
};

/**
 * Trigger Google OAuth2 popup and resolve with an access_token.
 * Rejects with error.code === 'popup_closed' when the user dismisses the popup.
 */
export const requestGoogleAccessToken = async (clientId) => {
  const google = await loadGoogleGsiScript();

  return new Promise((resolve, reject) => {
    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: (response) => {
        if (response?.error) {
          const err = new Error(response.error_description || response.error || 'Google authentication failed.');
          err.code = response.error;
          reject(err);
          return;
        }
        if (!response?.access_token) {
          reject(new Error('No access token received from Google.'));
          return;
        }
        resolve(response.access_token);
      },
      error_callback: (err) => {
        if (err?.type === 'popup_closed') {
          const cancelErr = new Error('Google Sign-In popup was closed.');
          cancelErr.code = 'popup_closed';
          reject(cancelErr);
          return;
        }
        if (err?.type === 'popup_failed_to_open') {
          reject(new Error('Popup was blocked by your browser. Please allow popups for this site.'));
          return;
        }
        reject(new Error(err?.message || 'Google Sign-In failed.'));
      },
    });

    tokenClient.requestAccessToken({ prompt: 'select_account' });
  });
};
