const fs=require('fs'),path=require('path');const root=path.join(__dirname,'site'),p=path.join(root,'diem-tin-ngay','preview'),a=path.join(root,'assets');
for(const n of ['newsmonitor.js','newsmonitor.css']){if(fs.existsSync(path.join(a,n)))throw Error('Unexpected existing '+n);fs.copyFileSync(path.join(p,n),path.join(a,n));}
let h=fs.readFileSync(path.join(root,'index.html'),'utf8');function once(s,a,b){if(s.split(a).length!==2)throw Error('Expected one '+a);return s.replace(a,b);}
const ver='0.3';const asset=/src="(assets\/content\.js[^"]*)"/.exec(h);if(!asset)throw Error('content script not found');
h=once(h,'</head>','<link rel="stylesheet" href="assets/newsmonitor.css?v='+ver+'"><script defer src="assets/newsmonitor.js?v='+ver+'"></script></head>');
h=once(h,'<a href="#daily">','<a href="/diem-tin-ngay/">');
fs.writeFileSync(path.join(root,'index.html'),h,'utf8');
let page=fs.readFileSync(path.join(p,'index.html'),'utf8');
page=once(page,'<meta name="robots" content="noindex,nofollow">','<meta name="description" content="Tra cứu điểm tin phòng vệ thương mại theo ngày, tuần, tháng và thị trường.">');
page=page.replace(/<title>[^<]*<\/title>/,'<title>Điểm tin phòng vệ thương mại | CIEW</title>');
page=page.replace(/<span>XEM TH[^<]*<\/span>/,'<span>ĐIỂM TIN PHÒNG VỆ THƯƠNG MẠI</span>');
page=page.replace(/<p class="nm-preview-note">[^<]*<\/p>/,'<p class="nm-preview-note">Thông tin tổng hợp phục vụ tra cứu · Không phải cảnh báo chính thức.</p>');
page=once(page,'href="newsmonitor.css?v=0.3"','href="/assets/newsmonitor.css?v=0.3"');
page=once(page,'src="newsmonitor.js?v=0.3"','src="/assets/newsmonitor.js?v=0.3"');
page=once(page,'src="/assets/content.js"','src="/'+asset[1]+'"');
const out=path.join(root,'diem-tin-ngay','index.html');if(fs.existsSync(out))throw Error('Unexpected existing daily route');fs.writeFileSync(out,page,'utf8');
if(/XEM TH|noindex|Xem thử/.test(page))throw Error('Preview label remains');console.log('STAGE: home + daily + 2 assets; preview unchanged');
