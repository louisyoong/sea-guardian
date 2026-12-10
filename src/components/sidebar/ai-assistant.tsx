// ai-assistant.tsx
"use client";

import { askAI } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Bot,
  Check,
  Copy,
  Loader2,
  Send,
  Sparkles,
  User,
  MapPin,
  X,
  Trash2,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React from "react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { cn } from "@/lib/utils";
import type { AIResponse, UserPolygon } from "@/lib/types";
import { formatCoordinate, polygonCenter } from "@/lib/polygon-utils";

const EXAMPLE_PROMPTS = [
  { label: "Mark an area", prompt: "Show me lat lon 26.185, 127.6" },
  { label: "Conservation zone", prompt: "Create a conservation zone at 26.3, 127.8" },
  { label: "Whale sightings", prompt: "Where have whales been sighted recently?" },
];

const FormSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters."),
});

type Conversation = {
  user: string;
  ai: string;
  polygonData?: UserPolygon;
};

const CopyButton = ({ text }: { text: string }) => {
  const [isCopied, setIsCopied] = React.useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      toast({ title: "Copied to clipboard" });
    });
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="absolute right-1 top-1 h-6 w-6 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
      onClick={handleCopy}
    >
      {isCopied ? (
        <Check size={14} className="text-emerald-500" />
      ) : (
        <Copy size={14} />
      )}
      <span className="sr-only">Copy</span>
    </Button>
  );
};

interface AiAssistantProps {
  /** Adds the area to the map; may return it with its assigned id/color. */
  onPolygonCreated?: (polygon: UserPolygon) => UserPolygon | void;
  open: boolean;
  onClose: () => void;
}

export default function AiAssistant({
  onPolygonCreated,
  open,
  onClose,
}: AiAssistantProps) {
  const [conversation, setConversation] = React.useState<Conversation[]>([]);
  const [isPending, startTransition] = React.useTransition();
  const { toast } = useToast();

  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { question: "" },
  });

  const scrollToBottom = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    });
  }, []);

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append("question", data.question);
      const result = (await askAI(null, formData)) as AIResponse;

      if (result.error) {
        toast({
          variant: "destructive",
          title: "AI Assistant Error",
          description: result.error,
        });
      } else if (result.answer && result.question) {
        // If polygon data was created, add it to the map (parent assigns its color)
        let polygonData = result.polygonData;
        if (polygonData && onPolygonCreated) {
          polygonData = onPolygonCreated(polygonData) ?? polygonData;
          toast({
            title: "Area added to map",
            description: polygonData.name,
          });
        }

        setConversation((prev) => [
          ...prev,
          {
            user: result.question as string,
            ai: result.answer as string,
            polygonData,
          },
        ]);

        form.reset();
      }
    });
  };

  // Auto-scroll when messages change or while pending
  React.useEffect(() => {
    scrollToBottom();
  }, [conversation, isPending, scrollToBottom]);

  // Focus the input when the panel opens; Escape closes it.
  React.useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => textareaRef.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Chat messages
  const ChatContent = (
    <div className="space-y-4 p-3">
      {conversation.length === 0 && (
        <Card className="border-accent/50 bg-accent/10 shadow-none">
          <CardHeader className="space-y-2 p-3">
            <CardTitle className="text-sm font-medium">
              Ask about marine life, or mark an area
            </CardTitle>
            <CardDescription className="text-xs">
              Include a latitude and longitude (e.g. 26.185, 127.6) to draw a
              5.5&nbsp;km circle on the map. Try one:
            </CardDescription>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    form.setValue("question", ex.prompt, {
                      shouldValidate: true,
                    });
                    textareaRef.current?.focus();
                  }}
                  title={ex.prompt}
                  className="rounded-full border border-accent/40 bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-accent hover:bg-accent/20 disabled:opacity-50"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </CardHeader>
        </Card>
      )}

      {conversation.map((entry, index) => (
        <React.Fragment key={index}>
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                <User size={16} />
              </AvatarFallback>
            </Avatar>
            <p className="rounded-lg bg-secondary p-3 text-sm">{entry.user}</p>
          </div>

          <div className="group relative flex items-start gap-3">
            <Avatar className="h-8 w-8 border border-accent">
              <AvatarFallback className="bg-accent/20 text-accent">
                {entry.polygonData ? <MapPin size={16} /> : <Bot size={16} />}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 rounded-lg bg-secondary p-3 text-sm">
              {entry.polygonData ? (
                <div
                  className="rounded-md border-l-4 bg-background/60 p-2"
                  style={{
                    borderLeftColor:
                      entry.polygonData.color ?? "hsl(var(--accent))",
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <MapPin
                      size={12}
                      style={{ color: entry.polygonData.color }}
                    />
                    Area added to map
                  </div>
                  <div className="mt-1 text-xs">
                    {entry.polygonData.name.replace(/\s[\d.]+°[NS],.*$/, "")}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                    {formatCoordinate(
                      polygonCenter(entry.polygonData.coordinates)
                    )}{" "}
                    · 5.5 km radius
                  </div>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{entry.ai}</p>
              )}
            </div>
            <CopyButton text={entry.ai} />
          </div>
        </React.Fragment>
      ))}

      {isPending && (
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8 border border-accent">
            <AvatarFallback className="bg-accent/20 text-accent">
              <Loader2 size={16} className="animate-spin" />
            </AvatarFallback>
          </Avatar>
          <p className="rounded-lg bg-secondary p-3 text-sm">Thinking...</p>
        </div>
      )}
    </div>
  );

  return (
    <section
      aria-label="AI Assistant"
      aria-hidden={!open}
      className={cn(
        "absolute right-3 top-3 z-20 flex h-[min(560px,calc(100%-6rem))] w-[min(380px,calc(100%-1.5rem))] origin-top-right flex-col overflow-hidden rounded-2xl border bg-background/95 shadow-2xl backdrop-blur-md transition-all duration-200",
        open
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none invisible -translate-y-2 scale-95 opacity-0"
      )}
    >
      <div className="flex items-center gap-2 border-b px-3 py-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-tight">AI Assistant</h2>
          <p className="text-[11px] leading-tight text-muted-foreground">
            Marine life Q&amp;A · area mapping
          </p>
        </div>
        {conversation.length > 0 && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => setConversation([])}
            disabled={isPending}
            title="Clear conversation"
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Clear conversation</span>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground"
          onClick={onClose}
          title="Close (Esc)"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </Button>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        {ChatContent}
      </div>

      <div className="border-t p-3">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="relative">
            <FormField
              control={form.control}
              name="question"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Ask about species, or enter lat, lng…"
                      className="min-h-[60px] resize-none pr-12"
                      {...field}
                      ref={(el) => {
                        field.ref(el);
                        textareaRef.current = el;
                      }}
                      disabled={isPending}
                      onKeyDown={(e) => {
                        // Enter sends, Shift+Enter adds a new line
                        if (
                          e.key === "Enter" &&
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          form.handleSubmit(onSubmit)();
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                  <p className="px-1 text-[10px] text-muted-foreground">
                    Enter to send · Shift+Enter for a new line
                  </p>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-2 top-2 h-8 w-8"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </Form>
      </div>
    </section>
  );
}
