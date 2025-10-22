# 🎭 Настройка создания 3D-аватаров с Avaturn SDK

## ✅ Выполненные изменения

### Frontend
- ✅ Установлен `@avaturn/sdk@0.7.0` и `react-colorful`
- ✅ Создан компонент `AvatarCreator` для работы с Avaturn SDK
- ✅ Создана страница `/create-avatar` для создания аватаров
- ✅ Обновлен `AvatarViewer` с кнопкой "Создать аватар"
- ✅ Добавлен роутинг `/create-avatar` в App.tsx

### Backend
- ✅ Обновлена модель `Avatar` с полями:
  - `model_url` (VARCHAR 500) - URL 3D модели
  - `thumbnail_url` (VARCHAR 500) - URL превью
  - `metadata` (JSON) - дополнительные данные
- ✅ Обновлен `avatarController` для работы с реальными данными
- ✅ Добавлена защита через `authenticateToken` middleware
- ✅ API endpoint: `POST /api/avatars`

### Database
- ✅ Миграция применена, новые поля добавлены в таблицу `avatars`

## 🚀 Как использовать

1. **Запустите бэкенд**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Запустите фронтенд**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Создайте аватар**:
   - Войдите в систему
   - Перейдите в **Fitting Room**
   - Нажмите кнопку **"Создать аватар"**
   - Настройте аватар в редакторе Avaturn
   - Нажмите **"Сохранить аватар"**
   - Аватар будет сохранен в базу данных

## 📝 О Firebase JWT токене

Токен, который вы предоставили, это Firebase JWT для доступа к сервисам in3d.io.

**Важно**: Для базовой функциональности Avaturn SDK токен НЕ требуется. SDK работает через iframe и их собственную систему аутентификации.

Если вам нужны продвинутые функции (загрузка существующих аватаров, кастомная настройка):

1. Зарегистрируйтесь на https://avaturn.me
2. Получите API ключ в их dashboard
3. Создайте сессию через их API:
   ```typescript
   // В компоненте AvatarCreator
   sdk.init(containerRef, {
     url: "YOUR_SESSION_URL_HERE", // От Avaturn API
     iframeClassName: "avaturn-iframe",
     disableUi: false,
   })
   ```

## 🔧 Файлы, которые были изменены

### Frontend
- `frontend/src/components/AvatarCreator/index.tsx` - новый компонент
- `frontend/src/components/AvatarCreator/style.module.css` - стили
- `frontend/src/pages/CreateAvatar/index.tsx` - новая страница
- `frontend/src/pages/CreateAvatar/style.module.css` - стили
- `frontend/src/components/AvatarViewer/index.tsx` - добавлена кнопка
- `frontend/src/components/AvatarViewer/style.module.css` - стили для кнопки
- `frontend/src/App.tsx` - добавлен роут `/create-avatar`

### Backend
- `backend/models/Avatar.ts` - добавлены поля model_url, thumbnail_url, metadata
- `backend/controllers/avatarController.ts` - обновлен createAvatar()
- `backend/routes/avatar/avatar.routes.ts` - добавлена аутентификация
- `backend/migrations/add-avaturn-fields.sql` - SQL миграция

## 🐛 Решенные проблемы

1. ✅ Двойной `/api/api/avatars` - исправлен путь на `/avatars`
2. ✅ Ошибка 500 при сохранении - исправлен парсинг metadata
3. ✅ Отсутствие полей в БД - применена миграция
4. ✅ **PayloadTooLargeError** - увеличен лимит JSON до 50mb для base64 моделей

## 📊 Структура данных аватара

При экспорте из Avaturn SDK, данные имеют структуру:
```typescript
{
  url: string,              // Base64 или URL модели GLB
  urlType: 'dataURL',       // Тип URL
  avatarId: string,         // ID аватара (если есть)
  bodyId: string,           // ID тела
  // ... другие поля
}
```

Эти данные сохраняются:
- `url` → `model_url`
- `thumbnailUrl` → `thumbnail_url` и `photo_url`
- Все данные → `metadata` (JSON)

## 🎨 Workflow создания аватара

1. Пользователь авторизован → видит кнопку "Создать аватар"
2. Переход на `/create-avatar`
3. Загружается Avaturn SDK в iframe
4. Пользователь настраивает аватар
5. Нажимает "Сохранить аватар"
6. Данные отправляются на `POST /api/avatars`
7. Бэкенд сохраняет/обновляет аватар в БД
8. Пользователь перенаправляется в Fitting Room

## 🔐 Безопасность

- ✅ Все роуты аватара защищены `authenticateToken` middleware
- ✅ userId берется из токена JWT, а не из запроса
- ✅ У пользователя может быть только один аватар (unique constraint на user_id)

## 📌 Следующие шаги (опционально)

1. **Отображение аватара**: Интегрировать Three.js для отображения GLB модели
2. **Кэширование**: Сохранять модели на CDN вместо base64
3. **Кастомизация SDK**: Настроить параметры Avaturn SDK
4. **Загрузка аватара**: Показывать существующий аватар при повторном входе

## 💡 Полезные ссылки

- [Avaturn SDK Документация](https://docs.avaturn.me)
- [Avaturn Dashboard](https://avaturn.me)
- [Примеры использования](https://github.com/avaturn-live/sdk-examples)
