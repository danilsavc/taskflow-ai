"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterData } from "@/lib/schemas/auth";
import { useForm } from "react-hook-form";
import { registerUser } from "@/lib/auth";
import { useState } from "react";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function onSubmit(data: RegisterData) {
    setServerError(null);
    setSuccessMessage(null);

    try {
      await registerUser(data);

      setSuccessMessage("Аккаунт успешно создан!");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setServerError("Этот email уже зарегистрирован.");
        } else {
          setServerError("Ошибка сервера. Попробуйте позже.");
        }
      } else {
        setServerError("Не удалось подключиться к серверу.");
      }
    }
  }

  return (
    <main>
      <h1>Создать аккаунт</h1>
      {serverError && <p>{serverError}</p>}
      {successMessage && <p>{successMessage}</p>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" {...register("email")} />
          {errors.email && <p>{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password">Пароль</label>
          <input type="password" id="password" {...register("password")} />
          {errors.password && <p>{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Регистрация..." : "Зарегистрироваться"}
        </button>
      </form>
    </main>
  );
}
