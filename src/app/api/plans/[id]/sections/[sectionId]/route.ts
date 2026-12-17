import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { planSectionUpdateSchema } from "@/lib/finance-validation";
import {
  deletePlanSection,
  updatePlanSection,
} from "@/services/plan.service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; sectionId: string }> },
) {
  try {
    const user = await requireUser();
    const { id, sectionId } = await params;
    const body = await readJson(request);
    if (!body.ok) return body.response;

    const parsed = planSectionUpdateSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      plan: await updatePlanSection(user.id, id, sectionId, parsed.data),
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; sectionId: string }> },
) {
  try {
    const user = await requireUser();
    const { id, sectionId } = await params;
    return NextResponse.json({
      plan: await deletePlanSection(user.id, id, sectionId),
    });
  } catch (error) {
    return apiError(error);
  }
}
