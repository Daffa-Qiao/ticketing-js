import Card from './ui/Card';
import Button from './ui/Button';
import Image from 'next/image';

// Kartu otentikasi sederhana untuk Login/Register
export default function AuthCard({
  title,
  description,
  primaryText,
  onPrimary,
  secondaryText,
  onSecondary,
}: {
  title: string;
  description?: string;
  primaryText: string;
  onPrimary: () => void;
  secondaryText?: string;
  onSecondary?: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-full max-w-md">
        <Card>
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-blue-600/20 border border-blue-700/40 flex items-center justify-center">
              <Image src="/favicon.ico" alt="logo" width={24} height={24} />
            </div>
            <h1 className="text-xl font-semibold">{title}</h1>
            {description ? (
              <p className="text-sm text-slate-400">{description}</p>
            ) : null}
            <div className="flex gap-2 mt-2">
              <Button variant="primary" onClick={onPrimary}>{primaryText}</Button>
              {secondaryText && onSecondary ? (
                <Button onClick={onSecondary}>{secondaryText}</Button>
              ) : null}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}


