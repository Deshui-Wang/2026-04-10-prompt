import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePromptStore = defineStore('prompt', () => {
  const prompts = ref([])
  const currentPrompt = ref(null)

  const setPrompts = (data) => {
    prompts.value = data
  }

  const setCurrentPrompt = (prompt) => {
    currentPrompt.value = prompt
  }

  const addPrompt = (prompt) => {
    prompts.value.unshift(prompt)
  }

  const updatePrompt = (id, data) => {
    const index = prompts.value.findIndex(p => p.id === id)
    if (index !== -1) {
      prompts.value[index] = { ...prompts.value[index], ...data }
    }
  }

  const deletePrompt = (id) => {
    const index = prompts.value.findIndex(p => p.id === id)
    if (index !== -1) {
      prompts.value.splice(index, 1)
    }
  }

  return {
    prompts,
    currentPrompt,
    setPrompts,
    setCurrentPrompt,
    addPrompt,
    updatePrompt,
    deletePrompt
  }
})
