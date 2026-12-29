import {
    useMutation,
    useQuery,
    useQueryClient
} from '@tanstack/react-query';

import {
    createTask,
    updateTask,
    completeTask,
    removeTask,
    listTasks
} from './api';

import { Task, TaskInput } from './model';

export const tasksKey = ['tasks'] as const;

type LoadState =
    | { kind: 'loading' }
    | { kind: 'error'; error: unknown }
    | { kind: 'ready'; tasks: Task[] };

export function useTasks() {
    const query = useQuery({
        queryKey: tasksKey,
        queryFn: listTasks,
        staleTime: 30000,
        retry: false
    });

    const state: LoadState = query.isPending
        ? { kind: 'loading' }
        : query.isError
            ? {
                kind: 'error',
                error: query.error
            }
            : {
                kind: 'ready',
                tasks: query.data
            };

    return {
        ...query,
        state
    };
}

export function useTaskActions() {
    const cache = useQueryClient();

    const refresh = () =>
        cache.invalidateQueries({
            queryKey: tasksKey
        });

    return {
        create: useMutation({
            mutationFn: createTask,
            onSuccess: refresh
        }),

        edit: useMutation({
            mutationFn: ({
                id,
                input
            }: {
                id: number;
                input: TaskInput;
            }) => updateTask(id, input),

            onSuccess: refresh
        }),

        complete: useMutation({
            mutationFn: completeTask,
            onSuccess: refresh
        }),

        remove: useMutation({
            mutationFn: removeTask,
            onSuccess: refresh
        })
    };
}
