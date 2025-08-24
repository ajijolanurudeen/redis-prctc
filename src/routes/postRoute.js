const express = require('express');
const {getPosts,getPostsById,createPost,deletePost,updatePost} = require('../controllers/postController')

const router = express.Router()

router.get('/',getPosts),
router.get('/:id',getPostsById),
router.post('/',createPost)
router.put("/:id",updatePost)
router.delete("/:id",deletePost)
module.exports = router
