

const express = require('express');

const dotenv=require('dotenv');

const path =require("path");

const cors =require('cors');

const jwt = require('jsonwebtoken');

const bcrypt =require('bcrypt');

const bodyParser=require('body-parser');

dotenv.config({path:path.join(__dirname,'config','config.env')})

const app=express();

app.use(cors());

app.use(bodyParser.json());

const secretKey ="abcdef";

const users=[];

const verifyToken =(req,res,next)=>{
    const authToken =req.headers.authorization;

    console.log("Token",authToken)

    if(!authToken){
        return(
            res.status(404).send("Request Denied")
        )
    }
    
    const token = authToken.split(' ')[1];

    try{

        

        const verified =jwt.verify(token,secretKey);
        req.user=verified
        next();

    }
    catch(error){
        res.status(404).send("Invalid Token")
    }
}

app.post('/signUp',async(req,res,next)=>{

    try{
        const{username,password}=req.body;
        const hashpassword =await bcrypt.hash(password,10);
        users.push({username,password:hashpassword})
        console.log(users);
        res.status(200).send("User Created successfully")
    }
    catch(error){
        res.status(500).send("Error creating User")
    }
})

app.post('/login',async(req,res,next)=>{
   try{
     const{username,password}=req.body;

     console.log(req.body)

    const user=users.find(user=>user.username===username)

    console.log(user)

    if(!user){
        return(
            res.status(404).send("User Not Found")
        )
    }

    const validPassword =await bcrypt.compare(password,user.password);

    if(!validPassword){
        return(
            res.status(404).send("Invalid Passsword")
        )
            }

        const token =jwt.sign({username:user.username},secretKey,{ expiresIn: '1h' }) ;

        console.log(token)

        res.send({token})
   }
   catch(error){
        res.status(500).send("Error Login")
   }
})

app.get('/profile',verifyToken,(req,res)=>{

    res.send(`Welcome ${req.user.username}`)

})

app.get('/',(req,res,next)=>{
    res.send("Hello World!")
})

app.listen(process.env.PORT,()=>{
    console.log(`Backend Server Port is ${process.env.PORT} Connected in ${process.env.NODE_ENV}`)
})