import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const createNewsSitemap = (articles, now=new Date())=>{
 const timeZone="Africa/Johannesburg";
 const today=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
 const yesterday=new Date(Date.parse(today+"T00:00:00Z")-86400000).toISOString().slice(0,10);
 const xml=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
 const fresh=article=>{
   if(article["@type"]!=="NewsArticle"||!article.headline||!article.mainEntityOfPage||!article.datePublished)return false;
   const date=article.datePublished;
   if(/^\d{4}-\d{2}-\d{2}$/.test(date))return date===today||date===yesterday;
   if(!/(?:Z|[+-]\d{2}:\d{2})$/.test(date))return false;
   const age=now.valueOf()-Date.parse(date);
   return age>=0&&age<48*3600000;
 };
 const recent=[...new Map(articles.filter(fresh).map(a=>[a.mainEntityOfPage,a])).values()].sort((a,b)=>b.datePublished.localeCompare(a.datePublished)||a.mainEntityOfPage.localeCompare(b.mainEntityOfPage)).slice(0,1000);
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${recent.map(a=>`  <url>\n    <loc>${xml(a.mainEntityOfPage)}</loc>\n    <news:news>\n      <news:publication><news:name>AFTERIIMAGE.</news:name><news:language>en</news:language></news:publication>\n      <news:publication_date>${xml(a.datePublished)}</news:publication_date>\n      <news:title>${xml(a.headline)}</news:title>\n    </news:news>\n  </url>\n`).join("")}</urlset>\n`;
};

function readArticles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return readArticles(path);
    if (entry.name !== "index.html") return [];
    const html = readFileSync(path, "utf8");
    const markup = /<script type="application\/ld\+json">\s*(\{[\s\S]*?\})\s*<\/script>/g;
    return Array.from(html.matchAll(markup), match => JSON.parse(match[1]));
  });
}

// Run from the repository root before committing each editorial release.
const articles = ["stories", "anatomy"].flatMap(readArticles);
writeFileSync("news-sitemap.xml", createNewsSitemap(articles));
