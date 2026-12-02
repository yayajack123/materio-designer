import assert from 'node:assert/strict'
import { ref } from 'vue'

const states = new Map()
globalThis.useState = (key, initial) => {
  if (!states.has(key)) states.set(key, ref(initial()))
  return states.get(key)
}

const { useChatDecisionDemo } = await import('../composables/useChatDecisionDemo.ts')
const store = useChatDecisionDemo()
assert.equal(store.topics.value.length, 6)
assert.equal(store.saveTopic('  New content  '), '')
const topic = store.topics.value[0]
assert.equal(topic.name, 'New content')
assert.match(store.saveTopic('new CONTENT'), /already exists/)
assert.equal(store.saveButton(topic.id, topic.node.id, { label: 'Next', type: 'subtopic', message: '' }), true)
const button = topic.node.buttons[0]
assert.ok(button.child)
store.saveMessage(topic.id, button.child.id, '  Child question  ')
store.saveButton(topic.id, button.child.id, { label: 'Contact', type: 'end', message: '' })
const childId = button.child.id
store.saveButton(topic.id, topic.node.id, { label: 'Renamed', type: 'subtopic', message: '' }, button.id)
assert.equal(button.child.id, childId)
assert.equal(button.child.message, 'Child question')
assert.equal(button.child.buttons.length, 1)
store.saveButton(topic.id, topic.node.id, { label: 'End', type: 'end', message: '' }, button.id)
assert.equal(button.child.buttons.length, 0)
assert.equal(button.child.message, 'Child question')
store.saveButton(topic.id, topic.node.id, { label: 'Back', type: 'back', message: '' }, button.id)
assert.equal(button.child, undefined)
store.removeButton(topic.id, topic.node.id, button.id)
assert.equal(topic.node.buttons.length, 0)
assert.equal(store.saveMessage(topic.id, 'missing-node', 'test'), false)
assert.equal(store.saveTopic('', topic.id), 'Enter a content name.')
assert.equal(useChatDecisionDemo().getTopic(topic.id), topic)
store.removeTopic(topic.id)
assert.equal(store.getTopic(topic.id), undefined)
assert.ok(store.getNode('reservations', 'restricted-node'))
store.removeButton('reservations', 'reservation-root', 'appointment')
assert.equal(store.getNode('reservations', 'restricted-node'), undefined)
console.log('Chat decision checks passed: shared state, duplicate names, nested edits, conversions, deletion and missing records.')
