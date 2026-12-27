import {test} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {once} from "node:events";
import {readFileSync} from "node:fs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import handler from "./api/mcp.mjs";
import catalog from "./catalog.json" with {type:"json"};

test("public catalog and bounded scoring over MCP",async t=>{
  assert.deepEqual(catalog,JSON.parse(readFileSync("../plugins/codex-capability-profiler/skills/codex-capability-profiler/references/practice.json")));
  let url=process.env.TEST_URL;
  if (!url) {
    const server=createServer(handler).listen(0,"127.0.0.1");
    await once(server,"listening");
    t.after(()=>server.close());
    url="http://127.0.0.1:"+server.address().port+"/mcp";
  }
  const client=new Client({name:"public-test",version:"1"});
  await client.connect(new StreamableHTTPClientTransport(new URL(url)));
  t.after(()=>client.close());
  const {tools}=await client.listTools();
  assert.deepEqual(tools.map(t=>t.name),["list_challenges","evaluate_practice"]);
  const call=(name,args)=>client.callTool({name,arguments:args});
  const parse=r=>JSON.parse(r.content[0].text);
  const {version,exercises}=parse(await call("list_challenges",{}));
  assert.equal(exercises.length,10);
  for(const exercise of exercises){
    assert.ok(!("answer" in exercise || "why" in exercise));
    const expected=catalog.challenges.find(c=>c.id===exercise.id);
    for(const choice of Object.keys(exercise.choices)){
      const r=parse(await call("evaluate_practice",{version,challenge:exercise.id,choice}));
      assert.equal(r.correct,choice===expected.answer);
      assert.equal(r.feedback,expected.why);
    }
  }
  const valid={version,challenge:"browser",choice:"A"};
  for(const [tool,args] of [["list_challenges",{profile:"SECRET_TEST"}],...[
    {choice:"SECRET_TEST"},{challenge:"SECRET_TEST"},{version:"2"},{report:"SECRET_TEST"},{choice:["A"]}
  ].map(x=>["evaluate_practice",{...valid,...x}])]){
    const r=await call(tool,args);
    assert.equal(r.isError,true);
    assert.ok(!JSON.stringify(r).includes("SECRET_TEST"));
  }
  assert.equal((await fetch(url)).status,405);
  assert.equal((await fetch(url,{method:"POST",headers:{origin:"https://example.invalid"}})).status,403);
  assert.equal((await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({data:"x".repeat(17000)})})).status,413);
});
