"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/auth/Field";
import { loginSchema, type LoginInput } from "@/validators/auth";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setServerError("");
    setNeedsVerify(false);

    const res = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (res?.error) {
      if ((res as { code?: string }).code === "email_not_verified") {
        setNeedsVerify(true);
        setServerError("Aún no has confirmado tu correo.");
      } else {
        setServerError("Correo o contraseña incorrectos.");
      }
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  async function resend() {
    setResending(true);
    await fetch("/api/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: getValues("email"), callbackUrl }),
    });
    setResending(false);
    toast.success("Si la cuenta existe, te enviamos un nuevo enlace (válido 1 hora).");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Correo electrónico" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Contraseña" error={errors.password?.message}>
        <Input
          type="password"
          autoComplete="current-password"
          {...register("password")}
        />
      </Field>

      {serverError && (
        <div className="space-y-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
          <p>{serverError}</p>
          {needsVerify && (
            <button
              type="button"
              onClick={resend}
              disabled={resending}
              className="font-medium underline"
            >
              {resending ? "Enviando..." : "Reenviar correo de confirmación"}
            </button>
          )}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Entrando..." : "Iniciar sesión"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <Link
          href={`/registro${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-medium text-purple-600 hover:underline"
        >
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}