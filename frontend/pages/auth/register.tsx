import Layout from '../../components/Layout';
import AuthCard from '../../components/AuthCard';
import { useKeycloakClient } from '../../utils/keycloak';
import { startLogin, startRegister } from '../../utils/auth';

// Halaman Register (menggunakan Keycloak)
export default function RegisterPage() {
  const { keycloak, ready } = useKeycloakClient();

  return (
    <Layout>
      <AuthCard
        title="Buat Akun"
        description={!ready ? 'Menyiapkan otentikasi...' : 'Pendaftaran dilakukan melalui Keycloak.'}
        primaryText={!ready ? 'Memuat...' : 'Daftar'}
        onPrimary={() => startRegister()}
        secondaryText={ready ? 'Sudah punya akun? Login' : undefined}
        onSecondary={() => startLogin()}
      />
    </Layout>
  );
}


