import type { Prisma } from "@prisma/client";

export function serviciosDisponibles(branchId: string, staffId: string): Prisma.ServiceWhereInput {
  return {
    active: true,
    OR: [{ branchId }, { branchId: null }],
    AND: {
      OR: [
        { staff: { some: { staffId } } },
        { staff: { none: { staff: { active: true, branchId } } } },
      ],
    },
  };
}
