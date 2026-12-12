import { uid } from '../utils/helpers';
import { storage } from '../utils/storage';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const ACCOUNTS_KEY = 'auth_accounts';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

const nameFromEmail = (email) =>
  email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const makeUser = (name, email, provider = 'email') => ({
  id: uid(),
  name,
  email,
  provider,
  createdAt: Date.now(),
});

const getAccounts = () => storage.get(ACCOUNTS_KEY, []);

async function hashPassword(password) {
  if (!globalThis.crypto?.subtle) throw new Error('Secure password storage is not available in this browser.');
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function login({ email, password }) {
  await delay(900);
  const normalizedEmail = email.trim().toLowerCase();
  const account = getAccounts().find((item) => item.email === normalizedEmail);
  if (!account) throw new Error('No account found with this email. Create an account first.');
  if (await hashPassword(password) !== account.passwordHash) {
    throw new Error('Invalid email or password.');
  }
  return makeUser(account.name, normalizedEmail);
}

export async function signup({ name, email, password }) {
  await delay(1000);
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = getAccounts();
  if (accounts.some((item) => item.email === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const account = {
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
  };
  storage.set(ACCOUNTS_KEY, [...accounts, account]);
  return makeUser(account.name, account.email);
}

export async function loginWithGoogle() {
  if (!GOOGLE_CLIENT_ID) {
    throw new Error('Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID to .env.local.');
  }
  if (!window.google?.accounts?.oauth2) {
    await loadGoogleIdentityServices();
  }
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid email profile',
      callback: async (response) => {
        if (response.error) {
          reject(new Error(response.error_description || 'Google sign-in was cancelled or failed.'));
          return;
        }
        try {
          const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${response.access_token}` },
          });
          if (!profileResponse.ok) throw new Error('Could not read your Google account details.');
          const profile = await profileResponse.json();
          if (!profile.email) throw new Error('Google did not provide an email address.');
          resolve(makeUser(profile.name || nameFromEmail(profile.email), profile.email, 'google'));
        } catch (error) {
          reject(error instanceof Error ? error : new Error('Google sign-in failed.'));
        }
      },
      error_callback: () => reject(new Error('Google sign-in was cancelled or failed.')),
    });
    client.requestAccessToken();
  });
}

function loadGoogleIdentityServices() {
  return new Promise((resolve, reject) => {
    if (document.querySelector('script[data-google-identity-services]')) {
      const existing = document.querySelector('script[data-google-identity-services]');
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', () => reject(new Error('Could not load Google sign-in.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentityServices = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Google sign-in.'));
    document.head.appendChild(script);
  });
}

export async function requestPasswordReset() {
  await delay(900);
  return { ok: true };
}

export async function logout() {
  await delay(150);
  return { ok: true };
}
