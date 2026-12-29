import { http } from '../../shared/http';

import {
    isTask,
    parseArray,
    Task,
    TaskInput
} from './model';

function parseTask(value: unknown): Task {
    if (!isTask(value)) {
        throw new Error('Некорректная задача.');
    }

    return value;
}

export async function listTasks(): Promise<Task[]> {
    const response = await http.get<unknown>('/tasks');

    return parseArray(response.data, isTask);
}

export async function createTask(
    input: TaskInput
): Promise<Task> {
    const response = await http.post<unknown>(
        '/tasks',
        input
    );

    return parseTask(response.data);
}

export async function updateTask(
    id: number,
    input: TaskInput
): Promise<Task> {
    const response = await http.put<unknown>(
        '/tasks/' + id,
        input
    );

    return parseTask(response.data);
}

export async function completeTask(
    id: number
): Promise<Task> {
    const response = await http.patch<unknown>(
        '/tasks/' + id + '/complete'
    );

    return parseTask(response.data);
}

export async function removeTask(
    id: number
): Promise<void> {
    await http.delete('/tasks/' + id);
}
