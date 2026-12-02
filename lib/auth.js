import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
const COOKIE = "kopiin_session";
const secret = () => process.env.SESSION_SECRET || "development-secret-change-this-please";
export function sign(value) { return createHmac("sha256", secret()).update(value).digest("hex"); }
export async function getUser() {
  const jar = await cookies(); const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, mac] = raw.split(".");
  if (!payload || !mac) return null;
  const expected = sign(payload);
  try { if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp < Date.now()) return null; return data.user;
  } catch { return null; }
}
export function sessionValue(user) {
  const payload = Buffer.from(JSON.stringify({user,exp:Date.now()+7*86400000})).toString("base64url");
  return payload+"."+sign(payload);
}
export const roleMap = {"Owner":"owner","Admin Toko":"admin","Kasir":"kasir","Kasir Barista":"kasir"};
export async function requireUser(roles=[]) {
  const user=await getUser();
  if (!user) return {error:"Sesi berakhir, silakan masuk lagi",status:401};
  if (roles.length && !roles.includes(user.role)) return {error:"Akses ditolak",status:403};
  return {user};
}
