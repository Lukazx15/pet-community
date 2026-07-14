export const IStorageService = Symbol('IStorageService');

export interface IStorageService {
  uploadImage(file: Express.Multer.File): Promise<string>;
}
