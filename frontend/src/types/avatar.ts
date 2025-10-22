/**
 * Типы данных для работы с аватарами
 */

export interface AvatarData {
  url: string;
  urlType?: string;
  avatarId?: string;
  bodyId?: string;
  thumbnailUrl?: string;
  modelUrl?: string;
  preview?: string;
  [key: string]: unknown; // Дополнительные поля от Avaturn SDK
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}
