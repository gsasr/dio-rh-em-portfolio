import { createFileRoute } from '@tanstack/react-router';
import { ProfilePage } from '@/components/profile-skills';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/profile')({head:()=>pageHead('Perfil profissional'),component:ProfilePage});
