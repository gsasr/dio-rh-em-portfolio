import { createFileRoute } from '@tanstack/react-router';
import { Library } from '@/components/library';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/projects/')({validateSearch:(s:Record<string,unknown>):{q?:string;status?:string}=>({...(typeof s['q']==='string'?{q:s['q']}:{}),...(typeof s['status']==='string'?{status:s['status']}:{})}),head:()=>pageHead('Meus projetos'),component:Page});
function Page(){const search=Route.useSearch();const navigate=Route.useNavigate();return <Library q={search.q??''} status={search.status??''} onFilter={(q,status)=>{void navigate({to:'.',search:{...(q?{q}:{}),...(status?{status}:{})},replace:true});}}/>;}
