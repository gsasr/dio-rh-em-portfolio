import { createFileRoute } from '@tanstack/react-router';
import { PortfolioPage } from '@/components/portfolio-page';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/portfolio/')({head:()=>pageHead('Meu portfólio'),component:PortfolioPage});
