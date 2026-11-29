import { assigneeMaxLength } from '../tickets/model'
import styles from '../App.module.css'

export interface AssigneeChoice {
  name: string
  custom: boolean
}

export function AssigneeField({ id, label, names, choice, onChange, disabled }: {
  id: string
  label: string
  names: string[]
  choice: AssigneeChoice
  onChange: (choice: AssigneeChoice) => void
  disabled: boolean
}) {
  const selectedValue = choice.custom ? 'custom' : `name:${choice.name}`

  return (
    <div className={styles.formField}>
      <label id={`${id}-label`} htmlFor={id}>{label}</label>
      <select
        id={id}
        name="assignee-choice"
        className={styles.assigneeSelect}
        value={selectedValue}
        disabled={disabled}
        onChange={event => {
          const value = event.target.value
          if (value === 'custom') onChange({ name: '', custom: true })
          else onChange({ name: value.slice('name:'.length), custom: false })
        }}
      >
        <option value="name:">Unassigned</option>
        {names.map(name => <option key={name} value={`name:${name}`}>{name}</option>)}
        <option value="custom">Type a name…</option>
      </select>
      {choice.custom && (
        <div className={styles.formField}>
          <label htmlFor={`${id}-name`}>Custom name</label>
          <input
            id={`${id}-name`}
            name="assignee"
            type="text"
            value={choice.name}
            onChange={event => onChange({ name: event.target.value, custom: true })}
            maxLength={assigneeMaxLength}
            autoComplete="off"
            enterKeyHint="done"
            required
            pattern={String.raw`.*\S.*`}
            title="Enter an assignee name"
            readOnly={disabled}
          />
        </div>
      )}
    </div>
  )
}
