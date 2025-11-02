import type { AppProps } from 'next/app';
import '../styles/globals.css';

// Aplikasi Next.js tanpa SSR Keycloak (menggunakan keycloak-js di client)
export default function MyApp({ Component, pageProps, router }: AppProps) {
  return <Component {...pageProps} key={router.route} />;
}


