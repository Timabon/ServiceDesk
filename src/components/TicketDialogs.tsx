import { Plus, X } from 'lucide-react'
import { useState, type FormEvent, type RefObject } from 'react'
import { agents, categories, priorities, type Ticket, type TicketDraft } from '../tickets/model'
import styles from '../App.module.css'

export function CreateTicketDialog({ dialog, onCreate }: {
  dialog: RefObject<HTMLDialogElement | null>
  onCreate: (draft: TicketDraft) => Promise<Ticket | null>
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
      assignee: (data.get('assignee') || null) as TicketDraft['assignee'],
    })
    if (ticket) {
      form.reset()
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
      <form onSubmit={create} className={styles.createForm}>
        <label>Subject<input name="title" autoFocus required maxLength={90} placeholder="e.g. VPN won’t connect" /></label>
        <label>Description<textarea name="description" required maxLength={1600} rows={4} placeholder="What happened?" /></label>
        <div className={styles.fields}>
          <label><span id="new-category">Category</span><select name="category" aria-labelledby="new-category" defaultValue="Other">{categories.map(value => <option key={value}>{value}</option>)}</select></label>
          <label><span id="new-priority">Priority</span><select name="priority" aria-labelledby="new-priority" defaultValue="Medium">{priorities.map(value => <option key={value}>{value}</option>)}</select></label>
        </div>
        <label><span id="new-assignee">Assignee</span><select name="assignee" aria-labelledby="new-assignee" defaultValue=""><option value="">Unassigned</option>{Object.entries(agents).map(([id, agent]) => <option key={id} value={id}>{agent.name}</option>)}</select></label>
        {error && <p role="alert" className={styles.formError}>{error}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondaryButton} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className={styles.primaryButton} disabled={busy}><Plus size={17} />Create ticket</button>
        </div>
      </form>
    </dialog>
  )
}

export function ResetDialog({ dialog, onReset }: {
  dialog: RefObject<HTMLDialogElement | null>
  onReset: () => Promise<boolean>
}) {
  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="reset-title">
      <div className={styles.dialogHeader}>
        <h1 id="reset-title">Reset demo?</h1>
      </div>
      <div className={styles.resetContent}>
        <p>This restores the sample tickets and clears changes you made in this browser.</p>
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondaryButton} autoFocus onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="button" className={styles.primaryButton} onClick={async () => {
            dialog.current?.close()
            await onReset()
          }}>Reset demo</button>
        </div>
      </div>
    </dialog>
  )
}
