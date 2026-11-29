import { ChevronDown } from 'lucide-react'
import { useRef } from 'react'
import { UNSAFE_PortalProvider } from 'react-aria/PortalProvider'
import { Button } from 'react-aria-components/Button'
import { ComboBox } from 'react-aria-components/ComboBox'
import { Group } from 'react-aria-components/Group'
import { Input } from 'react-aria-components/Input'
import { Label } from 'react-aria-components/Label'
import { ListBox, ListBoxItem } from 'react-aria-components/ListBox'
import { Popover } from 'react-aria-components/Popover'
import { assigneeMaxLength } from '../tickets/model'
import styles from '../App.module.css'

export function AssigneeField({ id, label, names, value, onChange, disabled, inDialog = false }: {
  id: string
  label: string
  names: string[]
  value: string
  onChange: (value: string) => void
  disabled: boolean
  inDialog?: boolean
}) {
  const field = useRef<HTMLDivElement>(null)

  return (
    <UNSAFE_PortalProvider getContainer={() => field.current?.closest('dialog') ?? document.body}>
      <ComboBox
        ref={field}
        className={styles.formField}
        name="assignee"
        inputValue={value}
        onInputChange={onChange}
        isReadOnly={disabled}
        allowsCustomValue
      >
        <Label id={`${id}-label`}>{label}</Label>
        <Group className={styles.assigneeInput}>
          <Input
            id={id}
            placeholder="Unassigned"
            maxLength={assigneeMaxLength}
            autoComplete="off"
            onKeyDownCapture={event => {
              if (event.key === 'Escape' && event.currentTarget.getAttribute('aria-expanded') === 'true') {
                event.preventDefault()
              }
            }}
          />
          <Button type="button" className={styles.assigneeToggle} aria-label="Show assignees">
            <ChevronDown size={17} aria-hidden="true" />
          </Button>
        </Group>
        <Popover className={styles.assigneePopover} placement={inDialog ? 'top start' : 'bottom start'} offset={4}>
          <ListBox className={styles.assigneeOptions}>
            {names.map(name => <ListBoxItem id={name} key={name} className={styles.assigneeOption}>{name}</ListBoxItem>)}
          </ListBox>
        </Popover>
      </ComboBox>
    </UNSAFE_PortalProvider>
  )
}
