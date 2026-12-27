'use server';

import { AppError } from '@/core/errors';
import { createDrizzleCrmRepo } from '@/modules/crm/repo.drizzle';
import { listClientVehicles, registerClientWithVehicle } from '@/modules/crm/use-cases';
import { normalizePlate } from '@/modules/crm/plate';

export type GarageResult<T> = { success: true; data: T } | { success: false; error: string };

export async function getGarageByPhoneAction(phone: string): Promise<GarageResult<{
  client: { id: string; fullName: string; phone: string; email: string | null };
  vehicles: Awaited<ReturnType<typeof listClientVehicles>>;
}>> {
  try {
    const repo = createDrizzleCrmRepo();
    const client = await repo.findClientByPhone(phone.trim());
    if (!client) return { success: false, error: 'No encontramos un cliente con ese teléfono' };
    const vehicles = await listClientVehicles(repo, client.id);
    return { success: true, data: { client, vehicles } };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo consultar el garaje' };
  }
}

export async function saveVehicleAction(input: {
  fullName: string;
  phone: string;
  email?: string;
  plate: string;
  brand?: string;
  model?: string;
  year?: number;
  colorHex?: string;
  bodyType?: 'sedan' | 'hatchback' | 'suv' | 'pickup' | 'coupe';
  model3dKey?: string;
}): Promise<GarageResult<{ plate: string; clientId: string; vehicleId: string }>> {
  try {
    const { client, vehicle } = await registerClientWithVehicle(createDrizzleCrmRepo(), {
      ...input,
      plate: normalizePlate(input.plate),
    });
    return {
      success: true,
      data: { plate: vehicle.plate, clientId: client.id, vehicleId: vehicle.id },
    };
  } catch (error) {
    return { success: false, error: error instanceof AppError ? error.message : 'No se pudo guardar el vehículo' };
  }
}
