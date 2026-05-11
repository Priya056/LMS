import { useGetNotes } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Notes() {
  const { data: notes, isLoading, error } = useGetNotes();

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 space-y-8 animate-in fade-in duration-500">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !notes) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-destructive/10 text-destructive border-l-4 border-destructive p-4 rounded" data-testid="error-message">
          Failed to load Python notes. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8 animate-in fade-in duration-500">
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-border pb-6">
          <div className="p-3 bg-primary/10 rounded-xl text-primary">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Python Notes</h1>
            <p className="text-muted-foreground mt-1">CS50P Lecture summaries and reference materials</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {notes.map((note) => {
            // Strip markdown chars (simplified) for teaser
            const plainText = note.content.replace(/[#*`_>]/g, "").replace(/\[.*?\]\(.*?\)/g, "");
            const teaser = plainText.substring(0, 120) + "...";
            
            return (
              <Link key={note.id} href={`/notes/${note.id}`} data-testid={`link-note-${note.id}`}>
                <Card className="hover-elevate cursor-pointer h-full transition-all duration-300 border-muted/40 hover:border-primary/50 hover:bg-muted/10 group flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="outline" className="font-mono bg-background text-xs">
                        Lecture {note.lectureNumber}
                      </Badge>
                    </div>
                    <CardTitle className="group-hover:text-primary transition-colors text-xl leading-tight">
                      {note.topic}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <CardDescription className="line-clamp-3 text-sm leading-relaxed">
                      {teaser}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
          {notes.length === 0 && (
            <div className="text-muted-foreground italic col-span-full py-12 text-center border border-dashed border-muted-foreground/30 rounded-lg">
              No lecture notes available at the moment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
