import axios from 'axios';

const KEYCLOAK_BASE = process.env.KEYCLOAK_BASE || 'http://localhost:8080';
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM || 'ticketing';
const KEYCLOAK_CLIENT_ID = process.env.KEYCLOAK_ADMIN_CLIENT_ID || '';
const KEYCLOAK_CLIENT_SECRET = process.env.KEYCLOAK_ADMIN_CLIENT_SECRET || '';

export async function getKeycloakAdminToken() {
  const url = `${KEYCLOAK_BASE}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`;
  const params = new URLSearchParams({
    client_id: KEYCLOAK_CLIENT_ID,
    client_secret: KEYCLOAK_CLIENT_SECRET,
    grant_type: 'client_credentials',
  });
  const res = await axios.post(url, params, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }});
  return res.data.access_token;
}

export async function createKeycloakUser({ username, email, firstName, lastName, password, enabled = true }: {
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  password: string;
  enabled?: boolean;
}) {
  const token = await getKeycloakAdminToken();
  const url = `${KEYCLOAK_BASE}/admin/realms/${KEYCLOAK_REALM}/users`;
  const body = {
    username,
    email,
    firstName,
    lastName,
    enabled,
    credentials: [
      { type: 'password', value: password, temporary: false },
    ],
  };
  const res = await axios.post(url, body, { headers: { Authorization: `Bearer ${token}` } });
  return res.data || true;
}


