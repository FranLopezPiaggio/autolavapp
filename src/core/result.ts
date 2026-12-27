export type DomainResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; error: string };

export function ok<T>(data: T): DomainResult<T> {
  return { ok: true, data };
}

export function fail<T = never>(code: string, error: string): DomainResult<T> {
  return { ok: false, code, error };
}
