# Socket.IO Live Chat Implementation

## Overview
This is a production-level Socket.IO implementation for the Social Sport React Native app's live chat feature. The implementation follows best practices for real-time communication, state management, and error handling.

## File Structure

```
src/
├── service/
│   └── socket/
│       ├── socketService.ts       # Core socket connection and event handling
│       ├── SocketContext.tsx      # React Context for socket state management
│       └── index.ts               # Exports for easy importing
├── components/
│   ├── layout/
│   │   └── liveChatComponent/
│   │       ├── ChatBubble.tsx     # Message bubble component
│       │       ├── ChatInput.tsx      # Message input component
│       │       └── PollOption.tsx     # Poll option component (existing)
│   └── modals/
│       └── TeamSelectionModal.tsx # Team selection modal
└── screens/
    └── main/
        ├── GameRoomScreen.tsx     # Game room with match list
        └── LiveFeedScreens/
            └── LiveChat.tsx       # Main live chat screen
```

## Features

### 1. Socket Service (`socketService.ts`)
- **Connection Management**: Automatic connection, reconnection, and error handling
- **Event Handling**: All backend events mapped and handled
- **Type Safety**: Full TypeScript support with interfaces
- **Singleton Pattern**: Single socket instance across the app

### 2. Socket Context (`SocketContext.tsx`)
- **State Management**: Centralized socket state (messages, room info, team counts)
- **React Integration**: Custom `useSocket` hook for easy access
- **Automatic Cleanup**: Proper cleanup on unmount

### 3. UI Components

#### ChatBubble
- Displays messages with different styles for own team vs other team
- Supports text messages and polls
- Shows user avatar, name, and timestamp

#### ChatInput
- Text input with emoji button
- Send button with disabled state
- Keyboard handling for iOS and Android

#### TeamSelectionModal
- Modal to select favorite team before entering chat
- Visual feedback for selection
- Confirm button to proceed

## Backend API Map

The implementation follows this event flow:

```
Client                                          Server
│                                             │
│────── connect ─────────────────────────────▶│ handleConnection()
│                                             │   ├─ verify token
│                                             │   └─ store userId in client.data
│                                             │
│─── emit('room:join', {matchId, team}) ─────▶│ handleJoinRoom()
│                                             │   ├─ get/create room
│                                             │   ├─ add participant to DB
│                                             │   └─ join socket.io room
│                                             │
│◀── 'room:info' ────────────────────────────│
│◀── 'messages:history' ──────────────────────│
│◀── 'stickers:list' ─────────────────────────│
│◀── 'team:counts' (broadcast) ───────────────│
│                                             │
│─── emit('message:send', {content}) ─────────▶│ handleSendMessage()
│                                             │   └─ save to DB
│◀── 'message:new' (broadcast to room) ───────│
│                                             │
│─── emit('poll:vote', {messageId, option}) ──▶│ handlePollVote()
│                                             │   └─ record vote
│◀── 'poll:updated' (broadcast to room) ──────│
│                                             │
│─── disconnect ──────────────────────────────▶│ handleDisconnect()
│                                             │   └─ mark user inactive
```

## Usage

### 1. Entering Chat Room

From `GameRoomScreen.tsx`:
```typescript
// Click "ENTER CHAT ROOM" button
// → Shows TeamSelectionModal
// → User selects team
// → Navigates to LiveChat with params:
{
  matchId: string,
  team: 'teamA' | 'teamB',
  teamA: { name, shortName, logo },
  teamB: { name, shortName, logo },
  matchTitle: string
}
```

### 2. Using Socket in Components

```typescript
import { useSocket } from '@/service/socket';

function MyComponent() {
  const {
    isConnected,
    messages,
    teamCounts,
    sendMessage,
    votePoll,
  } = useSocket();

  // Use socket state and methods
}
```

### 3. Socket Events

#### Emitting Events
```typescript
// Join room
socketService.joinRoom(matchId, team);

// Send message
socketService.sendMessage(content);

// Vote on poll
socketService.votePoll(messageId, optionId);

// Leave room
socketService.leaveRoom();
```

#### Listening to Events
```typescript
// Room info
socketService.onRoomInfo((data) => {
  console.log('Room info:', data);
});

// New message
socketService.onNewMessage((message) => {
  console.log('New message:', message);
});

// Team counts
socketService.onTeamCounts((counts) => {
  console.log('Team counts:', counts);
});
```

## Configuration

Socket endpoint is configured in `src/service/config.ts`:

```typescript
export const SOCKET_EVENTS_ENDPOINT = {
  gameRoom: {
    namespace: 'game-room'
  }
};
```

The socket connects to: `BASE_URL + '/game-room'`

## Authentication

The socket service automatically:
1. Retrieves the auth token from AsyncStorage
2. Sends it in the connection auth header
3. Server verifies the token and stores userId

## Error Handling

### Connection Errors
- Automatic reconnection with exponential backoff
- Maximum 5 reconnection attempts
- User-friendly error messages

### Message Errors
- Validation before sending
- Disabled state when not connected
- Toast notifications for errors

## State Management

### Socket Context State
```typescript
{
  isConnected: boolean,
  messages: Message[],
  roomInfo: RoomInfo | null,
  teamCounts: TeamCounts | null,
  currentTeam: 'teamA' | 'teamB' | null,
  isLoading: boolean,
  error: string | null
}
```

### Message Interface
```typescript
interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  team: 'teamA' | 'teamB';
  timestamp: string;
  type: 'text' | 'poll' | 'sticker';
  pollData?: PollData;
}
```

## Performance Optimizations

1. **Singleton Socket**: One connection per app instance
2. **Memoized Styles**: Styles created with useMemo
3. **Optimized Re-renders**: Context updates only when necessary
4. **Proper Cleanup**: All listeners removed on unmount

## Testing

### Manual Testing Checklist
- [ ] Connect to socket on app launch
- [ ] Join room when entering chat
- [ ] Send and receive messages
- [ ] Vote on polls
- [ ] See team counts update
- [ ] Handle disconnection gracefully
- [ ] Reconnect automatically
- [ ] Leave room on screen exit

## Troubleshooting

### Socket Not Connecting
1. Check BASE_URL in config.ts
2. Verify auth token exists
3. Check server is running
4. Check network connectivity

### Messages Not Appearing
1. Verify room joined successfully
2. Check console for errors
3. Verify message format matches interface

### Team Counts Not Updating
1. Check 'team:counts' event listener
2. Verify broadcast is working on server

## Future Enhancements

1. **Typing Indicators**: Show when users are typing
2. **Read Receipts**: Track message read status
3. **Message Reactions**: Add emoji reactions
4. **Image/GIF Support**: Send media in chat
5. **Offline Support**: Queue messages when offline
6. **Push Notifications**: Notify users of new messages

## Dependencies

```json
{
  "socket.io-client": "^4.x.x"
}
```

## Installation

```bash
npm install socket.io-client
# or
yarn add socket.io-client
```

## Notes

- The socket automatically connects when the app starts (via SocketProvider)
- Connection is maintained throughout the app lifecycle
- Proper cleanup happens on app close
- All events are typed for TypeScript safety
- Error boundaries should be added for production
