'use client';

import { useForm, Controller } from 'react-hook-form'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema } from '@/app/schemas/auth';
import { FieldGroup, FieldLabel, Field, FieldError } from '@/components/ui/field'; 
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function SignUpPage() {

  //resolver checks the form against the signUpSchema to ensure that entered input matches schema
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: '',
      name: '',
      password: ''
    },
  });

  function onSubmit() {
    console.log("yo");
  }
  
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
            <Button type="submit">Sign Up</Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}