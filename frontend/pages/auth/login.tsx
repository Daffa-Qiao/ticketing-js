import Layout from '../../components/Layout';
import AuthCard from '../../components/AuthCard';
import { useKeycloakClient } from '../../utils/keycloak';
import { startLogin, startRegister } from '../../utils/auth';

// Halaman Login (menggunakan Keycloak)
export default function LoginPage() {
  const { keycloak, ready } = useKeycloakClient();

  return (
    <Layout>
      <AuthCard
        title="Masuk ke Sistem"
        description={!ready ? 'Menyiapkan otentikasi...' : 'Gunakan akun Keycloak Anda untuk masuk.'}
        primaryText={!ready ? 'Memuat...' : 'Login dengan Keycloak'}
        onPrimary={() => startLogin()}
        secondaryText={ready ? 'Daftar' : undefined}
        onSecondary={() => startRegister()}
      />
    </Layout>
  );
}


