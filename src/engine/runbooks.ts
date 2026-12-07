/**
 * Runbooks follow the troubleshooting practice from Google's Technical Support
 * Fundamentals: ask questions, isolate the problem, follow the cookie crumbs,
 * start with the quickest step, and document what you did. Security incidents
 * follow the NIST response order: contain, eradicate, recover, learn.
 */
export interface Runbook {
  id: string;
  title: string;
  kind: 'Incident' | 'Support';
  when: string;
  steps: { label: string; detail: string }[];
  record: string[];
}

export const RUNBOOKS: Runbook[] = [
  {
    id: 'RB-01',
    title: 'Someone clicked a suspicious link or entered a password',
    kind: 'Incident',
    when: 'A staff member reports a phishing message they acted on.',
    steps: [
      { label: 'Thank them', detail: 'Reporting fast is what you want. Blame makes the next person stay quiet.' },
      { label: 'Contain', detail: 'Change the password of the affected account from a different device, and sign out all sessions.' },
      { label: 'Check two-step sign-in', detail: 'Confirm it is on. Remove any sign-in methods or forwarding rules you do not recognise.' },
      { label: 'Look for spread', detail: 'Check sent mail and recent logins for messages or access the person did not make.' },
      { label: 'Warn others', detail: 'Send a short note with a screenshot of the message so nobody else clicks it.' },
      { label: 'Learn', detail: 'Add the example to the next awareness session.' },
    ],
    record: ['Time reported and by whom', 'Accounts affected', 'Actions taken and when', 'What would have stopped it'],
  },
  {
    id: 'RB-02',
    title: 'A laptop or phone with work data is lost or stolen',
    kind: 'Incident',
    when: 'A device that holds work accounts or files cannot be found.',
    steps: [
      { label: 'Lock or wipe remotely', detail: 'Use the device account (Google, Apple or Microsoft) to lock it, then wipe it if it is not recovered within a day.' },
      { label: 'Cut access', detail: 'Sign the device out of email and shared drives, and change passwords that were saved on it.' },
      { label: 'Assess the data', detail: 'Was personal data on it? If yes, follow your data-protection duties and inform the people affected where required.' },
      { label: 'Report', detail: 'If stolen, file a police report; the reference number helps with insurance.' },
      { label: 'Replace and restore', detail: 'Set up the replacement from the standard setup and restore files from backup.' },
    ],
    record: ['Device and owner', 'Last known location and time', 'Data on the device', 'Remote actions and results'],
  },
  {
    id: 'RB-03',
    title: 'A ransom message appears or files will not open',
    kind: 'Incident',
    when: 'Files are renamed or encrypted, or a screen demands payment.',
    steps: [
      { label: 'Disconnect, do not switch off', detail: 'Unplug the network cable and turn off Wi-Fi on the affected machine. Leaving it on preserves evidence.' },
      { label: 'Stop the spread', detail: 'Check shared drives and other machines; disconnect any that show the same signs.' },
      { label: 'Call for help', detail: 'Contact your IT lead or provider and use the incident playbook contact list.' },
      { label: 'Do not pay first', detail: 'Payment does not guarantee recovery. Decide only after checking your backups.' },
      { label: 'Recover from backup', detail: 'Restore to cleaned or rebuilt machines from the last known good backup.' },
      { label: 'Learn', detail: 'Find how it got in and close that route before reconnecting everything.' },
    ],
    record: ['First sign and time', 'Machines affected', 'Backup date used', 'Root cause found'],
  },
  {
    id: 'RB-04',
    title: 'The internet or Wi-Fi is down',
    kind: 'Support',
    when: 'People cannot reach websites or shared tools.',
    steps: [
      { label: 'Ask questions', detail: 'Is it everyone or one person? Wired and wireless? Since when? Did anything change?' },
      { label: 'Quickest step first', detail: 'Check the router lights and restart the router and modem, in that order, waiting a minute between.' },
      { label: 'Isolate', detail: 'If one device fails and others work, the problem is that device: forget the network and reconnect.' },
      { label: 'Follow the crumbs', detail: 'If nothing connects after a restart, call the provider with your account number and the router light pattern.' },
      { label: 'Fall back', detail: 'Switch critical work to the backup connection or a phone hotspot.' },
    ],
    record: ['Start and end time', 'What fixed it', 'Provider ticket number'],
  },
  {
    id: 'RB-05',
    title: 'Someone is locked out of their account',
    kind: 'Support',
    when: 'A person cannot sign in to email or a key tool.',
    steps: [
      { label: 'Verify the person', detail: 'Confirm identity in person or by a known phone number before resetting anything. Lock-out calls are a common scam.' },
      { label: 'Check the cause', detail: 'Wrong password, expired password, lost second-step device, or a security block?' },
      { label: 'Reset safely', detail: 'Issue a temporary password and require a change at first sign-in. Re-enrol the second step.' },
      { label: 'Document', detail: 'Log the request and the fix in the IT request channel.' },
    ],
    record: ['Who and which account', 'How identity was confirmed', 'Cause and fix'],
  },
  {
    id: 'RB-06',
    title: 'A computer is suddenly slow',
    kind: 'Support',
    when: 'A machine that used to be fine has become slow.',
    steps: [
      { label: 'Ask questions', detail: 'When did it start? After an update or a new program? Slow all the time or only in one app?' },
      { label: 'Quickest step first', detail: 'Restart it. Many slowdowns are a stuck update or a program that never closed.' },
      { label: 'Isolate', detail: 'Open the task manager or activity monitor: is the processor, memory or disk at 100%? Which process?' },
      { label: 'Check storage', detail: 'A nearly full drive slows everything. Clear downloads and move old files to the shared drive.' },
      { label: 'Check for unwanted software', detail: 'Remove programs nobody recognises, then run a malware scan.' },
      { label: 'Decide', detail: 'If the hardware is the limit, add it to the replacement plan and record the age.' },
    ],
    record: ['Symptoms', 'Cause found', 'Fix applied', 'Device age'],
  },
];

export function runbookMarkdown(rb: Runbook, org: string): string {
  const lines = [`# ${rb.title}`, '', `${org ? org + ' · ' : ''}${rb.kind} runbook ${rb.id}`, '', `When: ${rb.when}`, ''];
  rb.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.label}: ${s.detail}`));
  lines.push('', 'Record in the ticket:');
  rb.record.forEach((r) => lines.push(`- ${r}`));
  return lines.join('\n');
}
