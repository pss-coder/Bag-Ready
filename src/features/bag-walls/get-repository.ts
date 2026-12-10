"use client";

import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createDemoRepository } from "./demo-repository";
import type { WallRepository } from "./repository";
import { createSupabaseRepository } from "./supabase-repository";

let repository: WallRepository | null = null;

export function getWallRepository(): WallRepository {
  repository ??= isSupabaseConfigured ? createSupabaseRepository() : createDemoRepository();
  return repository;
}
