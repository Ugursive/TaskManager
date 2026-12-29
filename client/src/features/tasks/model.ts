export type Status = 'todo' | 'doing' | 'done';

export interface Task {
    id: number;
    title: string;
    description: string;
    status: Status;
    priority: number;
    completedAt: string | null;
}

export type TaskInput = Omit<Task, 'id' | 'completedAt'>;

export type Filter = 'all' | Status;

export const statusLabels: Record<Status, string> = {
    todo: 'К выполнению',
    doing: 'В работе',
    done: 'Выполнено'
};

export type TaskSummary = Pick<Task, 'id' | 'title' | 'status'>;

export function isTask(value: unknown): value is Task {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const task: Record<string, unknown> =
        Object.fromEntries(Object.entries(value));

    return (
        typeof task.id === 'number' &&
        typeof task.title === 'string' &&
        typeof task.description === 'string' &&
        (
            task.status === 'todo' ||
            task.status === 'doing' ||
            task.status === 'done'
        ) &&
        typeof task.priority === 'number' &&
        (
            typeof task.completedAt === 'string' ||
            task.completedAt === null
        )
    );
}

export function parseArray<T>(
    value: unknown,
    guard: (value: unknown) => value is T
): T[] {
    if (!Array.isArray(value) || !value.every(guard)) {
        throw new Error('Некорректный ответ API.');
    }

    return value;
}

export function filterTasks(
    tasks: Task[],
    search: string,
    status: Filter
) {
    const query = search.trim().toLowerCase();

    return tasks.filter(task =>
        (status === 'all' || task.status === status) &&
        (task.title + ' ' + task.description)
            .toLowerCase()
            .includes(query)
    );
}

export function validateInput(input: TaskInput): string | null {
    if (!input.title.trim() || input.title.trim().length > 100) {
        return 'Название: от 1 до 100 символов.';
    }

    if (input.description.length > 500) {
        return 'Описание: до 500 символов.';
    }

    if (
        !Number.isInteger(input.priority) ||
        input.priority < 1 ||
        input.priority > 3
    ) {
        return 'Приоритет: от 1 до 3.';
    }

    return null;
}
