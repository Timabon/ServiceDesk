import type { Category, Priority, Status, Ticket } from './model'

type Sample = [string, Category, Priority, Status, string | null, string, string]

const samples: Sample[] = [
  ['VPN won’t connect', 'Network', 'Urgent', 'Open', null, 'Olivia Martin',
    'I can’t connect to the company VPN from home. The client times out after I sign in. I’ve already restarted my laptop and tried a different Wi-Fi network.'],
  ['Request access to Figma', 'Access', 'Medium', 'In progress', 'Maya Chen', 'Noah Bell',
    'Please add me to the Product Design workspace so I can review the new onboarding screens.'],
  ['External monitor flickers', 'Hardware', 'High', 'Open', 'Alex Rivera', 'Sofia Novak',
    'My external monitor intermittently goes black when connected to the USB-C dock in meeting room 2.'],
  ['Shared mailbox not syncing', 'Software', 'High', 'In progress', 'Sam Okafor', 'Mila Rossi',
    'New messages show up in the browser but are missing from the shared mailbox in Outlook.'],
  ['Set up laptop for new starter', 'Hardware', 'Medium', 'Open', 'Maya Chen', 'Liam Wilson',
    'We need a laptop with the standard engineering applications installed before Monday.'],
  ['Reset multi-factor authentication', 'Access', 'Low', 'Resolved', 'Alex Rivera', 'Emma Fischer',
    'I switched phones and need to register the authenticator app on my new device.'],
  ['Guest Wi-Fi is down', 'Network', 'Urgent', 'In progress', 'Sam Okafor', 'Hugo Wright',
    'Visitors on the second floor can join the guest network, but nothing loads.'],
  ['Install PDF editor', 'Software', 'Low', 'Resolved', 'Maya Chen', 'Amira Yilmaz',
    'Please install the licensed PDF editor so I can prepare the quarterly reports.'],
]

export function createSampleTickets(): Ticket[] {
  return samples.map(([title, category, priority, status, assignee, requester, description], index) => {
    const number = 1042 - index
    const date = new Date(Date.UTC(2026, 10, 26, 10 - index, 24)).toISOString()
    return {
      id: `seed-${number}`, number, title, category, priority, status, assignee, requester, description,
      activity: [{ id: `created-${number}`, kind: 'created', author: requester, text: 'Created this ticket.', date }],
    }
  })
}
