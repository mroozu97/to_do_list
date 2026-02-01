'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { type FormState, saveTodo } from '@/app/actions';
import type { Todo } from '@prisma/client';
import styles from './TodoForm.module.css';

interface TodoFormProps {
  mode: 'add' | 'edit';
  todo?: Todo;
}

const initialState: FormState = {};

export function TodoForm({ mode, todo }: TodoFormProps) {
    const [state, formAction] = useActionState(saveTodo, initialState);

    return (
        <form action={formAction} className={styles.todoForm}>
            {todo && <input type="hidden" name="id" value={todo.id}/>}

            {/* TREŚĆ */}
            <div className={styles.formGroup}>
                <label htmlFor="text">Treść zadania:</label>
                <input
                    type="text"
                    id="text"
                    name="text"
                    defaultValue={todo?.text || ''}
                    placeholder="Wpisz treść zadania..."
                    maxLength={200}
                    autoFocus
                    aria-describedby="text-error"
                />
                {state.errors?.text && (
                    <div id="text-error" className={styles.error}>
                        {state.errors.text.map((error, index) => (
                            <p key={index}>{error}</p>
                        ))}
                    </div>
                )}
            </div>

            {/* PRIORYTET */}
            <div className={styles.formGroup}>
                <label htmlFor="priority">Priorytet:</label>
                <select
                    id="priority"
                    name="priority"
                    defaultValue={todo?.priority ?? 3}
                    aria-describedby="priority-error"
                >
                    <option value="1">1 – bardzo niski</option>
                    <option value="2">2 – niski</option>
                    <option value="3">3 – normalny</option>
                    <option value="4">4 – wysoki</option>
                    <option value="5">5 – pilne</option>
                </select>

                {state.errors?.priority && (
                    <div id="priority-error" className={styles.error}>
                        {state.errors.priority.map((error, index) => (
                            <p key={index}>{error}</p>
                        ))}
                    </div>
                )}
            </div>

            {/* BŁĄD OGÓLNY */}
            {state.message && (
                <div className={styles.errorMessage}>
                    <p>{state.message}</p>
                </div>
            )}

            {/* AKCJE */}
            <div className={styles.formActions}>
                <button type="submit" className={styles.submitBtn}>
                    {mode === 'add' ? 'Dodaj zadanie' : 'Zapisz zmiany'}
                </button>
                <Link href="/" className={styles.cancelBtn}>
                    Anuluj
                </Link>
            </div>
        </form>
    );
}
