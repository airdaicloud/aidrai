const origin = "https://aidrai.com";
const enc = new TextEncoder();
const dec = new TextDecoder();
const session = "__Host-aidrai-session", flow = "__Host-aidrai-oauth";
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
function un64(s){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));}
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const key = env => crypto.subtle.importKey("raw",enc.encode(env.SESSION_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
async function seal(data,env){const p=b64(enc.encode(JSON.stringify(data)));return p+"."+b64(new Uint8Array(await crypto.subtle.sign("HMAC",await key(env),enc.encode(p))));}
async function open(value,env,kind){try{if(!value||value.length>3000)return null;const [p,s,...rest]=value.split(".");if(rest.length||!p||!s||!await crypto.subtle.verify("HMAC",await key(env),un64(s),enc.encode(p)))return null;const d=JSON.parse(dec.decode(un64(p)));return d.kind===kind&&Number.isFinite(d.exp)&&d.exp>Date.now()?d:null;}catch{return null;}}
const cookie=(name,value,age)=>name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
const read=(request,name)=>request.headers.get("Cookie")?.split(/;\s*/).find(x=>x.startsWith(name+"="))?.slice(name.length+1);
const lang=l=>["ar","fr","en"].includes(l)?l:"en";
const studio=l=>"/"+lang(l)+"/studio-ai/";
const configured=env=>!!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET&&env.SESSION_SECRET?.length>=32);
function headers(){return new Headers({"Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"});}
function json(value,status=200){const h=headers();h.set("Content-Type","application/json; charset=utf-8");return new Response(JSON.stringify(value),{status,headers:h});}
function redirect(location,cookies=[]){const h=headers();h.set("Location",location);for(const c of cookies)h.append("Set-Cookie",c);return new Response(null,{status:303,headers:h});}
async function handle(request,env){
 const u=new URL(request.url),p=u.pathname;
 if(!p.startsWith("/api/"))return env.ASSETS.fetch(request);
 if(u.origin!==origin)return json({error:"Use aidrai.com"},400);
 if(p==="/api/auth/session"&&request.method==="GET"){
  if(!configured(env))return json({configured:false,authenticated:false});
  const s=await open(read(request,session),env,"session");return json({configured:true,authenticated:!!s});
 }
 if(p==="/api/auth/login"&&request.method==="GET"){
  const l=lang(u.searchParams.get("lang"));
  if(!configured(env))return redirect(studio(l)+"?status=setup");
  const state=random(),verifier=random(),challenge=b64(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(verifier))));
  const f=await seal({kind:"flow",state,verifier,lang:l,exp:Date.now()+600000},env);
  const google=new URL("https://accounts.google.com/o/oauth2/v2/auth");
  google.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID.trim(),redirect_uri:origin+"/api/auth/callback",response_type:"code",scope:"openid",state,code_challenge:challenge,code_challenge_method:"S256",prompt:"select_account"}).toString();
  return redirect(google.href,[cookie(flow,f,600)]);
 }
 if(p==="/api/auth/callback"&&request.method==="GET"){
  if(!configured(env))return redirect(studio("en")+"?status=setup");
  const f=await open(read(request,flow),env,"flow"),clear=cookie(flow,"",0);
  const fail=(reason)=>redirect(studio(f?.lang)+"?status=error&reason="+reason,[clear]);
  const providerError=u.searchParams.get("error");
  if(providerError)return fail(providerError==="access_denied"?"access_denied":"provider_error");
  if(!f)return fail("flow_expired");
  if(u.searchParams.get("state")!==f.state)return fail("state_mismatch");
  if(!u.searchParams.get("code"))return fail("missing_code");
  try{
   const token=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code:u.searchParams.get("code"),client_id:env.GOOGLE_CLIENT_ID.trim(),client_secret:env.GOOGLE_CLIENT_SECRET.trim(),redirect_uri:origin+"/api/auth/callback",grant_type:"authorization_code",code_verifier:f.verifier})});
   if(!token.ok){const info=await token.json().catch(()=>({}));const allowed=["invalid_client","invalid_grant","redirect_uri_mismatch","unauthorized_client"];return fail(allowed.includes(info.error)?info.error:"token_exchange");}
   const t=await token.json();if(typeof t.access_token!=="string")throw Error("token");
   const user=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{Authorization:"Bearer "+t.access_token}});
   if(!user.ok)return fail("userinfo");const profile=await user.json();
   if(typeof profile.sub!=="string"||!profile.sub||profile.sub.length>256)throw Error("subject");
   const s=await seal({kind:"session",sub:profile.sub,exp:Date.now()+28800000},env);
   return redirect(studio(f.lang),[clear,cookie(session,s,28800)]);
  }catch{return fail("server_error");}
 }
 if(p==="/api/auth/logout"&&request.method==="POST"){
  if(request.headers.get("Origin")!==origin)return json({error:"Forbidden"},403);
  return redirect(studio(u.searchParams.get("lang")),[cookie(session,"",0),cookie(flow,"",0)]);
 }
 if(p.startsWith("/api/ai/")){
  if(!configured(env))return json({error:"Authentication not configured"},503);
  if(!await open(read(request,session),env,"session"))return json({error:"Sign in required"},401);
  return json({error:"AI models are not enabled yet"},503);
 }
 return json({error:"Not found"},404);
}
export default {async fetch(request,env){try{return await handle(request,env);}catch{return json({error:"Service temporarily unavailable"},503);}}};
