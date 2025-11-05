import { useAuthContext } from "@/contexts/auth-provider"
import { Navigate } from "react-router"
import { FullScreenLoading } from "../ui/loading"

interface ProtectedRouteProps {
    children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { user, isLoading } = useAuthContext()

    // Mostra loading enquanto verifica autenticação
    if (isLoading) {
        return <FullScreenLoading message="Verificando autenticação..." />
    }

    // Se não está autenticado, redireciona para login
    if (!user) {
        return <Navigate to="/login" replace />
    }

    // Se está autenticado, mostra o conteúdo
    return <>{children}</>
} 