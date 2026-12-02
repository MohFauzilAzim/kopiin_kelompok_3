import { NextResponse } from "next/server";
import { db } from "@/lib/db"; import { getUser } from "@/lib/auth";
export async function GET(){const u=await getUser();if(!u)return NextResponse.json({error:"Unauthorized"},{status:401});if(!["owner","admin"].includes(u.role))return NextResponse.json({error:"Akses ditolak"},{status:403});
 const owner=u.role==="owner";const where=owner?"COALESCE(r.status_persetujuan,'')='' AND COALESCE(r.bahan,'')<>''":"r.status_persetujuan='Disetujui' AND COALESCE(r.jumlah_diterima,'')=''";
 const [rows]=await db().query(`SELECT r.*,b.nama nama_bahan,b.satuan FROM restock r LEFT JOIN bahan_baku b ON b.id=r.bahan WHERE ${where} ORDER BY r.dibuat`);
 return NextResponse.json(rows);
}
export async function POST(req){const u=await getUser();if(!u)return NextResponse.json({error:"Unauthorized"},{status:401});if(!["owner","admin"].includes(u.role))return NextResponse.json({error:"Akses ditolak"},{status:403});
 const d=await req.json();
 if(d.action==="create"){
  const b=String(d.bahan||""), jumlah=Number(d.jumlah);if(!b||!(jumlah>0)||!String(d.alasan||"").trim())return NextResponse.json({error:"Bahan, jumlah, dan alasan wajib diisi"},{status:400});
  const [[count]]=await db().query("SELECT COUNT(*) n FROM restock");const id=crypto.randomUUID().replaceAll("-","").slice(0,16);const no="RST-"+String(Number(count.n)+1).padStart(4,"0");
  await db().execute("INSERT INTO restock (id,no_pengajuan,tanggal,diajukan_oleh,bahan,jumlah,prioritas,alasan,status_persetujuan) VALUES (?,?,?,?,?,?,?,?,'')",[id,no,new Date().toISOString().slice(0,10),u.nama,b,String(d.jumlah),d.prioritas==="Mendesak"?"Mendesak":"Normal",String(d.alasan).trim()]);
  return NextResponse.json({ok:true});
 }
 const [rows]=await db().execute("SELECT * FROM restock WHERE id=?",[d.id]);const r=rows[0];if(!r)return NextResponse.json({error:"Tugas tidak ditemukan"},{status:404});
 if(u.role==="owner"){if(!["Disetujui","Ditolak"].includes(d.status_persetujuan))return NextResponse.json({error:"Status wajib dipilih"},{status:400});
 await db().execute("UPDATE restock SET status_persetujuan=?,disetujui_oleh=?,catatan_owner=? WHERE id=?",[d.status_persetujuan,u.nama,d.catatan_owner||"",d.id]);
 }else{if(r.status_persetujuan!=="Disetujui"||r.jumlah_diterima!=="")return NextResponse.json({error:"Tugas sudah tidak tersedia"},{status:409});if(!(Number(d.jumlah_diterima)>0)||!d.tanggal_terima)return NextResponse.json({error:"Jumlah dan tanggal terima wajib diisi"},{status:400});
 await db().execute("UPDATE restock SET jumlah_diterima=?,tanggal_terima=?,supplier=?,catatan_penerimaan=? WHERE id=?",[d.jumlah_diterima,d.tanggal_terima,d.supplier||"",d.catatan_penerimaan||"",d.id]);}
 return NextResponse.json({ok:true});
}
