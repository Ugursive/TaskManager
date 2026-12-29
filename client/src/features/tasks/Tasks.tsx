import { useState, FormEvent, ChangeEvent } from 'react';

import { useFilters } from '@/store/filters';
import { Button, Panel, useToggle } from '@/shared/ui';
import { errorMessage } from '@/shared/http';
import { useDebounce } from '@/shared/useDebounce';

import {
    Task,
    TaskInput,
    Filter,
    Status,
    filterTasks,
    statusLabels,
    validateInput
} from './model';

import { useTaskActions, useTasks } from './hooks';

const blank: TaskInput = {
    title: '',
    description: '',
    priority: 2,
    status: 'todo'
};

const filters: Filter[] = [
    'all',
    'todo',
    'doing',
    'done'
];

function FilterBar() {
    const {
        search,
        status,
        setSearch,
        setStatus
    } = useFilters();

    return (
        <div className="filters">
            <input
                aria-label="Поиск задач"
                placeholder="Поиск задач…"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />

            <div className="tabs">
                {filters.map(s => (
                    <Button
                        key={s}
                        className={
                            s === status ? 'active' : 'secondary'
                        }
                        onClick={() => setStatus(s)}
                    >
                        {s === 'all' ? 'Все' : statusLabels[s]}
                    </Button>
                ))}
            </div>
        </div>
    );
}

function TaskForm({
    task,
    onSave,
    busy,
    onCancel
}: {
    task?: Task;
    onSave: (input: TaskInput) => Promise<unknown>;
    busy: boolean;
    onCancel: () => void;
}) {
    const [values, setValues] = useState<TaskInput>(
        task
            ? {
                title: task.title,
                description: task.description,
                priority: task.priority,
                status: task.status
            }
            : blank
    );

    const [priority, setPriority] = useState(
        String(values.priority)
    );

    const [error, setError] = useState('');

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const input = {
            ...values,
            priority: priority.trim()
                ? Number(priority)
                : NaN
        };

        const message = validateInput(input);

        if (message) {
            setError(message);
            return;
        }

        setError('');

        try {
            await onSave(input);
        } catch (e) {
            setError(errorMessage(e));
        }
    }

    return (
        <form className="taskform" onSubmit={submit}>
            <label>
                Название

                <input
                    value={values.title}
                    placeholder="Например, подготовить отчёт"
                    onChange={e =>
                        setValues({
                            ...values,
                            title: e.target.value
                        })
                    }
                />
            </label>

            <label>
                Описание

                <textarea
                    value={values.description}
                    onChange={e =>
                        setValues({
                            ...values,
                            description: e.target.value
                        })
                    }
                />
            </label>

            <div className="formrow">
                <label>
                    Приоритет (1–3)

                    <input
                        type="number"
                        min="1"
                        max="3"
                        value={priority}
                        onChange={(
                            e: ChangeEvent<HTMLInputElement>
                        ) => setPriority(e.target.value)}
                    />
                </label>

                <label>
                    Статус

                    <select
                        value={values.status}
                        onChange={e =>
                            setValues({
                                ...values,
                                status: e.target.value as Status
                            })
                        }
                    >
                        {Object.entries(statusLabels).map(
                            ([key, value]) => (
                                <option key={key} value={key}>
                                    {value}
                                </option>
                            )
                        )}
                    </select>
                </label>
            </div>

            {error && <p role="alert">{error}</p>}

            <div className="actions">
                <Button disabled={busy}>
                    {busy ? 'Сохранение…' : 'Сохранить'}
                </Button>

                <Button
                    type="button"
                    className="secondary"
                    onClick={onCancel}
                    disabled={busy}
                >
                    Отмена
                </Button>
            </div>
        </form>
    );
}

function TaskCard({
    task,
    busy,
    onComplete,
    onEdit,
    onDelete
}: {
    task: Task;
    busy: boolean;
    onComplete: (id: number) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: number) => void;
}) {
    return (
        <article className="task">
            <div className="taskbody">
                <div className="tasktop">
                    <span className={'status ' + task.status}>
                        {statusLabels[task.status]}
                    </span>

                    <span className="muted">
                        Приоритет {task.priority}
                    </span>
                </div>

                <h3>{task.title}</h3>

                {task.description && (
                    <p>{task.description}</p>
                )}

                {task.completedAt && (
                    <p className="date">
                        Завершено: {
                            new Date(
                                task.completedAt
                            ).toLocaleString('ru-RU')
                        }
                    </p>
                )}
            </div>

            <div className="actions">
                {task.status !== 'done' && (
                    <Button
                        disabled={busy}
                        onClick={() => onComplete(task.id)}
                    >
                        Завершить
                    </Button>
                )}

                <Button
                    className="secondary"
                    disabled={busy}
                    onClick={() => onEdit(task)}
                >
                    Изменить
                </Button>

                <Button
                    className="danger"
                    disabled={busy}
                    onClick={() => onDelete(task.id)}
                >
                    Удалить
                </Button>
            </div>
        </article>
    );
}

export function TasksPage() {
    const query = useTasks();
    const actions = useTaskActions();
    const toggle = useToggle();

    const { search, status } = useFilters();

    const [editing, setEditing] = useState<Task | undefined>();
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    const busy = Object.values(actions).some(
        action => action.isPending
    );

    const all = query.state.kind === 'ready'
        ? query.state.tasks
        : [];

    const items = filterTasks(
        all,
        useDebounce(search),
        status
    );

    const close = () => {
        toggle.close();
        setEditing(undefined);
    };

    async function save(input: TaskInput) {
        setError('');

        if (editing) {
            await actions.edit.mutateAsync({
                id: editing.id,
                input
            });
        } else {
            await actions.create.mutateAsync(input);
        }

        setNotice('Задача сохранена');
        close();
    }

    async function complete(id: number) {
        setError('');
        setNotice('');

        try {
            await actions.complete.mutateAsync(id);
            setNotice('Задача завершена');
        } catch (e) {
            setError(errorMessage(e));
        }
    }

    async function remove(id: number) {
        setError('');
        setNotice('');

        try {
            await actions.remove.mutateAsync(id);
            setNotice('Задача удалена');
        } catch (e) {
            setError(errorMessage(e));
        }
    }

    return (
        <>
            <header className="pagehead">
                <div>
                    <h1>Мои задачи</h1>
                    <p>
                        Организуйте работу и отмечайте выполненное.
                    </p>
                </div>

                <Button
                    disabled={busy}
                    onClick={() => {
                        setEditing(undefined);
                        toggle.toggle();
                    }}
                >
                    + Новая задача
                </Button>
            </header>

            <div className="stats">
                {[
                    {
                        label: 'Всего',
                        n: all.length
                    },
                    {
                        label: 'В работе',
                        n: all.filter(
                            t => t.status === 'doing'
                        ).length
                    },
                    {
                        label: 'Завершено',
                        n: all.filter(
                            t => t.status === 'done'
                        ).length
                    }
                ].map(item => (
                    <Panel key={item.label}>
                        <span className="muted">
                            {item.label}
                        </span>

                        <strong>{item.n}</strong>
                    </Panel>
                ))}
            </div>

            {toggle.open && (
                <Panel>
                    <h2>
                        {editing
                            ? 'Редактирование'
                            : 'Новая задача'}
                    </h2>

                    <TaskForm
                        key={editing?.id ?? 'new'}
                        task={editing}
                        onSave={save}
                        busy={busy}
                        onCancel={close}
                    />
                </Panel>
            )}

            <Panel>
                <FilterBar />

                <div className="listhead">
                    <span>Найдено: {items.length}</span>

                    <Button
                        className="secondary"
                        disabled={query.isFetching}
                        onClick={() => void query.refetch()}
                    >
                        {query.isFetching
                            ? 'Загрузка…'
                            : 'Обновить'}
                    </Button>
                </div>

                {notice && <p role="status">{notice}</p>}
                {error && <p role="alert">{error}</p>}

                {query.state.kind === 'loading' ? (
                    <p role="status">Загрузка задач…</p>
                ) : query.state.kind === 'error' ? (
                    <p role="alert">
                        {errorMessage(query.state.error)}
                    </p>
                ) : !items.length ? (
                    <p className="empty">
                        Задач не найдено
                    </p>
                ) : (
                    items.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            busy={busy}
                            onComplete={id => void complete(id)}
                            onDelete={id => void remove(id)}
                            onEdit={task => {
                                setEditing(task);

                                if (!toggle.open) {
                                    toggle.toggle();
                                }
                            }}
                        />
                    ))
                )}
            </Panel>
        </>
    );
}

export function SummaryPage() {
    const query = useTasks();
    const { search, status } = useFilters();

    const items = filterTasks(
        query.data ?? [],
        useDebounce(search),
        status
    );

    return (
        <>
            <header className="pagehead">
                <h1>Статистика задач</h1>
            </header>

            <Panel>
                <FilterBar />

                {query.isPending ? (
                    <p>Загрузка…</p>
                ) : query.isError ? (
                    <>
                        <p role="alert">
                            {errorMessage(query.error)}
                        </p>

                        <Button
                            onClick={() => void query.refetch()}
                        >
                            Повторить
                        </Button>
                    </>
                ) : (
                    <>
                        <h2>
                            В выбранном наборе: {items.length}
                        </h2>

                        {Object.entries(statusLabels).map(
                            ([key, label]) => (
                                <div
                                    className="chartrow"
                                    key={key}
                                >
                                    <span>{label}</span>

                                    <progress
                                        max={Math.max(
                                            items.length,
                                            1
                                        )}
                                        value={items.filter(
                                            t => t.status === key
                                        ).length}
                                    />

                                    <b>
                                        {items.filter(
                                            t => t.status === key
                                        ).length}
                                    </b>
                                </div>
                            )
                        )}
                    </>
                )}
            </Panel>
        </>
    );
}
