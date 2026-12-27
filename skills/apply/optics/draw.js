// Each drawing uses a 240 × 128 local coordinate system. t runs from 0 to 1.
function draw(id, t, alt, guides) {
  const ink = '#183c38', paper = '#fffef8', mint = '#a9e6c7', red = '#bd411d';
  const mix = (a,b) => a + (b-a)*t;
  const rect = (x,y,w,h,r=0,c=ink) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot = (x,y,r,c) => rect(x-r,y-r,r*2,r*2,r,c);
  const line = (d,c=ink,w=3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const txt = (x,y,s,size=18,c=ink,anchor='middle',font='Arial') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" fill="${c}">${s}</text>`;
  let art='', grid='';
  const v = x => { grid += line('M'+x+' 10v108',red,1); };
  const h = y => { grid += line('M10 '+y+'h220',red,1); };
  const cross = (x,y) => { grid += line(`M${x-6} ${y}h12M${x} ${y-6}v12`,red,1.5); };
  switch(id) {
    case 'toggle':
    case 'play': {
      const dir = id==='play' && alt ? -1 : 1;
      art=dot(120,64,42);
      if(id==='toggle' && alt) art+=rect(106,46,10,36,2,paper)+rect(124,46,10,36,2,paper);
      else {
        const x=120+dir*(5*t-15);
        art+=`<path fill="${paper}" d="M${x} 45l${30*dir} 19 -${30*dir} 19Z"/>`;
        cross(x+10*dir,64);
      }
      v(120); break;
    }
    case 'pill': {
      const inset=mix(16,10), end=mix(16,21), width=inset+28+10+67+end;
      const left=120-width/2, cx=alt?left+width-inset-14:left+inset+14;
      art=rect(left,40,width,48,24)+dot(cx,64,14,mint)+line(`M${cx-7} 64l5 5 9 -10`)+txt(alt?left+end+33.5:cx+57.5,70,'Approve',18,paper);
      const center=alt?left+width-24:left+24;
      grid+=`<circle cx="${center}" cy="64" r="23" fill="none" stroke="${red}"/>`;
      v(center);cross(cx,64);break;
    }
    case 'circle':
      art=rect(50,40,48,48)+dot(166,64,24+2*t);h(40);h(88);break;
    case 'chevron':
      art=dot(120,64,40)+line(`M${114-6*t} 46l24 18 -24 18`,paper,6);
      if(alt) art=dot(120,64,40)+line(`M${126+6*t} 46l-24 18 24 18`,paper,6);
      art=art.replace("<path ", '<path stroke-linecap="round" stroke-linejoin="round" ');
      v(120);break;
    case 'stroke':
      art=line('M44 64L66 45L88 64V84H44Z',ink,4)+line('M148 44h44v40h-44ZM148 44l22 18 22 -18',ink,mix(8,4));h(42);h(86);break;
    case 'logo': {
      const a=mix(64,36),b=mix(64,100);
      art=rect(64-a/2,64-a/2,a,a,a/4)+dot(64,64,a/4,mint)+`<g transform="translate(168 64) scale(${b/100})">${txt(0,8,'RADIAL',24)}</g>`;
      h(46);h(82);break;
    }
    case 'corners':
      art=rect(42,16,156,96,28)+rect(52,26,136,76,28-10*t,mint);
      cross(70,44);cross(80-10*t,54-10*t);break;
    case 'switch': {
      const x=alt?138+6*t:102-6*t;
      art=rect(70,38,100,52,26,alt?ink:'#58716c')+dot(x,64,20,paper);v(alt?144:96);cross(x,64);break;
    }
    case 'ring':
      art=rect(54,30,132,68,14+8*t,'#2066ba')+rect(57,33,126,62,11+8*t,paper)+rect(62,38,116,52,14)+txt(120,70,'Continue',18,paper);
      cross(76,52);cross(68+8*t,44+8*t);break;
    case 'border':
      art=rect(30,40,180,48,10)+rect(32,42,176,44,8,paper);
      for(const x of [90,150]) { art+=rect(x-2+t,42,4-2*t,44);v(x); }
      for(const [i,s] of ['S','M','L'].entries()) art+=txt(60+i*60,70,s);break;
    case 'badge': {
      const x=mix(164,alt?148:144), y=mix(22,49);
      art=rect(92,46,56,36,5)+line('M94 50l26 19 26 -19',paper)+rect(x-(alt?16:12),y-12,alt?32:24,24,12,'#a5321d')+txt(x,y+5,alt?'12':'3',14,paper);
      v(148);h(46);break;
    }
    case 'tail': {
      const x=alt?174:66;
      art=rect(38,14,164,48,12)+txt(120,44,'Details',18,paper)+`<path fill="${ink}" d="M${mix(120,x)} 74l-14 -14h28Z"/>`+dot(x,97,12);v(x);break;
    }
    case 'cap':
      art=txt(100,75,alt?'Flag':'FLAG',32,ink,'start')+dot(73,59+4.5*t,16);h(52);h(75);break;
    case 'overshoot':
      art=rect(56,36,9,56)+rect(94,36,9,56)+rect(65,60,29,8)+`<ellipse cx="156" cy="64" rx="23" ry="${24+2*t}" stroke="${ink}" stroke-width="8" fill="none"/>`;h(36);h(92);break;
    case 'numbers': {
      const d=alt?'8':'1',w=mix(alt?23:16,23);
      art=txt(120-w,76,d,36)+txt(120,76,d,36)+txt(120+w/2+8,74,'min',22,ink,'start');v(131.5);break;
    }
    case 'quote':
      art=txt(48-10*t,58,'“Start here.',25,ink,'start','Georgia')+txt(48,87,'Take a seat.”',25,ink,'start','Georgia');v(48);break;
    case 'decimal':
      ['9.5','12.08','2.125'].forEach((s,i)=>{art+=txt(162-14.4*(2-i)*t,43+29*i,s,24,ink,'end','Courier New');});v(111.6);break;
    case 'wrap': {
      const y=alt?43:54;
      art=rect(34,y-15.2+(alt?22:11)*(1-t),18,18,4);
      ['Send updates','about events','near me'].slice(0,alt?3:2).forEach((s,i)=>{art+=txt(64,y+i*22,s,18,ink,'start');});h(y-6.2);break;
    }
    case 'progress': {
      const w=alt?0:5.4;
      art=rect(30,45,180,20,10,'#c6d7ce')+`<svg x="30" y="45" width="${mix(20,w)}" height="20" overflow="hidden">${rect(0,0,180,20,10)}</svg>`+txt(120,94,alt?'0%':'3%');v(30+w);break;
    }
    case 'loading': {
      const w=alt?mix(52,116):116;
      art=rect(18,40,w,48,10)+(alt?line(`M${18+w/2} 52a12 12 0 1 0 12 12`,paper):txt(76,70,'Save file',18,paper))+txt(70+w,70,'Cancel',17);v(134);break;
    }
    case 'dropdown':
      art=rect(22,39,196,50,10)+txt(38,70,alt?'All locations':'City',18,paper,'start')+line(`M${mix(alt?149:83,186)} 60l8 8 8 -8`,mint);v(194);break;
    case 'tabs': {
      const x=alt?170:70,w=mix(100,alt?47:38);
      art=txt(70,64,'Files')+txt(170,64,'Notes')+rect(x-w/2,72,w,3,1.5);v(x-50);v(x+50);break;
    }
    case 'slider':
      art=rect(30+12*t,61,180-24*t,6,3,'#99b7ad')+`<svg x="30" width="180" height="128" overflow="hidden">${dot(alt?180-12*t:12*t,64,12)}</svg>`;v(30);v(210);break;
    default: throw Error('Missing illustration: '+id);
  }
  return `<svg viewBox="0 0 240 128" aria-hidden="true">${art}${guides?'<g stroke-dasharray="3 2">'+grid+'</g>':''}</svg>`;
}
if (typeof module !== "undefined") module.exports = draw;
