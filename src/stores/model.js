import { defineStore } from 'pinia';

export const useModelStore = defineStore('model', {
  state: () => ({
    availableModels: [
      { id: 'zhipu-glm-4', name: '智谱 GLM-4', provider: 'zhipu', type: 'text', maxTokens: 8192, supportedModes: ['prompt', 'chat', 'fewshot'] },
      { id: 'wenxin-ernie', name: '文心 ERNIE', provider: 'baidu', type: 'text', maxTokens: 4096, supportedModes: ['prompt', 'chat'] },
      { id: 'kimi', name: 'Kimi', provider: 'moonshot', type: 'text', maxTokens: 128000, supportedModes: ['prompt', 'chat'] },
      { id: 'qwen-vl', name: '通义千问 VL', provider: 'qwen', type: 'multimodal', maxTokens: 8192, supportedModes: ['prompt'] },
      { id: 'gpt-4v', name: 'GPT-4V', provider: 'openai', type: 'multimodal', maxTokens: 8192, supportedModes: ['prompt', 'chat'] }
    ],
    selectedModels: ['zhipu-glm-4'],
    currentGenerating: false,
    results: {}
  }),
  getters: {
    selectedModelConfigs: (state) => {
      return state.availableModels.filter(m => state.selectedModels.includes(m.id));
    },
    multimodalModels: (state) => {
      return state.availableModels.filter(m => m.type === 'multimodal');
    }
  },
  actions: {
    selectModels(modelIds) {
      this.selectedModels = modelIds;
    },
    setGenerating(status) {
      this.currentGenerating = status;
    },
    setResult(modelId, output, meta) {
      this.results[modelId] = { output, meta };
    },
    clearResults() {
      this.results = {};
    }
  }
});
