import { CreateTask } from "@/components/create-tasks";
import { ListTasks } from "@/components/list-tasks";
import Navbar from "@/components/navbar";


export function Home() {
    return <div className="min-h-screen py-4">
        <Navbar />
        <div className="mx-auto max-w-4xl">
            <div className="grid grid-cols-2 items-start gap-9 pt-10">
                <CreateTask />
                <ListTasks />
            </div>
        </div>
    </div>
}