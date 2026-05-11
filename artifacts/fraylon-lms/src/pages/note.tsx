import { useGetNote, useGetNotes } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ChevronLeft, ChevronRight, BookOpen, Terminal, Bot } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function NotePage() {
  const params = useParams();
  const id = Number(params.id);

  const { data: note, isLoading, error } = useGetNote(id);
  const { data: allNotes } = useGetNotes();

  // Prev/next within the same course
  const courseNotes = allNotes?.filter((n) => n.course === note?.course) ?? [];
  const currentIndex = courseNotes.findIndex((n) => n.id === note?.id);
  const prevNote = currentIndex > 0 ? courseNotes[currentIndex - 1] : null;
  const nextNote = currentIndex < courseNotes.length - 1 ? courseNotes[currentIndex + 1] : null;

  const courseLabel = note?.course === "cs50ai" ? "CS50 AI" : "CS50 Python";
  const CourseIcon = note?.course === "cs50ai" ? Bot : Terminal;

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 max-w-4xl space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-24" />
        <div className="space-y-6 mt-8">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-12 w-3/4" />
          <div className="space-y-4 pt-8">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-4 w-full" />)}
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

      <article>
        <div className="mb-10 pb-8 border-b border-border/50">
          <div className="flex items-center gap-3 mb-4">
            <Badge variant="outline" className="font-mono text-primary border-primary/30 bg-primary/5 px-2.5 py-1">
              Lecture {note.lectureNumber}
            </Badge>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CourseIcon className="w-3.5 h-3.5" />
              <span>{courseLabel}</span>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
            {note.topic}
          </h1>
        </div>

        <div className="markdown-content space-y-1">
          <ReactMarkdown
            components={{
              h1: ({children}) => <h1 className="text-3xl font-bold mt-10 mb-4 text-primary">{children}</h1>,
              h2: ({children}) => <h2 className="text-2xl font-bold mt-8 mb-3 text-primary/90 border-b border-border/40 pb-2">{children}</h2>,
              h3: ({children}) => <h3 className="text-xl font-semibold mt-6 mb-3 text-primary/80">{children}</h3>,
              h4: ({children}) => <h4 className="text-lg font-semibold mt-4 mb-2 text-foreground/90">{children}</h4>,
              p: ({children}) => <div className="leading-relaxed mb-4 text-muted-foreground">{children}</div>,
              ul: ({children}) => <ul className="list-disc pl-6 mb-4 space-y-1.5 text-muted-foreground">{children}</ul>,
              ol: ({children}) => <ol className="list-decimal pl-6 mb-4 space-y-1.5 text-muted-foreground">{children}</ol>,
              li: ({children}) => <li className="pl-1 leading-relaxed">{children}</li>,
              a: ({href, children}) => <a href={href} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors">{children}</a>,
              blockquote: ({children}) => (
                <blockquote className="border-l-4 border-primary/50 pl-4 py-1 my-6 bg-muted/30 italic text-muted-foreground rounded-r-lg">{children}</blockquote>
              ),
              pre: ({children}) => (
                <div className="my-6 rounded-lg overflow-hidden border border-border/50">
                  <div className="flex items-center px-4 py-2 bg-muted/60 border-b border-border/50">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
                    </div>
                    <span className="ml-3 text-xs font-mono text-muted-foreground">python</span>
                  </div>
                  <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-gray-300 bg-[#1a1a2e]">{children}</pre>
                </div>
              ),
              code: ({children, className}) => {
                const isBlock = className?.includes("language-");
                return isBlock
                  ? <code className="font-mono text-sm">{children}</code>
                  : <code className="bg-muted/70 border border-border/30 px-1.5 py-0.5 rounded text-sm font-mono text-primary/90">{children}</code>;
              },
              strong: ({children}) => <strong className="font-semibold text-foreground">{children}</strong>,
              em: ({children}) => <em className="italic text-muted-foreground/90">{children}</em>,
              hr: () => <hr className="my-8 border-border/40" />,
            }}
          >
            {note.content}
          </ReactMarkdown>
        </div>
      </article>

      {/* Prev / Next within same course */}
      {(prevNote || nextNote) && (
        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-stretch justify-between gap-4">
          {prevNote ? (
            <Link href={`/notes/${prevNote.id}`} className="flex-1" data-testid="link-prev-note">
              <Button variant="outline" className="w-full justify-start h-auto py-3 px-4 group hover:border-primary/50">
                <ChevronLeft className="w-5 h-5 mr-2 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                <div className="text-left">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">Previous</div>
                  <div className="font-medium truncate max-w-[200px]">Lecture {prevNote.lectureNumber}: {prevNote.topic}</div>
                </div>
              </Button>
            </Link>
          ) : <div className="flex-1" />}

          {nextNote ? (
            <Link href={`/notes/${nextNote.id}`} className="flex-1" data-testid="link-next-note">
              <Button variant="outline" className="w-full justify-end h-auto py-3 px-4 group hover:border-primary/50">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">Next</div>
                  <div className="font-medium truncate max-w-[200px]">Lecture {nextNote.lectureNumber}: {nextNote.topic}</div>
                </div>
                <ChevronRight className="w-5 h-5 ml-2 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </Button>
            </Link>
          ) : <div className="flex-1" />}
        </div>
      )}
    </div>
  );
}
