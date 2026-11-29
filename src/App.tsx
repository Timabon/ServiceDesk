import {
  ChevronRight, CircleAlert, CircleCheck, CircleDot, Headset,
  Inbox, ListFilter, Plus, RotateCcw, Search, Ticket as TicketIcon, Zap,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { CreateTicketDialog, ResetDialog } from './components/TicketDialogs'
import { TicketDetails } from './components/TicketDetails'
import { TicketTable } from './components/TicketTable'
import { agents, defaultTicketId, priorities, statuses, ticketNumber, type Priority, type Status } from './tickets/model'
import { useTickets } from './tickets/useTickets'
import styles from './App.module.css'

type Queue = 'All tickets' | 'Active' | 'Urgent' | 'Resolved'

const queues = [
  { name: 'All tickets', icon: Inbox },
  { name: 'Active', icon: CircleDot },
  { name: 'Urgent', icon: Zap },
  { name: 'Resolved', icon: CircleCheck },
] as const

const cards = [
  { name: 'Active', label: 'Active tickets', theme: 'blue', icon: CircleDot },
  { name: 'Urgent', label: 'Urgent tickets', theme: 'orange', icon: Zap },
  { name: 'Resolved', label: 'Resolved tickets', theme: 'green', icon: CircleCheck },
] as const

function App() {
  const { tickets, loading, error, create, reset, update, comment } = useTickets()
  const [queue, setQueue] = useState<Queue>('All tickets')
  const [status, setStatus] = useState<Status | ''>('')
  const [priority, setPriority] = useState<Priority | ''>('')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(defaultTicketId)
  const [feedback, setFeedback] = useState('')
  const createDialog = useRef<HTMLDialogElement>(null)
  const resetDialog = useRef<HTMLDialogElement>(null)
  const selected = tickets.find(ticket => ticket.id === selectedId)
  const counts = {
    'All tickets': tickets.length,
    Active: tickets.filter(ticket => ticket.status !== 'Resolved').length,
    Urgent: tickets.filter(ticket => ticket.status !== 'Resolved' && ticket.priority === 'Urgent').length,
    Resolved: tickets.filter(ticket => ticket.status === 'Resolved').length,
  }

  const search = query.trim().toLowerCase()
  const visibleTickets = tickets.filter(ticket => {
    if (queue === 'Active' && ticket.status === 'Resolved') return false
    if (queue === 'Urgent' && (ticket.status === 'Resolved' || ticket.priority !== 'Urgent')) return false
    if (queue === 'Resolved' && ticket.status !== 'Resolved') return false
    if (status && ticket.status !== status) return false
    if (priority && ticket.priority !== priority) return false
    const agent = ticket.assignee ? agents[ticket.assignee].name : 'Unassigned'
    return [ticket.title, ticket.category, ticketNumber(ticket), agent].some(value => value.toLowerCase().includes(search))
  })

  function chooseQueue(value: Queue) {
    setQueue(value)
    setStatus('')
    setPriority('')
    setQuery('')
  }

  function openTicket(id: string) {
    setSelectedId(id)
    requestAnimationFrame(() => {
      const heading = document.getElementById('details-title')
      heading?.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 68rem)').matches) heading?.scrollIntoView({ block: 'center' })
    })
  }

  function closeTicket() {
    setSelectedId(null)
    requestAnimationFrame(() => {
      const link = selectedId && document.getElementById(`ticket-${selectedId}`)
      if (link) link.focus()
      else document.getElementById('ticket-search')?.focus()
    })
  }

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>Skip to workspace</a>
      <aside className={styles.sidebar} aria-label="ServiceDesk">
        <div className={styles.brand}>
          <span className={styles.brandIcon}><Headset size={22} aria-hidden="true" /></span>
          <div><strong>ServiceDesk</strong><span>IT operations</span></div>
        </div>
        <nav className={styles.navigation} aria-label="Ticket queues">
          <p>Queues</p>
          {queues.map(({ name, icon: Icon }) => (
            <button key={name} type="button" aria-pressed={queue === name} onClick={() => chooseQueue(name)}>
              <Icon size={19} aria-hidden="true" />
              <span>{name}</span>
              <span className={styles.queueCount}>{counts[name]}</span>
            </button>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <div className={styles.demoInfo}>
            <p>Changes stay in this browser.</p>
          </div>
          <button type="button" className={styles.reset} onClick={() => resetDialog.current?.showModal()}><RotateCcw size={16} />Reset demo</button>
          <div className={styles.profile}><span className={styles.profileAvatar} aria-hidden="true">JP</span><div><strong>Jamie Park</strong><span>Support agent</span></div></div>
        </div>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>Workspace</span><ChevronRight size={14} aria-hidden="true" /><strong>Support desk</strong>
          </div>
          <span className={styles.topbarDemo}>Demo workspace</span>
        </header>

        <main id="main" className={styles.main} tabIndex={-1}>
          <header className={styles.pageHeader}>
            <h1>Tickets</h1>
            <button type="button" className={styles.primaryButton} onClick={() => createDialog.current?.showModal()}><Plus size={18} />New ticket</button>
          </header>

          <section className={styles.metrics} aria-label="Ticket summary">
            {cards.map(({ name, label, theme, icon: Icon }) => (
              <button type="button" key={name} className={styles.metric} data-theme={theme} aria-pressed={queue === name} onClick={() => chooseQueue(queue === name ? 'All tickets' : name)}>
                <span className={styles.metricIcon}><Icon size={19} aria-hidden="true" /></span>
                <span className={styles.metricBody}><span className={styles.metricLabel}>{label}</span><strong>{counts[name]}</strong></span>
              </button>
            ))}
          </section>

          {error && !selected && <p className={styles.error} role="alert"><CircleAlert size={17} />{error}</p>}
          <div className={styles.content} data-details={Boolean(selected)}>
            <section className={styles.queue} aria-labelledby="queue-title">
              <header className={styles.queueHeader}>
                <div className={styles.queueHeading}>
                  <TicketIcon size={17} aria-hidden="true" />
                  <h2 id="queue-title">{queue === 'All tickets' ? 'Ticket queue' : `${queue} tickets`}</h2>
                  <span aria-live="polite">{visibleTickets.length} {visibleTickets.length === 1 ? 'ticket' : 'tickets'}</span>
                </div>
                <div className={styles.filters}>
                  <label className={styles.search}>
                    <Search size={17} aria-hidden="true" />
                    <span className={styles.visuallyHidden}>Search tickets</span>
                    <input id="ticket-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tickets…" />
                  </label>
                  <div className={styles.filterPicks}>
                    <label className={styles.filterStatus}>
                      <ListFilter size={16} aria-hidden="true" />
                      <span id="status-filter-label" className={styles.visuallyHidden}>Filter by status</span>
                      <select aria-labelledby="status-filter-label" value={status} onChange={event => setStatus(event.target.value as Status | '')}>
                        <option value="">All statuses</option>
                        {statuses.map(value => <option key={value}>{value}</option>)}
                      </select>
                    </label>
                    <label>
                      <span id="priority-filter-label" className={styles.visuallyHidden}>Filter by priority</span>
                      <select aria-labelledby="priority-filter-label" value={priority} onChange={event => setPriority(event.target.value as Priority | '')}>
                        <option value="">All priorities</option>
                        {priorities.map(value => <option key={value}>{value}</option>)}
                      </select>
                    </label>
                  </div>
                </div>
              </header>
              <TicketTable tickets={visibleTickets} selectedId={selectedId} loading={loading} onSelect={openTicket} onClear={() => chooseQueue('All tickets')} />
            </section>
            {selected && <TicketDetails
              key={selected.id}
              ticket={selected}
              error={error}
              onClose={closeTicket}
              onUpdate={async change => {
                const updated = await update(selected.id, change)
                if (updated) setFeedback(`${ticketNumber(updated)} updated.`)
                return Boolean(updated)
              }}
              onComment={async text => {
                const updated = await comment(selected.id, text)
                if (updated) setFeedback('Comment added.')
                return Boolean(updated)
              }}
            />}
          </div>
          <div className={styles.visuallyHidden} role="status">{feedback}</div>
        </main>
      </div>
      <CreateTicketDialog dialog={createDialog} onCreate={async draft => {
        const ticket = await create(draft)
        if (ticket) {
          chooseQueue('All tickets')
          openTicket(ticket.id)
          setFeedback(`${ticketNumber(ticket)} created.`)
        }
        return ticket
      }} />
      <ResetDialog dialog={resetDialog} onReset={async () => {
        const restored = await reset()
        if (restored) {
          chooseQueue('All tickets')
          setSelectedId(defaultTicketId)
          setFeedback('Demo reset.')
        }
        return restored
      }} />
    </div>
  )
}

export default App
