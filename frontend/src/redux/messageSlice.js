import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: [],
    artifacts: [],
    isLoading: false,
    promptInput: "",
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = Array.isArray(action.payload) ? action.payload : [];
    },
    addMessage: (state, action) => {
      if (!Array.isArray(state.messages)) {
        state.messages = [];
      }
      state.messages.push(action.payload);
    },
    setArtifacts: (state, action) => {
      state.artifacts = Array.isArray(action.payload) ? action.payload : [];
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setPromptInput: (state, action) => {
      state.promptInput = action.payload;
    },
  },
});

export const {
  setMessages,
  addMessage,
  setArtifacts,
  setIsLoading,
  setPromptInput,
} = messageSlice.actions;
export default messageSlice.reducer;
