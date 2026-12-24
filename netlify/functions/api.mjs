import serverless from 'serverless-http';
import { app } from '../../server/app.js';
const run=serverless(app);
export const handler=(event,context)=>{event.path=event.path.replace(/^\/\.netlify\/functions\/api/,'/api');return run(event,context);};
