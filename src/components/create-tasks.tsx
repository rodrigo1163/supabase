import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from 'react-hook-form'
import { z } from 'zod/v4'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { supabaseClient } from "@/services/client-supabase";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TasksResponse } from "./list-tasks";

const formSchema = z.object({
    task: z.string().min(1, 'Campo obrigatório'),
    description: z.string().optional()
})

type FormSchema = z.infer<typeof formSchema>

export function CreateTask() {
    const queryClient = useQueryClient()

    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            description: '',
            task: ''
        }
    })

    const { handleSubmit, control, reset } = form

    function updateTaskCache(task: string, description?: string) {
        const taskListCached = queryClient.getQueryData<TasksResponse[]>(
            ['todo']
        )

        if (taskListCached) {
            const newTask: TasksResponse = {
                id: Date.now(), // ID temporário
                created_at: new Date().toISOString(),
                task,
                description
            }

            queryClient.setQueryData<TasksResponse[]>(['todo'], [
                ...taskListCached,
                newTask
            ])
        }

    }

    const { mutateAsync: createTask, isPending: isPendingCreateTask } = useMutation({
        mutationFn: async ({ task, description }: FormSchema) => {
            const { data: result, error } = await supabaseClient
                .from('tasks')
                .insert([{ task, description }])
                .select('task, description')

            if (error) throw error

            return result
        },
        onSuccess: (_, { task, description }) => {
            updateTaskCache(task, description)

            reset()
        },
        onError: (error) => {
            console.error('Erro ao criar tarefa:', error)
        }
    })
    function handleCreateTask(data: FormSchema) {
        createTask(data)
    }

    return <Card>
        <CardHeader>
            <CardTitle>Crie uma tarefa</CardTitle>
            <CardDescription>
                Crie uma tarefa com seus objetivos...
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
                <form onSubmit={handleSubmit(handleCreateTask)} className="space-y-6">
                    <FormField
                        control={control}
                        name="task"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nome da tarefa</FormLabel>
                                <FormControl>
                                    <Input placeholder="Digite sua tarefa..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descrição da tarefa</FormLabel>
                                <FormControl>
                                    <Input placeholder="Digite a descrição da tarefa" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button
                        type="submit"
                        disabled={isPendingCreateTask}
                    >
                        {isPendingCreateTask ? 'Salvando...' : 'Salvar'}
                    </Button>
                </form>
            </Form>
        </CardContent>
    </Card>
}