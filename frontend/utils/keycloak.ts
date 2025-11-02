import Keycloak from 'keycloak-js';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { consumePostLoginRedirect } from './auth';

// Konfigurasi Keycloak
export const keycloakCfg: Keycloak.KeycloakConfig = {
  url: process.env.NEXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080',
  realm: process.env.NEXT_PUBLIC_KEYCLOAK_REALM || 'TicketingInventory',
  clientId: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'frontend'
};

let keycloakSingleton: Keycloak | null = null;
let initInProgress: Promise<void> | null = null;

export function getKeycloakClient() {
  if (!keycloakSingleton) {
    keycloakSingleton = new Keycloak(keycloakCfg);
  }
  return keycloakSingleton;
}

// Hook sederhana untuk inisialisasi Keycloak di client
export function useKeycloakClient() {
  const keycloak = useMemo(() => (typeof window !== 'undefined' ? getKeycloakClient() : null), []);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!keycloak) return;
    const anyKc = keycloak as any;
    // Hindari inisialisasi ganda: gunakan flag pada instance + promise global
    if (anyKc.__inited) {
      setReady(true);
      return;
    }
    if (!initInProgress) {
      initInProgress = keycloak
        .init({
          onLoad: 'check-sso',
          pkceMethod: 'S256',
          silentCheckSsoRedirectUri:
            typeof window !== 'undefined' ? `${window.location.origin}/silent-check-sso.html` : undefined,
          checkLoginIframe: false,
          redirectUri: typeof window !== 'undefined' ? window.location.origin : undefined
        })
        .then(() => {
          anyKc.__inited = true;
        })
        .catch(() => {
          anyKc.__inited = true;
        })
        .finally(() => {
          setReady(true);
        });
    } else {
      initInProgress.finally(() => setReady(true));
    }
  }, [keycloak]);

  // Perbarui token secara berkala agar tidak kedaluwarsa
  useEffect(() => {
    if (!keycloak) return;
    const id = setInterval(() => {
      keycloak.updateToken(30).catch(() => {});
    }, 20000);
    return () => clearInterval(id);
  }, [keycloak]);

  // Sinkronisasi user ke backend saat sudah login
  useEffect(() => {
    if (!keycloak || !ready || !keycloak.authenticated) return;
    const token = keycloak.token;
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    axios
      .post('http://localhost:4000/api/auth/sync', {}, { headers })
      .then(() => {
        const dest = consumePostLoginRedirect();
        if (dest && typeof window !== 'undefined') {
          window.location.replace(dest);
        }
      })
      .catch(() => {});
  }, [keycloak, ready, keycloak?.authenticated]);

  return { keycloak, ready } as const;
}


