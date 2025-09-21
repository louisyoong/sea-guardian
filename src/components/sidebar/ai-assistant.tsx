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
  onPolygonCreated?: (polygon: UserPolygon) => void;
}

export default function AiAssistant({ onPolygonCreated }: AiAssistantProps) {
  const [conversation, setConversation] = React.useState<Conversation[]>([]);
  const [isPending, startTransition] = React.useTransition();
  const { toast } = useToast();

  // Refs for measuring and scrolling
  const contentRef = React.useRef<HTMLDivElement>(null);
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
        const newEntry: Conversation = {
          user: result.question as string,
          ai: result.answer as string,
          polygonData: result.polygonData,
        };

        setConversation((prev) => [...prev, newEntry]);

        // If polygon data was created, notify parent component
        if (result.polygonData && onPolygonCreated) {
          onPolygonCreated(result.polygonData);
          toast({
            title: "Circular Area Created",
            description: `Added "${result.polygonData.name}" to the map`,
          });
        }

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
        <Card className="border-accent bg-accent/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Ask me anything!
            </CardTitle>
            <CardDescription className="text-xs space-y-1">
              <div>
                📍 <strong>Show coordinates:</strong> "Show me lat lon 26.185,
                127.6"
              </div>
            </CardDescription>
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
              <p>{entry.ai}</p>
              {entry.polygonData && (
                <div className="mt-2 p-2 bg-accent/10 rounded border-l-2 border-accent">
                  <div className="flex items-center gap-1 text-xs text-accent font-medium">
                    <MapPin size={12} />
                    {entry.polygonData.name}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {entry.polygonData.message}
                  </div>
                </div>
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
      <div className="flex-1 max-h-[230px] overflow-scroll">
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
                      placeholder="Ask about species..."
                      className="min-h-[60px] resize-none pr-12"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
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
