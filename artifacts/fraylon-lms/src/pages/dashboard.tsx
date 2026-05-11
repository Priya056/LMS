import { useGetDashboard, useGetMe, getGetDashboardQueryKey, getGetMeQueryKey } from "@workspace/api-client-react";
import { Redirect } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, Code2, Target, Trophy, Clock } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useGetMe({
    query: { retry: false, queryKey: getGetMeQueryKey() }
  });

  const { data: dashboard, isLoading: dashboardLoading } = useGetDashboard({
    query: { enabled: !!user, queryKey: getGetDashboardQueryKey() }
  });

  if (userLoading) {
    return <div className="container mx-auto py-8"><Skeleton className="h-12 w-64 mb-8" /></div>;
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (dashboardLoading || !dashboard) {
    return (
      <div className="container mx-auto py-8 space-y-8 max-w-6xl">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-[400px] w-full mt-8" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8 max-w-6xl animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Student Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
            <div className="p-3 bg-primary/10 rounded-full text-primary mb-2">
              <Target className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Submissions</p>
            <p className="text-3xl font-bold" data-testid="stat-total">{dashboard.stats.total}</p>
          </CardContent>
        </Card>
        
        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
            <div className="p-3 bg-green-500/10 rounded-full text-green-500 mb-2">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Passed</p>
            <p className="text-3xl font-bold text-green-500" data-testid="stat-passed">{dashboard.stats.passed}</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
            <div className="p-3 bg-blue-500/10 rounded-full text-blue-500 mb-2">
              <Code2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">CS50P Solved</p>
            <p className="text-3xl font-bold text-blue-500" data-testid="stat-cs50p">{dashboard.stats.cs50pPassed}</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-6 flex flex-col justify-center items-center text-center space-y-2">
            <div className="p-3 bg-purple-500/10 rounded-full text-purple-500 mb-2">
              <Trophy className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">CS50AI Solved</p>
            <p className="text-3xl font-bold text-purple-500" data-testid="stat-cs50ai">{dashboard.stats.cs50aiPassed}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-muted-foreground" />
            Submission History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dashboard.submissions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border border-dashed rounded-lg bg-muted/30">
              <p>No submissions yet. Time to solve some problems!</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Problem</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Submitted At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboard.submissions.map((sub) => (
                    <TableRow key={sub.id} data-testid={`row-submission-${sub.id}`}>
                      <TableCell className="font-medium">{sub.problemTitle}</TableCell>
                      <TableCell>
                        <span className="text-xs uppercase tracking-wider font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                          {sub.problemCourse || "-"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {sub.passed ? (
                          <div className="flex items-center gap-1.5 text-primary text-sm font-medium bg-primary/10 w-fit px-2 py-1 rounded">
                            <CheckCircle2 className="w-4 h-4" />
                            Passed
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-destructive text-sm font-medium bg-destructive/10 w-fit px-2 py-1 rounded">
                            <XCircle className="w-4 h-4" />
                            Failed
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">
                        {format(new Date(sub.submittedAt), "MMM d, yyyy HH:mm")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}