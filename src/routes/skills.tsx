import { createFileRoute } from '@tanstack/react-router';
import { SkillsPage } from '@/components/profile-skills';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/skills')({head:()=>pageHead('Competências'),component:SkillsPage});
