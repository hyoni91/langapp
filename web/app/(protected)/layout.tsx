
import LogoutButton from "@/components/logout/LogoutButton";
import { UserProvider } from "@/context/UserContext";
import {getDecodedSessionOrRedirect } from "@/lib/authServer";
import HomeLink from "@/components/ui/HomeLink";


export default async function ProtectedLayout({ children }: { children: React.ReactNode }){
   const decoded = await getDecodedSessionOrRedirect();


    return (
        <UserProvider value={{ uid: decoded.uid, email: decoded.email, name: decoded.name }}>
        <div className="min-h-screen">
            <header className="flex items-center justify-between gap-3 bg-gray-800 px-4 py-2 text-white">
              <HomeLink />
              <LogoutButton />
            </header>

            <main>
            {children}
            </main>
        </div>
        </UserProvider>
    
    )
}
