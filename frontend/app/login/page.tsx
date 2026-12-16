"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginData } from "@/lib/schemas/auth";
import { useForm } from "react-hook-form";
import { loginUser } from "@/lib/auth";
import { useState } from "react";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({ resolver: zodResolver(loginSchema) });

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function onSubmit(data: LoginData) {
    setServerError(null);
    setSuccessMessage(null);

    try {
      await loginUser(data);

      setSuccessMessage("Вход успешен");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          setServerError("Неправильный пароль или email");
        } else {
          setServerError("Ошибка сервера, попробуйте позже");
        }
      } else {
        setServerError("Не удалось подключиться к серверу.");
      }
    }
  }

  return (
    <main>
      <h1>Авторизация</h1>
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
          {isSubmitting ? "Вход..." : "Войти"}
        </button>
      </form>
    </main>
  );
}
