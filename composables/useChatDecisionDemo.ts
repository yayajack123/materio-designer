import { createDecisionTopics, findDecisionNode, convertDecisionButton, openingMessage, type DecisionTopic, type DecisionDraft } from '@/data/chatDecisionTree'

export function useChatDecisionDemo() {
  const topics = useState<DecisionTopic[]>('chat-decision-demo', createDecisionTopics)
  const getTopic = (id: string) => topics.value.find(topic => topic.id === id)
  const getNode = (topicId: string, nodeId: string) => {
    const topic = getTopic(topicId)
    return topic && findDecisionNode(topic.node, nodeId)
  }
  const touch = (topicId: string) => {
    const topic = getTopic(topicId)
    if (topic) topic.updatedAt = new Date().toISOString()
  }
  const saveTopic = (name: string, id?: string) => {
    const trimmed = name.trim()
    if (!trimmed) return 'Enter a content name.'
    if (topics.value.some(topic => topic.id !== id && topic.name.toLowerCase() === trimmed.toLowerCase())) return 'A topic with this name already exists.'
    if (id) {
      const topic = getTopic(id)
      if (!topic) return 'This topic is no longer available.'
      topic.name = trimmed
      touch(id)
    }
    else topics.value.unshift({ id: crypto.randomUUID(), name: trimmed, updatedAt: new Date().toISOString(), node: { id: crypto.randomUUID(), message: openingMessage, buttons: [] } })
    return ''
  }
  const removeTopic = (id: string) => { topics.value = topics.value.filter(topic => topic.id !== id) }
  const saveMessage = (topicId: string, nodeId: string, message: string) => {
    const node = getNode(topicId, nodeId)
    if (!node || !message.trim()) return false
    node.message = message.trim()
    touch(topicId)
    return true
  }
  const saveButton = (topicId: string, nodeId: string, draft: DecisionDraft, buttonId?: string) => {
    const node = getNode(topicId, nodeId)
    if (!node || !draft.label.trim()) return false
    const existing = buttonId ? node.buttons.find(button => button.id === buttonId) : undefined
    if (buttonId && !existing) return false
    const button = existing || { id: crypto.randomUUID(), label: '', type: draft.type }
    button.label = draft.label.trim()
    convertDecisionButton(button, draft.type, crypto.randomUUID())
    if (!existing) node.buttons.push(button)
    touch(topicId)
    return true
  }
  const removeButton = (topicId: string, nodeId: string, buttonId: string) => {
    const node = getNode(topicId, nodeId)
    if (!node) return
    node.buttons = node.buttons.filter(button => button.id !== buttonId)
    touch(topicId)
  }
  return { topics, getTopic, getNode, saveTopic, removeTopic, saveMessage, saveButton, removeButton }
}
