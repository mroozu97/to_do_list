'use server';

import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import { unstable_noStore as noStore } from 'next/cache';


/**
 * Schemat walidacyjny
 */
const todoSchema = z.object({
    text: z.string().min(1, 'Treść zadania jest wymagana').max(200, 'Treść zadania jest za długa (max 200 znaków)'),
    priority: z.coerce.number().min(1).max(5),
});

/**
 * Typ stanu formularza zwracanego przez server actions
 */
export type FormState = {
  errors?: {
    text?: string[];
  };
  message?: string;
};
//MM
export async function getTodos(
    filter: 'all' | 'active' | 'completed' = 'all',
    sort: 'createdAt' | 'priority' = 'createdAt',
    dir: 'asc' | 'desc' = 'desc'
) {
    noStore(); //MM
    const where =
        filter === 'all'
            ? {}
            : filter === 'active'
                ? { completed: false }
                : { completed: true };

    const orderBy =
        sort === 'priority'
            ? [{priority: dir}, { createdAt: 'desc' as const}]
            : [{createdAt: dir}, {priority: 'desc' as const}];

    return prisma.todo.findMany({
        where,
        orderBy,
    });
}

async function addTodoInternal(text: string, priority: number): Promise<void> {
    await prisma.todo.create({
        data: { text, priority },
    });
}

async function updateTodoInternal(id: number, text: string, priority: number): Promise<void> {
    await prisma.todo.update({
        where: { id },
        data: { text, priority },
    });
}

export async function saveTodo(prevState: FormState, formData: FormData): Promise<FormState> {
    const validatedFields = todoSchema.safeParse({
        text: formData.get('text'),
        priority: formData.get('priority'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const id = formData.get('id');
    const isEdit = id && id !== '';

    try {
        if (isEdit) {
            await updateTodoInternal(parseInt(
                id as string, 10),
            validatedFields.data.text,
            validatedFields.data.priority
            );
        } else {
            await addTodoInternal(
                validatedFields.data.text,
                validatedFields.data.priority
            );
        }
    } catch {
        return {
            message: `Błąd bazy danych: Nie udało się ${isEdit ? 'zaktualizować' : 'dodać'} zadania.`,
        };
    }

    revalidatePath('/');
    redirect('/');
}

export async function toggleTodo(id: number) {
    const todo = await prisma.todo.findUnique({
        where: { id },
    });

    if (!todo) {
        return { error: 'Todo not found' };
    }

    await prisma.todo.update({
        where: { id },
        data: {
            completed: !todo.completed,
        },
    });

    revalidatePath('/');
}

export async function deleteTodo(id: number) {
    await prisma.todo.delete({
        where: { id },
    });

    revalidatePath('/');
}

export async function getTodoById(id: number) {
    return prisma.todo.findUnique({
        where: {id},
    });
}
