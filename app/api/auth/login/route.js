import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { roleMap, sessionValue } from "@/lib/auth";
export async function POST(req) {
  try {
    const {username="",password=""}=await req.json();
    const [rows]=await db().execute("SELECT * FROM karyawan WHERE LOWER(username)=? AND username<>'' LIMIT 1",[String(username).trim().toLowerCase()]);
    const u=rows[0];
    if (!u || !u.password || !bcrypt.compareSync(password,u.password))
      return NextResponse.json({ok:false,error:"Username atau kata sandi salah. Coba lagi."},{status:401});
    if (u.status==="Nonaktif") return NextResponse.json({ok:false,error:"Akun ini dinonaktifkan. Hubungi Owner kedai."},{status:403});
    const user={id:u.id,username:u.username,nama:u.nama,email:u.email,role:roleMap[u.peran]||"kasir"};
    const res=NextResponse.json({ok:true,user});
    res.cookies.set("kopiin_session",sessionValue(user),{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:7*86400});
    return res;
  } catch(e) { return NextResponse.json({error:"Gagal menghubungkan database",detail:e.message},{status:500}); }
}
