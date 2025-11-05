import { useAuthContext } from "@/contexts/auth-provider"
import { Navigate } from "react-router"
import { FullScreenLoading } from "../ui/loading"

interface PublicRouteProps {
    children: React.ReactNode
}

export function PublicRoute({ children }: PublicRouteProps) {
    const { user, isLoading } = useAuthContext()

    // Mostra loading enquanto verifica autenticação
    if (isLoading) {
        return <FullScreenLoading message="Verificando autenticação..." />
    }

    // Se já está autenticado, redireciona para home
    if (user) {
        return <Navigate to="/" replace />
    }

    // Se não está autenticado, mostra o conteúdo (login/register)
    return <>{children}</>
} 