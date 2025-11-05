import { supabaseClient } from "@/services/client-supabase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";

interface AuthProps {
  email: string;
  password: string;
}

interface RegisterProps {
  email: string;
  name: string;
  password: string;
}
export interface UploadAvatarInput {
  file: File;
  userId?: string;
}

export interface EditAvatarInput {
  file: File;
  userId?: string;
  originalFileName?: string;
}

function handleAuthError(error: { message: string }): string {
  switch (error.message) {
    case "Invalid login credentials":
      return "Email ou senha incorretos";
    case "Email not confirmed":
      return "Email não confirmado. Verifique sua caixa de entrada";
    case "Too many requests":
      return "Muitas tentativas. Tente novamente em alguns minutos";
    case "User not found":
      return "Usuário não encontrado";
    case "Invalid email":
      return "Email inválido";
    case "Password should be at least 6 characters":
      return "Senha deve ter pelo menos 6 caracteres";
    case "Unable to validate email address: invalid format":
      return "Formato de email inválido";
    case "Signup is disabled":
      return "Cadastro desabilitado";
    case "User already registered":
      return "Usuário já cadastrado";
    default:
      return "Erro inesperado. Tente novamente";
  }
}

export function useAuth() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutateAsync: login, isPending: isPendingLogin } = useMutation({
    mutationFn: async ({ email, password }: AuthProps) => {
      const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw new Error(handleAuthError(error));
    },
    onSuccess: () => {
      toast.success("Usuário logado com sucesso");
      // Invalida o cache do auth context para forçar refetch
      queryClient.invalidateQueries({ queryKey: ["auth-user"] });
      navigate("/", { replace: true });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutateAsync: logout, isPending: isPendingLogout } = useMutation({
    mutationFn: async () => {
      const { error } = await supabaseClient.auth.signOut();

      if (error) throw new Error(handleAuthError(error));
    },
    onSuccess: () => {
      toast.success("Logout realizado com sucesso!");
      // Limpa o cache do auth context
      queryClient.setQueryData(["auth-user"], null);
      navigate("/login", { replace: true });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutateAsync: registerUser, isPending: isPendingRegisterUser } =
    useMutation({
      mutationFn: async ({ email, name, password }: RegisterProps) => {
        const { error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
            },
          },
        });

        if (error) throw new Error(handleAuthError(error));
      },
      onSuccess: () => {
        navigate("/login", { replace: true });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    });

  const { mutateAsync: uploadAvatar, isPending: isPendingUploadAvatar } =
    useMutation({
      mutationFn: async ({ file, userId }: UploadAvatarInput) => {
        if (!userId) throw new Error("Usuário não encontrado");
        console.log(file.type);
        const fileName = `${userId}`;

        const { error } = await supabaseClient.storage
          .from("avatars")
          .upload(`/public/${fileName}`, file, {
            upsert: true,
          });
        if (error) throw new Error(handleAuthError(error));

        const { error: updateError } = await supabaseClient.auth.updateUser({
          data: {
            avatars: fileName,
          },
        });

        if (updateError) throw new Error(handleAuthError(updateError));
      },
      onSuccess: () => {
        toast.success("Avatar atualizado com sucesso!");
        queryClient.invalidateQueries({ queryKey: ["auth-user"] });
      },
      onError: (error) => {
        toast.error(`Erro ao atualizar avatar: ${error.message}`);
      },
    });

  const { mutateAsync: editAvatar, isPending: isPendingEditAvatar } =
    useMutation({
      mutationFn: async ({
        file,
        userId,
        originalFileName,
      }: EditAvatarInput) => {
        if (!userId) throw new Error("Usuário não encontrado");

        const fileName = originalFileName || `${userId}`;

        const { error } = await supabaseClient.storage
          .from("avatars")
          .upload(`/public/${fileName}`, file, {
            upsert: true,
          });
        if (error) throw new Error(handleAuthError(error));

        const { error: updateError } = await supabaseClient.auth.updateUser({
          data: {
            avatars: fileName,
          },
        });

        if (updateError) throw new Error(handleAuthError(updateError));
      },
      onSuccess: () => {
        toast.success("Avatar editado com sucesso!");
        queryClient.invalidateQueries({ queryKey: ["auth-user"] });
      },
      onError: (error) => {
        toast.error(`Erro ao editar avatar: ${error.message}`);
      },
    });

  const { data: avatars } = useQuery({
    queryKey: ["avatars"],
    queryFn: async () => {
      const { data, error } = await supabaseClient.storage
        .from("avatars")
        .list();

      if (error) throw new Error(handleAuthError(error));

      return data;
    },
  });

  return {
    login,
    logout,
    isPendingLogin,
    isPendingLogout,
    registerUser,
    isPendingRegisterUser,
    uploadAvatar,
    isPendingUploadAvatar,
    editAvatar,
    isPendingEditAvatar,
    avatars,
  };
}
