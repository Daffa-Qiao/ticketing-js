import { useState } from 'react';
import { Field, Input, Textarea } from './ui/Field';

// Form sederhana untuk membuat tiket
export default function TicketForm({ onSubmit }: { onSubmit: (payload: any) => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ title, description });
      }}
    >
      <Field label="Judul">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Masukkan judul tiket" />
      </Field>
      <Field label="Deskripsi">
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsikan masalah Anda" rows={5} />
      </Field>
      <button className="btn primary" type="submit">Buat Tiket</button>
    </form>
  );
}



