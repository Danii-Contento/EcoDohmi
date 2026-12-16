import { ACADEMY_CAPSULES } from "@/app/lib/academyCapsules";
import { AcademyCapsuleId, AcademyProgressItem } from "@/app/types/ecodohmi";
import { getMemoryStore } from "./memorySeed";
import { supabaseRest } from "./supabaseRest";

interface DbAcademyRow {
  id: string;
  merchant_id: string;
  capsule_id: AcademyCapsuleId;
  completed: boolean;
  completed_at: string;
}

export async function getMerchantAcademyProgress(
  merchantId: string
): Promise<{
  completedIds: AcademyCapsuleId[];
  isCertifiedCasera: boolean;
}> {
  const dbRows = await supabaseRest<DbAcademyRow[]>("academy_progress", {
    query: `select=*&merchant_id=eq.${encodeURIComponent(merchantId)}&completed=eq.true`,
  });

  const completedIds = dbRows
    ? dbRows.map((r) => r.capsule_id)
    : getMemoryStore()
        .academyProgress.filter(
          (item) => item.merchantId === merchantId && item.completed
        )
        .map((item) => item.capsuleId);

  const unique = Array.from(new Set(completedIds));
  return {
    completedIds: unique,
    isCertifiedCasera: unique.length >= ACADEMY_CAPSULES.length,
  };
}

export async function toggleAcademyCapsule(
  merchantId: string,
  capsuleId: AcademyCapsuleId,
  completed: boolean
): Promise<{
  completedIds: AcademyCapsuleId[];
  isCertifiedCasera: boolean;
}> {
  const now = new Date().toISOString();
  const id = `aca-${merchantId}-${capsuleId}`;

  const dbWrite = await supabaseRest<DbAcademyRow[]>("academy_progress", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=representation",
    body: {
      id,
      merchant_id: merchantId,
      capsule_id: capsuleId,
      completed,
      completed_at: now,
    },
  });

  if (!dbWrite) {
    const store = getMemoryStore();
    const idx = store.academyProgress.findIndex(
      (item) => item.merchantId === merchantId && item.capsuleId === capsuleId
    );
    const nextItem: AcademyProgressItem = {
      id,
      merchantId,
      capsuleId,
      completed,
      completedAt: now,
    };
    if (idx >= 0) {
      store.academyProgress[idx] = nextItem;
    } else {
      store.academyProgress.push(nextItem);
    }
  }

  const progress = await getMerchantAcademyProgress(merchantId);

  // Actualiza automáticamente la insignia "Casera Digital Certificada" en el perfil
  const dbUserUpdated = await supabaseRest("users", {
    method: "PATCH",
    query: `id=eq.${encodeURIComponent(merchantId)}`,
    prefer: "return=minimal",
    body: {
      is_certified_casera: progress.isCertifiedCasera,
      updated_at: now,
    },
  });

  if (!dbUserUpdated) {
    const store = getMemoryStore();
    const user = store.users.find((u) => u.id === merchantId);
    if (user) {
      user.isCertifiedCasera = progress.isCertifiedCasera;
    }
    for (const prod of store.products) {
      if (prod.sellerId === merchantId) {
        prod.sellerIsCertified = progress.isCertifiedCasera;
      }
    }
  }

  return progress;
}
