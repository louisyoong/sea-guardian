'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Github, Menu } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-14 w-full items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm lg:h-16 lg:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="group-data-[sidebar-hidden=false]/sidebar-wrapper:hidden">
          <Menu />
        </SidebarTrigger>
        <h1 className="text-lg font-semibold">
          Protected Species Observer Map
        </h1>
      </div>
       <Button variant="ghost" size="icon" asChild>
          <a href="https://github.com/firebase/genkit-plugins/tree/main/apps/sea-guardian-next" target="_blank" rel="noopener noreferrer">
            <Github />
            <span className="sr-only">GitHub</span>
          </a>
        </Button>
    </header>
  );
}
