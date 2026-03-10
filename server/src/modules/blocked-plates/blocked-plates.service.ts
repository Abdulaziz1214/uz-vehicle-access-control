import { isValidUzbekistanPlate, normalizePlate, type PlateCheckResult } from '../../../../shared/src/index.js';
// import { isValidUzbekistanPlate, normalizePlate } from '../../../../shared/src/index.js';
import { HttpError } from '../../middleware/error-handler.js';
import { blockedPlateRepository } from './blocked-plates.repository.js';

export const blockedPlateService = {
  list(search?: string) {
    const normalizedSearch = search ? normalizePlate(search) : undefined;
    return blockedPlateRepository.findAll(normalizedSearch);
  },

  create(input: { plate: string; originalInput: string; source: 'manual' | 'image' }) {
    const normalizedPlate = normalizePlate(input.plate);

    if (!isValidUzbekistanPlate(normalizedPlate)) {
      throw new HttpError(400, 'Invalid Uzbekistan plate format');
    }

    if (blockedPlateRepository.findByPlate(normalizedPlate)) {
      throw new HttpError(409, 'Plate already exists in blocked list');
    }

    return blockedPlateRepository.insert({
      plate: normalizedPlate,
      originalInput: input.originalInput,
      source: input.source
    });
  },

  remove(id: number) {
    const deleted = blockedPlateRepository.deleteById(id);

    if (!deleted) {
      throw new HttpError(404, 'Blocked plate not found');
    }
  },

  check(plate: string): PlateCheckResult {
    const normalizedPlate = normalizePlate(plate);

    if (!isValidUzbekistanPlate(normalizedPlate)) {
      return {
        plate,
        normalizedPlate: normalizedPlate || null,
        found: false,
        status: 'invalid'
      };
    }

    const found = Boolean(blockedPlateRepository.findByPlate(normalizedPlate));

    return {
      plate,
      normalizedPlate,
      found,
      status: found ? 'blocked' : 'allowed'
    };
  }
};
