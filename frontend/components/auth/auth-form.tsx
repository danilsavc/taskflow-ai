"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type LoginData, loginSchema, registerSchema } from "@/lib/schemas/auth";
import { loginUser, registerUser } from "@/lib/auth";
import { ApiError } from "@/lib/api";

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const schema = mode === "login" ? loginSchema : registerSchema;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({
    resolver: zodResolver(schema),
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const router = useRouter();

  async function onSubmit(data: LoginData) {
    setServerError(null);
    setSuccessMessage(null);

    try {
      if (mode === "login") {
        await loginUser(data);
        router.push("/dashboard");
      } else {
        await registerUser(data);
        setSuccessMessage("Аккаунт успешно создан");
      }
    } catch (error) {
      console.error("Auth error:", error);
      if (error instanceof ApiError) {
        if (mode === "login" && error.status === 401) {
          setServerError("Неправильный пароль или email");
        } else if (mode === "register" && error.status === 409) {
          setServerError("Этот email уже зарегистрирован");
        } else {
          setServerError("Ошибка сервера, попробуйте позже");
        }
      } else {
        setServerError("Не удалось подключиться к серверу");
      }
    }
  }

  return (
    <main>
      <h1>{mode === "login" ? "Авторизация" : "Создать аккаунт"}</h1>

      {serverError && <p>{serverError}</p>}
      {successMessage && <p>{successMessage}</p>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" {...register("email")} />
          {errors.email && <p>{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input type="password" id="password" {...register("password")} />
          {errors.password && <p>{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Загрузка..."
            : mode === "login"
              ? "Войти"
              : "Зарегистрироваться"}
        </button>
      </form>
    </main>
  );
}
