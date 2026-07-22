'use client';

import { useEffect, useState } from 'react';

interface Post {
  id: string;
  title: string;
  content: string;
  image: string | null;
  author: string;
  created_at: string;
}

export default function LatestPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch('/api/posts');
        const data = await res.json();
        if (active) setPosts(data.posts ?? []);
      } catch {
        // fail silently on the public home page
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  if (!loading && posts.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="inline-block px-3 py-1 select-none rounded-full bg-primary-500/10 text-primary-500 text-xs font-medium mb-3 tracking-wide uppercase">
            Latest Updates
          </span>
          <h2 className="text-2xl select-none sm:text-3xl lg:text-4xl font-bold text-dark dark:text-white tracking-tight">
            News &amp; Posts
          </h2>
          <p className="text-sm sm:text-base select-none text-gray-500 dark:text-gray-400 mt-3">
            Stay up to date with the latest announcements from our team.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-gray-100 dark:bg-gray-800" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-3/4 bg-gray-100 dark:bg-gray-800 rounded" />
                  <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded" />
                  <div className="h-3 w-2/3 bg-gray-100 dark:bg-gray-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {posts.map((post) => (
              <article
                key={post.id}
                className="group rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-dark-secondary overflow-hidden flex flex-col hover:shadow-xl hover:shadow-primary-500/5 hover:-translate-y-1 hover:border-primary-500/30 transition-all duration-300"
              >
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {post.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary-500/15 to-primary-500/5 flex items-center justify-center text-4xl">
                      📰
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <h3 className="font-semibold text-base sm:text-lg text-dark dark:text-white line-clamp-2 group-hover:text-primary-500 transition-colors duration-200">
                    {post.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-3 flex-1">
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                      <span className="w-6 h-6 rounded-full bg-primary-500/10 text-primary-500 flex items-center justify-center text-[10px] font-semibold uppercase">
                        {post.author?.charAt(0) ?? '?'}
                      </span>
                      {post.author}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(post.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
