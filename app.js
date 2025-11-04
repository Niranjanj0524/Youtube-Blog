require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const Blog = require('./models/bolg');

const userRoute = require('./routes/user');
const blogRoute = require('./routes/Blog');

const mongoose = require('mongoose');
const { checkForAuthenticationCookie } = require('./middlewares/authentication');

const app = express();

const PORT = process.env.PORT || 2003;

mongoose.connect(process.env.MONGO_URL)
.then(e=>console.log("mongodb connected"));

app.set("view engine","ejs");
app.set("views", path.resolve("./views"));

app.use(express.urlencoded({extended:false}));
app.use(cookieParser());
// app.use(checkForAuthenticationCookie('token'));

app.get('/', checkForAuthenticationCookie('token'), async(req, res) => {
    const allBlogs = await Blog.find();
    res.render("home", {
        user: req.user||null,
        blogs:allBlogs,
    });
});

app.use('/user',userRoute);
app.use('/blog',checkForAuthenticationCookie('token'),blogRoute);
app.use(express.static(path.resolve('./public')));

app.listen(PORT, ()=>console.log(`Server started at PORT:${PORT}`));