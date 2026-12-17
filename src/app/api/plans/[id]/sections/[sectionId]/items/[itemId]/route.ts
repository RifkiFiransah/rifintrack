import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { planItemUpdateSchema } from "@/lib/finance-validation";
import { deletePlanItem, updatePlanItem } from "@/services/plan.service";

export async function PATCH(
  request: Request,
  {
    params,
  }: { params: Promise<{ id: string; sectionId: string; itemId: string }> },
) {
  try {
    const user = await requireUser();
    const { id, sectionId, itemId } = await params;
    const body = await readJson(request);
    if (!body.ok) return body.response;

    const parsed = planItemUpdateSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      plan: await updatePlanItem(
        user.id,
        id,
        sectionId,
        itemId,
        parsed.data,
      ),
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(
  _request: Request,
  {
    params,
  }: { params: Promise<{ id: string; sectionId: string; itemId: string }> },
) {
  try {
    const user = await requireUser();
    const { id, sectionId, itemId } = await params;
    return NextResponse.json({
      plan: await deletePlanItem(user.id, id, sectionId, itemId),
    });
  } catch (error) {
    return apiError(error);
  }
}
