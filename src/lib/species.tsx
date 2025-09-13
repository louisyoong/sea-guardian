import type { SVGProps } from 'react';
import type { Species } from '@/lib/types';

const WhaleIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M21.999 10.999C21.999 7.999 20.499 6.009 17.5 5.509C17.5 4.509 17.159 3.419 16.239 2.5C14.999 1.269 12.999 1.439 12.999 2.999C12.999 4.999 11.499 5.999 9.499 5.999C9.499 4.999 7.999 2.999 5.499 2.999C2.999 2.999 1.579 4.229 1.099 6.259C-0.001 10.599 3.999 13.999 3.999 16.499C3.999 18.999 -0.001 20.999 4.999 20.999C7.499 20.999 9.499 18.999 9.499 16.499C9.499 13.999 12.499 10.499 16.999 10.499C17.999 10.499 18.669 10.739 19.169 11.089C19.999 11.669 20.249 12.499 18.999 12.499C17.749 12.499 16.999 13.249 16.999 14.499C16.999 15.659 17.809 16.299 18.679 15.939C20.499 15.159 21.999 13.999 21.999 10.999Z" />
  </svg>
);

const TurtleIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M20,8.18V3h-5.18L12,0.82L9.18,3H4v5.18L1.82,10L4,14.82V20h5.18L12,22.18L14.82,20H20v-5.18L22.18,10L20,8.18z M15,15H9v-2h6V15z M16,10H8V8h8V10z" />
  </svg>
);

const DolphinIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M12,20c-4.41,0-8-3.59-8-8s3.59-8,8-8s8,3.59,8,8S16.41,20,12,20z M12.5,12.25c-1,0-2-0.5-2-1.5c0-1.67,1.83-3.33,3.5-4.25C13.5,6.5,13,7.5,13,8.5c0,1-0.5,2-1.5,2H11v2h1.5V12.25z M10,14c-1.67,0-3.33-1.83-4.25-3.5C5.5,11,6.5,11.5,7.5,11.5c1,0,2,0.5,2,1.5v1H10z" />
  </svg>
);

export const speciesInfo: Record<Species, { name: string; icon: React.FC<SVGProps<SVGSVGElement>>, color: string }> = {
  whales: { name: 'Whales', icon: WhaleIcon, color: 'hsl(210 89% 64%)' },
  turtles: { name: 'Sea Turtles', icon: TurtleIcon, color: 'hsl(140 60% 48%)' },
  dolphins: { name: 'Dolphins', icon: DolphinIcon, color: 'hsl(300 89% 64%)' },
};
