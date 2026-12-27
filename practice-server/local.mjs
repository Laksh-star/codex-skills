import {createServer} from "node:http";
import handler from "./api/mcp.mjs";
createServer(handler).listen(8787,"127.0.0.1");
