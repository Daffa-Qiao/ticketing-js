import Link from 'next/link';

// Komponen daftar tiket sederhana
export default function TicketList({ items }: { items: any[] }) {
  return (
    <ul>
      {items.map((t) => (
        <li key={t.id}>
          <Link href={`/tickets/${t.id}`}>{t.title || t.id}</Link>
        </li>
      ))}
    </ul>
  );
}



