export const statuses = ['Open', 'In progress', 'Resolved'] as const
export const priorities = ['Urgent', 'High', 'Medium', 'Low'] as const
export const categories = ['Network', 'Access', 'Hardware', 'Software', 'Other'] as const

export type Status = (typeof statuses)[number]
export type Priority = (typeof priorities)[number]
export type Category = (typeof categories)[number]

export const agents = {
  maya: { name: 'Maya Chen', initials: 'MC', tone: 'gray' },
  alex: { name: 'Alex Rivera', initials: 'AR', tone: 'green' },
  sam: { name: 'Sam Okafor', initials: 'SO', tone: 'blue' },
} as const

export type AgentId = keyof typeof agents

export interface Activity {
  id: string
  kind: 'created' | 'comment' | 'status' | 'assignment'
  author: string
  text: string
  date: string
}

export interface TicketDraft {
  title: string
  description: string
  priority: Priority
  category: Category
  assignee: AgentId | null
}

export interface Ticket extends TicketDraft {
  id: string
  number: number
  status: Status
  requester: string
  activity: Activity[]
}

export interface TicketRepository {
  list(): Promise<Ticket[]>
  create(draft: TicketDraft): Promise<Ticket>
  update(id: string, change: Partial<Pick<Ticket, 'status' | 'assignee'>>): Promise<Ticket>
  comment(id: string, text: string): Promise<Ticket>
  resetDemo(): Promise<Ticket[]>
}

export function ticketNumber(ticket: Ticket) {
  return `SD-${ticket.number}`
}

export const defaultTicketId = 'seed-1042'
