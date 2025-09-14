"use client";

import { askAI } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot, Loader2, Send, Sparkles, User } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { SidebarGroup, SidebarGroupLabel } from "../ui/sidebar";

const FormSchema = z.object({
  question: z.string().min(10, "Question must be at least 10 characters."),
});

type Conversation = {
  user: string;
  ai: string;
};

export default function AiAssistant() {
  const [conversation, setConversation] = React.useState<Conversation[]>([]);
  const [isPending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { question: "" },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append("question", data.question);
      const result = await askAI(null, formData);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "AI Assistant Error",
          description: result.error,
        });
      } else if (result.answer && result.question) {
        setConversation((prev) => [
          ...prev,
          { user: result.question as string, ai: result.answer as string },
        ]);
        form.reset();
      }
    });
  };

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [conversation]);

  return (
    <div className="flex h-full flex-col p-2 mb-14">
      <SidebarGroupLabel className="flex items-center gap-2">
        <Sparkles className="text-accent" />
        AI Assistant
      </SidebarGroupLabel>
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="space-y-2 p-2">
            {conversation.length === 0 && (
              <Card className="border-accent bg-accent/20">
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    Ask me anything!
                  </CardTitle>
                  <CardDescription className="text-xs">
                    e.g., "Where are most dolphin lat lon?"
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
                  <p className="rounded-lg bg-secondary p-3 text-sm">
                    {entry.user}
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Avatar className="h-8 w-8 border border-accent">
                    <AvatarFallback className="bg-accent/20 text-accent">
                      <Bot size={16} />
                    </AvatarFallback>
                  </Avatar>
                  <p className="rounded-lg bg-secondary p-3 text-sm">
                    {entry.ai}
                  </p>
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
                <p className="rounded-lg bg-secondary p-3 text-sm">
                  Thinking...
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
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
                      placeholder="Ask about the map data..."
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
