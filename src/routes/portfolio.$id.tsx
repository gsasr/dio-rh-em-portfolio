import { createFileRoute, Link, type ErrorComponentProps, useRouter } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { publicPortfolio } from '@/lib/public-portfolio.functions';
import { PublicPortfolio } from '@/components/portfolio-page';
import { pageHead } from '@/lib/page-head';
import { Button } from '@/components/ui/button';
const options=(id:string,page:number)=>queryOptions({queryKey:['public-portfolio',id,page],queryFn:()=>publicPortfolio({data:{id,page}}),staleTime:0});
export const Route = createFileRoute('/portfolio/$id')({validateSearch:(s:Record<string,unknown>):{page?:number}=>typeof s['page']==='number'?{page:s['page']}:{},loaderDeps:({search})=>({page:Math.max(1,Math.min(10000,Math.floor(search.page??1)))}),loader:({context,params,deps})=>context.queryClient.ensureQueryData(options(params.id,deps.page)),head:()=>pageHead('Portfólio público'),component:Page,errorComponent:Failure,notFoundComponent:()=> <div className="empty-state"><h1>Portfólio não encontrado</h1><Link to="/">Voltar ao início</Link></div>});
function Failure({reset}:ErrorComponentProps){const router=useRouter();return <div className="empty-state"><h1>Não foi possível abrir este portfólio</h1><p>Confira o endereço ou tente novamente.</p><Button onClick={()=>{void router.invalidate();reset();}}>Tentar novamente</Button><Link to="/">Voltar ao início</Link></div>;}
function Page(){const {id}=Route.useParams();const {page:raw}=Route.useSearch();const page=Math.max(1,Math.min(10000,Math.floor(raw??1)));const {data}=useSuspenseQuery(options(id,page));return <><PublicPortfolio projects={data.projects}/><div className="public-pagination">{page>1&&<Button variant="outline" asChild><Link to="/portfolio/$id" params={{id}} search={{page:page-1}}>Anterior</Link></Button>}{page*20<data.count&&<Button asChild><Link to="/portfolio/$id" params={{id}} search={{page:page+1}}>Próxima página</Link></Button>}</div></>;}
