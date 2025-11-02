import { useState } from 'react';
import axios from 'axios';
import { useKeycloakClient } from '../../utils/keycloak';
import Layout from '../../components/Layout';

// Halaman untuk mengunggah jadwal IT/Maintenance (format sederhana)
export default function UploadSchedulePage() {
  const { keycloak } = useKeycloakClient();
  const [payload, setPayload] = useState({ user_id: '', division: 'it', start_time: '', end_time: '' });

  async function submit() {
    const token = keycloak?.token;
    await axios.post('http://localhost:4000/api/schedules', payload, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    });
    alert('Jadwal diunggah');
  }

  return (
    <Layout>
      <h1>Unggah Jadwal</h1>
      <div style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
        <input placeholder="User ID" value={payload.user_id} onChange={(e) => setPayload({ ...payload, user_id: e.target.value })} />
        <select value={payload.division} onChange={(e) => setPayload({ ...payload, division: e.target.value })}>
          <option value="it">IT</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <input type="datetime-local" value={payload.start_time} onChange={(e) => setPayload({ ...payload, start_time: e.target.value })} />
        <input type="datetime-local" value={payload.end_time} onChange={(e) => setPayload({ ...payload, end_time: e.target.value })} />
        <button onClick={submit}>Unggah</button>
      </div>
    </Layout>
  );
}



