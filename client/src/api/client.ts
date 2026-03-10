import { apiBaseUrl } from '@/lib/env';
import { useAdminAuthStore } from '@/store/adminAuthStore';
import type { BlockedPlate, OcrResponse, PlateCheckResult } from '@/types';

class ApiError extends Error {
  constructor(message: string) {
    super(message);
  }
}

const parseResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({ message: 'Request failed' }))) as { message?: string };
    throw new ApiError(payload.message ?? 'Request failed');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

const adminHeaders = (): HeadersInit => {
  const password = useAdminAuthStore.getState().password;
  return password ? { 'x-admin-password': password } : {};
};

export const apiClient = {
  async login(password: string): Promise<void> {
    await parseResponse(
      await fetch(`${apiBaseUrl}/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      })
    );
  },

  async fetchBlockedPlates(search = ''): Promise<BlockedPlate[]> {
    const searchParams = new URLSearchParams();
    if (search) {
      searchParams.set('search', search);
    }

    const response = await fetch(`${apiBaseUrl}/blocked-plates?${searchParams.toString()}`, {
      headers: adminHeaders()
    });

    const payload = await parseResponse<{ items: BlockedPlate[] }>(response);
    return payload.items;
  },

  async createBlockedPlate(input: {
    plate: string;
    originalInput: string;
    source: 'manual' | 'image';
  }): Promise<BlockedPlate> {
    return parseResponse(
      await fetch(`${apiBaseUrl}/blocked-plates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...adminHeaders()
        },
        body: JSON.stringify(input)
      })
    );
  },

  async deleteBlockedPlate(id: number): Promise<void> {
    await parseResponse(
      await fetch(`${apiBaseUrl}/blocked-plates/${id}`, {
        method: 'DELETE',
        headers: adminHeaders()
      })
    );
  },

  async checkPlate(plate: string): Promise<PlateCheckResult> {
    return parseResponse(
      await fetch(`${apiBaseUrl}/check-plate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ plate })
      })
    );
  },

  async uploadPlateImage(file: File): Promise<OcrResponse> {
    const formData = new FormData();
    formData.append('image', file);

    return parseResponse(
      await fetch(`${apiBaseUrl}/ocr/upload`, {
        method: 'POST',
        headers: adminHeaders(),
        body: formData
      })
    );
  }
};
