import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';
import { Field, Input, Select, Textarea } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { useKeycloakClient } from '../../utils/keycloak';

// Halaman admin untuk CRUD tipe tiket
export default function AdminTicketTypes() {
  const { keycloak, ready } = useKeycloakClient();
  const headers = keycloak?.token ? { Authorization: `Bearer ${keycloak.token}` } : undefined;
  const [items, setItems] = useState<any[]>([]);
  const [sla, setSla] = useState<any[]>([]);
  const [form, setForm] = useState<{ id?: string; name: string; sla_id?: string; description?: string }>({ name: '' });
  const [error, setError] = useState<string | null>(null);

  const canLoad = useMemo(() => ready && keycloak?.authenticated, [ready, keycloak?.authenticated]);

  async function loadAll() {
    try {
      const [tt, s] = await Promise.all([
        axios.get('http://localhost:4000/api/ticket-types', { headers }),
        axios.get('http://localhost:4000/api/sla', { headers }),
      ]);
      setItems(tt.data?.items || []);
      setSla(s.data?.items || []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gagal memuat data');
    }
  }

  useEffect(() => {
    if (!canLoad) return;
    loadAll();
  }, [canLoad, keycloak?.token]);

  async function save() {
    try {
      if (form.id) {
        await axios.put(`http://localhost:4000/api/ticket-types/${form.id}`, form, { headers });
      } else {
        await axios.post('http://localhost:4000/api/ticket-types', form, { headers });
      }
      setForm({ name: '' });
      loadAll();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gagal menyimpan');
    }
  }

  async function remove(id: string) {
    try {
      await axios.delete(`http://localhost:4000/api/ticket-types/${id}`, { headers });
      loadAll();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Gagal menghapus');
    }
  }

  function edit(x: any) {
    setForm({ id: x.id, name: x.name, sla_id: x.sla_id || undefined, description: x.description || '' });
  }

  return (
    <Layout>
      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Daftar Tipe Tiket">
          {!canLoad ? (
            <p className="text-sm text-slate-400">Memuat...</p>
          ) : error ? (
            <p className="text-sm text-red-400">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table min-w-full">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>SLA</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((x) => (
                    <tr key={x.id}>
                      <td>{x.name}</td>
                      <td>{sla.find((s) => s.id === x.sla_id)?.name || '-'}</td>
                      <td className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button onClick={() => edit(x)}>Edit</Button>
                          <Button onClick={() => remove(x.id)}>Hapus</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title={form.id ? 'Ubah Tipe Tiket' : 'Tambah Tipe Tiket'}>
          <div className="grid gap-3 max-w-md">
            <Field label="Nama">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Misal: Perangkat" />
            </Field>
            <Field label="SLA">
              <Select value={form.sla_id || ''} onChange={(e) => setForm({ ...form, sla_id: e.target.value || undefined })}>
                <option value="">- Pilih SLA -</option>
                {sla.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Deskripsi">
              <Textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <div className="flex gap-2">
              <Button variant="primary" onClick={save}>{form.id ? 'Simpan Perubahan' : 'Simpan'}</Button>
              {form.id ? <Button onClick={() => setForm({ name: '' })}>Batal</Button> : null}
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
}


