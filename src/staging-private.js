import handler from './worker.js';
// Private staging: no customer-facing routes or enabled collection.
export default {fetch(req,env){if(new URL(req.url).pathname==='/api/enquiries')return handler.fetch(req,env);return new Response('Private staging',{status:404,headers:{'Cache-Control':'no-store'}})},scheduled(event,env){return handler.scheduled(event,env)}};
