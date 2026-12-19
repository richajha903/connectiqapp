import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import PostCard from "../components/PostCard";
import { fetchPost } from "../store/postsSlice";

// Single post page: /post/:id  (this is the link people get when you share a post)
export default function PostPage() {
  const dispatch = useDispatch();
  const { id } = useParams();
  const { singlePost: post, singlePostNotFound } = useSelector((state) => state.posts);

  useEffect(() => {
    dispatch(fetchPost(id));
  }, [id, dispatch]);

  if (singlePostNotFound) return <div className="single-post-page empty-state">This post was deleted or does not exist 😕</div>;
  if (!post) {
    return (
      <div className="section-loader">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div className="single-post-page">
      <PostCard post={post} />
    </div>
  );
}
