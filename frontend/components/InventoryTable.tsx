// Tabel sederhana untuk menampilkan inventory
export default function InventoryTable({ items }: { items: any[] }) {
  return (
    <table border={1} cellPadding={6} cellSpacing={0}>
      <thead>
        <tr>
          <th>Nama</th>
          <th>Kategori</th>
          <th>Jumlah</th>
          <th>Lokasi</th>
        </tr>
      </thead>
      <tbody>
        {items.map((x, idx) => (
          <tr key={idx}>
            <td>{x.name}</td>
            <td>{x.category}</td>
            <td>{x.quantity}</td>
            <td>{x.location}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}



