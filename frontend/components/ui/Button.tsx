import { ButtonHTMLAttributes } from 'react';

// Tombol gaya utama (Tailwind)
export default function Button({ className = '', variant = 'ghost', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'ghost' | 'primary' }) {
  const base = 'inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors';
  const styles =
    variant === 'primary'
      ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-700'
      : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-slate-700';
  const cls = `${base} ${styles} ${className}`.trim();
  return <button {...props} className={cls} />;
}


