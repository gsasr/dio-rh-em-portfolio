import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/dashboard';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/dashboard')({head:()=>pageHead('Visão geral'),component:Dashboard});
