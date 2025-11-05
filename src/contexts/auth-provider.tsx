import { supabaseClient } from '@/services/client-supabase'
import type { User, Session } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface AuthProviderContext {
    user: User | null
    session: Session | null
    isLoading: boolean
    setAuth: (authUser: User | null) => void
}

interface AuthContextProps {
    children: ReactNode
}

// eslint-disable-next-line react-refresh/only-export-components
const AuthProvider = createContext({} as AuthProviderContext)

export function AuthContext({ children }: AuthContextProps) {
    const [user, setUser] = useState<User | null>(null)
    const [session, setSession] = useState<Session | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const queryClient = useQueryClient()

    function setAuth(authUser: User | null) {
        setUser(authUser)
    }

    useEffect(() => {
        // Recupera sessão persistida na montagem
        supabaseClient.auth.getSession().then(({ data }) => {
            setSession(data.session ?? null)
            setUser(data.session?.user ?? null)

            // Atualiza o cache do React Query
            if (data.session?.user) {
                queryClient.setQueryData(['profile'], data.session.user)
            } else {
                queryClient.setQueryData(['profile'], null)
            }

            setIsLoading(false)
        })

        // Ouve mudanças de sessão/token
        const { data: listener } = supabaseClient.auth.onAuthStateChange(
            (_event, newSession) => {
                setSession(newSession ?? null)
                setUser(newSession?.user ?? null)

                // Atualiza o cache do React Query
                if (newSession?.user) {
                    queryClient.setQueryData(['profile'], newSession.user)
                } else {
                    queryClient.setQueryData(['profile'], null)
                }

                setIsLoading(false)
            }
        )

        return () => {
            listener.subscription.unsubscribe()
        }
    }, [queryClient])

    return (
        <AuthProvider.Provider value={{
            setAuth,
            user,
            session,
            isLoading
        }}>
            {children}
        </AuthProvider.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuthContext = () => useContext(AuthProvider)