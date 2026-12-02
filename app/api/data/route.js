import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
const ALL=["owner","admin","kasir"];
const LISTS={api_produk:["produk",ALL],api_bahan:["bahan_baku",ALL],api_transaksi:["transaksi",ALL],api_karyawan:["karyawan",ALL],api_mutasi:["stok_masuk",ALL],api_pengaturan:["pengaturan",ALL],api_restock:["restock",ALL],api_akun:["akun_request",["owner"]],api_reset:["reset_request",["owner"]]};
const FORMS={produk:["produk",ALL],bahan_baku:["bahan_baku",ALL],transaksi:["transaksi",ALL],karyawan:["karyawan",ALL],stok_masuk:["stok_masuk",ALL],pengaturan:["pengaturan",ALL],peringatan_stok:["peringatan_stok",ALL],pengajuan_akun:["akun_request",["owner"]],reset_sandi:["reset_request",["owner"]]};
const IDGEN={produk:["kode","PRD-",3],bahan_baku:["kode","BHN-",3],stok_masuk:["kode","SM-",4],transaksi:["no_nota","TRX-",4]};
const ident=s=>/^[a-zA-Z0-9_]+$/.test(s);
async function save(table,id,data){
 const pool=db(); const [cols0]=await pool.query(`SHOW COLUMNS FROM \`${table}\``);
 const allowed=cols0.map(x=>x.Field).filter(x=>!["id","dibuat","diubah","password"].includes(x));
 let cols=Object.keys(data).filter(x=>allowed.includes(x)); let vals=cols.map(x=>data[x]??"");
 const [exists]=await pool.execute(`SELECT 1 FROM \`${table}\` WHERE id=?`,[id]); const fresh=!exists.length;
 if(fresh&&IDGEN[table]&&!data[IDGEN[table][0]]){const [c,p,n]=IDGEN[table];const [[{n:count}]]=await pool.query(`SELECT COUNT(*) n FROM \`${table}\``);cols.push(c);vals.push(p+String(count+1).padStart(n,"0"));}
 if(fresh){await pool.execute(`INSERT INTO \`${table}\` (id${cols.map(c=>`,\`${c}\``).join("")}) VALUES (?${cols.map(()=>",?").join("")})`,[id,...vals]);}
 else if(cols.length){await pool.execute(`UPDATE \`${table}\` SET ${cols.map(c=>`\`${c}\`=?`).join(",")} WHERE id=?`,[...vals,id]);}
}
export async function GET(req){
 const user=await getUser(); if(!user)return NextResponse.json({error:"Sesi berakhir, silakan masuk lagi"},{status:401});
 const {searchParams}=new URL(req.url);
 if(searchParams.has("wfcount")){let sql="",n=0;if(user.role==="owner")sql="SELECT COUNT(*) n FROM restock WHERE COALESCE(status_persetujuan,'')='' AND COALESCE(bahan,'')<>''";if(user.role==="admin")sql="SELECT COUNT(*) n FROM restock WHERE status_persetujuan='Disetujui' AND COALESCE(jumlah_diterima,'')=''";if(sql){const [[r]]=await db().query(sql);n=Number(r.n)}return NextResponse.json({total:n});}
 const key=searchParams.get("list"),def=LISTS[key];if(!def)return NextResponse.json({error:"list tidak dikenal"},{status:404});
 const [table,roles]=def;if(!roles.includes(user.role))return NextResponse.json({error:"akses ditolak"},{status:403});
 const [rows]=await db().query(`SELECT * FROM \`${table}\` ORDER BY dibuat`);
 return NextResponse.json(rows.map(r=>{delete r.password;delete r.diubah;for(const k in r)if(r[k]===null)r[k]="";return r;}));
}
export async function POST(req){
 const user=await getUser();if(!user)return NextResponse.json({error:"Sesi berakhir, silakan masuk lagi"},{status:401});
 try{const input=await req.json();const [table,roles]=FORMS[input.form]||[];const id=String(input.id||"");if(!table||!ident(table)||!id||id.length>64||!input.data||typeof input.data!=="object")return NextResponse.json({error:"data tidak valid"},{status:400});
 if(!roles.includes(user.role))return NextResponse.json({error:"akses ditolak"},{status:403});
 if(table==="karyawan"&&user.role!=="owner")return NextResponse.json({ok:true,skipped:true});
 await save(table,id,input.data);return NextResponse.json({ok:true});
 }catch(e){return NextResponse.json({error:e.message||"Gagal menyimpan data"},{status:500});}
}
