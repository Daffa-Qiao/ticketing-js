import { useEffect } from 'react';
import { useKeycloakClient } from '../utils/keycloak';

// Halaman untuk memicu login Keycloak
export default function Login() {
  const { keycloak } = useKeycloakClient();
  useEffect(() => {
    if (keycloak && !keycloak.authenticated) {
      keycloak.login();
    }
  }, [keycloak]);
  return <p>Mengarahkan ke login...</p>;
}


