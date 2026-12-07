"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/auth/Field";
import { profileSchema, type ProfileInput } from "@/validators/auth";

export function ProfileForm() {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      currentPassword: "",
      newEmail: "",
      confirmEmail: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ProfileInput) {
    setServerError("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setServerError(data.error ?? "No se pudo actualizar");
      return;
    }

    toast.success(
      data.emailChanged
        ? "Datos actualizados. Confirma tu nuevo correo e inicia sesión."
        : "Contraseña actualizada. Inicia sesión de nuevo."
    );
    await signOut({ callbackUrl: "/login?cambio=1" });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-sm text-muted-foreground">
        Deja en blanco lo que no quieras cambiar. Al guardar se cerrará tu sesión.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nuevo correo" error={errors.newEmail?.message}>
          <Input type="email" autoComplete="off" {...register("newEmail")} />
        </Field>
        <Field label="Confirmar nuevo correo" error={errors.confirmEmail?.message}>
          <Input type="email" autoComplete="off" {...register("confirmEmail")} />
        </Field>
        <Field label="Nueva contraseña" error={errors.newPassword?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            {...register("newPassword")}
          />
        </Field>
        <Field
          label="Confirmar nueva contraseña"
          error={errors.confirmPassword?.message}
        >
          <Input
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
        </Field>
      </div>

      <Field
        label="Contraseña actual"
        error={errors.currentPassword?.message}
        hint="Por seguridad, confirma que eres tú."
      >
        <Input
          type="password"
          autoComplete="current-password"
          {...register("currentPassword")}
        />
      </Field>

      {serverError && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Guardando..." : "Guardar cambios"}
      </Button>
    </form>
  );
}