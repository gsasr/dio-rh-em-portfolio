import { createFileRoute } from '@tanstack/react-router';
import { Editor } from '@/components/editor';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/projects/$id')({head:()=>pageHead('Editor de case'),component:Page});
function Page(){const {id}=Route.useParams();return <Editor id={id}/>;}
