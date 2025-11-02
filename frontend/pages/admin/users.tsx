import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';
import { useKeycloakClient } from '../../utils/keycloak';

// Halaman admin untuk daftar pengguna (ambil dari tabel users backend)
export default function AdminUsers() {
  const { keycloak, ready } = useKeycloakClient();
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !keycloak?.authenticated) return;
    const headers = keycloak && keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : undefined;
    axios
      .get('http://localhost:4000/api/users', { headers })
      .then((r) => setItems(r.data?.items || []))
      .catch((e) => setError(e?.response?.data?.message || 'Gagal memuat pengguna'));
  }, [ready, keycloak?.authenticated, keycloak?.token]);

  const roles = keycloak?.tokenParsed?.realm_access?.roles || [];
  const isSuperAdmin = roles.includes('super-admin');
  // State untuk form tambah user
  const [form, setForm] = useState({ username: '', email: '', firstName: '', lastName: '', password: '' });
  const [creating, setCreating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Handler submit form user baru
  async function handleCreateUser(e: any) {
    e.preventDefault();
    setCreating(true); setSuccessMsg(''); setError(null);
    try {
      const headers = keycloak && keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : undefined;
      await axios.post('http://localhost:4000/api/auth/admin/create-user', form, { headers });
      // Sync user: email harus sama, agar tercatat ke DB lokal
      await axios.post('http://localhost:4000/api/auth/sync', {}, { headers });
      setSuccessMsg('User berhasil dibuat dan dicatat!');
      setForm({ username: '', email: '', firstName: '', lastName: '', password: '' });
      // Reload daftar user
      const res = await axios.get('http://localhost:4000/api/users', { headers });
      setItems(res.data?.items || []);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Gagal membuat user');
    } finally {
      setCreating(false);
    }
  }

  return (
    <Layout>
      <Card title="Admin - Pengguna">
        {ready && keycloak && isSuperAdmin && (
          <form className="mb-6 bg-slate-800 rounded p-4 flex flex-wrap gap-3 items-end" onSubmit={handleCreateUser}>
            <div>
              <label className="block text-xs mb-1">Username</label>
              <input type="text" required className="input" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs mb-1">Email</label>
              <input type="email" className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs mb-1">Nama Depan</label>
              <input type="text" className="input" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs mb-1">Nama Belakang</label>
              <input type="text" className="input" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs mb-1">Password</label>
              <input type="password" required className="input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
            <button disabled={creating} type="submit" className="btn btn-primary min-w-[112px]">{creating ? 'Menyimpan...' : 'Tambah User'}</button>
            {successMsg && <span className="text-green-400 text-sm ml-4">{successMsg}</span>}
            {error && <span className="text-red-400 text-xs ml-4">{error}</span>}
          </form>
        )}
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
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className="badge">{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </Layout>
  );
}


