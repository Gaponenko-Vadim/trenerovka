-- Миграция: Изменение типа поля model_url на TEXT для хранения больших base64 строк
-- Дата: 2025-10-21

ALTER TABLE avatars
ALTER COLUMN model_url TYPE TEXT;

COMMENT ON COLUMN avatars.model_url IS 'URL или base64 3D модели от Avaturn SDK (может быть очень большим)';
