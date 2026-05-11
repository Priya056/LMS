import { useGetNote, useGetNotes } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function NotePage() {
  const params = useParams();
  const id = Number(params.id);
  
  const { data: note, isLoading, error } = useGetNote(id);
  const { data: allNotes } = useGetNotes();

  // Find prev/next notes
  let prevNote = null;
  let nextNote = null;
  
  if (allNotes && note) {
    const currentIndex = allNotes.findIndex(n => n.id === note.id);
    if (currentIndex > 0) prevNote = allNotes[currentIndex - 1];
    if (currentIndex < allNotes.length - 1) nextNote = allNotes[currentIndex + 1];
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 max-w-4xl space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-24" />
        <div className="space-y-6 mt-8">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-12 w-3/4" />
          <div className="space-y-4 pt-8">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-32 w-full mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/notes" data-testid="link-back-notes">
            <Button variant="ghost" className="gap-2 -ml-4">
              <ArrowLeft className="w-4 h-4" />
              Back to Notes
            </Button>
          </Link>
        </div>
        <div className="bg-destructive/10 text-destructive border-l-4 border-destructive p-4 rounded" data-testid="error-message">
          Failed to load the note. It might not exist or there was a network error.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl animate-in fade-in duration-500 pb-24">
      <div className="mb-8">
        <Link href="/notes" data-testid="link-back-notes">
          <Button variant="ghost" className="gap-2 -ml-4 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Back to Notes
          </Button>
        </Link>
      </div>

      <article className="prose prose-invert prose-emerald max-w-none">
        <div className="mb-10 pb-8 border-b border-border/50">
          <div className="flex items-center gap-3 mb-4">
            <Badge variant="outline" className="font-mono text-primary border-primary/30 bg-primary/5 px-2.5 py-1">
              Lecture {note.lectureNumber}
            </Badge>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <BookOpen className="w-3.5 h-3.5" />
              <span>CS50 Python</span>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-0 text-foreground">
            {note.topic}
          </h1>
        </div>

        <div className="markdown-content">
          <ReactMarkdown
            components={{
              h1: ({children}) => <h1 className="text-3xl font-bold mt-10 mb-4 text-primary">{children}</h1>,
              h2: ({children}) => <h2 className="text-2xl font-bold mt-8 mb-4 text-primary/90 border-b border-border/50 pb-2">{children}</h2>,
              h3: ({children}) => <h3 className="text-xl font-bold mt-6 mb-3 text-primary/80">{children}</h3>,
              p: ({children}) => <div className="leading-relaxed mb-4 text-muted-foreground">{children}</div>,
              ul: ({children}) => <ul className="list-disc pl-6 mb-4 space-y-1 text-muted-foreground">{children}</ul>,
              ol: ({children}) => <ol className="list-decimal pl-6 mb-4 space-y-1 text-muted-foreground">{children}</ol>,
              li: ({children}) => <li className="pl-1">{children}</li>,
              a: ({href, children}) => <a href={href} className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors">{children}</a>,
              blockquote: ({children}) => (
                <blockquote className="border-l-4 border-primary/50 pl-4 py-1 my-6 bg-muted/30 italic text-muted-foreground rounded-r-lg">{children}</blockquote>
              ),
              pre: ({children}) => (
                <div className="my-6 rounded-lg overflow-hidden border border-border/50 bg-[#1e1e1e]">
                  <div className="flex items-center px-4 py-2 bg-muted/40 border-b border-border/50">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                    </div>
                  </div>
                  <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-gray-300">{children}</pre>
                </div>
              ),
              code: ({children, className}) => {
                const isBlock = className?.includes("language-");
                return isBlock ? (
                  <code className="font-mono text-sm">{children}</code>
                ) : (
                  <code className="bg-muted px-1.5 py-0.5 rounded-md font-mono text-sm text-primary/90">{children}</code>
                );
              }
            }}
          >
            {note.content}
          </ReactMarkdown>
        </div>
      </article>

      {/* Navigation Footer */}
      {(prevNote || nextNote) && (
        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          {prevNote ? (
            <Link href={`/notes/${prevNote.id}`} className="w-full sm:w-auto" data-testid="link-prev-note">
              <Button variant="outline" className="w-full sm:w-auto justify-start h-auto py-3 px-4 group hover:border-primary/50">
                <ChevronLeft className="w-5 h-5 mr-2 text-muted-foreground group-hover:text-primary transition-colors" />
                <div className="text-left flex flex-col items-start">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Previous</span>
                  <span className="font-medium truncate max-w-[200px]">{prevNote.topic}</span>
                </div>
              </Button>
            </Link>
          ) : <div className="w-full sm:w-auto" />}

          {nextNote ? (
            <Link href={`/notes/${nextNote.id}`} className="w-full sm:w-auto" data-testid="link-next-note">
              <Button variant="outline" className="w-full sm:w-auto justify-end h-auto py-3 px-4 group hover:border-primary/50">
                <div className="text-right flex flex-col items-end">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Next</span>
                  <span className="font-medium truncate max-w-[200px]">{nextNote.topic}</span>
                </div>
                <ChevronRight className="w-5 h-5 ml-2 text-muted-foreground group-hover:text-primary transition-colors" />
              </Button>
            </Link>
          ) : <div className="w-full sm:w-auto" />}
        </div>
      )}
    </div>
  );
}
