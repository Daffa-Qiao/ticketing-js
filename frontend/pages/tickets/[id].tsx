import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useKeycloakClient } from '../../utils/keycloak';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';

// Detail tiket sederhana
export default function TicketDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { keycloak } = useKeycloakClient();
  const [ticket, setTicket] = useState<any | null>(null);

  useEffect(() => {
    if (!id) return;
    const run = async () => {
      const token = keycloak?.token;
      // API detail belum diimplementasikan, ini hanya placeholder
      setTicket({ id, title: `Tiket ${id}`, description: 'Detail tiket...' });
    };
    run();
  }, [id, keycloak?.token]);

  if (!ticket) return <Layout><Card><p>Memuat...</p></Card></Layout>;

  return (
    <Layout>
      <Card title="Detail Tiket">
        <pre>{JSON.stringify(ticket, null, 2)}</pre>
      </Card>
    </Layout>
  );
}


