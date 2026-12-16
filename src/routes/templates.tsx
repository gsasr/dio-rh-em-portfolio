import { createFileRoute } from '@tanstack/react-router';
import { Templates } from '@/components/library';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/templates')({head:()=>pageHead('Templates'),component:Templates});
