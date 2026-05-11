import { useGetNotes } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Terminal, Bot } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function NoteGrid({ notes }: { notes: ReturnType<typeof useGetNotes>["data"] }) {
  if (!notes) return null;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {notes.map((note) => {
        const plainText = note.content.replace(/[#*`_>~]/g, "").replace(/\[.*?\]\(.*?\)/g, "").replace(/\n+/g, " ").trim();
        const teaser = plainText.substring(0, 130) + "...";
        return (
          <Link key={note.id} href={`/notes/${note.id}`} data-testid={`link-note-${note.id}`}>
            <Card className="hover-elevate cursor-pointer h-full transition-all duration-200 border-muted/40 hover:border-primary/50 hover:bg-muted/10 group flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="font-mono bg-background text-xs text-muted-foreground">
                    Lecture {note.lectureNumber}
                  </Badge>
                </div>
                <CardTitle className="group-hover:text-primary transition-colors text-lg leading-snug">
                  {note.topic}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow pt-0">
                <CardDescription className="line-clamp-3 text-sm leading-relaxed">
                  {teaser}
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Skeleton key={i} className="h-40 w-full" />
      ))}
    </div>
  );
}

export default function Notes() {
  const { data: notes, isLoading, error } = useGetNotes();

  const cs50pNotes = notes?.filter((n) => n.course === "cs50p") ?? [];
  const cs50aiNotes = notes?.filter((n) => n.course === "cs50ai") ?? [];

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-destructive/10 text-destructive border-l-4 border-destructive p-4 rounded" data-testid="error-message">
          Failed to load notes. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-14 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border pb-6">
        <div className="p-3 bg-primary/10 rounded-xl text-primary">
          <BookOpen className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Notes</h1>
          <p className="text-muted-foreground mt-1">Lecture notes for CS50 Python and CS50 AI</p>
        </div>
      </div>

      {/* CS50 Python Notes */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Terminal className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">CS50 Python</h2>
          {!isLoading && (
            <span className="text-sm text-muted-foreground font-mono">{cs50pNotes.length} lectures</span>
          )}
        </div>
        {isLoading ? <LoadingGrid /> : <NoteGrid notes={cs50pNotes} />}
      </section>

      {/* CS50 AI Notes */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Bot className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">CS50 AI</h2>
          {!isLoading && (
            <span className="text-sm text-muted-foreground font-mono">{cs50aiNotes.length} lectures</span>
          )}
        </div>
        {isLoading ? <LoadingGrid /> : <NoteGrid notes={cs50aiNotes} />}
      </section>
    </div>
  );
}
