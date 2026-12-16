import { createFileRoute } from '@tanstack/react-router';
import { Landing } from '@/components/landing';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/')({head:()=>pageHead('Seu conhecimento, novas possibilidades'),component:Landing});
