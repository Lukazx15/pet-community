export const IStorageService = Symbol('IStorageService');

export interface IStorageService {
  uploadImage(file: Express.Multer.File, filePath?: string): Promise<string>;
  deleteImage(filePath: string): Promise<void>;
  removeBucket(): Promise<void>;
}
