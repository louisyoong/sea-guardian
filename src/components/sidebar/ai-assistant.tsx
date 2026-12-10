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
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { SidebarGroupLabel } from "../ui/sidebar";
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
}

export default function AiAssistant({ onPolygonCreated }: AiAssistantProps) {
  const [conversation, setConversation] = React.useState<Conversation[]>([]);
  const [isPending, startTransition] = React.useTransition();
  const { toast } = useToast();

  // Refs for measuring and scrolling
  const contentRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const scrollViewportRef = React.useRef<HTMLDivElement>(null);

  // Toggle scroll only when content taller than 300px
  const [isScrollable, setIsScrollable] = React.useState(false);

  // Observe content height changes
  React.useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      setIsScrollable(el.scrollHeight > 300);
    });

    ro.observe(el);
    // Initial check
    setIsScrollable(el.scrollHeight > 300);

    return () => {
      ro.disconnect();
    };
  }, []);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { question: "" },
  });

  const scrollToBottom = React.useCallback(() => {
    if (!isScrollable) return; // only scroll when scrollable
    const vp = scrollViewportRef.current;
    if (!vp) return;

    requestAnimationFrame(() => {
      vp.scrollTop = vp.scrollHeight;
      setTimeout(() => {
        vp.scrollTop = vp.scrollHeight;
      }, 50);
    });
  }, [isScrollable]);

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

  // Chat content (shared between ScrollArea and non-scroll)
  const ChatContent = (
    <div ref={contentRef} className="space-y-4 p-2 pb-14">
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
    <div className="flex h-full min-h-0 flex-col p-2">
      <SidebarGroupLabel className="flex items-center gap-2">
        <Sparkles className="text-accent" />
        AI Assistant
      </SidebarGroupLabel>

      {/* parent must allow the scroll child to shrink */}
      <div className="flex-1 max-h-[230px] overflow-y-auto">
        {isScrollable ? (
          <ScrollArea className="h-full" viewportRef={scrollViewportRef}>
            {ChatContent}
          </ScrollArea>
        ) : (
          ChatContent
        )}
      </div>

      <div className="mt-auto px-2 pb-2">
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
    </div>
  );
}
