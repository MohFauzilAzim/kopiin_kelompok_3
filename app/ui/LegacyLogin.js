"use client";
import {useEffect} from "react";

export default function LegacyLogin(){
  useEffect(()=>{
    let cancelled=false;
    async function mount(){
      const response=await fetch("/legacy/masuk.html",{cache:"no-store"});
      let source=await response.text();
      source=source.replace('APP="aplikasi.php"','APP="/"').replace('fetch("login.php"','fetch("/api/auth/login"');
      if(cancelled)return;
      const doc=new DOMParser().parseFromString(source,"text/html");
      doc.querySelectorAll("style").forEach(style=>{const node=document.createElement("style");node.textContent=style.textContent;document.head.appendChild(node)});
      const host=document.getElementById("legacy-login-root");host.innerHTML=doc.body.innerHTML;window.KP_ME="";
      doc.querySelectorAll("script").forEach(old=>{const script=document.createElement("script");script.textContent=old.textContent;document.body.appendChild(script)});
    }
    mount().catch(error=>{const host=document.getElementById("legacy-login-root");if(host)host.textContent="Gagal memuat halaman login: "+error.message});
    return()=>{cancelled=true};
  },[]);
  return <div id="legacy-login-root"/>;
}
