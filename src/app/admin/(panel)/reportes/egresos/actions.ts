"use server";

import { revalidatePath } from "next/cache";
import { requireUserForAction } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { type ActionState, str } from "@/lib/actions";

export async function guardarEgreso(_: ActionState, form: FormData): Promise<ActionState> {
  await requireUserForAction(role => role === "ADMIN");
  const month = str(form, "mes");
  const name = str(form, "nombre").replace(/\s+/g, " ");
  const id = str(form, "categoria");
  const valor = str(form, "valor");
  const amount = Number(valor);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || !valor || !Number.isInteger(amount) || amount < 0 || amount > 2147483647) {
    return { error: "Revisa el mes y el valor en pesos enteros." };
  }
  if (id) {
    await prisma.monthlyExpense.upsert({
      where: { categoryId_month: { categoryId: id, month } },
      update: { amount }, create: { categoryId: id, month, amount },
    });
  } else {
    if (!name || name.length > 100) return { error: "Escribe el nombre del gasto." };
    try {
      await prisma.expenseCategory.create({
        data: { name, normalizedName: name.toLowerCase(), entries: { create: { month, amount } } },
      });
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "P2002") {
        return { error: "Ese concepto ya existe. Edita su valor en la tabla." };
      }
      throw error;
    }
  }
  revalidatePath("/admin/reportes/egresos");
  return { message: "Egreso guardado." };
}
