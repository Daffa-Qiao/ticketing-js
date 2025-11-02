import { getKeycloakClient } from './keycloak';

// Simpan tujuan redirect setelah login/register
export function setPostLoginRedirect(path: string) {
	try {
		localStorage.setItem('postLoginRedirect', path || '/');
	} catch {}
}

export function consumePostLoginRedirect(): string | null {
	try {
		const v = localStorage.getItem('postLoginRedirect');
		if (v) localStorage.removeItem('postLoginRedirect');
		return v;
	} catch {
		return null;
	}
}

export function startLogin() {
	const kc = getKeycloakClient();
	setPostLoginRedirect(window.location.pathname + window.location.search);
	kc.login({ redirectUri: window.location.origin });
}

export function startRegister() {
	const kc = getKeycloakClient();
	setPostLoginRedirect(window.location.pathname + window.location.search);
	kc.login({ action: 'register', redirectUri: window.location.origin });
}


