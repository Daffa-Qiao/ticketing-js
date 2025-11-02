import { useEffect, useState } from 'react';
import axios from 'axios';
import { useKeycloakClient } from '../../utils/keycloak';
import Layout from '../../components/Layout';
import InventoryTable from '../../components/InventoryTable';
import Card from '../../components/ui/Card';

// Halaman daftar inventory
export default function InventoryPage() {
  const { keycloak, ready } = useKeycloakClient();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const run = async () => {
      const token = keycloak?.token;
      const res = await axios.get('http://localhost:4000/api/inventory', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      setItems(res.data.items || []);
    };
    if (ready) run();
  }, [ready, keycloak?.token]);

  return (
    <Layout>
      <Card title="Inventory">
        <InventoryTable items={items} />
      </Card>
    </Layout>
  );
}


