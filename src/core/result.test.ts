import { describe, expect, it } from 'vitest';
import { fail, ok } from './result';
import { toActionResponse } from '../adapters/web/response';

describe('core: DomainResult y toActionResponse', () => {
  it('convierte éxito al contrato web', () => {
    expect(toActionResponse(ok({ id: '1' }))).toEqual({ success: true, data: { id: '1' } });
  });

  it('convierte error al contrato web conservando el mensaje', () => {
    expect(toActionResponse(fail('CONFLICT', 'Sin cupos'))).toEqual({ success: false, error: 'Sin cupos' });
  });
});
