const BASE="https://www.novel543.com";

async function request(url,retry=3){
    try{
        let r = await fetch(url,{
            headers:{
                "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
                "Accept":"text/html,application/xhtml+xml",
                "Accept-Language":"en-US,en;q=0.9",
                "Referer":BASE,
                "Origin":BASE
            }
        });
        return await r.text();
    }catch(e){
        if(retry>0) return request(url,retry-1);
        return "";
    }
}

async function search(keyword){
    let html = await request(BASE + "/search?keyword=" + encodeURIComponent(keyword));
    let doc  = new DOMParser().parseFromString(html, "text/html");
    let list = [];
    doc.querySelectorAll("a").forEach(a => {
        let href = a.href;
        if(!href.includes(BASE)) return;
        let name = a.textContent.trim();
        if(name.length < 2) return;
        let img = a.querySelector("img");
        list.push({
            name,
            url: href,
            cover: img ? img.src : ""
        });
    });
    return list;
}

async function getChapters(url){
    let html = await request(url);
    let doc  = new DOMParser().parseFromString(html, "text/html");
    let chapters = [];
    doc.querySelectorAll("a").forEach(a => {
        let href = a.href;
        if(!href.includes(".html")) return;
        chapters.push({
            name: a.textContent.trim(),
            url: href
        });
    });
    return chapters.reverse();
}

async function getPages(url){
    let pages = [];
    await loadPage(url, pages);
    return { text: pages.join("\n\n") };
}

async function loadPage(url, arr){
    let html = await request(url);
    let doc  = new DOMParser().parseFromString(html, "text/html");
    let node = doc.querySelector("#content") || doc.querySelector(".content");
    if(node) arr.push(node.innerText.trim());
    let next = null;
    doc.querySelectorAll("a").forEach(a => {
        if(a.textContent.includes("下一")) next = a.href;
    });
    if(next) await loadPage(next, arr);
}
