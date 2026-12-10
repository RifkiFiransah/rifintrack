import type { NotificationType } from "@prisma/client";
import { formatRupiah } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/service-error";
import { getBudget } from "@/services/budget.service";
import { ensureRecurringOccurrences } from "@/services/recurring.service";
import { listSavings } from "@/services/savings.service";

export type NotificationView = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export type NotificationList = {
  notifications: NotificationView[];
  unreadCount: number;
};

function utcDay(date = new Date()) {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

function utcMonthStart(date = new Date()) {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000);
}

function toView(record: {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  readAt: Date | null;
  createdAt: Date;
}): NotificationView {
  return {
    id: record.id,
    type: record.type,
    title: record.title,
    message: record.message,
    readAt: record.readAt ? record.readAt.toISOString() : null,
    createdAt: record.createdAt.toISOString(),
  };
}

type PendingNotification = {
  type: NotificationType;
  title: string;
  message: string;
  since: Date;
};

async function saveNotifications(userId: string, pending: PendingNotification[]) {
  if (pending.length === 0) return;

  const earliest = new Date(Math.min(...pending.map((item) => item.since.getTime())));
  const existing = await prisma.notification.findMany({
    where: { userId, createdAt: { gte: earliest } },
    select: { type: true, title: true, createdAt: true },
  });

  const existingByKey = new Map<string, Date[]>();
  for (const item of existing) {
    const key = `${item.type}|${item.title}`;
    const timestamps = existingByKey.get(key) ?? [];
    timestamps.push(item.createdAt);
    existingByKey.set(key, timestamps);
  }

  const seen = new Set<string>();
  const toCreate = pending.filter((item) => {
    const key = `${item.type}|${item.title}`;
    if (seen.has(key)) return false;
    seen.add(key);

    const timestamps = existingByKey.get(key);
    return !timestamps?.some((createdAt) => createdAt >= item.since);
  });

  if (toCreate.length === 0) return;

  await prisma.notification.createMany({
    data: toCreate.map(({ type, title, message }) => ({
      userId,
      type,
      title,
      message,
    })),
  });
}

export async function syncNotifications(userId: string) {
  const now = new Date();
  const monthStart = utcMonthStart(now);
  const day = utcDay(now);
  const pending: PendingNotification[] = [];

  const budget = await getBudget(userId, now.getFullYear(), now.getMonth() + 1);
  if (budget) {
    for (const item of budget.items) {
      if (item.share < 0.8) continue;

      const exceeded = item.share > 1;
      pending.push({
        type: exceeded ? "BUDGET_EXCEEDED" : "BUDGET_WARNING",
        title: exceeded
          ? `Anggaran ${item.categoryName} terlampaui`
          : `Anggaran ${item.categoryName} hampir habis`,
        message: `Realisasi ${formatRupiah(item.spent)} dari limit ${formatRupiah(
          item.limit,
        )} (${Math.round(item.share * 100)}%).`,
        since: monthStart,
      });
    }
  }

  const { goals } = await listSavings(userId);
  for (const goal of goals) {
    if (goal.targetAmount <= 0) continue;

    if (goal.isCompleted) {
      pending.push({
        type: "SAVINGS_PROGRESS",
        title: `Tujuan tercapai: ${goal.name}`,
        message: `Kamu sudah menabung ${formatRupiah(
          goal.savedAmount,
        )} dari target ${formatRupiah(goal.targetAmount)}.`,
        since: monthStart,
      });
    } else if (goal.progress >= 0.8) {
      pending.push({
        type: "SAVINGS_PROGRESS",
        title: `Tujuan ${goal.name} hampir tercapai`,
        message: `Progres ${Math.round(goal.progress * 100)}% dari target ${formatRupiah(
          goal.targetAmount,
        )}.`,
        since: monthStart,
      });
    }
  }

  await ensureRecurringOccurrences(userId);

  const due = await prisma.recurringOccurrence.findMany({
    where: {
      status: "SCHEDULED",
      scheduledDate: { lte: day },
      recurringRule: { userId, isActive: true },
    },
    include: {
      recurringRule: {
        select: { name: true, type: true, amount: true },
      },
    },
    orderBy: { scheduledDate: "asc" },
    take: 10,
  });

  for (const occurrence of due) {
    pending.push({
      type: "RECURRING_REMINDER",
      title: `Jatuh tempo: ${occurrence.recurringRule.name}`,
      message: `Transaksi ${occurrence.recurringRule.type.toLowerCase()} sebesar ${formatRupiah(
        Number(occurrence.recurringRule.amount),
      )} dijadwalkan pada ${occurrence.scheduledDate
        .toISOString()
        .slice(0, 10)}.`,
      since: addDays(day, -7),
    });
  }

  if (now.getDate() <= 3) {
    pending.push({
      type: "SYSTEM",
      title: "Evaluasi keuangan bulan lalu",
      message:
        "Buka halaman Laporan untuk membandingkan pemasukan dan pengeluaran bulan lalu.",
      since: monthStart,
    });
  }

  await saveNotifications(userId, pending);
}

export async function listNotifications(
  userId: string,
): Promise<NotificationList> {
  await syncNotifications(userId);

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);

  return { notifications: notifications.map(toView), unreadCount };
}

export async function countUnreadNotifications(userId: string) {
  return prisma.notification.count({ where: { userId, readAt: null } });
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { readAt: new Date() },
  });

  if (result.count === 0) {
    throw new ServiceError("Notifikasi tidak ditemukan.", 404);
  }
}

export async function markAllNotificationsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
}
