import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { useKeycloakClient } from '../../utils/keycloak';

// Halaman admin untuk pengaturan SLA (list + tambah)
export default function AdminSla() {
  const { keycloak, ready } = useKeycloakClient();
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', response_time: 60, resolution_time: 240 });
  const [error, setError] = useState<string | null>(null);

  const headers = keycloak?.token ? { Authorization: `Bearer ${keycloak.token}` } : undefined;

  async function load() {
    try {
      const r = await axios.get('http://localhost:4000/api/sla', { headers });
      setItems(r.data?.items || []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gagal memuat SLA');
    }
  }

  useEffect(() => {
    if (!ready || !keycloak?.authenticated) return;
    load();
  }, [ready, keycloak?.authenticated, keycloak?.token]);

  async function add() {
    try {
      await axios.post('http://localhost:4000/api/sla', form, { headers });
      setForm({ name: '', response_time: 60, resolution_time: 240 });
      load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gagal menambah SLA');
    }
  }

  return (
    <Layout>
      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Daftar SLA">
          {!ready ? (
            <p className="text-sm text-slate-400">Memuat...</p>
          ) : error ? (
            <p className="text-sm text-red-400">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table min-w-full">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Response (menit)</th>
                    <th>Resolution (menit)</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((x) => (
                    <tr key={x.id}>
                      <td>{x.name}</td>
                      <td>{x.response_time}</td>
                      <td>{x.resolution_time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Tambah SLA">
          <div className="grid gap-3 max-w-md">
            <Field label="Nama">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Standar" />
            </Field>
            <Field label="Response Time (menit)">
              <Input type="number" value={form.response_time} onChange={(e) => setForm({ ...form, response_time: Number(e.target.value) })} />
            </Field>
            <Field label="Resolution Time (menit)">
              <Input type="number" value={form.resolution_time} onChange={(e) => setForm({ ...form, resolution_time: Number(e.target.value) })} />
            </Field>
            <Button variant="primary" onClick={add}>Simpan</Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}


