import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from 'cors'
import chatroute from './router/char.route.js'
import uploadroute from './router/upload.route.js'
import history from './router/history.route.js'

const app=express();
const PORT=process.env.PORT

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({extended:true}));
app.use("/api",chatroute);
app.use("/api",uploadroute)
app.use("/api",history)

app.listen(PORT,()=>{
    console.log(`server the runnning on ${PORT}`)
})