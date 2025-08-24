const express = require('express');
const redis = require('redis');
const connectDB = require('./DB/connect')
const postRoutes = require('./routes/postRoute')
const dotenv = require('dotenv').config();

const app = express();
app.use(express.json())
const PORT = process.env.PORT||5004

app.use("/posts",postRoutes)

const start = async ()=>{
    try {
        await connectDB (process.env.mongoURI,{ useNewUrlParser: true,
      useUnifiedTopology: true,})
            app.listen(PORT,()=>{
                console.log(`app is listening on PORT ${PORT}`)
            })
    } catch (error) {
        console.log(error)
    }
}

start()