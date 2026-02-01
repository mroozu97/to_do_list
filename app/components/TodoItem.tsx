'use client';

import Link from 'next/link';
import { deleteTodo, toggleTodo } from '../actions';
import styles from '../page.module.css';
import {formatDate} from '@/lib/formatDate';

type TodoItemProps = {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
  priority: number;
};

export function TodoItem({ id, text, completed, createdAt, priority }: TodoItemProps) {
    const handleToggle = async () => {
        await toggleTodo(id);
    };

    const handleDelete = async () => {
        await deleteTodo(id);
    };

    const formattedDate = formatDate(createdAt);

    const priorityClass = styles[`priority${priority}`]; // priority1..priority5

    return (
        <div className={`${styles.todoItem} ${priorityClass}`}>
            <label className={styles.todoCheckbox}>
                <input type="checkbox" checked={completed} onChange={handleToggle} />
                <span className={completed ? styles.completed : ''}>{text}</span>
            </label>

            <div className={styles.todoMeta}>
                {/* ✅ Widoczny priorytet */}
                <span className={styles.priorityBadge}>P{priority}</span>

                <span className={styles.todoDate}>{formattedDate}</span>
                <Link href={`/edit/${id}`} className={styles.editBtn}>
                    Edytuj
                </Link>
                <button onClick={handleDelete} className={styles.deleteBtn}>
                    Usuń
                </button>
            </div>
        </div>
    );
}
