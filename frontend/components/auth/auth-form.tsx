"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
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

  const styles = {
    input:
      "w-full rounded-lg border border-gray-400 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100",
    label: "block text-base font-bold mb-1",
    button:
      "w-full text-center text-white text-base font-bold bg-indigo-700 p-3 rounded-xl hover:bg-indigo-800 active:bg-indigo-900 disabled:opacity-50 transition-colors",
    error: "mt-1 mb-1 text-sm text-red-500",
    success: "mt-2 text-sm text-green-600",
  };

  return (
    <section>
      <div className="flex min-h-screen w-full flex-col bg-white p-6 md:min-h-0 md:max-w-md md:rounded-xl md:shadow-md">
        <div className="text-left mb-6 space-y-1">
          <h1 className="text-2xl text-black font-bold">
            {mode === "login" ? "Sign in" : "Create account"}
          </h1>
          <h2 className="text-base text-gray-600 font-medium">
            {mode === "login"
              ? "Plan the work. Ship it together"
              : "Use your email and choose a password"}
          </h2>
        </div>

        {serverError && <p className={styles.error}>{serverError}</p>}
        {successMessage && <p className={styles.success}>{successMessage}</p>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-black">
          <div>
            <label htmlFor="email" className={styles.label}>
              Email
            </label>
            <input
              type="email"
              id="email"
              placeholder="you@example.com"
              {...register("email")}
              className={styles.input}
            />
            <p className={styles.error}>{errors.email?.message || " "}</p>
          </div>

          <div>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <input
              type="password"
              id="password"
              placeholder="At least 8 characters"
              {...register("password")}
              className={styles.input}
            />
            <p className={styles.error}>{errors.password?.message || " "}</p>
          </div>
          <button type="submit" disabled={isSubmitting} className={styles.button}>
            {isSubmitting
              ? "Загрузка..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <div className="mt-auto text-center text-base text-gray-600 font-medium pt-4 pb-4 md:pb-0">
          {mode === "login" ? (
            <>
              No account yet?
              <Link href="/register" className="text-indigo-700 hover:underline ml-2">
                Create one
              </Link>
            </>
          ) : (
            <>
              Already have an account?
              <Link href="/login" className="text-indigo-700 hover:underline ml-2">
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
