import { BadRequestException } from '@nestjs/common';

export type Status = 'todo' | 'doing' | 'done';

export interface Task {
    id: number;
    title: string;
    description: string;
    status: Status;
    priority: number;
    completedAt: string | null;
}

export type Input = Pick<
    Task,
    'title' | 'description' | 'status' | 'priority'
>;

export function validate(
    value: unknown,
    partial = false
): Partial<Input> {
    if (
        typeof value !== 'object' ||
        value === null ||
        Array.isArray(value)
    ) {
        throw new BadRequestException('Передайте объект.');
    }

    const v: Record<string, unknown> =
        Object.fromEntries(Object.entries(value));

    const result: Partial<Input> = {};

    const allowedFields = [
        'title',
        'description',
        'status',
        'priority'
    ];

    if (Object.keys(v).some(key => !allowedFields.includes(key))) {
        throw new BadRequestException('Неизвестное поле.');
    }

    if ('title' in v || !partial) {
        if (
            typeof v.title !== 'string' ||
            !v.title.trim() ||
            v.title.trim().length > 100
        ) {
            throw new BadRequestException(
                'Название: от 1 до 100 символов.'
            );
        }

        result.title = v.title.trim();
    }

    if ('description' in v || !partial) {
        if (
            typeof v.description !== 'string' ||
            v.description.length > 500
        ) {
            throw new BadRequestException(
                'Описание: до 500 символов.'
            );
        }

        result.description = v.description;
    }

    if ('status' in v || !partial) {
        if (
            v.status !== 'todo' &&
            v.status !== 'doing' &&
            v.status !== 'done'
        ) {
            throw new BadRequestException(
                'Статус: todo, doing или done.'
            );
        }

        result.status = v.status;
    }

    if ('priority' in v || !partial) {
        if (
            typeof v.priority !== 'number' ||
            !Number.isInteger(v.priority) ||
            v.priority < 1 ||
            v.priority > 3
        ) {
            throw new BadRequestException(
                'Приоритет: целое число от 1 до 3.'
            );
        }

        result.priority = v.priority;
    }

    if (!Object.keys(result).length) {
        throw new BadRequestException(
            'Укажите хотя бы одно поле.'
        );
    }

    return result;
}

export function completionDate(
    previous: Task | undefined,
    status: Status,
    now = new Date()
): string | null {
    if (status !== 'done') {
        return null;
    }

    if (previous?.status === 'done' && previous.completedAt) {
        return previous.completedAt;
    }

    return now.toISOString();
}
