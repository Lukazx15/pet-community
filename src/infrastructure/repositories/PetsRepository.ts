import { Pet, apiCall } from '../../utils/api';

export class PetsRepository {
  static async getPets(page: number, limit: number, type: string, search: string) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      type,
      ...(search ? { search } : {}),
    });
    return apiCall<{ data: Pet[]; meta: { hasMore: boolean; total: number } }>(`/pets?${params}`);
  }

  static async getPetById(id: string) {
    return apiCall<Pet>(`/pets/${id}`);
  }

  static async createPet(formData: FormData) {
    return apiCall<Pet>('/pets', { method: 'POST', body: formData });
  }

  static async updatePet(id: string, formData: FormData) {
    return apiCall<Pet>(`/pets/${id}`, { method: 'PATCH', body: formData });
  }

  static async deletePet(id: string) {
    return apiCall(`/pets/${id}`, { method: 'DELETE' });
  }
}
