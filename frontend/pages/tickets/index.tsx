import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useKeycloakClient } from '../../utils/keycloak';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';

// Daftar tiket sederhana
export default function TicketsPage() {
  const { keycloak, ready } = useKeycloakClient();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const run = async () => {
      const token = keycloak?.token;
      const res = await axios.get('http://localhost:4000/api/tickets', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      setItems(res.data.items || []);
    };
    if (ready) run();
  }, [ready, keycloak?.token]);

  return (
    <Layout>
      <Card title="Daftar Tiket">
        <ul>
          {items.map((t) => (
            <li key={t.id}>
              <Link href={`/tickets/${t.id}`}>{t.title || t.id}</Link>
            </li>
          ))}
        </ul>
      </Card>
    </Layout>
  );
}


