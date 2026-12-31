/* Every word of the site is here. One record makes one page of its template. All of it is invented. */
export const NAME = 'Brand'
export type Feature = { slug: string; name: string; line: string; points: [string, string][] }
export const features: Feature[] = [
  { slug: 'sorting', name: 'Sorting', line: 'Each request finds the right person by itself.', points: [['Ask once', 'A short form, with only the questions that matter.'], ['Send on', 'The answer decides who takes it.'], ['See it', 'Every step stays on one screen.']] },
  { slug: 'reminders', name: 'Reminders', line: 'A word at the right moment, without you.', points: [['Before', 'A note the day before.'], ['During', 'The link, when it is needed.'], ['After', 'A thank-you, in your own words.']] },
  { slug: 'reports', name: 'Reports', line: 'What happened this week, on one page.', points: [['Totals', 'The three figures you look for first.'], ['Trends', 'This month against the last.'], ['Details', 'Every line, sorted your way.']] }]
/* Signed-in screens: sample rows, written here. */
export const rows = [['Lea Moreau', 'Draft review', 'Today, 10:00', 'Confirmed'], ['Omar Said', 'First call', 'Today, 14:30', 'Waiting'], ['Nina Costa', 'Follow-up', 'Tomorrow, 9:00', 'Confirmed'], ['Paul Weber', 'First call', 'Friday, 16:00', 'Moved']] as const
