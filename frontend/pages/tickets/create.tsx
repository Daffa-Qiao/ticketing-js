import axios from 'axios';
import { useKeycloakClient } from '../../utils/keycloak';
import TicketForm from '../../components/TicketForm';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Swal from 'sweetalert2';

// Halaman untuk membuat tiket baru
export default function CreateTicketPage() {
  const { keycloak } = useKeycloakClient();

  async function handleSubmit(payload: any) {
    const result = await Swal.fire({
      title: 'Konfirmasi',
      text: 'Yakin ingin membuat tiket baru?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Buat!',
      cancelButtonText: 'Batal',
    });
    if (!result.isConfirmed) return;
    try {
      const token = keycloak?.token;
      await axios.post('http://localhost:4000/api/tickets', payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      Swal.fire('Berhasil!', 'Tiket berhasil dibuat.', 'success');
    } catch (err: any) {
      Swal.fire('Gagal', err?.response?.data?.message || err.message || 'Gagal membuat tiket', 'error');
    }
  }

  return (
    <Layout>
      <Card title="Buat Tiket">
        <TicketForm onSubmit={handleSubmit} />
      </Card>
    </Layout>
  );
}



