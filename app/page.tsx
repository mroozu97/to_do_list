import Link from 'next/link';
import { getTodos } from './actions';
import { TodoItem } from './components/TodoItem';
import styles from './page.module.css';
//MM
type Props = {
    searchParams?: Promise<{
        filter?: 'all' | 'active' | 'completed';
        sort?: 'createdAt' | 'priority';
        dir?: 'asc' | 'desc';
    }>;
};

export default async function Home( {searchParams}: Props) {
    //MM
    const sp = await searchParams;
    const filter = sp?.filter ?? 'all';
    const sort = sp?.sort ?? 'createdAt';
    const dir = sp?.dir ?? 'desc';

    const todos = await getTodos(filter, sort, dir);

    const todosList = todos.map((todo) => (
        <TodoItem
            key={todo.id}
            id={todo.id}
            text={todo.text}
            completed={todo.completed}
            createdAt={todo.createdAt}
            priority={todo.priority}
        />
    )
    );

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Lista zadań</h1>
                <Link href="/add" className={styles.addBtn}>
          Dodaj nowe zadanie
                </Link>
            </div>

            <div className={styles.filters}>
                <Link href="/?filter=all" className={filter === 'all' ? styles.activeFilter : ''}>Wszystkie</Link>
                <Link href="/?filter=active" className={filter === 'active' ? styles.activeFilter : ''}>Aktywne</Link>
                <Link href="/?filter=completed" className={filter === 'completed' ? styles.activeFilter : ''}>Zrobione</Link>
            </div>

            <div className={styles.sortBar}>
                <span className={styles.sortLabel}>Sortuj:</span>

                <Link
                    className={sort === 'createdAt' ? styles.activeSort : styles.sortLink}
                    href={`/?filter=${filter}&sort=createdAt&dir=${dir}`}
                >
                    Data
                </Link>

                <Link
                    className={sort === 'priority' ? styles.activeSort : styles.sortLink}
                    href={`/?filter=${filter}&sort=priority&dir=${dir}`}
                >
                    Priorytet
                </Link>

                <Link
                    className={styles.sortLink}
                    href={`/?filter=${filter}&sort=${sort}&dir=${dir === 'asc' ? 'desc' : 'asc'}`}
                    title="Zmień kierunek"
                >
                    {dir === 'asc' ? '↑ rosnąco' : '↓ malejąco'}
                </Link>
            </div>


            {todos.length === 0 ? (
                <p className={styles.emptyMessage}>Brak zadań. Dodaj nowe zadanie!</p>
            ) : (
                <div className={styles.todoList}>
                    {todosList}
                </div>
            )}
        </div>
    );
}
