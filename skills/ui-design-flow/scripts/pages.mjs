import { die } from './lib.mjs';

// "home=,about=about" -> [{ name, url }]. Paths have no leading slash, because Git Bash on
// Windows rewrites "home=/" into a folder on disk before this script sees it.
export function pageList({ url, pages }) {
  if (typeof url !== 'string' || typeof pages !== 'string') die('Need --url and --pages "home=,about=about"');
  return pages.split(',').map(entry => {
    const at = entry.indexOf('=');
    const name = entry.slice(0, at).trim();
    if (at < 1 || !/^[\w-]+$/.test(name)) die(`Bad page entry "${entry}". Use name=path, with letters, digits, - or _ in the name.`);
    const path = entry.slice(at + 1).trim();
    if (/^[a-z]:|\\/i.test(path)) die(`"${path}" is a folder on disk, not a page. Write the path without its leading slash: home= or about=about.`);
    return { name, url: new URL(path.replace(/^\/*/, '/'), url).href };
  });
}
