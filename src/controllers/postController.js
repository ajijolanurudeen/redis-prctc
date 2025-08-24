const Post = require('../models/postModel')
const redisClient = require("../redisClient")


async function invalidatePostsCache(_id) {
  await redisClient.del("posts:all");
  if (id) await redisClient.del(`post:${id}`);

}

const getPosts = async(req,res)=>{
    try{
        const cachekey = "Post:all";
        const cachedPosts = await redisClient.get(cachekey);
    if(cachedPosts){
        return res.json({source: "cache", data:JSON.parse(cachedPosts)})
    }
    const Posts = await Post.find().sort({createdAt: -1})

    await redisClient.setEx(cachekey,60,JSON.stringify(Posts))
        res.json({source:"db",data: Posts})
    }catch(err){
        res.status(500).json({error:err.message})
    }
}

const getPostsById = async(req,res)=>{
    try {
          const id = req.params.id;

        const cachekey = "Post:${id}"
        const cachedPosts = await redisClient.get(cachekey);
    if (cachedPosts){
        return res.json({source: "cache", data:JSON.parse(cachedPosts)})
    }
    const Posts = await Post.findById(id)

    await redisClient.setEx(cachekey,60,JSON.stringify(Posts))
        res.json({source:"db",data: Posts})
    } catch (err) {
        res.status(500).json({error:err.message})
    }
}
//create a post
const createPost = async(req,res)=>{
try{
    const newPost = await Post.create(req.body)
   await redisClient.del("posts:all");

     //await redisClient.set(`post:${newPost._id}`, JSON.stringify(newPost), { EX: 3600 });

    res.status(200).json(newPost)
}catch(err){
    res.status(500).json({error:err.message})
}
}

//update a post

const updatePost = async (req, res) => {
  try {
    console.log("REQ.PARAMS:", req.params); 

    const { id } = req.params; 

    if (!id) {
      return res.status(400).json({ error: "Post ID is required" });
    }

    // Whitelist allowed fields
    const allowed = ["title", "content", "author"];
    const updates = {};
    for (const k of allowed) {
      if (k in req.body) updates[k] = req.body[k];
    }

    const updated = await Post.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(updated);
  } catch (err) {
    
    res.status(500).json({ error: err.message });
  }
};

module.exports = { updatePost };



//remove a post
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const removed = await Post.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ message: "Post not found" });

    await invalidatePostsCache(id);
    res.status(204).send(); // no content
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


module.exports = {createPost,getPostsById,getPosts,deletePost,updatePost}