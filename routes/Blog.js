const { Router } = require('express');
const multer = require('multer');
const Blog = require('../models/bolg');
const User = require('../models/user');
const Comment = require('../models/comments');
const router = Router();
const path = require('path');

router.get('/delete/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).send('Blog not found');
    }

    if (req.user && blog.createdBy.toString() === req.user._id.toString()) {
      await Blog.findByIdAndDelete(req.params.id);
      return res.redirect('/');
    } else {
      return res.status(403).send('Unauthorized');
    }
  } catch (error) {
    console.error(error);
    return res.status(500).send('Internal Server Error');
  }
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve('./public/uploads'));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  }
});
const upload = multer({ storage: storage });

router.get('/add-new', (req, res) => {
  return res.render("addBlog", {
    user: req.user,
  });
});

router.post("/update-profile", upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).send("Unauthorized");
    }

    await User.findByIdAndUpdate(req.user._id, {
      profileImageURL: `/profileUploads/${req.file.filename}`,
    });

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong");
  }
});

router.post('/', upload.single('coverImage'), async(req, res) => {
  const {title, body} = req.body;
  const blog = await Blog.create({
    body,
    title,
    createdBy: req.user._id,
    coverImageURL:`/uploads/${req.file.filename}`,
  })
  return res.redirect(`/blog/${blog._id}`);
});

router.post("/comment/:blogId",async(req,res)=>{
    await Comment.create({
        content: req.body.content,
        blogId : req.params.blogId,
        createdBy: req.user._id,
    });
    return res.redirect(`/blog/${req.params.blogId}`);
});

module.exports = router;
router.get('/:id',async(req,res)=>{
    const blog = await Blog.findById(req.params.id).populate('createdBy');
    const comments = await Comment.find({blogId: req.params.id}).populate('createdBy'); 
    return res.render("blog",{
        user: req.user,
        blog,
        comments,
    });
});