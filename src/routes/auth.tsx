import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/auth-page';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/auth')({head:()=>pageHead('Entrar'),component:AuthPage});
