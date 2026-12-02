import {getUser} from "@/lib/auth";import {redirect} from "next/navigation";import {Accounts} from "@/app/ui/PhpPages";
export default async function Page(){const user=await getUser();if(!user)redirect('/login');if(user.role!=='owner')redirect('/');return <Accounts user={user}/>}
