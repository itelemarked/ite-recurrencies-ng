
export interface Todo {
  title: string;
  completed: boolean;
}

export function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate['title'] === 'string' &&
    typeof candidate['completed'] === 'boolean'
  );
}