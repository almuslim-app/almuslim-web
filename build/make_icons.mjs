import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const svg = fs.readFileSync('/workspace/app/assets/icons/icon.svg','utf8');
const sizes = [[192,'icon-192.png'],[512,'icon-512.png'],[180,'icon-180.png']];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage();
for (const [size,name] of sizes) {
  await p.setViewport({width:size,height:size,deviceScaleFactor:1});
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('width="512" height="512"',`width="${size}" height="${size}"`)}</body></html>`);
  await p.screenshot({path:`/workspace/app/assets/icons/${name}`, omitBackground:true});
  console.log(name);
}
// maskable: content scaled to 78% inside a full-bleed green square
const inner = svg.replace(/<rect width="512" height="512" rx="116" fill="url\(#bg\)"\/>/,'<rect width="512" height="512" fill="url(#bg)"/>');
await p.setViewport({width:512,height:512,deviceScaleFactor:1});
await p.setContent(`<html><body style="margin:0">${inner.replace('width="512" height="512" viewBox="0 0 512 512"','width="512" height="512" viewBox="-60 -60 632 632"')}</body></html>`);
await p.screenshot({path:'/workspace/app/assets/icons/icon-maskable-512.png'});
console.log('maskable');
await b.close();
