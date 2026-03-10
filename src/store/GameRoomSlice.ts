import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface GameRoomState {
    votedItemIds: string[]; // List of messageId or poll/trivia id that user has voted on
}

const initialState: GameRoomState = {
    votedItemIds: [],
};

const gameRoomSlice = createSlice({
    name: 'gameRoom',
    initialState,
    reducers: {
        markAsVoted: (state, action: PayloadAction<string>) => {
            if (!state.votedItemIds.includes(action.payload)) {
                state.votedItemIds.push(action.payload);
            }
        },
        resetVotes: (state) => {
            state.votedItemIds = [];
        },
    },
});

export const { markAsVoted, resetVotes } = gameRoomSlice.actions;
export const GameRoomManager = gameRoomSlice.reducer;
