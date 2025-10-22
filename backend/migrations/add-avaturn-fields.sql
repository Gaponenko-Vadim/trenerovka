-- Миграция: Добавление полей для Avaturn SDK
-- Дата: 2025-01-21

-- Добавляем новые поля в таблицу avatars
ALTER TABLE avatars
ADD COLUMN IF NOT EXISTS model_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS thumbnail_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS metadata JSON;

-- Комментарии для документации
COMMENT ON COLUMN avatars.model_url IS 'URL 3D модели от Avaturn SDK';
COMMENT ON COLUMN avatars.thumbnail_url IS 'URL превью аватара от Avaturn SDK';
COMMENT ON COLUMN avatars.metadata IS 'Дополнительные данные аватара от Avaturn SDK';
