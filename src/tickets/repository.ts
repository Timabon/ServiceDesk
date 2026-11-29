import { createDemoTickets } from './demo'
import { agents, type Activity, type Ticket, type TicketRepository } from './model'

const storageKey = 'servicedesk.tickets.v1'
const demoAgent = 'Jamie Park'
let currentTickets = createDemoTickets()
let memoryOnly = false

function readTickets(): Ticket[] {
  if (memoryOnly) return currentTickets
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length && parsed.every(ticket =>
        typeof ticket?.id === 'string' &&
        typeof ticket.number === 'number' &&
        typeof ticket.title === 'string' &&
        Array.isArray(ticket.activity),
      )) {
        currentTickets = parsed
      }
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
  return { id: crypto.randomUUID(), kind, author: demoAgent, text, date: new Date().toISOString() }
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
      requester: demoAgent,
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
        const text = change.assignee ? `Assigned to ${agents[change.assignee].name}.` : 'Cleared the assignee.'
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
  async resetDemo() {
    const tickets = createDemoTickets()
    saveTickets(tickets)
    return tickets
  },
}
