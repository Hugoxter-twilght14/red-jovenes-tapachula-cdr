import { z } from "zod";

const password = z
  .string()
  .min(8, "Mínimo 8 caracteres")
  .max(72, "Máximo 72 caracteres")
  .regex(/[A-Za-z]/, "Debe incluir al menos una letra")
  .regex(/\d/, "Debe incluir al menos un número");

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(5, "Escribe tu nombre completo")
      .max(100, "Nombre demasiado largo"),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\s-]{10,16}$/, "Teléfono inválido (mínimo 10 dígitos)"),
    email: z.string().trim().email("Correo inválido"),
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Correo inválido"),
  password: z.string().min(1, "Escribe tu contraseña"),
});

export const profileSchema = z
  .object({
    currentPassword: z.string().min(1, "Escribe tu contraseña actual"),
    newEmail: z.string().trim().email("Correo inválido").or(z.literal("")),
    confirmEmail: z.string().trim(),
    newPassword: password.or(z.literal("")),
    confirmPassword: z.string(),
  })
  .superRefine((d, ctx) => {
    if (!d.newEmail && !d.newPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Cambia al menos el correo o la contraseña",
        path: ["newEmail"],
      });
    }
    if (d.newEmail && d.newEmail.toLowerCase() !== d.confirmEmail.toLowerCase()) {
      ctx.addIssue({
        code: "custom",
        message: "Los correos no coinciden",
        path: ["confirmEmail"],
      });
    }
    if (d.newPassword && d.newPassword !== d.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
      });
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;