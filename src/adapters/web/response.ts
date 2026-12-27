import type { DomainResult } from '@/core/result';

export type ActionResponse<T> = { success: true; data: T } | { success: false; error: string };

export function toActionResponse<T>(result: DomainResult<T>): ActionResponse<T> {
  return result.ok ? { success: true, data: result.data } : { success: false, error: result.error };
}
