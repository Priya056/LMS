import { useGetProblems } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Terminal, Bot } from "lucide-react";

export default function Home() {
  const { data: problemList, isLoading, error } = useGetProblems();

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 space-y-8 animate-in fade-in duration-500">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !problemList) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-destructive/10 text-destructive border-l-4 border-destructive p-4 rounded" data-testid="error-message">
          Failed to load problems. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-12 animate-in fade-in duration-500">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Terminal className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">CS50 Python</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {problemList.cs50p.map((problem) => (
            <Link key={problem.id} href={`/problem/${problem.id}`} data-testid={`link-problem-${problem.id}`}>
              <Card className="hover-elevate cursor-pointer h-full transition-colors border-muted/40 hover:border-primary/50 group">
                <CardHeader>
                  <CardTitle className="group-hover:text-primary transition-colors">{problem.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="line-clamp-2">
                    {problem.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
          {problemList.cs50p.length === 0 && (
            <div className="text-muted-foreground italic col-span-full">No problems found for this course.</div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Bot className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">CS50 AI</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {problemList.cs50ai.map((problem) => (
            <Link key={problem.id} href={`/problem/${problem.id}`} data-testid={`link-problem-${problem.id}`}>
              <Card className="hover-elevate cursor-pointer h-full transition-colors border-muted/40 hover:border-primary/50 group">
                <CardHeader>
                  <CardTitle className="group-hover:text-primary transition-colors">{problem.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="line-clamp-2">
                    {problem.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
          {problemList.cs50ai.length === 0 && (
            <div className="text-muted-foreground italic col-span-full">No problems found for this course.</div>
          )}
        </div>
      </div>
    </div>
  );
}