import { useState } from 'react';
import axios from 'axios';
import { useKeycloakClient } from '../../utils/keycloak';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';
import { Field, Input, Textarea } from '../../components/ui/Field';
import Button from '../../components/ui/Button';

// Halaman untuk menambah item inventory
export default function InventoryCreatePage() {
  const { keycloak } = useKeycloakClient();
  const [form, setForm] = useState({ name: '', category: '', quantity: 0, location: '', description: '' });

  async function submit() {
    const token = keycloak?.token;
    await axios.post('http://localhost:4000/api/inventory', form, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    });
    alert('Item ditambahkan');
  }

  return (
    <Layout>
      <Card title="Tambah Inventory" className="" >
        <div className="stack" style={{ maxWidth: 520 }}>
          <Field label="Nama">
            <Input placeholder="Nama item" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Kategori">
            <Input placeholder="Kategori" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
          <Field label="Jumlah">
            <Input type="number" placeholder="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
          </Field>
          <Field label="Lokasi">
            <Input placeholder="Lokasi" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </Field>
          <Field label="Deskripsi">
            <Textarea placeholder="Deskripsi item" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Button variant="primary" onClick={submit}>Simpan</Button>
        </div>
      </Card>
    </Layout>
  );
}



