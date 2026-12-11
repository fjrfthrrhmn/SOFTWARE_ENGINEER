import {config} from 'dotenv';
config({path:'.env.local'});
import {db} from './src/db/index.ts';
import {jadwalKuliah} from './src/db/schema.ts';
const rows=await db.select().from(jadwalKuliah);
console.log(JSON.stringify(rows,null,2));
process.exit(0);
