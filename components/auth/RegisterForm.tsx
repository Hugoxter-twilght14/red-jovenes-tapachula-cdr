"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/auth/Field";
import { registerSchema, type RegisterInput } from "@/validators/auth";

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState<{ email: string; mailError: boolean } | null>(
    null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterInput) {
    setServerError("");
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, callbackUrl }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setServerError(data.error ?? "No se pudo crear la cuenta");
      return;
    }
    setDone({ email: values.email, mailError: !!data.mailError });
  }

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <MailCheck className="mx-auto h-12 w-12 text-purple-600" />
        <h2 className="text-xl font-semibold">Revisa tu correo</h2>
        <p className="text-sm text-muted-foreground">
          {done.mailError
            ? "Tu cuenta se creó, pero no pudimos enviar el correo. Inicia sesión y te ofreceremos reenviarlo."
            : `Enviamos un enlace de confirmación a ${done.email}. Es válido por 1 hora.`}
        </p>
        <Button asChild className="w-full">
          <Link
            href={`/login${
              callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
            }`}
          >
            Ir a iniciar sesión
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Nombre completo" error={errors.fullName?.message}>
        <Input autoComplete="name" {...register("fullName")} />
      </Field>
      <Field label="Número de teléfono" error={errors.phone?.message}>
        <Input type="tel" autoComplete="tel" {...register("phone")} />
      </Field>
      <Field label="Correo electrónico" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field
        label="Contraseña"
        error={errors.password?.message}
        hint="Mínimo 8 caracteres, con letras y números"
      >
        <Input type="password" autoComplete="new-password" {...register("password")} />
      </Field>
      <Field label="Confirmar contraseña" error={errors.confirmPassword?.message}>
        <Input
          type="password"
          autoComplete="new-password"
          {...register("confirmPassword")}
        />
      </Field>

      {serverError && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link
          href={`/login${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-medium text-purple-600 hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}