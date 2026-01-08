# Notification Navigation Implementation

## Overview
This implementation provides a production-ready notification navigation system that handles navigation from both **foreground** and **background** notification presses. The system is extensible and can easily support additional notification types in the future.

## Architecture

### 1. **Notification Type Handler** (`src/utils/helper.utils.ts`)
- **`NotificationType` enum**: Defines all supported notification types
  - Currently supports: `dm_message`
  - Easily extensible for future types (post_like, post_comment, follow, etc.)

- **`handleNotificationNavigation` function**: 
  - Processes notification data
  - Returns navigation route information based on notification type
  - Returns `null` if notification type is unknown or data is invalid

### 2. **Navigation Utilities** (`src/utils/navigation.utils.ts`)
- **`isNavigationReady()`**: Checks if navigation system is ready
- **`getCurrentRouteName()`**: Gets current active route name
- **`navigationRef`**: Global navigation reference for use outside React components

### 3. **Notification Service** (`src/utils/notificationSrevice.ts`)

#### Key Functions:

**`handleNotificationPress(notificationData)`**
- Main handler for notification presses
- Gets navigation route from `handleNotificationNavigation()`
- If navigation is ready: navigates immediately
- If navigation is NOT ready: stores notification in AsyncStorage for later processing

**`processPendingNotification()`**
- Called after navigation is initialized
- Retrieves and processes any stored pending notifications
- Clears the stored notification after processing

#### Event Handlers:

1. **Foreground Notifications** (App is open)
   - `notifee.onForegroundEvent()` - Handles notification press when app is in foreground
   - Calls `handleNotificationPress()` with notification data

2. **Background Notifications** (App is in background)
   - `messaging().onNotificationOpenedApp()` - Handles notification press from background
   - Calls `handleNotificationPress()` with notification data

3. **Quit State Notifications** (App was completely closed)
   - `messaging().getInitialNotification()` - Handles notification that opened the app
   - Calls `handleNotificationPress()` with notification data

### 4. **Background Handler** (`index.js`)
- **`notifee.onBackgroundEvent()`**: Handles notification presses when app is in background/quit
- Stores notification data in AsyncStorage for processing when app becomes active
- Uses `handleNotificationNavigation()` to determine the route

### 5. **Application Integration** (`src/navigations/Applicaton.tsx`)
- Calls `processPendingNotification()` after navigation is ready
- Uses a 1-second delay to ensure navigation system is fully initialized

### 6. **Navigation Types** (`src/interface/navigation.type.ts`)
- Updated `OneToOneChatScreen` to accept user parameters
- Ensures type safety for navigation

## Data Flow

### Foreground Notification Press:
```
User presses notification
  ↓
notifee.onForegroundEvent() triggered
  ↓
handleNotificationPress(notificationData)
  ↓
handleNotificationNavigation(notificationData) → returns route
  ↓
navigationRef.navigate('MainStack', { screen, params })
  ↓
User navigated to OneToOneChatScreen
```

### Background Notification Press:
```
User presses notification (app in background)
  ↓
notifee.onBackgroundEvent() triggered (index.js)
  ↓
handleNotificationNavigation(notificationData) → returns route
  ↓
Store route in AsyncStorage as 'PENDING_NOTIFICATION'
  ↓
App becomes active
  ↓
Application.tsx calls processPendingNotification()
  ↓
Retrieve route from AsyncStorage
  ↓
navigationRef.navigate('MainStack', { screen, params })
  ↓
User navigated to OneToOneChatScreen
```

### Quit State Notification Press:
```
User presses notification (app was closed)
  ↓
App starts
  ↓
messaging().getInitialNotification() returns notification
  ↓
handleNotificationPress(notificationData)
  ↓
Navigation not ready → Store in AsyncStorage
  ↓
Navigation becomes ready
  ↓
processPendingNotification() called
  ↓
navigationRef.navigate('MainStack', { screen, params })
  ↓
User navigated to OneToOneChatScreen
```

## Notification Data Structure

### DM Message Notification:
```json
{
  "type": "dm_message",
  "senderId": "user-id-123",
  "senderUsername": "john_doe",
  "senderPhoto": "https://example.com/photo.jpg",
  "roomId": "room-id-456",
  "messageId": "message-id-789"
}
```

## Adding New Notification Types

To add a new notification type (e.g., `post_like`):

### 1. Update `NotificationType` enum in `helper.utils.ts`:
```typescript
export enum NotificationType {
  DM_MESSAGE = 'dm_message',
  POST_LIKE = 'post_like',  // Add new type
}
```

### 2. Add case in `handleNotificationNavigation()`:
```typescript
case NotificationType.POST_LIKE:
  return {
    screen: 'FeedScreen',
    params: { 
      postId: notificationData.postId 
    },
  };
```

### 3. Update navigation types if needed:
```typescript
FeedScreen: { 
  postId?: string;
  initialPost?: any;
};
```

## Testing Checklist

- [ ] **Foreground**: App is open, receive notification, tap it → navigates to chat
- [ ] **Background**: App is in background, receive notification, tap it → opens app and navigates to chat
- [ ] **Quit**: App is closed, receive notification, tap it → opens app and navigates to chat
- [ ] **Invalid data**: Notification with missing `senderId` → logs warning, no navigation
- [ ] **Unknown type**: Notification with unknown type → logs info, no navigation
- [ ] **Multiple notifications**: Tap notification, navigate, receive another, tap it → navigates to new chat

## Error Handling

1. **Missing senderId**: Logs warning, returns `null`, no navigation
2. **Unknown notification type**: Logs info message, returns `null`, no navigation
3. **Navigation not ready**: Stores notification in AsyncStorage for later processing
4. **Invalid notification data**: Try-catch blocks prevent crashes, logs errors

## Performance Considerations

- **Async Storage**: Used for temporary storage, cleared after processing
- **Minimal delay**: 1-second delay in `processPendingNotification()` ensures navigation is ready
- **No memory leaks**: Cleanup functions in useEffect hooks
- **Type safety**: TypeScript ensures correct parameter passing

## Security Considerations

- **Data validation**: Checks for required fields before navigation
- **Type checking**: Validates notification type before processing
- **Safe navigation**: Always checks if navigation is ready before attempting navigation

## Maintenance Notes

- All notification-related logs use emoji prefixes for easy filtering:
  - 🔔 Notification press
  - 📍 Processing navigation
  - ✅ Success
  - ⚠️ Warning
  - ❌ Error
  - 📬 Pending notification
  - ℹ️ Info

- Console logs can be easily filtered in production by searching for these emojis
