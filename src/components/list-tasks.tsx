import { supabaseClient } from "@/services/client-supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Trash2 } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoadingSkeleton } from "./loading-skeleton";

export interface TasksResponse {
    id: number;
    created_at: string;
    task: string;
    description?: string;
}

export function ListTasks() {
    const queryClient = useQueryClient()

    const { data: tasks, isLoading: loadingTask } = useQuery({
        queryKey: ['todo'],
        queryFn: () => {
            return getTasks()
        }
    })

    async function getTasks(): Promise<TasksResponse[]> {

        const { data: tasksList, error } = await supabaseClient
            .from('tasks')
            .select('*')

        if (error) throw error

        return tasksList

    }

    function deleteTaskCache(id: number) {
        const tasksCached = queryClient.getQueryData<TasksResponse[]>(['todo'])

        if (tasksCached) {
            const filterDeleteTask = tasksCached.filter(task => task.id !== id)

            queryClient.setQueryData<TasksResponse[]>(['todo'], filterDeleteTask)
        }
    }

    const { mutateAsync: deleteTask, isPending: isPendingDeleteTask } = useMutation({
        mutationFn: async ({ id }: { id: number }) => {
            const { error } = await supabaseClient.from('tasks').delete().eq('id', id)

            if (error) throw error
        },
        onSuccess: (_, { id }) => {
            deleteTaskCache(id)
        }
    })

    function handleDeleteTask(id: number) {
        deleteTask({ id })
    }


    return <Card>
        <CardHeader>
            <CardTitle>
                Seus tarefas
            </CardTitle>
            <CardDescription>Aqui sua tarefas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            {loadingTask && (
                <LoadingSkeleton />
            )}
            {tasks?.map(task => {
                return <Card key={task.id}>
                    <CardContent>
                        <div className="flex justify-between items-center">
                            {task.task}
                            <Button variant="ghost" onClick={() => handleDeleteTask(task.id)} disabled={isPendingDeleteTask}><Trash2 className="text-white" /></Button>
                        </div>
                    </CardContent>
                </Card>
            })}
        </CardContent>
    </Card>
}