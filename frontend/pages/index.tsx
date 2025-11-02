import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useKeycloakClient } from '../utils/keycloak';
import Layout from '../components/Layout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { FiTrendingUp, FiCheckCircle } from 'react-icons/fi';
ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

export default function Home() {
  const { keycloak, ready } = useKeycloakClient();
  const isAuthed = ready && Boolean(keycloak?.authenticated);
  const roles: string[] = (keycloak?.tokenParsed?.realm_access?.roles || []);
  const isAdmin = roles.includes('admin') || roles.includes('super-admin');
  const isOperator = roles.includes('it') || roles.includes('maintenance');
  const isUser = !isAdmin && !isOperator && roles.includes('user');
  const [analytics, setAnalytics] = useState<{ monthly: any[]; slaCompliance: any[] } | null>(null);
  const [itStats, setItStats] = useState<{ items: any[] } | null>(null);
  const [userTickets, setUserTickets] = useState<any[]>();
  const [publicMonthly, setPublicMonthly] = useState<any[] | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    const headers = keycloak?.token ? { Authorization: `Bearer ${keycloak.token}` } : undefined;
    if (isAdmin) {
      axios.get('http://localhost:4000/api/tickets/analytics', { headers })
        .then(res => setAnalytics(res.data))
        .catch(() => setError('Gagal memuat data analitik'));
    }
    if (isOperator) {
      axios.get('http://localhost:4000/api/tickets/assigned-stats', { headers })
        .then(res => setItStats(res.data))
        .catch(() => setError('Gagal memuat statistik operator'));
    }
    if (isUser) {
      axios.get('http://localhost:4000/api/tickets', { headers })
        .then(res => setUserTickets(res.data?.items || []))
        .catch(() => setError('Gagal memuat tiket user'));
    }
    if (!isAuthed) {
      axios.get('http://localhost:4000/api/tickets/public-monthly-stats')
        .then(res => setPublicMonthly(res.data))
        .catch(() => setError('Gagal memuat statistik publik'));
    }
  }, [ready, isAdmin, isOperator, isUser, isAuthed, keycloak?.token]);

  // --- Dashboard admin ---
  if (isAdmin) {
    return (
      <Layout>
        <h1 className="text-3xl font-bold mb-8 text-blue-800">Dashboard Admin</h1>
        <div className="grid md:grid-cols-2 gap-8">
          <Card title="SLA Compliance per Bulan (%)">
            {analytics ? (
              <Line data={{
                labels: analytics.slaCompliance.map((x: any) => x.bulan),
                datasets: [
                  { label: '% Tiket Closed Sesuai SLA', data: analytics.slaCompliance.map((x: any) => x.compliance), borderColor: 'rgb(37,99,235)', backgroundColor: 'rgba(37,99,235,0.2)' }
                ],
              }} options={{ responsive: true, scales: { y: { min: 0, max: 100, title: { display: true, text: '%' } } } }} />
            ) : error ? <p className="text-red-400">{error}</p> : <p>Memuat...</p>}
          </Card>
          <Card title="Jumlah Tiket per Bulan (Total vs Closed)">
            {analytics ? (
              <Bar data={{
                labels: analytics.monthly.map((x: any) => x.bulan),
                datasets: [
                  { label: 'Total', data: analytics.monthly.map((x: any) => x.total), backgroundColor: 'rgba(59,130,246,0.7)' },
                  { label: 'Closed', data: analytics.monthly.map((x: any) => x.closed), backgroundColor: 'rgba(16,185,129,0.7)' },
                ],
              }} options={{ responsive: true, scales: { y: { beginAtZero: true } } }} />
            ) : error ? <p className="text-red-400">{error}</p> : <p>Memuat...</p>}
          </Card>
        </div>
      </Layout>
    );
  }

  // --- Dashboard Operator (IT/Maintenance) ---
  if (isOperator) {
    return (
      <Layout>
        <h1 className="text-3xl font-bold mb-8 text-yellow-600">Dashboard Operator</h1>
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <Card title={undefined} className="flex flex-col gap-2">
            <div className="flex gap-2 items-center text-slate-500"><FiTrendingUp /> Assigned (12 bulan terakhir)</div>
            <div className="text-3xl font-bold text-blue-600">{itStats?.items?.reduce((acc, cur) => acc + (cur.assigned || 0), 0)}</div>
          </Card>
          <Card title={undefined} className="flex flex-col gap-2">
            <div className="flex gap-2 items-center text-slate-500"><FiCheckCircle /> Closed</div>
            <div className="text-3xl font-bold text-green-500">{itStats?.items?.reduce((acc, cur) => acc + (cur.closed || 0), 0)}</div>
          </Card>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <Card title="Grafik Assigned/Closed">
            {itStats ? (
              <Bar
                data={{
                  labels: itStats.items.map((x: any) => x.bulan),
                  datasets: [
                    { label: 'Assigned', data: itStats.items.map((x: any) => x.assigned), backgroundColor: 'rgba(59,130,246,0.7)' },
                    { label: 'Closed', data: itStats.items.map((x: any) => x.closed), backgroundColor: 'rgba(16,185,129,0.7)' },
                  ]
                }} options={{ responsive: true, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true } } }}
              />
            ) : error ? <p className="text-red-400">{error}</p> : <p>Memuat...</p>}
          </Card>
          {/* Option: info assignment dan peringkat */}
        </div>
      </Layout>
    );
  }

  // --- Dashboard User Biasa ---
  if (isUser) {
    const open = (userTickets || []).filter((x) => x.status === 'open').length;
    const closed = (userTickets || []).filter((x) => x.status === 'closed').length;
    return (
      <Layout>
        <h1 className="text-3xl font-bold mb-8 text-emerald-700">Dashboard Pengguna</h1>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="flex flex-col gap-2" title={undefined}>
            <div className="flex gap-2 items-center text-slate-500"><FiTrendingUp /> Open</div>
            <div className="text-3xl font-bold text-yellow-500">{open}</div>
          </Card>
          <Card className="flex flex-col gap-2" title={undefined}>
            <div className="flex gap-2 items-center text-slate-500"><FiCheckCircle /> Closed</div>
            <div className="text-3xl font-bold text-green-500">{closed}</div>
          </Card>
          <Card className="flex flex-col gap-4 items-center justify-center">
            <a href="/tickets/create" className="mt-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition">Buat Tiket Baru</a>
            {/* push helper text to the bottom of the Card */}
            <div className="text-xs text-slate-500 text-center mt-auto">Laporkan masalah atau permintaan baru.</div>
          </Card>
        </div>
        <Card title="Tiket Terakhir Saya">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="py-2 px-3 font-semibold">Judul</th>
                  <th className="py-2 px-3 font-semibold">Status</th>
                  <th className="py-2 px-3 font-semibold">Waktu Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {(userTickets || []).slice(0,5).map((x) => (
                  <tr key={x.id} className="even:bg-slate-50">
                    <td className="py-2 px-3">{x.title}</td>
                    <td className="py-2 px-3"><span className={x.status === 'closed' ? 'badge bg-green-200 text-green-700 px-2 py-1 rounded-full' : 'badge bg-yellow-200 text-yellow-700 px-2 py-1 rounded-full'}>{x.status}</span></td>
                    <td className="py-2 px-3">{x.created_at ? new Date(x.created_at).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Layout>
    );
  }

  // --- Dashboard Publik (belum login) ---
  if (!isAuthed) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[70vh]">
          <div className="w-full max-w-md mx-auto">
            <Card>
              <h1 className="text-2xl font-bold mb-6 text-center text-blue-700">Statistik Tiket Publik</h1>
              <div className="mb-6">
                {publicMonthly === null ? (<p className="text-center text-slate-400">Memuat...</p>)
                  : publicMonthly.length === 0 ? (<p className="text-center text-red-400">Gagal memuat data atau belum ada tiket.</p>)
                  : (<Bar
                      data={{ labels: publicMonthly.map((x) => x.bulan), datasets: [ { label: 'Total Tiket', data: publicMonthly.map((x) => x.total), backgroundColor: 'rgba(59,130,246,0.7)' } ]}}
                      options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />)}
              </div>
              <div className="flex flex-col gap-2 items-center justify-center mt-8">
                <p className="text-slate-500 text-center mb-2">Login untuk melihat detail dashboard sesuai role dan membuat tiket.</p>
                <a href="/auth/login" className="inline-block w-full md:w-auto px-8 py-3 rounded-xl text-white bg-blue-600 hover:bg-blue-700 font-semibold text-lg shadow-md text-center transition">Login ke Sistem</a>
              </div>
            </Card>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-xl mx-auto mt-12 p-6 text-center bg-slate-900 rounded-xl border border-slate-700">
        <p className="text-lg text-slate-200 font-medium mb-1">Selamat Datang!</p>
        <p className="text-slate-400">Login untuk melihat ringkasan tiket atau analitik sesuai role Anda.</p>
      </div>
    </Layout>
  );
}


