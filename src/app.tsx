import { RouterProvider } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/modules/auth/auth-context";
import { BusinessAuthProvider } from "@/modules/auth/business-auth-context";
import { UserAuthProvider } from "@/modules/auth/user-auth-context";
import { router } from "@/routes";

export default function App() {
  return (
    <AuthProvider>
      <BusinessAuthProvider>
        <UserAuthProvider>
          <RouterProvider router={router} />
          <Toaster />
        </UserAuthProvider>
      </BusinessAuthProvider>
    </AuthProvider>
  );
}
