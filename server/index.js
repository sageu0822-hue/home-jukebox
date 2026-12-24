import {app} from './app.js';
import express from 'express';
import path from 'node:path';
app.use(express.static('dist'));app.get('/{*path}',(req,res)=>res.sendFile(path.resolve('dist/index.html')));
app.listen(Number(process.env.PORT||4173),'0.0.0.0',()=>console.log('Home Jukebox http://localhost:4173'));
