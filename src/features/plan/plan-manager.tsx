"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { formatRupiah, parseRupiahInput } from "@/lib/money";
import type {
  PlanItemView,
  PlanSectionView,
  PlanView,
} from "@/services/plan.service";

type ItemKind = "INCOME" | "EXPENSE";

type ItemPayload = {
  name: string;
  kind: ItemKind;
  amount: number;
  isDone?: boolean;
};

function remainingTone(value: number) {
  if (value < 0) return "danger" as const;
  if (value > 0) return "success" as const;
  return "neutral" as const;
}

function PlanSectionCard({
  section,
  pending,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onDeleteSection,
}: {
  section: PlanSectionView;
  pending: boolean;
  onAddItem: (payload: ItemPayload) => Promise<boolean>;
  onUpdateItem: (
    itemId: string,
    payload: Partial<ItemPayload>,
  ) => Promise<boolean>;
  onDeleteItem: (itemId: string) => Promise<boolean>;
  onDeleteSection: () => Promise<boolean>;
}) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<ItemKind>("EXPENSE");
  const [amount, setAmount] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editKind, setEditKind] = useState<ItemKind>("EXPENSE");
  const [editAmount, setEditAmount] = useState("");

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await onAddItem({
      name: name.trim(),
      kind,
      amount: parseRupiahInput(amount),
    });
    if (ok) {
      setName("");
      setAmount("");
    }
  }

  function startEdit(item: PlanItemView) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditKind(item.kind);
    setEditAmount(String(item.amount));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditAmount("");
  }

  async function handleEditSubmit(
    event: FormEvent<HTMLFormElement>,
    itemId: string,
  ) {
    event.preventDefault();
    const ok = await onUpdateItem(itemId, {
      name: editName.trim(),
      kind: editKind,
      amount: parseRupiahInput(editAmount),
    });
    if (ok) cancelEdit();
  }

  async function handleDeleteSection() {
    if (!window.confirm(`Hapus bagian "${section.name}" beserta isinya?`)) {
      return;
    }
    await onDeleteSection();
  }

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-text">{section.name}</h2>
          <Badge tone={remainingTone(section.remaining)}>
            Sisa {formatRupiah(section.remaining)}
          </Badge>
        </div>
        <Button
          type="button"
          variant="danger"
          size="sm"
          disabled={pending}
          onClick={handleDeleteSection}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Hapus bagian
        </Button>
      </div>

      {section.items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-text-secondary">
          Belum ada item di bagian ini.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {section.items.map((item) => (
            <li key={item.id} className="px-5 py-3">
              {editingId === item.id ? (
                <form
                  onSubmit={(event) => handleEditSubmit(event, item.id)}
                  className="grid gap-2 sm:grid-cols-[1fr_9rem_9rem_auto_auto]"
                >
                  <Input
                    aria-label="Nama item"
                    value={editName}
                    required
                    maxLength={120}
                    onChange={(event) => setEditName(event.target.value)}
                  />
                  <Select
                    aria-label="Jenis item"
                    value={editKind}
                    onChange={(event) =>
                      setEditKind(event.target.value as ItemKind)
                    }
                  >
                    <option value="EXPENSE">Pengeluaran</option>
                    <option value="INCOME">Pemasukan</option>
                  </Select>
                  <MoneyInput
                    aria-label="Nominal item"
                    value={editAmount}
                    onChange={(event) => setEditAmount(event.target.value)}
                  />
                  <Button
                    type="submit"
                    className="px-3"
                    disabled={pending}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Simpan
                  </Button>
                  <Button
                    type="button"
                    variant="neutral"
                    className="px-3"
                    disabled={pending}
                    onClick={cancelEdit}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    Batal
                  </Button>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
                      checked={item.isDone}
                      disabled={pending}
                      onChange={() =>
                        onUpdateItem(item.id, { isDone: !item.isDone })
                      }
                    />
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-sm font-medium text-text ${
                          item.isDone ? "line-through opacity-60" : ""
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-secondary">
                        {item.kind === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                      </span>
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span
                      className={`whitespace-nowrap text-sm font-semibold ${
                        item.kind === "INCOME"
                          ? "text-success-text"
                          : "text-danger"
                      }`}
                    >
                      {item.kind === "INCOME" ? "+" : "-"}
                      {formatRupiah(item.amount)}
                    </span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={pending}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Ubah
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={pending}
                      onClick={() => onDeleteItem(item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-3 border-t border-border bg-surface-muted/40 px-5 py-3 text-xs sm:grid-cols-3">
        <div>
          <p className="text-text-muted">Pemasukan</p>
          <p className="mt-0.5 text-sm font-semibold text-success-text">
            {formatRupiah(section.totalIncome)}
          </p>
        </div>
        <div>
          <p className="text-text-muted">Pengeluaran</p>
          <p className="mt-0.5 text-sm font-semibold text-danger">
            {formatRupiah(section.totalExpense)}
          </p>
        </div>
        <div>
          <p className="text-text-muted">Sisa</p>
          <p
            className={`mt-0.5 text-sm font-semibold ${
              section.remaining < 0 ? "text-danger" : "text-text"
            }`}
          >
            {formatRupiah(section.remaining)}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-2 border-t border-border px-5 py-4 sm:grid-cols-[1fr_9rem_9rem_auto]"
      >
        <Input
          aria-label={`Nama item baru di ${section.name}`}
          placeholder="Nama item"
          value={name}
          required
          maxLength={120}
          onChange={(event) => setName(event.target.value)}
        />
        <Select
          aria-label={`Jenis item baru di ${section.name}`}
          value={kind}
          onChange={(event) => setKind(event.target.value as ItemKind)}
        >
          <option value="EXPENSE">Pengeluaran</option>
          <option value="INCOME">Pemasukan</option>
        </Select>
        <MoneyInput
          aria-label={`Nominal item baru di ${section.name}`}
          placeholder="Nominal"
          value={amount}
          required
          onChange={(event) => setAmount(event.target.value)}
        />
        <Button type="submit" disabled={pending}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah item
        </Button>
      </form>
    </section>
  );
}

export function PlanManager({
  plan,
  year,
  month,
  monthLabel,
}: {
  plan: PlanView | null;
  year: number;
  month: number;
  monthLabel: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sectionName, setSectionName] = useState("");

  async function request(path: string, init: RequestInit) {
    setError(null);
    setPending(true);

    try {
      const response = await fetch(path, init);
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error ?? "Terjadi kesalahan.");
        return false;
      }

      router.refresh();
      return true;
    } catch {
      setError("Tidak dapat terhubung ke server.");
      return false;
    } finally {
      setPending(false);
    }
  }

  async function handleCreate() {
    await request("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: `Rencana ${monthLabel}`, year, month }),
    });
  }

  async function handleAddSection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!plan) return;
    if (!sectionName.trim()) {
      setError("Nama bagian wajib diisi.");
      return;
    }

    const ok = await request(`/api/plans/${plan.id}/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: sectionName.trim() }),
    });
    if (ok) setSectionName("");
  }

  async function handleDeletePlan() {
    if (!plan) return;
    if (!window.confirm(`Hapus seluruh rencana ${monthLabel}?`)) return;
    await request(`/api/plans/${plan.id}`, { method: "DELETE" });
  }

  async function addItem(sectionId: string, payload: ItemPayload) {
    if (!plan) return false;
    return request(`/api/plans/${plan.id}/sections/${sectionId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }

  async function updateItem(
    sectionId: string,
    itemId: string,
    payload: Partial<ItemPayload>,
  ) {
    if (!plan) return false;
    return request(
      `/api/plans/${plan.id}/sections/${sectionId}/items/${itemId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
  }

  async function deleteItem(sectionId: string, itemId: string) {
    if (!plan) return false;
    return request(
      `/api/plans/${plan.id}/sections/${sectionId}/items/${itemId}`,
      { method: "DELETE" },
    );
  }

  async function deleteSection(sectionId: string) {
    if (!plan) return false;
    return request(`/api/plans/${plan.id}/sections/${sectionId}`, {
      method: "DELETE",
    });
  }

  if (!plan) {
    return (
      <div className="card p-6">
        <h2 className="text-base font-semibold text-text">
          Belum ada rencana untuk {monthLabel}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Buat rencana untuk mencatat pemasukan, rencana pengeluaran, dan sisa
          uang tiap bagian dengan hitungan otomatis.
        </p>

        {error ? (
          <p className="mt-4 rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-4">
          <Button type="button" disabled={pending} onClick={handleCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {pending ? "Memproses..." : "Buat rencana"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total pemasukan"
          value={formatRupiah(plan.totalIncome)}
          tone="income"
        />
        <StatCard
          label="Total pengeluaran"
          value={formatRupiah(plan.totalExpense)}
          tone="expense"
        />
        <StatCard
          label="Sisa rencana"
          value={formatRupiah(plan.remaining)}
          tone={plan.remaining < 0 ? "expense" : "neutral"}
        />
      </div>

      {error ? (
        <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <form
        onSubmit={handleAddSection}
        className="flex flex-wrap items-end gap-3 card p-5"
      >
        <div className="min-w-56 flex-1 space-y-1.5">
          <label
            htmlFor="plan-section-name"
            className="block text-sm font-medium text-text"
          >
            Tambah bagian
          </label>
          <Input
            id="plan-section-name"
            placeholder="Contoh: Pengelolaan keuangan, Personal, Gopay"
            value={sectionName}
            maxLength={100}
            onChange={(event) => setSectionName(event.target.value)}
          />
        </div>
        <Button type="submit" disabled={pending}>
          Tambah bagian
        </Button>
      </form>

      {plan.sections.length === 0 ? (
        <div className="card p-6">
          <p className="text-sm text-text-secondary">
            Belum ada bagian. Tambahkan bagian seperti Pengelolaan keuangan,
            Personal, atau Gopay, lalu isi pemasukan dan pengeluarannya.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {plan.sections.map((section) => (
            <PlanSectionCard
              key={section.id}
              section={section}
              pending={pending}
              onAddItem={(payload) => addItem(section.id, payload)}
              onUpdateItem={(itemId, payload) =>
                updateItem(section.id, itemId, payload)
              }
              onDeleteItem={(itemId) => deleteItem(section.id, itemId)}
              onDeleteSection={() => deleteSection(section.id)}
            />
          ))}
        </div>
      )}

      <div className="flex justify-end">
        <Button
          type="button"
          variant="danger"
          disabled={pending}
          onClick={handleDeletePlan}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Hapus rencana
        </Button>
      </div>
    </div>
  );
}
