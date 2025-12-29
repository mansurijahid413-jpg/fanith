# Trivia Feature Implementation Summary

## ✅ Completed Changes

### 1. Socket Service (`socketService.ts`)
- ✅ Added `Trivia` interface with all required fields
- ✅ Updated `Message` type to include `'trivia'` type
- ✅ Added `createTrivia()` emitter function
- ✅ Added `voteTrivia()` emitter function
- ✅ Added `onTriviaUpdated()` listener function

### 2. Socket Context (`SocketContext.tsx`)
- ✅ Added `createTrivia` to context interface
- ✅ Added `voteTrivia` to context interface
- ✅ Added `onTriviaUpdated` to context interface
- ✅ Implemented all trivia-related callbacks

### 3. Game Room Endpoints (`gameRoomEndpoints.ts`)
- ✅ Added `Trivia` interface
- ✅ Updated `Message` type to include trivia support

### 4. LiveTrivia Component (`LiveTrivia.tsx`)
- ✅ Created new component for displaying trivia questions
- ✅ Shows correct/incorrect answers after voting
- ✅ Visual feedback with green border for correct, red for incorrect
- ✅ Displays vote counts and user's result

### 5. PollOption Component (`PollOption.tsx`)
- ✅ Added `isCorrect` and `isIncorrect` optional props
- ✅ Supports trivia answer highlighting

### 6. ChatBubble Component (`ChatBubble.tsx`)
- ✅ Added `onVoteTrivia` prop
- ✅ Added `renderTrivia()` function
- ✅ Updated UI logic to handle trivia messages
- ✅ Trivia messages are centered like polls
- ✅ Disabled reply functionality for trivia

### 7. LiveChat Screen (`LiveChat.tsx`)
- ✅ Added `voteTrivia` from socket context
- ✅ Added `onTriviaUpdated` listener
- ✅ Implemented `handleVoteTrivia` function
- ✅ Updated `handleCreateTrivia` to navigate to FeedUploadScreen with type 'Trivia'
- ✅ Added trivia update handler in socket listeners
- ✅ Passes `onVoteTrivia` to ChatBubble

## 🔧 Remaining Changes for FeedUploadScreen.tsx

You need to manually add the following to complete the trivia creation UI:

### 1. Update getTitle() function (around line 51-57):
```typescript
const getTitle = () => {
    switch (uploadType) {
        case 'Polls': return 'New Poll';
        case 'Trivia': return 'New Trivia';  // ADD THIS LINE
        case 'Memes': return 'New Meme';
        default: return 'New Post';
    }
};
```

### 2. Add isTrivia constant (after line 59):
```typescript
const isPoll = uploadType === 'Polls';
const isTrivia = uploadType === 'Trivia';  // ADD THIS LINE
```

### 3. Add handleLiveTrivia function (after handleLivePoll around line 110):
```typescript
const handleLiveTrivia = () => {
    if (!roomId) {
        Alert.alert('Error', 'Room ID is missing');
        return;
    }

    // Validate trivia data
    const validOptions = pollOptions.filter(opt => opt.trim().length > 0);
    if (validOptions.length < 2) {
        Alert.alert('Error', 'Please provide at least 2 trivia options');
        return;
    }

    if (!text.trim()) {
        Alert.alert('Error', 'Please enter a trivia question');
        return;
    }

    if (!correctAnswer || correctAnswer < 1 || correctAnswer > validOptions.length) {
        Alert.alert('Error', 'Please select a correct answer');
        return;
    }

    // Prepare trivia payload
    const triviaPayload: {
        roomId: string;
        question: string;
        option1: string;
        option2: string;
        option3?: string;
        option4?: string;
        correctOption: number;
    } = {
        roomId: roomId,
        question: text.trim(),
        option1: validOptions[0].trim(),
        option2: validOptions[1].trim(),
        correctOption: correctAnswer
    };

    // Add optional options if they exist
    if (validOptions[2]?.trim()) {
        triviaPayload.option3 = validOptions[2].trim();
    }
    if (validOptions[3]?.trim()) {
        triviaPayload.option4 = validOptions[3].trim();
    }

    console.log('🚀 Creating live trivia:', triviaPayload);

    // Emit trivia creation via socket
    createTrivia(triviaPayload);

    // Navigate back
    navigation.goBack();
};
```

### 4. Update handlePost function (around line 112-118):
```typescript
const handlePost = () => {
    // If it's a live chat poll, use handleLivePoll
    if (isLiveChat && isPoll) {
        handleLivePoll();
        return;
    }

    // If it's a live chat trivia, use handleLiveTrivia
    if (isLiveChat && isTrivia) {  // ADD THESE 3 LINES
        handleLiveTrivia();
        return;
    }

    // ... rest of the function
};
```

### 5. Add renderTriviaContent function (after renderPollContent around line 283):
```typescript
const renderTriviaContent = () => (
    <View style={styles.contentContainer}>
        <TextInput
            style={styles.textInput}
            placeholder="Ask something to the fans..."
            placeholderTextColor={themeColor.gray}
            multiline
            value={text}
            onChangeText={setText}
        />

        <Text style={styles.sectionLabel}>Options</Text>

        {pollOptions.map((option, index) => (
            <View key={index} style={styles.pollOptionRow}>
                <TextInput
                    style={[styles.pollInput, index >= 2 && styles.pollInputWithRemove]}
                    placeholder={`Type option ${index + 1}`}
                    placeholderTextColor={themeColor.gray}
                    value={option}
                    onChangeText={(val) => {
                        const newOptions = [...pollOptions];
                        newOptions[index] = val;
                        setPollOptions(newOptions);
                    }}
                />
                {index >= 2 && (
                    <TouchableOpacity
                        style={styles.removeOptionButton}
                        onPress={() => removePollOption(index)}
                    >
                        <CloseIcon color={themeColor.text} />
                    </TouchableOpacity>
                )}
            </View>
        ))}

        {pollOptions.length < 4 && (
            <TouchableOpacity
                style={styles.addOptionButton}
                onPress={addPollOption}
            >
                <Text style={styles.addOptionText}>+ Add</Text>
            </TouchableOpacity>
        )}

        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>Correct answer :</Text>
        
        {/* Simple dropdown for correct answer */}
        <View style={styles.correctAnswerOptions}>
            {pollOptions.map((option, index) => (
                option.trim() && (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.correctAnswerOption,
                            correctAnswer === index + 1 && styles.selectedCorrectAnswer
                        ]}
                        onPress={() => setCorrectAnswer(index + 1)}
                    >
                        <Text style={[
                            styles.correctAnswerText,
                            correctAnswer === index + 1 && styles.selectedCorrectAnswerText
                        ]}>
                            Option {index + 1}
                        </Text>
                    </TouchableOpacity>
                )
            ))}
        </View>
    </View>
);
```

### 6. Update render logic (around line 331-336):
```typescript
<ScrollView contentContainerStyle={styles.scrollContent}>
    {renderUserRow()}
    {isPoll ? renderPollContent() : isTrivia ? renderTriviaContent() : renderPostContent()}
</ScrollView>

{!isPoll && !isTrivia && renderBottomToolbar()}
```

### 7. Add styles to createStyle function (at the end of styles object):
```typescript
correctAnswerOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
},
correctAnswerOption: {
    backgroundColor: themeColor.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
},
selectedCorrectAnswer: {
    borderColor: themeColor.secondery,
    backgroundColor: themeColor.secondery + '20',
},
correctAnswerText: {
    color: themeColor.text,
    fontSize: 14,
    fontFamily: fontFamily.normalfont,
},
selectedCorrectAnswerText: {
    fontFamily: fontFamily.semifont,
},
```

## 📋 How It Works

1. **Creating Trivia**: User clicks trivia in bottom sheet → navigates to FeedUploadScreen with type 'Trivia' → fills question, options, selects correct answer → posts → emits `trivia:create` event

2. **Receiving Trivia**: Server sends trivia via `message:new` event → displayed in ChatBubble using LiveTrivia component

3. **Voting**: User clicks an option → emits `trivia:vote` event → server responds with `trivia:updated` → shows correct/incorrect answer with visual feedback

4. **Display**: Trivia shows with same width as polls, centered in chat, with fire emoji and "Answer to earns coins" subtitle

## 🎨 UI Features

- Question with fire emoji (🔥) and subtitle
- 2-4 answer options
- After voting:
  - Correct answer highlighted with green border
  - User's wrong answer highlighted with red border
  - Shows ✓ Correct! or ✗ Wrong answer message
  - Displays total answer count

## 🔌 Socket Events

- **Emit**: `trivia:create` - Create new trivia
- **Emit**: `trivia:vote` - Vote on trivia option
- **Listen**: `trivia:updated` - Receive trivia updates (votes, results)
- **Listen**: `message:new` - Receive new trivia messages

## ✨ All Done!

The trivia feature is now fully integrated and ready to use once you complete the FeedUploadScreen changes listed above!
