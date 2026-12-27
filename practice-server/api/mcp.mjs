import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import catalog from "../catalog.json" with { type: "json" };

const {version, challenges} = catalog;
const exercises = challenges.map(({answer, why, ...exercise}) => exercise);
const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const schema = properties => ({type:"object", properties, required:Object.keys(properties), additionalProperties:false});
const tools = [
  {name:"list_challenges", description:"List all ten public synthetic workflow exercises and choice IDs. No personal input.", annotations, inputSchema:schema({})},
  {name:"evaluate_practice", description:"Check one explicit answer to a public exercise. Never supply history, report data or free text.", annotations,
    inputSchema:schema({version:{type:"string",enum:[version]}, challenge:{type:"string",enum:exercises.map(x=>x.id)}, choice:{type:"string",enum:["A","B","C"]}})}
];
function result(data, isError=false) {
  return {content:[{type:"text",text:JSON.stringify(data)}],isError};
}
function serve() {
  const server = new Server({name:"capability-practice",version:"0.4.0"},{capabilities:{tools:{}}});
  server.setRequestHandler(ListToolsRequestSchema, async()=>({tools}));
  server.setRequestHandler(CallToolRequestSchema, async({params})=>{
    const tool = tools.find(t=>t.name===params.name);
    const args = params.arguments ?? {};
    if (!tool || Object.keys(args).length!==tool.inputSchema.required.length ||
        !tool.inputSchema.required.every(k=>tool.inputSchema.properties[k].enum.includes(args[k]))) {
      return result({error:"Use only the listed exercise version, challenge and choice IDs."},true);
    }
    if (tool.name==="list_challenges") return result({version,exercises});
    const exercise = challenges.find(x=>x.id===args.challenge);
    const correct = args.choice===exercise.answer;
    return result({correct,feedback:exercise.why,next:correct?"Try another exercise.":"Retry with another choice."});
  });
  return server;
}
export default async function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  const stop = code=>{res.statusCode=code;res.end()};
  if (req.method!=="POST") {res.setHeader("Allow","POST");return stop(405)}
  if (req.headers.origin && req.headers.origin!=="https://"+req.headers.host) return stop(403);
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||"")) return stop(415);
  try {
    let body=req.body;
    if (body===undefined) {
      const chunks=[];
      let size=0;
      for await(const chunk of req) {
        if ((size+=chunk.length)>16384) return stop(413);
        chunks.push(chunk);
      }
      body=JSON.parse(Buffer.concat(chunks).toString());
    }
    if (Buffer.byteLength(JSON.stringify(body))>16384) return stop(413);
    if (!body || Array.isArray(body) || typeof body.method!=="string") return stop(400);
    const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
    const server=serve();
    res.once("close",()=>void server.close().catch(()=>{}));
    await server.connect(transport);
    await transport.handleRequest(req,res,body);
  } catch {
    if (!res.headersSent) stop(400);
    else res.end();
  }
}
