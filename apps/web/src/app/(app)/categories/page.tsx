'use client';

import { type CreateCategoryInput, createCategorySchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit2, Plus, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '@/features/categories/api';
import { ApiError } from '@/shared/api/api-error';
import {
  Button,
  Card,
  Dialog,
  EmptyState,
  FormField,
  Input,
  PageHeader,
  Spinner,
} from '@/shared/ui';

export default function CategoriesPage() {
  const { data: categories, isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const {
    register: registerCreate,
    handleSubmit: handleCreate,
    reset: resetCreate,
    setError: setCreateError,
    formState: { errors: createErrors, isSubmitting: isCreating },
  } = useForm<CreateCategoryInput>({ resolver: zodResolver(createCategorySchema) });

  const {
    register: registerEdit,
    handleSubmit: handleEdit,
    reset: resetEdit,
    setError: setEditError,
    formState: { errors: editErrors, isSubmitting: isEditing },
  } = useForm<CreateCategoryInput>({ resolver: zodResolver(createCategorySchema) });

  const onCreateSubmit = async (data: CreateCategoryInput) => {
    try {
      await createCategory.mutateAsync(data);
      resetCreate();
      setShowCreate(false);
    } catch (err) {
      setCreateError('root', {
        message: err instanceof ApiError ? err.message : 'Create failed',
      });
    }
  };

  const onEditSubmit = async (data: CreateCategoryInput) => {
    if (!editingId) return;
    try {
      await updateCategory.mutateAsync({ id: editingId, data });
      setEditingId(null);
    } catch (err) {
      setEditError('root', { message: err instanceof ApiError ? err.message : 'Update failed' });
    }
  };

  const startEdit = (id: number, title: string) => {
    resetEdit({ title });
    setEditingId(id);
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        actions={
          <Button onClick={() => setShowCreate((s) => !s)}>
            <Plus className="h-4 w-4" /> New
          </Button>
        }
      />

      {showCreate && (
        <Card>
          <form onSubmit={handleCreate(onCreateSubmit)} className="flex gap-3">
            <FormField label="" className="flex-1">
              <Input
                placeholder="Category name"
                error={!!createErrors.title}
                {...registerCreate('title')}
              />
            </FormField>
            {createErrors.title && (
              <p className="text-danger text-xs">{createErrors.title.message}</p>
            )}
            {createErrors.root && (
              <p className="text-danger text-xs">{createErrors.root.message}</p>
            )}
            <Button type="submit" loading={isCreating} className="self-end">
              Add
            </Button>
            <Button
              variant="ghost"
              type="button"
              onClick={() => setShowCreate(false)}
              className="self-end"
            >
              Cancel
            </Button>
          </form>
        </Card>
      )}

      {!categories?.length ? (
        <EmptyState icon={Tag} title="No categories" description="Create your first category." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Card key={cat.id} padding="sm">
              {editingId === cat.id ? (
                <form onSubmit={handleEdit(onEditSubmit)} className="flex gap-2">
                  <Input
                    placeholder={cat.title}
                    error={!!editErrors.title}
                    {...registerEdit('title')}
                    className="flex-1"
                  />
                  <Button type="submit" loading={isEditing} className="px-3">
                    Save
                  </Button>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="px-3"
                  >
                    ✕
                  </Button>
                </form>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink-1 text-sm">{cat.title}</p>
                    {cat.isDefault && <p className="text-ink-3 text-xs">Default</p>}
                  </div>
                  {!cat.isDefault && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(cat.id, cat.title)}
                        className="rounded p-1 text-ink-3 transition-colors hover:text-accent"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(cat.id)}
                        className="rounded p-1 text-ink-3 transition-colors hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={deleteId !== null}
        title="Delete category?"
        description="Expenses in this category will be moved to the default category."
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={async () => {
          if (deleteId !== null) {
            await deleteCategory.mutateAsync(deleteId);
            setDeleteId(null);
          }
        }}
        onCancel={() => setDeleteId(null)}
        loading={deleteCategory.isPending}
      />
    </div>
  );
}
