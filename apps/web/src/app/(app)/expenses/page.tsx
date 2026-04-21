'use client';

import { Plus, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useCategories } from '@/features/categories/api';
import { useExpenses } from '@/features/expenses/api';
import { Button, Card, EmptyState, PageHeader, Spinner } from '@/shared/ui';

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatCurrency(amount: number, currency = 'UAH') {
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency }).format(amount);
}

export default function ExpensesPage() {
  const [month, setMonth] = useState(getCurrentMonth());
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [page, setPage] = useState(1);

  const { data: expenses, isLoading } = useExpenses({
    month,
    categoriesId: selectedCategories.length ? selectedCategories : undefined,
    page,
    limit: 20,
  });
  const { data: categories } = useCategories();

  const toggleCategory = (id: number) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        actions={
          <Link
            href="/expenses/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 font-medium text-sm text-white transition-colors hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" /> Add
          </Link>
        }
      />

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="expense-month" className="mb-1 block text-ink-3 text-xs">
              Month
            </label>
            <input
              id="expense-month"
              type="month"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-border px-3 py-1.5 text-ink-1 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          {categories && categories.length > 0 && (
            <div>
              <p className="mb-1 text-ink-3 text-xs">Categories</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      selectedCategories.includes(cat.id)
                        ? 'border-accent bg-accent text-white'
                        : 'border-border text-ink-2 hover:border-accent hover:text-accent'
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : !expenses?.expenses.length ? (
        <EmptyState
          icon={ShoppingCart}
          title="No expenses"
          description="Add your first expense to start tracking."
          action={{ label: 'Add expense', onClick: () => {} }}
        />
      ) : (
        <Card padding="sm">
          <ul className="divide-y divide-border">
            {expenses.expenses.map((expense) => (
              <li key={expense.id}>
                <Link
                  href={`/expenses/${expense.id}`}
                  className="flex items-center justify-between rounded px-2 py-3 transition-colors hover:bg-bg"
                >
                  <div>
                    <p className="font-medium text-ink-1 text-sm">{expense.category.title}</p>
                    {expense.description && (
                      <p className="text-ink-3 text-xs">{expense.description}</p>
                    )}
                    <p className="text-ink-3 text-xs">
                      {new Date(expense.date).toLocaleDateString('uk-UA')}
                    </p>
                  </div>
                  <span className="font-semibold text-ink-1 text-sm">
                    {formatCurrency(Number(expense.amount))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {expenses.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="secondary"
                onClick={() => setPage((p) => p - 1)}
                disabled={!expenses.pagination.hasPrev}
              >
                Previous
              </Button>
              <span className="text-ink-3 text-sm">
                {page} / {expenses.pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                onClick={() => setPage((p) => p + 1)}
                disabled={!expenses.pagination.hasNext}
              >
                Next
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
