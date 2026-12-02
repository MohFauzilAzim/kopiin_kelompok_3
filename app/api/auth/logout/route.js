import {NextResponse} from "next/server";
function clear(){const r=NextResponse.redirect(new URL("/login",process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000"));r.cookies.set("kopiin_session","",{path:"/",maxAge:0});return r;}
export async function POST(){const r=NextResponse.json({ok:true});r.cookies.set("kopiin_session","",{path:"/",maxAge:0});return r;}
export async function GET(){return clear();}
