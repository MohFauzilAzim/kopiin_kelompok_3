import {getUser} from "@/lib/auth";import {redirect} from "next/navigation";import {Ajukan} from "@/app/ui/PhpPages";
export default async function Page(){const user=await getUser();if(!user)redirect('/login');if(!['owner','admin'].includes(user.role))redirect('/');return <Ajukan user={user}/>}
