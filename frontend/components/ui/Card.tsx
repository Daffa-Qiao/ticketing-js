import { ReactNode } from 'react';
// Card gaya Etikto (white, rounded, shadow)
export default function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-2xl shadow-xl ${className}`.trim()}>
      {title ? <div className="px-6 py-4 font-bold text-lg border-b border-slate-200 text-slate-800 mb-0.5">{title}</div> : null}
      <div className="px-6 py-6">{children}</div>
    </div>
  );
}


