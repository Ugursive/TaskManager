import {
    Injectable,
    OnModuleDestroy
} from '@nestjs/common';

import { DatabaseSync } from 'node:sqlite';

import { Task, Input } from './model';

@Injectable()
export class TaskRepository implements OnModuleDestroy {
    private db = new DatabaseSync(
        process.env.DB_FILE || 'tasks.sqlite'
    );

    constructor() {
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                status TEXT NOT NULL
                    CHECK(status IN ('todo', 'doing', 'done')),
                priority INTEGER NOT NULL
                    CHECK(priority BETWEEN 1 AND 3),
                completedAt TEXT
            )
        `);
    }

    list(): Task[] {
        return this.db
            .prepare('SELECT * FROM tasks ORDER BY id DESC')
            .all() as unknown as Task[];
    }

    get(id: number): Task | undefined {
        return this.db
            .prepare('SELECT * FROM tasks WHERE id = ?')
            .get(id) as unknown as Task | undefined;
    }

    insert(
        data: Input,
        completedAt: string | null
    ): Task {
        const result = this.db.prepare(`
            INSERT INTO tasks (
                title,
                description,
                status,
                priority,
                completedAt
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            data.title,
            data.description,
            data.status,
            data.priority,
            completedAt
        );

        return this.get(Number(result.lastInsertRowid))!;
    }

    update(
        id: number,
        data: Input,
        completedAt: string | null
    ): Task {
        this.db.prepare(`
            UPDATE tasks
            SET
                title = ?,
                description = ?,
                status = ?,
                priority = ?,
                completedAt = ?
            WHERE id = ?
        `).run(
            data.title,
            data.description,
            data.status,
            data.priority,
            completedAt,
            id
        );

        return this.get(id)!;
    }

    remove(id: number) {
        this.db
            .prepare('DELETE FROM tasks WHERE id = ?')
            .run(id);
    }

    onModuleDestroy() {
        this.db.close();
    }
}
