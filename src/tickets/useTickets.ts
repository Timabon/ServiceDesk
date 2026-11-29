import { useEffect, useState } from 'react'
import type { Ticket, TicketDraft } from './model'
import { ticketRepository } from './repository'

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ticketRepository.list().then(initial => {
      if (active) setTickets(initial)
    }).catch(() => {
      if (active) setError('Could not load tickets.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  async function save(work: () => Promise<Ticket>, add = false) {
    setError('')
    try {
      const updated = await work()
      setTickets(previous => add
        ? [updated, ...previous]
        : previous.map(ticket => ticket.id === updated.id ? updated : ticket))
      return updated
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save this change.')
      return null
    }
  }

  async function reset() {
    try {
      setTickets(await ticketRepository.resetDemo())
      setError('')
      return true
    } catch {
      setError('Could not reset the demo.')
      return false
    }
  }

  return {
    tickets, loading, error, reset,
    create: (draft: TicketDraft) => save(() => ticketRepository.create(draft), true),
    update: (id: string, change: Partial<Pick<Ticket, 'status' | 'assignee'>>) =>
      save(() => ticketRepository.update(id, change)),
    comment: (id: string, text: string) => save(() => ticketRepository.comment(id, text)),
  }
}
