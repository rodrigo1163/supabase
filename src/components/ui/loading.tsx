interface LoadingProps {
    message?: string
    size?: 'sm' | 'md' | 'lg'
}

export function Loading({ message = "Carregando...", size = 'md' }: LoadingProps) {
    const sizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-8 w-8',
        lg: 'h-12 w-12'
    }

    return (
        <div className="flex flex-col items-center justify-center gap-4">
            <div className={`animate-spin rounded-full border-b-2 border-primary ${sizeClasses[size]}`}></div>
            <p className="text-sm text-muted-foreground">{message}</p>
        </div>
    )
}

export function FullScreenLoading({ message = "Carregando..." }: { message?: string }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <Loading message={message} size="md" />
        </div>
    )
} 