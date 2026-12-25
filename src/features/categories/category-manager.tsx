"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Archive, ArchiveRestore, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaginatedList } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { compareText, SortSelect, useSorted, type SortOption } from "@/components/ui/sort";
import type { CategoryView } from "@/services/category.service";

const SORT_OPTIONS: SortOption<CategoryView>[] = [
  { value: "default", label: "Urutan default" },
  {
    value: "name_asc",
    label: "Nama A-Z",
    compare: (a, b) => compareText(a.name, b.name),
  },
  {
    value: "name_desc",
    label: "Nama Z-A",
    compare: (a, b) => compareText(b.name, a.name),
  },
];

function CategoryGroup({
  title,
  items,
  pending,
  onToggle,
}: {
  title: string;
  items: CategoryView[];
  pending: boolean;
  onToggle: (category: CategoryView) => void;
}) {
  const { sorted, sortValue, setSortValue } = useSorted(
    items,
    SORT_OPTIONS,
    "default",
  );

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <h2 className="text-sm font-semibold text-text">{title}</h2>
        {items.length > 0 ? (
          <SortSelect
            options={SORT_OPTIONS}
            value={sortValue}
            onChange={setSortValue}
            ariaLabel={`Urutkan kategori ${title.toLowerCase()}`}
          />
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="px-6 py-6 text-sm text-text-secondary">
          Belum ada kategori.
        </p>
      ) : (
        <PaginatedList listClassName="divide-y divide-border">
          {sorted.map((category) => (
            <li
              key={category.id}
              className={`flex items-center justify-between gap-4 px-6 py-3 ${
                category.isArchived ? "opacity-60" : ""
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Link
                  href={`/categories/${category.id}`}
                  className="truncate text-sm font-medium text-text hover:text-primary"
                >
                  {category.name}
                </Link>
                {category.isDefault ? <Badge>Default</Badge> : null}
                {category.isArchived ? <Badge tone="warning">Arsip</Badge> : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/categories/${category.id}`}
                  className={buttonClassName({ variant: "secondary", size: "sm" })}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Detail
                </Link>
                <Button
                  type="button"
                  variant={category.isArchived ? "success" : "warning"}
                  size="sm"
                  disabled={pending}
                  onClick={() => onToggle(category)}
                >
                  {category.isArchived ? (
                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {category.isArchived ? "Aktifkan" : "Arsipkan"}
                </Button>
              </div>
            </li>
          ))}
        </PaginatedList>
      )}
    </div>
  );
}

export function CategoryManager({ categories }: { categories: CategoryView[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          type: form.get("type"),
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error ?? "Gagal menambah kategori.");
        return;
      }

      formElement.reset();
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setPending(false);
    }
  }

  async function toggleArchive(category: CategoryView) {
    setError(null);
    setPending(true);

    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !category.isArchived }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Gagal memperbarui kategori.");
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setPending(false);
    }
  }

  const expense = categories.filter((category) => category.type === "EXPENSE");
  const income = categories.filter((category) => category.type === "INCOME");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <form
        onSubmit={handleCreate}
        className="form-card self-start"
      >
        <h2 className="text-sm font-semibold text-text">Tambah kategori</h2>

        {error ? (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="space-y-1.5">
          <label htmlFor="category-name" className="block text-sm font-medium text-text">
            Nama
          </label>
          <Input
            id="category-name"
            name="name"
            required
            maxLength={80}
            placeholder="Kopi"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="category-type" className="block text-sm font-medium text-text">
            Tipe
          </label>
          <Select id="category-type" name="type" defaultValue="EXPENSE">
            <option value="EXPENSE">Pengeluaran</option>
            <option value="INCOME">Pemasukan</option>
          </Select>
        </div>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Menyimpan..." : "Tambah kategori"}
        </Button>
      </form>

      <div className="space-y-6">
        <CategoryGroup
          title="Pengeluaran"
          items={expense}
          pending={pending}
          onToggle={toggleArchive}
        />
        <CategoryGroup
          title="Pemasukan"
          items={income}
          pending={pending}
          onToggle={toggleArchive}
        />
      </div>
    </div>
  );
}
