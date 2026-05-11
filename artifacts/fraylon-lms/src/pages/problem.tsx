import { useParams } from "wouter";
import { useState, useRef } from "react";
import { useGetProblem, getGetProblemQueryKey, useSubmitCode } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, CheckCircle2, XCircle, ChevronLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";

export default function ProblemPage() {
  const params = useParams();
  const problemId = parseInt(params.id || "0", 10);
  const [code, setCode] = useState("");
  const queryClient = useQueryClient();

  const { data: problem, isLoading, error } = useGetProblem(problemId, {
    query: {
      enabled: !!problemId,
      queryKey: getGetProblemQueryKey(problemId)
    }
  });

  const submitCodeMutation = useSubmitCode();

  const handleSubmit = () => {
    if (!code.trim()) return;
    
    submitCodeMutation.mutate({
      id: problemId,
      data: { code }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 max-w-5xl">
        <Skeleton className="h-8 w-1/3 mb-4" />
        <Skeleton className="h-24 w-full mb-8" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="container mx-auto py-8 max-w-5xl">
        <div className="bg-destructive/10 text-destructive p-4 rounded border border-destructive" data-testid="error-message">
          Problem not found.
        </div>
        <div className="mt-4">
          <Link href="/" className="text-primary hover:underline">Return home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 max-w-5xl animate-in fade-in duration-500">
      <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ChevronLeft className="w-4 h-4 mr-1" />
        Back to problems
      </Link>
      
      <div className="grid lg:grid-cols-[1fr_1.5fr] gap-8">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded">
                {problem.course}
              </span>
              <span className="text-xs font-mono text-muted-foreground border border-border px-2 py-1 rounded">
                {problem.check50Slug}
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-4">{problem.title}</h1>
            <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {problem.description}
            </div>
          </div>
        </div>

        <div className="space-y-4 flex flex-col h-[calc(100vh-12rem)]">
          <div className="flex-grow rounded-lg border border-border bg-[#0d1117] overflow-hidden flex flex-col focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-black/20">
              <span className="text-xs font-mono text-muted-foreground">solution.py</span>
              <Button 
                size="sm" 
                onClick={handleSubmit} 
                disabled={submitCodeMutation.isPending || !code.trim()}
                data-testid="button-run-tests"
                className="h-7 text-xs gap-1.5 bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 shadow-none transition-colors"
              >
                {submitCodeMutation.isPending ? (
                  <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
                Run Tests
              </Button>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full flex-grow p-4 bg-transparent text-gray-300 font-mono text-sm resize-none focus:outline-none leading-relaxed"
              spellCheck={false}
              placeholder="# Write your Python code here..."
              data-testid="input-code"
            />
          </div>

          {submitCodeMutation.data && (
            <div className="rounded-lg border border-border bg-black/40 overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-card/50">
                {submitCodeMutation.data.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-primary" data-testid="status-passed" />
                ) : (
                  <XCircle className="w-5 h-5 text-destructive" data-testid="status-failed" />
                )}
                <span className="font-medium text-sm">
                  {submitCodeMutation.data.passed ? "All tests passed" : "Tests failed"}
                </span>
              </div>
              <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-gray-300 whitespace-pre-wrap max-h-[300px] overflow-y-auto" data-testid="output-tests">
                {submitCodeMutation.data.output || "No output"}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}