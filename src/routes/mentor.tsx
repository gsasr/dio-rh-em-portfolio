import { createFileRoute } from '@tanstack/react-router';
import { MentorPage } from '@/components/mentor-security';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/mentor')({head:()=>pageHead('Mentor AI'),component:MentorPage});
