import {getUser} from "@/lib/auth";import {redirect} from "next/navigation";import LegacyApp from "./ui/LegacyApp";
export default async function Home(){const user=await getUser();if(!user)redirect("/login");return <LegacyApp user={user}/>;}
