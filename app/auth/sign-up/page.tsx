'use client';

import { useForm, Controller } from 'react-hook-form'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema } from '@/app/schemas/auth';
import { FieldGroup, FieldLabel, Field, FieldError } from '@/components/ui/field'; 
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation'
import { useTransition } from 'react';
import { Loader2 } from 'lucide-react'
import z from 'zod'

export default function SignUpPage() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter(); 

  //resolver checks the form against the signUpSchema to ensure that entered input matches schema
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: '',
      name: '',
      password: ''
    },
  });

  function onSubmit(data: z.infer<typeof signUpSchema>) {
    startTransition(async () => {
      await authClient.signUp.email({
      email: data.email,
      name: data.name,
      password: data.password,
      fetchOptions: {
        onSuccess: (() => {
          toast.success("Account created successfully");
          router.push('/');
        }),
        onError: ((error) => {
          toast.error(error.error.message);
        })
      }
      });
    })
  }
  
  //form.handleSubmit will only trigger onSubmit once the data is validated, passes schema
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign up</CardTitle>
        <CardDescription>Create an account to get started</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}> 
          <FieldGroup className="gap-y-4">
            <Controller 
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>Full Name</FieldLabel>
                  <Input 
                    aria-invalid={fieldState.invalid} 
                    placeholder='John Doe' 
                    {...field}
                    />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
                )}
            />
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
              <span>Sign up</span>
            )}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}