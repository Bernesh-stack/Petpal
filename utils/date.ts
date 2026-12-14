/**
 * Formats an ISO date string or Date object into a short readable date.
 */
export function formatDate(input: string | Date): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString();
}
