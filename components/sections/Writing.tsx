import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getPosts } from "@/lib/medium";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export default async function Writing() {
  const posts = await getPosts();

  /* If Medium is unreachable, hide the section rather than show an empty one. */
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-white/10 py-16 sm:py-24" id="writing">
      <div className="site-container grid gap-8 lg:grid-cols-12 lg:gap-12">
        <h2 className="section-kicker self-start text-[#F7F4EF]/50 lg:col-span-3">Writing</h2>

        <div className="lg:col-span-9">
          <ul className="border-b border-white/10">
            {posts.map((post, i) => (
              <li key={post.url}>
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[1fr_auto] items-start gap-x-4 border-t border-white/10 py-6 sm:grid-cols-[2.5rem_1fr_6rem_1.25rem] sm:gap-x-6 sm:py-7"
                  aria-label={`${post.title} — read on Medium`}
                >
                  <span className="hidden pt-1.5 font-mono text-xs text-[#E74C3C] sm:block">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    {i === 0 && (
                      <span className="mb-2.5 inline-block rounded-full bg-[#E74C3C]/15 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[#E74C3C]">
                        Latest
                      </span>
                    )}
                    <h3 className="text-balance font-[var(--font-syne)] text-xl font-bold leading-tight tracking-[-0.025em] text-[#F7F4EF] transition-colors group-hover:text-white sm:text-2xl">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-2 max-w-2xl text-[0.95rem] leading-7 text-[#F7F4EF]/60">
                        {post.excerpt}
                      </p>
                    )}
                    <p className="mt-2 text-xs leading-5 text-[#F7F4EF]/45">
                      <span className="sm:hidden">
                        {formatDate(post.date)} · {post.minutes} min read
                      </span>
                      <span className="hidden sm:inline">
                        {post.tags.slice(0, 4).join(" · ")}
                      </span>
                    </p>
                  </div>

                  <span className="hidden pt-2 text-sm text-[#F7F4EF]/50 sm:block">
                    <span className="block">{formatDate(post.date)}</span>
                    <span className="block text-xs text-[#F7F4EF]/35">{post.minutes} min read</span>
                  </span>

                  <ArrowUpRight
                    size={20}
                    className="mt-1 text-[#F7F4EF]/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E74C3C]"
                  />
                </a>
              </li>
            ))}
          </ul>

          <a
            href={siteConfig.medium}
            target="_blank"
            rel="noopener noreferrer"
            id="writing-more"
            className="pill-btn pill-btn-light mt-8 w-full justify-between sm:w-auto sm:justify-start"
          >
            <span className="pill-label">More on Medium</span>
            <span className="pill-arrow">
              <ArrowUpRight size={16} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
