import { createFileRoute } from '@tanstack/react-router';
import { SecurityPage } from '@/components/mentor-security';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/security')({head:()=>pageHead('Privacidade e segurança'),component:SecurityPage});
