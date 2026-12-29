"use client"

import Link from 'next/link';
import { buttonVariants } from '../ui/button';
import { ThemeToggle } from './theme-toggle'
import { useConvexAuth } from 'convex/react';
import { Button } from '@base-ui/react/button';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner'
import { useRouter } from 'next/navigation';
import SearchInput from './SearchInput';

export function Navbar() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const router = useRouter();
  return (
    <nav className="w-full py-5 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <Link href='/'>
          <h1 className="text-3xl font-bold">
            Next<span className="text-violet-600">Pro</span>
          </h1>
        </Link>

        <div className="flex items-cents gap-2">
          <Link className={buttonVariants({ variant: 'ghost'})} href='/'>
            <h1>Home</h1>
          </Link>
          <Link className={buttonVariants({ variant: 'ghost'})} href='/blog'>
            <h1>Blog</h1>
          </Link>
          <Link className={buttonVariants({ variant: 'ghost'})} href='/create'>
            <h1>Create</h1>
          </Link>
        </div>
      </div>

      <div className='flex items-center gap-2'>
        <div className='hidden md:block mr-2'>
          <SearchInput />
        </div>
        {isLoading ? null : isAuthenticated ? (
          <Button onClick={() => authClient.signOut({
            fetchOptions: {
              onSuccess: (() => {
               toast.success("Logged out successfully");
               router.push('/');
              }),
              onError: ((error) => {
                toast.error(error.error.message);
              })
            }
          })}
          className={buttonVariants()}>
            Logout
          </Button> 
        ): (
          <>
            <Link className={buttonVariants()} href='/auth/sign-up'>
              Sign Up
            </Link>
            <Link className={buttonVariants({ variant: 'secondary'})}href='/auth/log-in'>
              Log In
            </Link>
          </>
        )}
        <ThemeToggle />
      </div>
    </nav>
  );
}