import { Link, useLocation } from "wouter";
import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut, LayoutDashboard, User } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export function Navbar() {
  const { data: user, isLoading } = useGetMe({
    query: {
      retry: false
    }
  });
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/");
      }
    });
  };

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold text-lg" data-testid="link-home">
            <BookOpen className="w-6 h-6" />
            Fraylon Academy
          </Link>
          <Link href="/notes" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1" data-testid="link-notes">
            <BookOpen className="w-4 h-4" />
            Python Notes
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {!isLoading && (
            user ? (
              <>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mr-4">
                  <User className="w-4 h-4" />
                  <span data-testid="text-username">{user.name}</span>
                </div>
                <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1" data-testid="link-dashboard">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} disabled={logoutMutation.isPending} data-testid="button-logout" className="gap-2">
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-login">
                  Login
                </Link>
                <Link href="/register" data-testid="link-register">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}