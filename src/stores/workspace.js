import { defineStore } from 'pinia';

export const useWorkspaceStore = defineStore('workspace', {
  state: () => ({
    currentMode: 'prompt',
    history: [],
    activeTemplateId: null,
    chatMessages: []
  }),
  actions: {
    setMode(mode) {
      this.currentMode = mode;
    },
    addToHistory(entry) {
      this.history.unshift({
        ...entry,
        id: `h_${Date.now()}`,
        timestamp: Date.now()
      });
      if (this.history.length > 50) {
        this.history = this.history.slice(0, 50);
      }
    },
    addChatMessage(role, content) {
      this.chatMessages.push({ role, content });
    },
    clearChat() {
      this.chatMessages = [];
    },
    loadTemplate(templateId) {
      this.activeTemplateId = templateId;
    }
  }
});
