import { Prisma, type PlanItemKind } from "@prisma/client";
import type { z } from "zod";
import {
  planCreateSchema,
  planItemCreateSchema,
  planItemUpdateSchema,
  planSectionCreateSchema,
  planSectionUpdateSchema,
} from "@/lib/finance-validation";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/service-error";

type PlanCreateInput = z.infer<typeof planCreateSchema>;
type PlanSectionCreateInput = z.infer<typeof planSectionCreateSchema>;
type PlanSectionUpdateInput = z.infer<typeof planSectionUpdateSchema>;
type PlanItemCreateInput = z.infer<typeof planItemCreateSchema>;
type PlanItemUpdateInput = z.infer<typeof planItemUpdateSchema>;

export type PlanItemView = {
  id: string;
  name: string;
  kind: PlanItemKind;
  amount: number;
  isDone: boolean;
  position: number;
};

export type PlanSectionView = {
  id: string;
  name: string;
  position: number;
  items: PlanItemView[];
  totalIncome: number;
  totalExpense: number;
  remaining: number;
};

export type PlanView = {
  id: string;
  name: string;
  year: number;
  month: number;
  sections: PlanSectionView[];
  totalIncome: number;
  totalExpense: number;
  remaining: number;
};

async function buildPlanView(
  userId: string,
  year: number,
  month: number,
): Promise<PlanView | null> {
  const plan = await prisma.plan.findUnique({
    where: { userId_year_month: { userId, year, month } },
    include: {
      sections: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        include: {
          items: {
            orderBy: [{ position: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  if (!plan) return null;

  const sections: PlanSectionView[] = plan.sections.map((section) => {
    const items: PlanItemView[] = section.items.map((item) => ({
      id: item.id,
      name: item.name,
      kind: item.kind,
      amount: Number(item.amount),
      isDone: item.isDone,
      position: item.position,
    }));

    const totalIncome = items
      .filter((item) => item.kind === "INCOME")
      .reduce((sum, item) => sum + item.amount, 0);
    const totalExpense = items
      .filter((item) => item.kind === "EXPENSE")
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      id: section.id,
      name: section.name,
      position: section.position,
      items,
      totalIncome,
      totalExpense,
      remaining: totalIncome - totalExpense,
    };
  });

  const totalIncome = sections.reduce((sum, section) => sum + section.totalIncome, 0);
  const totalExpense = sections.reduce(
    (sum, section) => sum + section.totalExpense,
    0,
  );

  return {
    id: plan.id,
    name: plan.name,
    year: plan.year,
    month: plan.month,
    sections,
    totalIncome,
    totalExpense,
    remaining: totalIncome - totalExpense,
  };
}

async function getPlanOrThrow(userId: string, year: number, month: number) {
  const plan = await buildPlanView(userId, year, month);
  if (!plan) {
    throw new ServiceError("Rencana tidak ditemukan.", 404);
  }
  return plan;
}

async function getPlanPeriod(userId: string, planId: string) {
  const plan = await prisma.plan.findFirst({
    where: { id: planId, userId },
    select: { year: true, month: true },
  });

  if (!plan) {
    throw new ServiceError("Rencana tidak ditemukan.", 404);
  }

  return plan;
}

export function getPlan(userId: string, year: number, month: number) {
  return buildPlanView(userId, year, month);
}

export async function createPlan(
  userId: string,
  input: PlanCreateInput,
): Promise<PlanView> {
  try {
    await prisma.plan.create({
      data: {
        userId,
        name: input.name || `Rencana ${input.month}/${input.year}`,
        year: input.year,
        month: input.month,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ServiceError("Rencana periode ini sudah ada.", 409);
    }
    throw error;
  }

  return getPlanOrThrow(userId, input.year, input.month);
}

export async function deletePlan(userId: string, planId: string): Promise<void> {
  await getPlanPeriod(userId, planId);
  await prisma.plan.deleteMany({ where: { id: planId, userId } });
}

export async function addPlanSection(
  userId: string,
  planId: string,
  input: PlanSectionCreateInput,
): Promise<PlanView> {
  const plan = await getPlanPeriod(userId, planId);
  const last = await prisma.planSection.aggregate({
    where: { planId },
    _max: { position: true },
  });

  await prisma.planSection.create({
    data: {
      planId,
      name: input.name,
      position: (last._max.position ?? -1) + 1,
    },
  });

  return getPlanOrThrow(userId, plan.year, plan.month);
}

export async function updatePlanSection(
  userId: string,
  planId: string,
  sectionId: string,
  input: PlanSectionUpdateInput,
): Promise<PlanView> {
  const section = await prisma.planSection.findFirst({
    where: {
      id: sectionId,
      plan: { is: { id: planId, userId } },
    },
    select: {
      id: true,
      plan: { select: { year: true, month: true } },
    },
  });

  if (!section) {
    throw new ServiceError("Bagian rencana tidak ditemukan.", 404);
  }

  if (input.name !== undefined) {
    await prisma.planSection.update({
      where: { id: sectionId },
      data: { name: input.name },
    });
  }

  return getPlanOrThrow(userId, section.plan.year, section.plan.month);
}

export async function deletePlanSection(
  userId: string,
  planId: string,
  sectionId: string,
): Promise<PlanView> {
  const section = await prisma.planSection.findFirst({
    where: {
      id: sectionId,
      plan: { is: { id: planId, userId } },
    },
    select: {
      id: true,
      plan: { select: { year: true, month: true } },
    },
  });

  if (!section) {
    throw new ServiceError("Bagian rencana tidak ditemukan.", 404);
  }

  await prisma.planSection.delete({ where: { id: sectionId } });

  return getPlanOrThrow(userId, section.plan.year, section.plan.month);
}

export async function addPlanItem(
  userId: string,
  planId: string,
  sectionId: string,
  input: PlanItemCreateInput,
): Promise<PlanView> {
  const section = await prisma.planSection.findFirst({
    where: {
      id: sectionId,
      plan: { is: { id: planId, userId } },
    },
    select: {
      id: true,
      plan: { select: { year: true, month: true } },
    },
  });

  if (!section) {
    throw new ServiceError("Bagian rencana tidak ditemukan.", 404);
  }

  const last = await prisma.planItem.aggregate({
    where: { sectionId },
    _max: { position: true },
  });

  await prisma.planItem.create({
    data: {
      sectionId,
      name: input.name,
      kind: input.kind,
      amount: BigInt(input.amount),
      isDone: input.isDone ?? false,
      position: (last._max.position ?? -1) + 1,
    },
  });

  return getPlanOrThrow(userId, section.plan.year, section.plan.month);
}

export async function updatePlanItem(
  userId: string,
  planId: string,
  sectionId: string,
  itemId: string,
  input: PlanItemUpdateInput,
): Promise<PlanView> {
  const item = await prisma.planItem.findFirst({
    where: {
      id: itemId,
      section: {
        is: {
          id: sectionId,
          plan: { is: { id: planId, userId } },
        },
      },
    },
    select: {
      id: true,
      section: {
        select: { plan: { select: { year: true, month: true } } },
      },
    },
  });

  if (!item) {
    throw new ServiceError("Item rencana tidak ditemukan.", 404);
  }

  await prisma.planItem.update({
    where: { id: itemId },
    data: {
      name: input.name,
      kind: input.kind,
      amount: input.amount === undefined ? undefined : BigInt(input.amount),
      isDone: input.isDone,
    },
  });

  return getPlanOrThrow(
    userId,
    item.section.plan.year,
    item.section.plan.month,
  );
}

export async function deletePlanItem(
  userId: string,
  planId: string,
  sectionId: string,
  itemId: string,
): Promise<PlanView> {
  const item = await prisma.planItem.findFirst({
    where: {
      id: itemId,
      section: {
        is: {
          id: sectionId,
          plan: { is: { id: planId, userId } },
        },
      },
    },
    select: {
      id: true,
      section: {
        select: { plan: { select: { year: true, month: true } } },
      },
    },
  });

  if (!item) {
    throw new ServiceError("Item rencana tidak ditemukan.", 404);
  }

  await prisma.planItem.delete({ where: { id: itemId } });

  return getPlanOrThrow(
    userId,
    item.section.plan.year,
    item.section.plan.month,
  );
}
