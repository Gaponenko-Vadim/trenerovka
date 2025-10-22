# 🔧 Исправление проблемы с сохранением аватара

## Проблема

При попытке сохранить аватар из Avaturn SDK возникала ошибка 500 Internal Server Error:
```
PayloadTooLargeError: request entity too large
```

## Причина

Avaturn SDK экспортирует 3D модель в формате **base64 dataURL**, который может достигать нескольких мегабайт.

Express по умолчанию ограничивает размер JSON payload до **100kb**, что вызывало ошибку при попытке отправить большую модель.

## Решение

Увеличен лимит для `express.json()` и `express.urlencoded()` до **50mb** в файле `backend/index.ts`:

```typescript
// Увеличиваем лимит для больших 3D моделей от Avaturn SDK (base64)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
```

## Дополнительные улучшения

### 1. Логирование оригинальных ошибок

В `backend/middleware/errorHandler.ts` добавлено логирование оригинальной ошибки перед обработкой:

```typescript
// Логируем ОРИГИНАЛЬНУЮ ошибку перед обработкой
console.error("🔴 ORIGINAL ERROR:", {
  method: req.method,
  path: req.path,
  errorName: err.constructor.name,
  errorMessage: err.message,
  stack: err.stack,
});
```

### 2. Детальное логирование в authMiddleware

Добавлены логи для отладки проблем с аутентификацией (можно удалить после тестирования).

## Как протестировать

1. Убедитесь, что бэкенд запущен (`npm run dev` в папке `backend`)
2. Откройте фронтенд (обычно `http://localhost:5173` или `http://localhost:5174`)
3. Войдите в систему
4. Перейдите в **Fitting Room**
5. Нажмите **"Создать аватар"**
6. Настройте аватар в редакторе Avaturn
7. Нажмите **"Сохранить аватар"** (кнопка "Export Avatar" в компоненте)
8. Аватар должен успешно сохраниться и вы будете перенаправлены в Fitting Room

## Проверка в базе данных

После успешного сохранения в таблице `avatars` должна появиться запись с полями:
- `model_url` - base64 dataURL 3D модели
- `thumbnail_url` - URL превью аватара
- `metadata` - JSON с дополнительными данными от Avaturn

```sql
SELECT id, user_id, model_url IS NOT NULL as has_model,
       thumbnail_url, metadata
FROM avatars;
```

## Следующие шаги (рекомендации)

1. **Оптимизация хранения**: Рассмотрите возможность сохранения 3D моделей на CDN (AWS S3, Cloudinary) вместо base64 в БД
2. **Удалить debug логи**: После успешного тестирования удалите избыточные console.log из authMiddleware
3. **Отображение аватара**: Интегрируйте Three.js для отображения сохраненной GLB модели в Fitting Room
4. **Загрузка существующего аватара**: Добавьте функциональность для редактирования уже созданного аватара

## Статус

✅ **ИСПРАВЛЕНО** - Проблема решена, сохранение аватара должно работать корректно.
