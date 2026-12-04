import type { Library, Page } from "./types"

export const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(/\/$/, "")
const tokenKey = "library-token:" + apiBase
export class Unauthorized extends Error {}

async function request(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  const token = sessionStorage.getItem(tokenKey)
  if (token) headers.set("Authorization", "Bearer " + token)
  const response = await fetch(apiBase + path, { ...init, headers, cache: "no-store" })
  if (response.status === 401) {
    sessionStorage.removeItem(tokenKey)
    window.dispatchEvent(new Event("library-signed-out"))
    throw new Unauthorized("Please sign in.")
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(typeof body.detail === "string" ? body.detail : "Library request failed (" + response.status + ").")
  }
  return response
}
const json = (method: string, data: unknown): RequestInit => ({
  method, headers: {"Content-Type":"application/json"}, body: JSON.stringify(data)
})
async function signIn(email: string, password: string) {
  const response = await request("/auth/login", json("POST", {email,password}))
  sessionStorage.setItem(tokenKey, (await response.json()).access_token)
  return {email}
}
export const auth = {
  async session() {
    if (!sessionStorage.getItem(tokenKey)) throw new Unauthorized()
    return (await request("/auth/me")).json()
  },
  signIn,
  async register(email: string, password: string) {
    await request("/auth/register", json("POST", {email,password}))
    return signIn(email,password)
  },
  async signOut() { sessionStorage.removeItem(tokenKey) }
}
type RecordData = {
  id:string; title:string; original_filename:string; mime_type:string; status:Page["status"];
  attempts:number; created_at:string; last_error?:string; corrected_text?:string|null; extracted_text?:string|null; snippet?:string
}
const path = (id:string) => "/documents/" + encodeURIComponent(id)
function page(row:RecordData):Page {
  return {id:row.id,title:row.title,filename:row.original_filename,mime:row.mime_type,
    status:row.corrected_text != null ? "reviewed" : row.status, attempts:row.attempts,
    createdAt:row.created_at,error:row.last_error,text:row.corrected_text ?? row.extracted_text ?? row.snippet ?? "",
    starred:localStorage.getItem("star:"+row.id)==="1"}
}
export async function detail(id:string) { return page(await (await request(path(id))).json()) }
export async function exportText(id:string) { return (await request(path(id)+"/export")).blob() }
export const remote:Library = {
  async list(query="") {
    const records:Page[]=[]
    for(let offset=0;;offset+=100) {
      const params=new URLSearchParams({limit:"100",offset:String(offset)})
      if(query) params.set("q",query)
      const response=await request((query?"/documents/search":"/documents")+"?"+params)
      const {items}=await response.json() as {items:RecordData[]}
      records.push(...items.map(page))
      if(items.length<100) return records
    }
  },
  async upload(file,title) {
    const form=new FormData()
    form.append("file",file); form.append("title",title)
    return page(await (await request("/documents",{method:"POST",body:form})).json())
  },
  async update(id,changes) {
    if(changes.text!==undefined || changes.title!==undefined)
      await request(path(id),json("PATCH",{corrected_text:changes.text,title:changes.title}))
    if(changes.starred!==undefined) localStorage.setItem("star:"+id,changes.starred?"1":"0")
  },
  async remove(id) { await request(path(id),{method:"DELETE"});localStorage.removeItem("star:"+id) },
  async retry(id) { await request(path(id)+"/retry",{method:"POST"}) },
  async image(doc) { return (await request(path(doc.id)+"/image")).blob() }
}
