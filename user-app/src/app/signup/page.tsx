"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { useSession } from "next-auth/react";

const signupSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["OWNER", "DRIVER", "CUSTOMER"]),
});
type SignupForm = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [status, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
  });

  async function onSubmit(data: SignupForm) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Registration failed");
      }
      router.replace("/login");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <Card className="w-full max-w-md p-8 flex flex-col gap-6 shadow-lg">
        <h1 className="text-2xl font-bold text-center">Create your account</h1>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="name">Name</label>
            <input id="name" type="text" autoComplete="name" {...register("name")}
              className="input w-full" disabled={loading} />
            {errors.name && <span className="text-xs text-red-600">{errors.name.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" {...register("email")}
              className="input w-full" disabled={loading} />
            {errors.email && <span className="text-xs text-red-600">{errors.email.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" {...register("password")}
              className="input w-full" disabled={loading} />
            {errors.password && <span className="text-xs text-red-600">{errors.password.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="role">Role</label>
            <select id="role" {...register("role")}
              className="input w-full" disabled={loading}>
              <option value="">Select role</option>
              <option value="OWNER">Owner</option>
              <option value="DRIVER">Driver</option>
              <option value="CUSTOMER">Customer</option>
            </select>
            {errors.role && <span className="text-xs text-red-600">{errors.role.message}</span>}
          </div>
          {error && <ErrorBanner message={error} />}
          <Button type="submit" variant="primary" className="w-full" disabled={!isValid || loading}>
            {loading ? "Signing up..." : "Sign Up"}
          </Button>
        </form>
        <div className="text-center text-sm text-zinc-600">
          Already have an account? <a href="/login" className="text-blue-600 hover:underline">Sign in</a>
        </div>
      </Card>
    </div>
  );
}
