"use client"

import { useForm, Controller } from 'react-hook-form'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/app/schemas/auth';
import { FieldGroup, FieldLabel, Field, FieldError } from '@/components/ui/field'; 
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import z from 'zod'
import { useTransition } from 'react';
import { Loader2 } from 'lucide-react';


export default function LoginPage() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const form = useForm({
      resolver: zodResolver(loginSchema),
      defaultValues: {
        email: '',
        password: ''
      },
    });

    function onSubmit(data: z.infer<typeof loginSchema>) {
      startTransition(async () => {
        await authClient.signIn.email({
          email: data.email,
          password: data.password,
          fetchOptions: {
            onSuccess: (() => {
              toast.success("Logged in successfully");
              router.push('/');
            }),
            onError: ((error) => {
              toast.error(error.error.message);
            })
          }
        });
      })
        
    }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Log in</CardTitle>
        <CardDescription>Log in to get started right away</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}> 
          <FieldGroup className="gap-y-4">
            <Controller 
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>Email</FieldLabel>
                  <Input 
                    aria-invalid={fieldState.invalid} 
                    placeholder='John@Does.com' 
                    type="email" 
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
                )}
            />
            <Controller 
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>Password</FieldLabel>
                  <Input 
                    aria-invalid={fieldState.invalid} 
                    placeholder='*****' 
                    type="password" 
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
                )}
            />
            <Button type="submit" disabled={isPending}>{isPending ? (
              <>
                <Loader2 className="size-4 animate-spin"/>
                <span>Loading...</span>
              </>
            ) : (
              <span>Log in</span>
            )}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}