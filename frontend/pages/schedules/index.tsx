import { useEffect, useState } from 'react';
import axios from 'axios';
import { useKeycloakClient } from '../../utils/keycloak';
import Layout from '../../components/Layout';

// Halaman jadwal IT/Maintenance
export default function SchedulesPage() {
  const { keycloak, ready } = useKeycloakClient();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const run = async () => {
      const token = keycloak?.token;
      const res = await axios.get('http://localhost:4000/api/schedules', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      setItems(res.data.items || []);
    };
    if (ready) run();
  }, [ready, keycloak?.token]);

  return (
    <Layout>
      <h1>Jadwal</h1>
      <pre>{JSON.stringify(items, null, 2)}</pre>
    </Layout>
  );
}


