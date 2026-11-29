import { Plus, X } from 'lucide-react'
import { useState, type FormEvent, type RefObject } from 'react'
import { categories, priorities, type Ticket, type TicketDraft } from '../tickets/model'
import { AssigneeField, type AssigneeChoice } from './AssigneeField'
import styles from '../App.module.css'

const unassigned = { name: '', custom: false }

export function CreateTicketDialog({ dialog, onCreate, assigneeNames }: {
  dialog: RefObject<HTMLDialogElement | null>
  onCreate: (draft: TicketDraft) => Promise<Ticket | null>
  assigneeNames: string[]
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [assignee, setAssignee] = useState<AssigneeChoice>(unassigned)

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const title = String(data.get('title') ?? '').trim()
    const description = String(data.get('description') ?? '').trim()
    if (!title || !description) {
      setError('Enter a subject and description.')
      return
    }
    setError('')
    setBusy(true)
    const ticket = await onCreate({
      title, description,
      priority: data.get('priority') as TicketDraft['priority'],
      category: data.get('category') as TicketDraft['category'],
      assignee: assignee.name.trim() || null,
    })
    if (ticket) {
      form.reset()
      setAssignee(unassigned)
      dialog.current?.close()
    } else {
      setError('Could not create the ticket. Try again.')
    }
    setBusy(false)
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="create-title" onClose={() => setError('')}>
      <div className={styles.dialogHeader}>
        <h1 id="create-title">New ticket</h1>
        <button type="button" className={styles.iconButton} aria-label="Close new ticket" onClick={() => dialog.current?.close()}><X size={19} /></button>
      </div>
      <form aria-labelledby="create-title" method="post" onSubmit={create} className={styles.createForm}>
        <label>Subject<input name="title" autoFocus required maxLength={90} placeholder="e.g. VPN won’t connect" /></label>
        <label>Description<textarea name="description" required maxLength={1600} rows={4} placeholder="What happened?" /></label>
        <div className={styles.fields}>
          <label><span id="new-category">Category</span><select name="category" aria-labelledby="new-category" defaultValue="Other">{categories.map(value => <option key={value}>{value}</option>)}</select></label>
          <label><span id="new-priority">Priority</span><select name="priority" aria-labelledby="new-priority" defaultValue="Medium">{priorities.map(value => <option key={value}>{value}</option>)}</select></label>
        </div>
        <AssigneeField
          id="new-assignee"
          label="Assignee (optional)"
          names={assigneeNames}
          choice={assignee}
          onChange={setAssignee}
          disabled={busy}
        />
        {error && <p role="alert" className={styles.formError}>{error}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondaryButton} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className={styles.primaryButton} disabled={busy}><Plus size={17} />Create ticket</button>
        </div>
      </form>
    </dialog>
  )
}
