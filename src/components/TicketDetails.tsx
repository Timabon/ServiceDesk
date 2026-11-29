import { ArrowDownUp, Clock3, FileText, MessageCircle, Send, UserRound, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { assigneeMaxLength, statuses, ticketNumber, type Status, type Ticket } from '../tickets/model'
import { Priority } from './TicketTable'
import styles from '../App.module.css'

const timestamp = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const activityIcons = { created: Clock3, comment: MessageCircle, status: ArrowDownUp, assignment: UserRound }

export function TicketDetails({ ticket, onClose, onUpdate, onComment, error }: {
  ticket: Ticket
  onClose: () => void
  onUpdate: (change: Partial<Pick<Ticket, 'status' | 'assignee'>>) => Promise<boolean>
  onComment: (text: string) => Promise<boolean>
  error: string
}) {
  const [draft, setDraft] = useState('')
  const [view, setView] = useState<'activity' | 'comments'>('activity')
  const [busy, setBusy] = useState(false)
  const [assignmentDraft, setAssignmentDraft] = useState<string | null>(null)
  const [savingAssignment, setSavingAssignment] = useState(false)
  const entries = view === 'activity' ? ticket.activity : ticket.activity.filter(entry => entry.kind === 'comment')
  const assignmentText = assignmentDraft ?? ticket.assignee ?? ''
  const nextAssignee = assignmentText.trim() || null
  const assignmentChanged = nextAssignee !== ticket.assignee

  async function submitAssignee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!assignmentChanged || savingAssignment) return
    setSavingAssignment(true)
    if (await onUpdate({ assignee: nextAssignee })) setAssignmentDraft(null)
    setSavingAssignment(false)
  }

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim() || busy) return
    setBusy(true)
    if (await onComment(draft.trim())) setDraft('')
    setBusy(false)
  }

  return (
    <section className={styles.details} aria-labelledby="details-title">
      <header className={styles.detailsBar}>
        <div><FileText size={17} aria-hidden="true" /><span>Ticket details</span></div>
        <button type="button" aria-label="Close ticket details" className={styles.iconButton} onClick={onClose}><X size={18} /></button>
      </header>
      <div className={styles.detailsBody}>
        <div className={styles.detailsMeta}>
          <span className={styles.ticketCode}>{ticketNumber(ticket)}</span>
          <Priority value={ticket.priority} />
          <span className={styles.category}>{ticket.category}</span>
        </div>
        <h2 id="details-title" tabIndex={-1}>{ticket.title}</h2>
        <p className={styles.requester}>Requested by <strong>{ticket.requester}</strong></p>
        <div className={styles.fields}>
          <label><span id="ticket-status-label">Status</span>
            <select aria-labelledby="ticket-status-label" value={ticket.status} onChange={event => void onUpdate({ status: event.target.value as Status })}>
              {statuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </label>
          <form className={styles.formField} aria-labelledby="ticket-assignee-label" method="post" onSubmit={submitAssignee}>
            <label id="ticket-assignee-label" htmlFor="ticket-assignee">Assignee</label>
            <div className={styles.assignmentInput}>
              <input
                id="ticket-assignee"
                name="assignee"
                type="text"
                value={assignmentText}
                onChange={event => setAssignmentDraft(event.target.value)}
                maxLength={assigneeMaxLength}
                placeholder="Unassigned"
                autoComplete="off"
                enterKeyHint="done"
                readOnly={savingAssignment}
              />
              <button className={styles.secondaryButton} type="submit" disabled={!assignmentChanged || savingAssignment}>Save</button>
            </div>
          </form>
        </div>
        {error && <div className={styles.formError} role="alert">{error}</div>}
        <div className={styles.description}>
          <h3>Description</h3>
          <p>{ticket.description}</p>
        </div>
        <div className={styles.activityControls} role="group" aria-label="Ticket history">
          <button type="button" aria-pressed={view === 'activity'} onClick={() => setView('activity')}>Activity</button>
          <button type="button" aria-pressed={view === 'comments'} onClick={() => setView('comments')}>Comments</button>
        </div>
        <div className={styles.timelineRegion} aria-live="polite">
          {entries.length ? (
            <ol className={styles.timeline}>
              {[...entries].reverse().map(entry => {
                const Icon = activityIcons[entry.kind]
                return (
                  <li key={entry.id}>
                    <span className={styles.eventIcon}><Icon size={14} aria-hidden="true" /></span>
                    <div>
                      <div className={styles.eventHeader}><strong>{entry.author}</strong><time dateTime={entry.date}>{timestamp.format(new Date(entry.date))}</time></div>
                      <p>{entry.text}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          ) : <p className={styles.noComments}>No comments yet.</p>}
        </div>
        <form className={styles.commentForm} onSubmit={submitComment}>
          <label className={styles.visuallyHidden} htmlFor="comment">Comment</label>
          <textarea id="comment" rows={2} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write a comment…" maxLength={1200} required />
          <button className={styles.secondaryButton} type="submit" disabled={!draft.trim() || busy}><Send size={15} /> Send</button>
        </form>
      </div>
    </section>
  )
}
