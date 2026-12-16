import { createFileRoute } from '@tanstack/react-router';
import { Editor } from '@/components/editor';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/projects/new')({validateSearch:(s:Record<string,unknown>):{template?:string}=>typeof s['template']==='string'?{template:s['template']}:{},head:()=>pageHead('Criar case'),component:Page});
function Page(){const {template}=Route.useSearch();return <Editor {...(template?{template}:{})}/>;}
