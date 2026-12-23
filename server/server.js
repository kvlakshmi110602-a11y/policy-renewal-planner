// Zero-dependency Node.js REST API for the Policy Renewal Planner sample.
const http=require("http"),fs=require("fs"),path=require("path");
const {createStore}=require("../lib/renewal");
const store=createStore();const PORT=process.env.PORT||3020;
function send(res,code,obj){res.writeHead(code,{"Content-Type":"application/json"});res.end(JSON.stringify(obj));}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,"http://localhost");const asOf=url.searchParams.get("asOf")||undefined;
 if(req.method==="GET"&&url.pathname==="/api/health")return send(res,200,{ok:true,service:"policy-renewal-planner"});
 if(req.method==="GET"&&url.pathname==="/api/policies")return send(res,200,store.list(asOf));
 if(req.method==="GET"&&url.pathname==="/api/summary"){const s=store.list(asOf);const{policies,...rest}=s;return send(res,200,rest);}
 const m=/^\/api\/policies\/([\w-]+)(\/decision)?$/.exec(url.pathname);
 if(m&&req.method==="GET"&&!m[2]){const p=store.get(m[1],asOf);return p?send(res,200,p):send(res,404,{error:"Policy not found"});}
 if(m&&req.method==="POST"&&m[2]){let body="";req.on("data",c=>body+=c);req.on("end",()=>{let input;try{input=body?JSON.parse(body):{};}catch{return send(res,400,{error:"Invalid JSON"});}
   const r=store.update(m[1],input);if(r.error)return send(res,404,{error:"Policy not found"});if(r.errors)return send(res,400,{errors:r.errors});return send(res,200,r.policy);});return;}
 if(req.method==="GET"&&(url.pathname==="/"||url.pathname==="/index.html")){res.writeHead(200,{"Content-Type":"text/html"});return res.end(fs.readFileSync(path.join(__dirname,"..","public","index.html")));}
 return send(res,404,{error:"Not found"});
});
if(require.main===module)server.listen(PORT,()=>console.log(`Policy Renewal Planner demo at http://localhost:${PORT}`));
module.exports=server;
