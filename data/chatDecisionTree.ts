export type DecisionButtonType = 'subtopic' | 'back' | 'end'
export interface DecisionNode { id: string; message: string; buttons: DecisionButton[] }
export interface DecisionButton { id: string; label: string; type: DecisionButtonType; child?: DecisionNode }
export interface DecisionTopic { id: string; name: string; updatedAt: string; node: DecisionNode }
export interface DecisionDraft { label: string; message: string; type: DecisionButtonType }

export const openingMessage = 'Thank you for your inquiry. Please select the button closest to your problem.'
export const handoffMessage = 'Please describe the details of your inquiry.\nPlease be as specific as possible so that we can provide you with the best possible guidance.\n\nMessages received outside of business hours will be replied to sequentially after the next business day begins.\n\nOur customer support office is open from 10:00 to 20:00.\n*We may reply to your message outside of business hours.'

export function findDecisionNode(node: DecisionNode, id: string): DecisionNode | undefined {
  if (node.id === id) return node
  for (const button of node.buttons) {
    const found = button.child && findDecisionNode(button.child, id)
    if (found) return found
  }
}

export function createDecisionTopics(): DecisionTopic[] {
  const back = (id: string): DecisionButton => ({ id, label: 'Back to Previous', type: 'back' })
  const end = (id: string, label: string): DecisionButton => ({ id, label, type: 'end', child: { id: `${id}-message`, message: handoffMessage, buttons: [] } })
  const node = (id: string, buttons: DecisionButton[]): DecisionNode => ({ id, message: openingMessage, buttons })
  const reservations = node('reservation-root', [
    { id: 'appointment', label: 'I can’t make an appointment', type: 'subtopic', child: node('appointment-node', [
      { id: 'restricted', label: 'Reservations are restricted', type: 'subtopic', child: node('restricted-node', [
        end('contact-support', 'Contact customer support'),
        end('other-problem', 'It is not resolved'),
        back('restricted-back'),
      ]) },
      end('how-to', 'I don’t know how to make a reservation'),
      end('error', 'It’s an error'),
      end('not-here', 'Not in here'),
      back('appointment-back'),
    ]) },
    end('available-stores', 'I want to know which stores are available for app reservations.'),
    end('cancel-reservation', 'I want to cancel my reservation.'),
    back('reservation-back'),
  ])
  return ['About Reservations', 'Membership Registration', 'About Login', 'About Applicant', 'About Coupons', 'Account Settings'].map((name, i) => ({
    id: i === 0 ? 'reservations' : `topic-${i + 1}`,
    name,
    updatedAt: '2024-08-24T20:30:00+08:00',
    node: i === 0 ? reservations : node(`topic-${i + 1}-root`, [end(`topic-${i + 1}-help`, 'Contact customer support'), back(`topic-${i + 1}-back`)]),
  }))
}

export function convertDecisionButton(button: DecisionButton, type: DecisionButtonType, id: string) {
  button.type = type
  if (type === 'back') delete button.child
  else if (type === 'end') button.child = { id: button.child?.id || id, message: button.child?.message || handoffMessage, buttons: [] }
  else button.child ||= { id, message: openingMessage, buttons: [] }
}
