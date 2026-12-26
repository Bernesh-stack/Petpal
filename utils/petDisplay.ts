function parseDateValue(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (ymd) {
    const year = Number(ymd[1]);
    const month = Number(ymd[2]);
    const day = Number(ymd[3]);
    const parsed = new Date(year, month - 1, day);
    if (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day
    ) {
      return parsed;
    }
    return null;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatPetAge(
  dateOfBirth: string,
  format: 'short' | 'long' = 'short'
): string {
  const birthDate = parseDateValue(dateOfBirth);
  if (!birthDate) return 'Age unknown';

  const now = new Date();
  let totalMonths =
    (now.getFullYear() - birthDate.getFullYear()) * 12 +
    (now.getMonth() - birthDate.getMonth());

  if (now.getDate() < birthDate.getDate()) {
    totalMonths -= 1;
  }

  if (totalMonths < 1) {
    return format === 'long' ? 'Under 1 month' : '< 1 mo';
  }

  if (totalMonths < 12) {
    if (format === 'long') {
      return `${totalMonths} ${totalMonths === 1 ? 'month' : 'months'} old`;
    }
    return `${totalMonths} ${totalMonths === 1 ? 'mo' : 'mos'}`;
  }

  const years = Math.floor(totalMonths / 12);
  if (format === 'long') {
    return `${years} ${years === 1 ? 'year' : 'years'} old`;
  }
  return `${years} ${years === 1 ? 'yr' : 'yrs'}`;
}

export function formatLongDate(value: string | null | undefined): string {
  if (!value) return 'Not added';
  const parsed = parseDateValue(value);
  if (!parsed) return value;

  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return '';
  const parsed = parseDateValue(value);
  if (!parsed) return '';

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatLabel(value: string): string {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getHeaderDateLabel(now: Date = new Date()): string {
  return now
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
    .toUpperCase();
}

export function getDisplayFirstName(
  fullName?: string | null,
  email?: string | null
): string {
  const trimmedName = fullName?.trim();
  if (trimmedName) {
    return trimmedName.split(/\s+/)[0];
  }

  const trimmedEmail = email?.trim();
  if (trimmedEmail && trimmedEmail.includes('@')) {
    const prefix = trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ').trim();
    if (prefix) {
      return formatLabel(prefix.split(/\s+/)[0]);
    }
  }

  return 'Friend';
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string' &&
    (error as { message: string }).message.trim().length > 0
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

export function getVaccinationDueMeta(nextDueDate: string | null): {
  label: string;
  tone: 'success' | 'warning' | 'error';
} {
  if (!nextDueDate) {
    return { label: 'Recorded', tone: 'success' };
  }

  const due = parseDateValue(nextDueDate);
  if (!due) {
    return { label: 'Invalid date', tone: 'error' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: `Overdue by ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'}`,
      tone: 'error',
    };
  }
  if (diffDays === 0) {
    return { label: 'Due today', tone: 'warning' };
  }
  return {
    label: `Due in ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`,
    tone: 'warning',
  };
}
