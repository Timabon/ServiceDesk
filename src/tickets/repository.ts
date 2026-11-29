import { createSampleTickets } from './samples'
import type { Activity, Ticket, TicketRepository } from './model'

const storageKey = 'servicedesk.tickets.v2'
const legacyStorageKey = 'servicedesk.tickets.v1'
const legacyAssignees = new Map([
  ['maya', 'Maya Chen'],
  ['alex', 'Alex Rivera'],
  ['sam', 'Sam Okafor'],
])
const currentAgent = 'Jamie Park'
let currentTickets = createSampleTickets()
let memoryOnly = false

function parseTickets(saved: string | null): Ticket[] | null {
  if (!saved) return null
  try {
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.length && parsed.every(ticket =>
      typeof ticket?.id === 'string' &&
      typeof ticket.number === 'number' &&
      typeof ticket.title === 'string' &&
      (typeof ticket.assignee === 'string' || ticket.assignee === null) &&
      Array.isArray(ticket.activity),
    )) return parsed
  } catch {
    return null
  }
  return null
}

function readTickets(): Ticket[] {
  if (memoryOnly) return currentTickets
  try {
    const saved = parseTickets(localStorage.getItem(storageKey))
    if (saved) {
      currentTickets = saved
      return currentTickets
    }
    const legacy = parseTickets(localStorage.getItem(legacyStorageKey))
    if (legacy) {
      saveTickets(legacy.map(ticket => ({
        ...ticket,
        assignee: ticket.assignee ? legacyAssignees.get(ticket.assignee) ?? ticket.assignee : null,
      })))
    }
  } catch {
    return currentTickets
  }
  return currentTickets
}

function saveTickets(tickets: Ticket[]) {
  currentTickets = tickets
  try {
    localStorage.setItem(storageKey, JSON.stringify(tickets))
    memoryOnly = false
  } catch {
    memoryOnly = true
  }
}

function activity(kind: Activity['kind'], text: string): Activity {
  return { id: crypto.randomUUID(), kind, author: currentAgent, text, date: new Date().toISOString() }
}

function editTicket(id: string, edit: (ticket: Ticket) => Ticket) {
  const tickets = readTickets()
  const original = tickets.find(ticket => ticket.id === id)
  if (!original) throw new Error('This ticket is no longer available.')
  const changed = edit(original)
  saveTickets(tickets.map(ticket => ticket.id === id ? changed : ticket))
  return changed
}

export const ticketRepository: TicketRepository = {
  async list() {
    return readTickets()
  },
  async create(draft) {
    const tickets = readTickets()
    const ticket: Ticket = {
      ...draft,
      id: crypto.randomUUID(),
      number: Math.max(1042, ...tickets.map(ticket => ticket.number)) + 1,
      status: 'Open',
      requester: currentAgent,
      activity: [activity('created', 'Created this ticket.')],
    }
    saveTickets([ticket, ...tickets])
    return ticket
  },
  async update(id, change) {
    return editTicket(id, ticket => {
      const updates: Activity[] = []
      if (change.status && change.status !== ticket.status) {
        updates.push(activity('status', `Changed status from ${ticket.status} to ${change.status}.`))
      }
      if (change.assignee !== undefined && change.assignee !== ticket.assignee) {
        const text = change.assignee ? `Assigned to ${change.assignee}.` : 'Cleared the assignee.'
        updates.push(activity('assignment', text))
      }
      return { ...ticket, ...change, activity: [...ticket.activity, ...updates] }
    })
  },
  async comment(id, text) {
    return editTicket(id, ticket => ({
      ...ticket,
      activity: [...ticket.activity, activity('comment', text)],
    }))
  },
}
