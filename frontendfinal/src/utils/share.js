// Copies the post's link (/post/:id) so it can be pasted anywhere (WhatsApp, email...)
export const copyPostLink = (postId) => navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
