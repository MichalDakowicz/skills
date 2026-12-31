// The sample at ?demo: an invented team of five that builds "Harbour", a booking system for boat clubs. Days count from today.
import { VERSION, clean } from './store.js';
import { addDays, day } from './text.js';

const P = { mira: 'Mira Novak', jonas: 'Jonas Weber', priya: 'Priya Raman', tom: 'Tom Ellery', ada: 'Ada Lindqvist' };
const L = { bug: ['Bug', 'brick'], design: ['Design', 'plum'], infra: ['Infra', 'slate'], docs: ['Docs', 'moss'], customer: ['From a club', 'ochre'] };
const J = { berths: 'Berth calendar', invoices: 'Invoices', app: 'Phone app' };

// number, state, priority, who, project, labels, due in days, title, more
const ROWS = [
  [118, 'doing', 1, 'mira', 'berths', 'bug customer', -2, 'Booking shows the wrong day for members west of UTC', {
    text: 'A member of a club in Halifax booked Saturday and got Friday.\n\n**Steps**\n1. Set the computer to `America/Halifax`\n2. Book berth 14 for Saturday\n3. Open the calendar as the harbour master\n\nWe save midnight in UTC, so everybody west of it lands on the day before. Dates of a booking should have no time at all.\n\n```\nstored    2026-05-16T00:00:00Z\nshown     Fri 15 May, 21:00\n```\n\n- [x] Repeat it in a test\n- [x] Column `night` as a plain date\n- [ ] Move the old bookings, see HBR-124\n- [ ] Tell the club',
    notes: [[52, 'tom', 'Second club with the same thing: Lunenburg. Both are on Atlantic time, so far nobody in Europe.'], [28, 'mira', 'Found it. `toISOString()` in the form, not the database. Fix is small, the old bookings are the work.'], [5, 'priya', 'I can run the move on the copy of Tuesday first, 412 bookings are affected there.']] }],
  [104, 'doing', 2, 'jonas', 'invoices', 'infra', 1, 'Retry the invoice export when the bank answers 503', { blocked: [97], text: 'The bank is away for some minutes every night around 02:00. We give up after the first try and the whole export is missing in the morning.\n\nThree tries, 2, 10 and 30 minutes apart. After that a mail to us, not to the club.' }],
  [121, 'doing', 3, 'priya', 'app', '', 5, 'Remember the last berth a member booked', { text: 'Most members take the same berth every time. Put it first and mark it.' }],
  [112, 'doing', 3, 'ada', 'berths', 'design', 3, 'Show high and low tide in the day view', { text: 'One thin line above the hours. Boats with more than 1.8 m of draught cannot leave berths 1 to 9 at low tide.' }],
  [97, 'review', 2, 'priya', 'invoices', 'infra', 0, 'Move payment webhooks to the queue', { text: 'So that a slow bank does not hold up the page of the member.\n\nNeeds a second pair of eyes on what happens if the same webhook arrives twice.', notes: [[20, 'jonas', 'Looks good. One question: what if the queue itself is down?'], [18, 'priya', 'Then we answer 500 and the bank sends it again. There is a test for it.']] }],
  [109, 'review', 3, 'tom', 'app', 'bug', null, 'Keyboard covers the Save button on small phones', {}],
  [115, 'review', 4, 'ada', null, 'docs', null, 'Explain the three kinds of membership in the help', {}],
  [124, 'todo', 1, 'priya', 'berths', 'bug', 1, 'Move old bookings to plain dates', { blocked: [118], parent: 118, text: 'Script on the copy first. Then at night, about 40 seconds in which nobody can book.' }],
  [126, 'todo', 2, 'mira', 'invoices', 'customer', 4, 'Let the treasurer correct an invoice after it was sent', { text: 'Now they write to us and we do it by hand, about twice a week. A corrected invoice gets a new number and names the old one.' }],
  [119, 'todo', 2, 'jonas', 'berths', '', 7, 'Block a berth for repairs', { text: 'From, to, a reason that the harbour master sees and members do not.' }],
  [127, 'todo', 2, 'tom', 'app', 'bug', -1, 'Push message opens the start screen instead of the booking', {}],
  [113, 'todo', 3, 'ada', 'berths', 'design', 9, 'Make booked and requested nights look different', { parent: 112 }],
  [114, 'todo', 3, 'jonas', 'berths', 'infra', 6, 'Fetch tide tables once a day', { parent: 112, text: 'The free service allows 100 calls a day. One per harbour and day is enough.' }],
  [120, 'todo', 3, null, 'invoices', '', null, 'Add the VAT number of the club to the PDF', {}],
  [128, 'todo', 3, 'mira', null, 'infra', 11, 'Renew the certificate for the mail server', { text: 'Runs out in three weeks. Last time we noticed it from the bounced mail.' }],
  [122, 'todo', 4, null, 'app', '', null, 'Swipe between days in the calendar', {}],
  [129, 'todo', 4, 'tom', null, '', null, 'Delete test clubs older than a month from staging', {}],
  [125, 'todo', 0, null, 'berths', 'customer', null, 'Print the plan of the week for the notice board', { text: 'A4, landscape, black and white. The club in Kiel still pins it to the door of the office.' }],
  [130, 'todo', 0, 'priya', null, 'docs', null, 'Write down how to restore a single club from the backup', {}],
  [88, 'backlog', 3, null, 'berths', '', null, 'Waiting list for weekends that are full', {}],
  [91, 'backlog', 3, null, 'invoices', 'customer', null, 'Split one invoice between two owners of a boat', {}],
  [94, 'backlog', 4, null, 'app', '', null, 'Work without a network at the far end of the pier', { text: 'Reading is enough: my bookings of the next seven days.' }],
  [99, 'backlog', 0, null, null, 'design', null, 'Dark version of the harbour map', {}],
  [101, 'backlog', 0, null, 'berths', '', null, 'Guests without an account can ask for a night', {}],
  [103, 'backlog', 0, null, null, 'infra', null, 'Replace the image resizer, it is no longer maintained', {}],
  [107, 'backlog', 4, null, 'app', '', null, 'Share a booking with the crew', {}],
  [110, 'backlog', 0, null, 'invoices', '', null, 'Export for the tax adviser once a year', {}],
  [116, 'backlog', 0, null, null, 'docs', null, 'List every mail the system sends', {}],
  [123, 'backlog', 0, null, 'berths', 'customer', null, 'Remind members of a booking two days before', {}],
  [117, 'done', 2, 'jonas', 'invoices', 'bug', null, 'Round the cents once, at the end', { closed: 1 }],
  [111, 'done', 1, 'mira', null, 'bug infra', null, 'Sign-in fails when the club name has an ampersand', { closed: 2 }],
  [108, 'done', 3, 'ada', 'app', 'design', null, 'Bigger day numbers in the month view', { closed: 3 }],
  [106, 'done', 3, 'tom', 'app', '', null, 'Keep the draft of a booking when a call comes in', { closed: 4 }],
  [105, 'done', 2, 'priya', null, 'infra', null, 'Back up every four hours instead of every night', { closed: 6 }],
  [102, 'done', 4, 'mira', null, 'docs', null, 'Add screenshots to the guide for harbour masters', { closed: 8 }],
  [100, 'done', 3, 'tom', 'berths', 'bug', null, 'Arrow keys skip every second berth', { closed: 9 }],
  [98, 'done', 3, 'jonas', 'invoices', '', null, 'Number invoices per club and year', { closed: 12 }],
  [95, 'canceled', 4, null, 'app', '', null, 'Own icon for every club', { closed: 7 }],
  [93, 'done', 2, 'ada', 'berths', 'design', null, 'Pick the nights by dragging over the calendar', { closed: 24, archived: true }],
  [90, 'done', 3, 'mira', null, 'infra', null, 'Move staging to the new server', { closed: 31, archived: true }],
];

export function sample() {
  const now = Date.now(), H = 36e5, today = day();
  const o = { v: VERSION, issues: {}, notes: {}, people: {}, labels: {}, projects: {}, views: {}, meta: { team: { name: 'Harbour', key: 'HBR', me: 'mira', next: 131 } } };
  for (const [k, name] of Object.entries(P)) o.people[k] = { name };
  for (const [k, [name, color]] of Object.entries(L)) o.labels[k] = { name, color };
  for (const [k, name] of Object.entries(J)) o.projects[k] = { name };
  o.views.clubs = { name: 'Asked for by clubs', base: 'all', query: 'label=customer' };
  o.views.soon = { name: 'Due this week', base: 'active', query: 'due=week' };
  let n = 0;
  ROWS.forEach(([id, state, prio, who, project, labels, due, title, more], k) => {
    const created = now - (132 - id) * 21 * H, closed = more.closed ? now - more.closed * 24 * H : null;
    o.issues[id] = { id, state, prio, who, project, labels: labels.split(' ').filter(Boolean), due: due === null ? null : addDays(today, due), title, text: more.text || '', parent: more.parent || null, blocked: more.blocked || [], order: k, by: ['mira', 'tom', 'priya', 'jonas', 'ada'][id % 5], created, updated: closed || now - (id % 9) * 5 * H, closed, archived: !!more.archived };
    const note = (h, by, x) => { o.notes[`n${++n}`] = { issue: id, t: now - h * H, by, ...x }; };
    if (state === 'doing' || state === 'review') note(70, who, { field: 'state', from: 'todo', to: 'doing' });
    if (state === 'review') note(22, who, { field: 'state', from: 'doing', to: 'review' });
    if (closed) note(more.closed * 24, who || 'mira', { field: 'state', from: 'doing', to: state });
    for (const [h, by, text] of more.notes || []) note(h, by, { text });
  });
  return clean(o);
}
