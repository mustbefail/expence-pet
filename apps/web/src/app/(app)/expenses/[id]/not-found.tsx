import Link from 'next/link';
import { EmptyState } from '@/shared/ui';

export default function ExpenseNotFound() {
  return (
    <div className="space-y-4">
      <EmptyState title="Витрату не знайдено" description="Можливо, її було видалено." />
      <div className="text-center">
        <Link href="/expenses" className="text-accent text-sm hover:underline">
          До списку витрат
        </Link>
      </div>
    </div>
  );
}
