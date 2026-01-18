import { Link } from "react-router-dom";

import type { PostDto } from "../api/client";
import { formatDate } from "../utils/formatDate";

type Props = {
  post: PostDto;
};

export default function PostCard({ post }: Props) {
  const gradient = `linear-gradient(135deg, ${post.cover.a}, ${post.cover.b})`;

  return (
    <article className="group h-full overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/blog/${post.id}`} className="flex h-full flex-col">
        <div className="relative h-40 w-full overflow-hidden sm:h-48">
          {post.image ? (
            <img
              src={post.image}
              alt={post.imageAlt || post.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
              style={{ background: gradient }}
            />
          ) : (
            <div className="h-full w-full" style={{ background: gradient }} />
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200">
            {post.category || "пост"}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              {post.city} • {formatDate(post.date)}
            </span>
            <span>{post.readTime || "—"}</span>
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-slate-900 transition group-hover:text-sky-700 sm:text-xl">
            {post.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </article>
  );
}
