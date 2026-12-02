import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {db} from "@/lib/db";
import {getUser} from "@/lib/auth";

export async function GET(){const u=await getUser();if(!u)return NextResponse.json({error:"Sesi berakhir"},{status:401});if(u.role!=="owner")return NextResponse.json({error:"Akses ditolak"},{status:403});const [rows]=await db().query("SELECT id,nama,username,peran,status,password FROM karyawan ORDER BY nama");return NextResponse.json(rows.map(x=>({...x,password:Boolean(x.password)})));}
export async function POST(req){const u=await getUser();if(!u)return NextResponse.json({error:"Sesi berakhir"},{status:401});if(u.role!=="owner")return NextResponse.json({error:"Akses ditolak"},{status:403});const d=await req.json();if(!d.id||String(d.password||"").length<6)return NextResponse.json({error:"Kata sandi minimal 6 karakter"},{status:400});await db().execute("UPDATE karyawan SET password=? WHERE id=? AND username<>''",[bcrypt.hashSync(String(d.password),10),d.id]);return NextResponse.json({ok:true});}
