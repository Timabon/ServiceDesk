import { ChevronsUp, Inbox, MoveUp, Minus, MoveDown } from 'lucide-react'
import { ticketNumber, type Ticket } from '../tickets/model'
import styles from '../App.module.css'

const priorityIcons = { Urgent: ChevronsUp, High: MoveUp, Medium: Minus, Low: MoveDown }

function assigneeInitials(name: string) {
  return name.trim().split(/\s+/u).slice(0, 2)
    .map(word => Array.from(word)[0] ?? '').join('').toUpperCase()
}

export function Priority({ value }: { value: Ticket['priority'] }) {
  const Icon = priorityIcons[value]
  return <span className={styles.priority} data-priority={value}><Icon size={15} />{value}</span>
}

export function StatusBadge({ value }: { value: Ticket['status'] }) {
  return <span className={styles.status} data-status={value}>{value}</span>
}

export function TicketTable({ tickets, selectedId, onSelect, onClear, loading }: {
  tickets: Ticket[]
  selectedId: string | null
  onSelect: (id: string) => void
  onClear: () => void
  loading: boolean
}) {
  if (loading) return <p className={styles.empty} role="status">Loading tickets…</p>
  if (!tickets.length) return (
    <div className={styles.empty}>
      <Inbox size={28} aria-hidden="true" />
      <h3>No tickets found</h3>
      <p>Try a different search or filter.</p>
      <button className={styles.secondaryButton} onClick={onClear}>Clear filters</button>
    </div>
  )

  return (
    <div className={styles.tableWrap} role="region" aria-labelledby="queue-title" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr><th scope="col">Ticket</th><th scope="col">Priority</th><th scope="col">Status</th><th scope="col">Assignee</th></tr>
        </thead>
        <tbody>
          {tickets.map(ticket => {
            const selected = ticket.id === selectedId
            return (
              <tr key={ticket.id} data-selected={selected}>
                <th scope="row">
                  <button id={`ticket-${ticket.id}`} className={styles.ticketLink} aria-current={selected || undefined} onClick={() => onSelect(ticket.id)}>
                    <span className={styles.ticketTitle}>{ticket.title}</span>
                    <span className={styles.ticketMeta}>{ticketNumber(ticket)} <span aria-hidden="true">·</span> {ticket.category}</span>
                  </button>
                </th>
                <td><Priority value={ticket.priority} /></td>
                <td><StatusBadge value={ticket.status} /></td>
                <td>
                  <span className={styles.assignee}>
                    {ticket.assignee ? <><span aria-hidden="true" className={styles.avatar}>{assigneeInitials(ticket.assignee)}</span><span className={styles.assigneeName}>{ticket.assignee}</span></>
                      : <span className={styles.unassigned}>Unassigned</span>}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
