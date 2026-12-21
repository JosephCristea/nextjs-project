import { Navbar } from '../../components/web/Navbar'
import { ReactNode } from 'react'

export default function SharedLayout({ children }: {children: ReactNode}) {
  //(filename) is a file group, where this folder does not become a route
  //This layout exists in this folder so the navbar doesnt display in /auth
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}