/* ════════════════ THE BIG SCREEN ════════════════════════════════════════
   The half of the game that only a host needs: reading and building
   quizzes, running the room, the results, the last lap and the sounds of
   the place. index.html fetches this file (see Pack there); a phone that
   joins a game never does. The band is next door, in band.js, and what
   each look adds is in looks/.
   ═══════════════════════════════════════════════════════════════════════ */
"use strict";

/* qrcode-generator v1.4.4 by Kazuhiko Arase (MIT license, https://github.com/kazuhikoarase/qrcode-generator)
   inlined so the lobby's scan-to-join QR code needs no extra CDN request. */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});

/* ════════════════ QUIZ PARSER ═══════════════════════════════════════════
   Format (documented on the setup screen):
     # Quiz Title
     ## Q1 | 20s          <- "| 20s" optional, default 20
     Question text (one or more lines)
     - Option A *         <- trailing * (or ✓ / ✔) marks the correct one
     - Option B
   Five more question types via header flags:
     ## Q2 | poll         <- opinion poll: options but NO correct answer
     ## Q3 | closest      <- everyone guesses a number; instead of options,
     = 1665                  give the answer as "= number" (closest wins)
     ## Q4 | multi        <- pick-all-that-apply: mark EACH correct
                             option with * (players toggle, then lock in)
     ## Q5 | type         <- players type the answer; "-" lines list the
                             accepted spellings (case/accents forgiven)
     ## Q6 | cloud        <- opinion word cloud: no options, everyone
                             types a word and the reveal builds a cloud
   A picture with "= 62%, 38%" under it is tap-the-spot (find that point);
   a picture and "| vote" has no right answer: everyone taps their pick,
   counted by spot or, for a question about colours, by the colour under
   each tap ("| vote by spot" and "| vote by colour" say which).
   ═══════════════════════════════════════════════════════════════════════ */
/* Settings ("30s", "read 5s", "x2", and the legacy type words) live at the
   END of a title or "##" line. They're read right to left and we stop at
   the first token that isn't one, so ordinary punctuation inside a
   question — "…of France, roughly?", "Name a film - any film" — is never
   mistaken for syntax. Any of | / ; , · – — or a spaced hyphen separates
   them, or nothing at all: "## Which ocean? 30s x2" reads the same as
   "## Which ocean? | 30s | x2". Words that could plausibly end a real
   question (poll, double…) are only read as settings after a separator. */
const SETTING_SPLIT = /(\s*(?:[|/;·–—]|,|\s-\s)\s*)/;
function readSetting(tok, hasSep){
  const t = String(tok).trim();
  if (!t) return null;
  if (/^x2$/i.test(t)) return { x2: true };
  const r = t.match(/^read\s*(\d+)\s*s?$/i);
  if (r) return { preview: +r[1] };
  const d = t.match(/^(\d+)\s*s$/i);
  if (d) return { dur: +d[1] };
  if (!hasSep) return null;          // the rest need an explicit separator
  if (/^double$/i.test(t)) return { x2: true };
  if (/^quiz$/i.test(t)) return { type: 'quiz' };
  if (/^spot$/i.test(t)) return { type: 'spot' };
  const v = t.match(/^(?:tap\s+)?vote(?:\s+by\s+(colou?r|spot|place))?$/i);
  if (v) return { type: 'vote', by: !v[1] ? null : /^c/i.test(v[1]) ? 'colour' : 'spot' };
  if (/^poll$/i.test(t)) return { type: 'poll' };
  if (/^closest$/i.test(t)) return { type: 'closest' };
  if (/^multi$/i.test(t)) return { type: 'multi' };
  if (/^typed?$/i.test(t)) return { type: 'typed' };
  if (/^(word)?cloud$/i.test(t)) return { type: 'cloud' };
  const n = t.match(/^(\d+)$/);
  return n ? { dur: +n[1] } : null;
}
function stripSettings(line){
  const got = { text: '', dur: null, preview: null, type: null, by: null, x2: false, bad: null };
  const parts = String(line).split(SETTING_SPLIT);   // [seg, sep, seg, sep, …]
  const take = s => {
    if (s.x2) got.x2 = true;
    if (s.dur != null) got.dur = s.dur;
    if (s.preview != null) got.preview = s.preview;
    if (s.type){ got.type = s.type; got.by = s.by || null; }
  };
  // Peel separated segments off the end while they read as settings
  while (parts.length > 1){
    const s = readSetting(parts[parts.length - 1], true);
    if (!s) break;
    take(s); parts.length -= 2;                      // drop the segment and its separator
  }
  let text = parts.join('').trim();
  // …then peel bare, space-separated ones off whatever is left. A bare
  // duration is the one token that could plausibly end a real question
  // ("Name a band from the 30s"), so it only counts when what precedes it
  // is a finished sentence — "Which ocean is the largest? 30s".
  for (;;){
    const m = text.match(/^(.*?)\s+(read\s*\d+\s*s?|\d+\s*s|x2)$/i);
    if (!m) break;
    if (/^\d+\s*s$/i.test(m[2]) && !/[?!.:]$/.test(m[1].trim())) break;
    const s = readSetting(m[2], false);
    if (!s) break;
    take(s); text = m[1].trim();
  }
  got.text = text;
  if (got.dur != null && !(got.dur >= 1 && got.dur <= 300)) got.bad = `answer timer "${got.dur}s" must be between 1s and 300s`;
  if (got.preview != null && !(got.preview >= 0 && got.preview <= 30)) got.bad = `reading time "read ${got.preview}s" must be between 0s and 30s`;
  return got;
}

// Opinions, not answers: nobody is right or wrong, nobody scores
const isTapVote = q => q.type === 'spot' && !!q.vote;
const unscored = q => q.type === 'poll' || q.type === 'cloud' || isTapVote(q);
// What makes two taps the same vote: the same spot, or the same colour
// under them wherever they are (every bit of red on a rainbow is red).
// Unless the host said, a question that asks about colour counts colours.
const voteBy = q => q.by || (/\b(colou?rs?|shades?|hues?)\b/i.test(q.text || '') ? 'colour' : 'spot');
function parseQuiz(text){
  const lines = (text || '').split(/\r?\n/);
  const errors = [], questions = [];
  let title = '', cur = null;
  let defDur = 20, defPreview = PREVIEW_SECS;   // set once on the title line

  const finalize = q => {
    if (!q) return;
    // "## Ask something?" followed straight by options means the header IS
    // the question. A header followed by its own text line is the older
    // label-then-text shape, and still works.
    if (!q.text) q.text = q.head || '';
    else if (q.head) q.label = q.head;
    q.label = q.label || 'Q' + (questions.length + 1);
    const who = q.label;
    // Infer the type from the shape of what was written, unless a flag said
    // otherwise. Everything below is unambiguous, so no type ever has to be
    // spelled out; the setup screen echoes back what each question became.
    // "| vote" asks for opinions. With answers under it that's a poll; on a
    // picture, everyone taps their pick.
    if (q.type === 'vote'){
      q.type = q.options.length ? 'poll' : 'spot';
      q.vote = q.type === 'spot';
    }
    if (!q.type){
      if (q.spot) q.type = 'spot';
      else if (q.target !== undefined) q.type = 'closest';
      else if (q.accepted.length) q.type = 'typed';
      else if (!q.options.length) q.type = 'cloud';
      else if (q.corrects.length === 0) q.type = 'poll';
      else if (q.corrects.length === 1) q.type = 'quiz';
      else q.type = 'multi';
      q.inferred = true;
    }
    if (!q.text) errors.push(`${who}: question text is missing. Write it on the "##" line.`);
    if (isTapVote(q)){
      if (!q.image) errors.push(`${who}: a vote needs a picture to tap. Paste a screenshot or add an image link, or list "-" options to make it a poll.`);
      if (q.spot || q.target !== undefined || q.accepted.length) errors.push(`${who}: a vote has no right answer. Remove its "=" line, or remove "vote" to make it a question with an answer.`);
    } else if (q.type === 'spot'){
      if (!q.image) errors.push(`${who}: a tap-the-spot question needs a picture. Paste a screenshot or add an image link.`);
      else if (!q.spot) errors.push(`${who}: set the spot players have to find, as "= 62%, 38%" (across, down). If there's no right answer, write "vote" instead of "spot".`);
      if (q.options.length) errors.push(`${who}: tap-the-spot questions take no "-" options. Everyone taps the picture instead.`);
    } else if (q.type === 'closest'){
      if (q.target === undefined) errors.push(`${who}: a closest-guess question needs its answer as "= number" (e.g. "= 1665"), or a range like "= 275-300".`);
      if (q.options.length) errors.push(`${who}: closest-guess questions take a "= number" line, not "-" options.`);
    } else if (q.type === 'cloud'){
      if (q.options.length) errors.push(`${who}: word-cloud questions take no "-" options. Everyone types their own answer.`);
    } else if (q.type === 'typed'){
      // Accepted answers come from "= Paris" lines, or from "-" options on
      // a quiz that spelled out "| type" the old way.
      if (!q.accepted.length) q.accepted = q.options.slice();
      if (!q.accepted.length) errors.push(`${who}: list at least one accepted answer, e.g. "= Paris" (more "=" lines add alternate spellings).`);
      q.options = q.accepted;
      q.correct = -1;
    } else {
      const most = q.type === 'poll' ? POLL_MAX : 4;
      if (q.options.length < 2 || q.options.length > most){
        errors.push(`${who}: has ${q.options.length} option(s), and needs between 2 and ${most}.`
          + (q.type !== 'poll' && q.options.length > 4 ? ' Polls can take up to ' + POLL_MAX + '. Drop the * to make it one.' : ''));
      }
      if (q.type === 'poll'){
        if (q.correct >= 0) errors.push(`${who}: polls have no correct answer. Remove the * from the options.`);
      } else if (q.type === 'multi'){
        if (!q.corrects.length) errors.push(`${who}: mark each correct answer with * (at least one). Multi means pick all that apply.`);
        q.correct = -1;
      } else if (q.correct < 0){
        errors.push(`${who}: no correct answer marked. End one option with * (e.g. "- Paris *"), or leave every * off to make it an opinion poll.`);
      }
    }
    if (q.x2 && unscored(q)) errors.push(`${who}: polls, word clouds and picture votes score no points. Remove "x2".`);
    questions.push(q);
  };

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    if (/^#\s+/.test(line) && !/^##/.test(line)) {
      const s = stripSettings(line.replace(/^#\s+/, ''));
      title = s.text.trim();
      // Timings on the title line become the default for every question
      if (s.dur != null) defDur = s.dur;
      if (s.preview != null) defPreview = s.preview;
      if (s.bad) errors.push(`Line ${i+1}: ${s.bad}.`);
      return;
    }
    if (/^##(\s|$)/.test(line)) {
      finalize(cur);
      const s = stripSettings(line.replace(/^##\s*/, ''));
      if (s.bad) errors.push(`Line ${i+1}: ${s.bad}.`);
      cur = { head: s.text, label: '', line: i, duration: s.dur != null ? s.dur : defDur,
              preview: s.preview != null ? s.preview : defPreview,
              type: s.type, by: s.by, x2: s.x2, inferred: false, image: '', ansImage: '',
              text: '', options: [], accepted: [], correct: -1, corrects: [] };
      return;
    }
    // A picture for the question: markdown ![](url), or a bare image link.
    // ![answer](url) is the answer's picture instead — kept back until the
    // reveal, so it can show the thing everyone was guessing at.
    const mdImg = line.match(/^!\[([^\]]*)\]\(\s*(\S+?)\s*\)$/);
    const bareImg = line.match(/^(https?:\/\/\S+\.(?:png|jpe?g|gif|webp|svg|avif)(?:\?\S*)?|data:image\/\S+)$/i);
    if (mdImg || bareImg) {
      const url = (mdImg ? mdImg[2] : bareImg[1]).trim();
      const forAnswer = !!mdImg && /^(answer|reveal)$/i.test(mdImg[1].trim());
      if (!cur) { errors.push(`Line ${i+1}: found a picture before any "##" question.`); return; }
      if (/^shot-\d+$/.test(url)){
        // A pasted screenshot, held as an attachment rather than in the text
        if (!Shots.items.has(url)){
          errors.push(`Line ${i+1}: ${url} isn't attached any more. Paste the screenshot again.`);
          return;
        }
      } else if (!/^(https:\/\/|data:image\/)/i.test(url)){
        errors.push(`Line ${i+1}: pictures must be https:// links. "${url.slice(0, 40)}" won't load.`);
        return;
      }
      if (forAnswer){
        if (cur.ansImage){ errors.push(`Line ${i+1}: only one answer picture per question.`); return; }
        cur.ansImage = url;
        return;
      }
      if (cur.image){ errors.push(`Line ${i+1}: only one picture per question (use ![answer](…) for a picture that appears with the answer).`); return; }
      cur.image = url;
      return;
    }
    if (/^=\s*/.test(line)) {
      if (!cur) { errors.push(`Line ${i+1}: found a "=" answer before any "##" question.`); return; }
      const body = line.replace(/^=\s*/, '').trim();
      if (!body){ errors.push(`Line ${i+1}: "=" needs an answer after it, e.g. "= 1665" or "= Paris".`); return; }
      const pt = body.match(/^(\d+(?:\.\d+)?)\s*%\s*[, ]\s*(\d+(?:\.\d+)?)\s*%(?:\s*(?:±|\+-)\s*(\d+(?:\.\d+)?)\s*%)?$/);
      if (pt){
        if (cur.spot){ errors.push(`Line ${i+1}: only one spot per question.`); return; }
        cur.spot = { x: +pt[1], y: +pt[2], r: pt[3] ? +pt[3] : SPOT_RADIUS };
        if (cur.spot.x > 100 || cur.spot.y > 100) errors.push(`Line ${i+1}: a spot is a percentage across and down the picture, so both need to be 100% or less.`);
        return;
      }
      // Two numbers joined by - – — or "to" make a closest-guess range
      const rng = body.match(/^(-?\d+(?:[.,]\d+)?)\s*(?:-|–|—|to)\s*(-?\d+(?:[.,]\d+)?)$/i);
      if (rng && !cur.accepted.length){
        let a = Number(rng[1].replace(',', '.')), b = Number(rng[2].replace(',', '.'));
        if (a > b) [a, b] = [b, a];
        cur.target = a;
        cur.targetHi = b !== a ? b : undefined;
        return;
      }
      const num = body.match(/^(-?\d+(?:[.,]\d+)?)$/);
      // A number is a closest-guess target; anything else is an accepted
      // typed answer, and extra "=" lines are alternate spellings.
      if (num && !cur.accepted.length){ cur.target = Number(num[1].replace(',', '.')); cur.targetHi = undefined; }
      else cur.accepted.push(body);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      if (!cur) { errors.push(`Line ${i+1}: found an answer option before any "##" question.`); return; }
      let opt = line.replace(/^[-*•]\s+/, '').trim();
      let isCorrect = false;
      if (/[✓✔]\s*$/.test(opt)) { isCorrect = true; opt = opt.replace(/[✓✔]\s*$/, '').trim(); }
      else if (/[*+]\s*$/.test(opt)) { isCorrect = true; opt = opt.replace(/[*+]\s*$/, '').trim(); }
      if (!opt) { errors.push(`Line ${i+1}: empty answer option.`); return; }
      if (isCorrect) {
        cur.correct = cur.options.length;
        cur.corrects.push(cur.options.length);
      }
      cur.options.push(opt);
      return;
    }
    if (cur) { cur.text = cur.text ? cur.text + ' ' + line : line; }
    else if (!title) { errors.push(`Line ${i+1}: text found before the "# Title" line. Start your quiz with "# My Quiz".`); }
  });
  finalize(cur);

  if (!questions.length) errors.push('No questions found. Every question starts with a "##" line.');
  return { title: title || 'Untitled Quiz', questions, errors, duration: defDur, preview: defPreview };
}

/* The other direction: turn parsed questions back into the plain text that
   produced them. This is what lets the form builder and the markdown box be
   two views of one document rather than two systems — the builder edits a
   model, this writes the text, and the text stays the single source of
   truth. Per-question timings are emitted only where they differ from the
   quiz-wide defaults, so a builder-made quiz reads as cleanly as a
   hand-written one. */
function quizToText(quiz){
  const dur = quiz.duration || 20, prev = Number.isInteger(quiz.preview) ? quiz.preview : PREVIEW_SECS;
  const head = [`# ${quiz.title || 'My Quiz'}`];
  if (dur !== 20 || prev !== PREVIEW_SECS) head.push(`${dur}s`, `read ${prev}s`);
  const out = [head.join(' | ')];
  (quiz.questions || []).forEach(q => {
    // Blank boxes in the builder aren't answers yet, so they don't get written
    const kept = (q.options || []).map((o, i) => ({ o, i })).filter(x => String(x.o).trim());
    const acc = (q.accepted || []).filter(a => String(a).trim());
    const hasTarget = q.target !== undefined && q.target !== '' && q.target !== null;
    // Types are normally inferred from shape. A half-built question has no
    // shape to read yet — an unfinished "tap the spot" is just a picture —
    // so name the type explicitly until the shape can speak for itself.
    const needsFlag = {
      quiz:    kept.length < 2 || !kept.some(x => x.i === q.correct),
      multi:   kept.length < 2 || !kept.some(x => (q.corrects || []).includes(x.i)),
      poll:    kept.length < 2,
      closest: !hasTarget,
      typed:   !acc.length,
      spot:    !q.spot || isTapVote(q),
      cloud:   false
    }[q.type];
    const bits = [q.text || ''];
    if ((q.duration || dur) !== dur) bits.push(`${q.duration}s`);
    if (Number.isInteger(q.preview) && q.preview !== prev) bits.push(`read ${q.preview}s`);
    if (needsFlag) bits.push(q.type === 'typed' ? 'type' : isTapVote(q) ? 'vote' + (q.by ? ' by ' + q.by : '') : q.type);
    if (q.x2) bits.push('x2');
    out.push('', '## ' + bits.join(' | '));
    if (q.image) out.push(`![](${q.image})`);
    if (q.type === 'spot'){
      if (q.spot && !q.vote) out.push(`= ${q.spot.x}%, ${q.spot.y}%` + (q.spot.r !== SPOT_RADIUS ? ` ± ${q.spot.r}%` : ''));
    } else if (q.type === 'closest'){
      if (hasTarget){
        const hi = q.targetHi;
        // "to" keeps negative ranges readable: "= -10 to -5", not "= -10--5"
        out.push(Number.isFinite(hi) && hi !== q.target ? `= ${q.target}${q.target < 0 || hi < 0 ? ' to ' : '-'}${hi}` : `= ${q.target}`);
      }
    } else if (q.type === 'typed'){
      acc.forEach(a => out.push(`= ${a}`));
    } else if (q.type === 'quiz' || q.type === 'multi' || q.type === 'poll'){
      // Only these three carry "-" answers; the others must never emit any,
      // or a leftover answer box turns into a validation error you can't see.
      kept.forEach(({ o, i }) => {
        const right = q.type === 'multi' ? (q.corrects || []).includes(i) : q.type === 'quiz' && q.correct === i;
        out.push(`- ${o}${right ? ' *' : ''}`);
      });
    }
    if (q.ansImage) out.push(`![answer](${q.ansImage})`);
  });
  return out.join('\n') + '\n';
}

// The example's pictures are drawn right here, not linked from another site:
// a hotlinked photo can vanish or change its rules (Wikimedia's did), and
// the example should work anywhere — offline demo mode included. Loading
// the example files it as an attachment, so the markdown stays short.
const SAMPLE_SATURN = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA2NDAgNDAwJz48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9J3AnIGN4PSczOCUnIGN5PSczMiUnIHI9Jzc1JSc+PHN0b3Agb2Zmc2V0PScwJyBzdG9wLWNvbG9yPScjZmZmMWNmJy8+PHN0b3Agb2Zmc2V0PScuNScgc3RvcC1jb2xvcj0nI2UzYjU2YicvPjxzdG9wIG9mZnNldD0nMScgc3RvcC1jb2xvcj0nIzdhNGIyMicvPjwvcmFkaWFsR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSdyJyB4MT0nMCcgeDI9JzEnPjxzdG9wIG9mZnNldD0nMCcgc3RvcC1jb2xvcj0nI2I4OTc2Nicgc3RvcC1vcGFjaXR5PScuMTUnLz48c3RvcCBvZmZzZXQ9Jy41JyBzdG9wLWNvbG9yPScjZjZlM2I0Jy8+PHN0b3Agb2Zmc2V0PScxJyBzdG9wLWNvbG9yPScjYjg5NzY2JyBzdG9wLW9wYWNpdHk9Jy4xNScvPjwvbGluZWFyR3JhZGllbnQ+PGNsaXBQYXRoIGlkPSdiJz48cmVjdCB3aWR0aD0nNjQwJyBoZWlnaHQ9JzIwMCcvPjwvY2xpcFBhdGg+PGNsaXBQYXRoIGlkPSdmJz48cmVjdCB5PScyMDAnIHdpZHRoPSc2NDAnIGhlaWdodD0nMjAwJy8+PC9jbGlwUGF0aD48Y2xpcFBhdGggaWQ9J2MnPjxjaXJjbGUgY3g9JzMyMCcgY3k9JzIwMCcgcj0nMTA4Jy8+PC9jbGlwUGF0aD48L2RlZnM+PHJlY3Qgd2lkdGg9JzY0MCcgaGVpZ2h0PSc0MDAnIGZpbGw9JyMwNTA3MTMnLz48ZyBmaWxsPScjZmZmJz48Y2lyY2xlIGN4PSc2MCcgY3k9JzUwJyByPScxLjYnLz48Y2lyY2xlIGN4PScxNTAnIGN5PSczMzAnIHI9JzEuMicvPjxjaXJjbGUgY3g9JzU2MCcgY3k9JzcwJyByPScxLjgnLz48Y2lyY2xlIGN4PSc2MDAnIGN5PSczMDAnIHI9JzEuMScvPjxjaXJjbGUgY3g9Jzk1JyBjeT0nMjAwJyByPScxJy8+PGNpcmNsZSBjeD0nNDgwJyBjeT0nMzYwJyByPScxLjQnLz48Y2lyY2xlIGN4PScyNTAnIGN5PSc0MCcgcj0nMScvPjxjaXJjbGUgY3g9JzQyMCcgY3k9JzMwJyByPScxLjInLz48Y2lyY2xlIGN4PSczMCcgY3k9JzM2MCcgcj0nMS4zJy8+PGNpcmNsZSBjeD0nNjEwJyBjeT0nMTgwJyByPScxJy8+PC9nPjxnIHRyYW5zZm9ybT0ncm90YXRlKC0xNiAzMjAgMjAwKSc+PGcgY2xpcC1wYXRoPSd1cmwoI2IpJz48ZWxsaXBzZSBjeD0nMzIwJyBjeT0nMjAwJyByeD0nMjMyJyByeT0nNTgnIGZpbGw9J25vbmUnIHN0cm9rZT0ndXJsKCNyKScgc3Ryb2tlLXdpZHRoPSczMCcvPjxlbGxpcHNlIGN4PSczMjAnIGN5PScyMDAnIHJ4PScxOTYnIHJ5PSc0NicgZmlsbD0nbm9uZScgc3Ryb2tlPScjZDljMDhjJyBzdHJva2Utb3BhY2l0eT0nLjU1JyBzdHJva2Utd2lkdGg9JzEwJy8+PC9nPjxjaXJjbGUgY3g9JzMyMCcgY3k9JzIwMCcgcj0nMTA4JyBmaWxsPSd1cmwoI3ApJy8+PGcgY2xpcC1wYXRoPSd1cmwoI2MpJyBmaWxsPScjNmIzZjFjJz48cmVjdCB4PScyMDAnIHk9JzE1MCcgd2lkdGg9JzI0MCcgaGVpZ2h0PSc5JyBvcGFjaXR5PScuMjInLz48cmVjdCB4PScyMDAnIHk9JzE3Nicgd2lkdGg9JzI0MCcgaGVpZ2h0PScxNCcgb3BhY2l0eT0nLjE2Jy8+PHJlY3QgeD0nMjAwJyB5PScyMjInIHdpZHRoPScyNDAnIGhlaWdodD0nMTAnIG9wYWNpdHk9Jy4yJy8+PHJlY3QgeD0nMjAwJyB5PScyNTAnIHdpZHRoPScyNDAnIGhlaWdodD0nMTYnIG9wYWNpdHk9Jy4xNCcvPjwvZz48ZyBjbGlwLXBhdGg9J3VybCgjZiknPjxlbGxpcHNlIGN4PSczMjAnIGN5PScyMDAnIHJ4PScyMzInIHJ5PSc1OCcgZmlsbD0nbm9uZScgc3Ryb2tlPSd1cmwoI3IpJyBzdHJva2Utd2lkdGg9JzMwJy8+PGVsbGlwc2UgY3g9JzMyMCcgY3k9JzIwMCcgcng9JzE5Nicgcnk9JzQ2JyBmaWxsPSdub25lJyBzdHJva2U9JyNkOWMwOGMnIHN0cm9rZS1vcGFjaXR5PScuNTUnIHN0cm9rZS13aWR0aD0nMTAnLz48L2c+PC9nPjwvc3ZnPg==';
const SAMPLE_RAINBOW = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc2NDAnIGhlaWdodD0nNDAwJyB2aWV3Qm94PScwIDAgNjQwIDQwMCc+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSdzJyB4Mj0nMCcgeTI9JzEnPjxzdG9wIG9mZnNldD0nMCcgc3RvcC1jb2xvcj0nIzdjYzBmNScvPjxzdG9wIG9mZnNldD0nMScgc3RvcC1jb2xvcj0nI2U2ZjVmZicvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSc2NDAnIGhlaWdodD0nNDAwJyBmaWxsPSd1cmwoI3MpJy8+PGcgZmlsbD0nbm9uZScgc3Ryb2tlLXdpZHRoPSczMCc+PGNpcmNsZSBjeD0nMzIwJyBjeT0nMzkyJyByPScyOTAnIHN0cm9rZT0nI2U1MzgzYicvPjxjaXJjbGUgY3g9JzMyMCcgY3k9JzM5Micgcj0nMjYwJyBzdHJva2U9JyNmNzdmMDAnLz48Y2lyY2xlIGN4PSczMjAnIGN5PSczOTInIHI9JzIzMCcgc3Ryb2tlPScjZmZkNjBhJy8+PGNpcmNsZSBjeD0nMzIwJyBjeT0nMzkyJyByPScyMDAnIHN0cm9rZT0nIzM4YjAwMCcvPjxjaXJjbGUgY3g9JzMyMCcgY3k9JzM5Micgcj0nMTcwJyBzdHJva2U9JyMxZDdjZTAnLz48Y2lyY2xlIGN4PSczMjAnIGN5PSczOTInIHI9JzE0MCcgc3Ryb2tlPScjNGIzZmJmJy8+PGNpcmNsZSBjeD0nMzIwJyBjeT0nMzkyJyByPScxMTAnIHN0cm9rZT0nIzliM2ZkNicvPjwvZz48cGF0aCBkPSdNMCAzNzJRMTYwIDM0NCAzMjAgMzY2VDY0MCAzNjBWNDAwSDBaJyBmaWxsPScjNWFhODRhJy8+PGcgZmlsbD0nI2ZmZic+PGcgdHJhbnNmb3JtPSd0cmFuc2xhdGUoMjAgMzUyKSBzY2FsZSgwLjk1KSc+PGNpcmNsZSByPSczNCcvPjxjaXJjbGUgY3g9JzM4JyBjeT0nLTE0JyByPSc0MicvPjxjaXJjbGUgY3g9Jzg0JyBjeT0nMicgcj0nMzQnLz48cmVjdCB4PSctMjQnIHk9JzAnIHdpZHRoPScxMzInIGhlaWdodD0nMzQnIHJ4PScxNycvPjwvZz48ZyB0cmFuc2Zvcm09J3RyYW5zbGF0ZSg1MjAgMzUwKSBzY2FsZSgwLjk1KSc+PGNpcmNsZSByPSczNCcvPjxjaXJjbGUgY3g9JzM4JyBjeT0nLTE0JyByPSc0MicvPjxjaXJjbGUgY3g9Jzg0JyBjeT0nMicgcj0nMzQnLz48cmVjdCB4PSctMjQnIHk9JzAnIHdpZHRoPScxMzInIGhlaWdodD0nMzQnIHJ4PScxNycvPjwvZz48L2c+PC9zdmc+';
const SAMPLE_QUIZ = `# Friday Team Quiz | 20s | read 5s

## What is the capital of France?
- Paris *
- London
- Berlin
- Madrid

## Which planet is this?
![](${SAMPLE_SATURN})
- Saturn *
- Jupiter
- Neptune

## Where would you rather be stranded? 25s
- A desert island
- A space station
- A haunted castle
- The North Pole
- A runaway train
- A lighthouse
- A submarine
- A hot air balloon
- A jungle treehouse
- Somewhere with wifi

## How many bones are in the adult human body?
= 206

## Which of these are planets?
- Mars *
- Pluto
- Venus *
- The Moon

## Which planet is known as the Red Planet?
= Mars
= the red planet

## Which colour of the rainbow is your favourite? | vote
![](${SAMPLE_RAINBOW})

## Describe this quiz in one word!

## Which ocean is the largest? x2
- Pacific *
- Atlantic
- Indian
- Arctic`;

/* Scoring: correct = 500–1000 pts, scaled by speed. Wrong = 0. */
function scoreFor(elapsed, duration){
  const frac = Math.max(0, Math.min(1, elapsed / duration));
  return Math.round(1000 * (1 - frac / 2));
}
const BY_NAME = new Intl.Collator().compare;
const POLL_MAX = 10;   // polls may list this many options; every other type stays at 4
const SPOT_RADIUS = 10;   // default "close enough", as a % of the picture's width

// Reveal-phase writes are merges, so every flag is reset explicitly each
// time — otherwise a stale poll/closest/multi/typed flag from one question
// would leak into the next reveal.
const REVEAL_RESET = { correct: -1, dist: null, poll: false, closest: false, spot: false, target: null, targetHi: null, multi: false, corrects: null, typed: false, cloud: false, vote: false, picked: 0, fave: null, answerText: null };
function spawnFloat(emo){
  const d = document.createElement('div');
  d.className = 'floatemo';
  d.textContent = emo;
  d.style.left = (4 + Math.random() * 88) + 'vw';
  d.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
  d.style.animationDuration = (2.4 + Math.random() * 1.6) + 's';
  document.body.appendChild(d);
  d.addEventListener('animationend', () => d.remove());
}
/* Curated palettes: [background, accent/CTA, answer 3, answer 4].
   Text colors are computed automatically, so every combo stays readable. */
const PALETTES = [
  ['#4F2CBD', '#FFB800', '#FF4E6A', '#19C6B2'],
  ['#173F5F', '#F6D55C', '#ED553B', '#3CAEA3'],
  ['#2D3047', '#FFD23F', '#EE4266', '#0EAD69'],
  ['#1A1A2E', '#F0A500', '#E94560', '#00B8A9'],
  ['#006466', '#FFC300', '#FF5A5F', '#7161EF'],
  ['#3A0CA3', '#F72585', '#4CC9F0', '#B5E48C'],
  ['#0F4C5C', '#FB8B24', '#E36414', '#5F0F40'],
  ['#5F0F40', '#FFBA08', '#3F88C5', '#04A777'],
  ['#03045E', '#FFD60A', '#F72585', '#00F5D4'],
  ['#1B4332', '#FFB703', '#F4845F', '#48CAE4'],
  ['#212529', '#FCA311', '#E5383B', '#00AFB9'],
  ['#7209B7', '#FFD166', '#EF476F', '#06D6A0']
];

/* ════════════════ SHARED UI BITS ════════════════ */
/* ════════════════ PASTED SCREENSHOTS ════════════════════════════════════
   A screenshot on your laptop has no link to paste, so the quiz box takes
   the image itself: paste or drop one and it is shrunk, kept here as an
   attachment, and referenced from the text by a short token — ![](shot-1).
   Keeping the bytes out of the text is the whole point: the quiz stays
   readable, the line-number gutter stays fast, and only at game time is
   the picture folded into the question payload phones already download.
   Nothing is uploaded anywhere; Download writes a portable copy with the
   tokens expanded, and Open turns them back into attachments. */
const Shots = {
  MAX_W: 1400,            // wide enough that a dashboard's labels survive
  BUDGET: 120 * 1024,     // per picture, before base64
  items: new Map(),       // token -> data URI
  seq: 0,
  db: null,

  bytes(url){ return Math.round((url.length - url.indexOf(',') - 1) * 0.75); },
  total(){ let n = 0; for (const u of this.items.values()) n += this.bytes(u); return n; },
  // A token resolves to its picture; anything else (an https link) passes through
  resolve(ref){ return ref && this.items.has(ref) ? this.items.get(ref) : ref; },
  has(ref){ return /^shot-\d+$/.test(ref || '') ? this.items.has(ref) : true; },

  async shrink(file, widths = [this.MAX_W, 1100, 900, 700], budget = this.BUDGET){
    const bmp = await createImageBitmap(file);
    const probe = document.createElement('canvas');
    probe.width = probe.height = 8;
    // WebP is far smaller for flat UI screenshots; fall back where it isn't
    // supported (toDataURL quietly returns a PNG then).
    const type = probe.toDataURL('image/webp', .8).startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
    const cv = document.createElement('canvas');
    const ctx2 = cv.getContext('2d');
    let best = null;
    // Quality alone can't always reach the budget — a noisy or photographic
    // screenshot needs fewer pixels too. Give up resolution only after
    // quality, since legibility is the whole point of a screenshot.
    for (const maxW of widths){
      const scale = Math.min(1, maxW / bmp.width);
      const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
      cv.width = w; cv.height = h;
      ctx2.drawImage(bmp, 0, 0, w, h);
      for (const q of [.85, .72, .6, .48, .38]){
        const url = cv.toDataURL(type, q);
        best = { url, w, h };
        if (this.bytes(url) <= budget){ if (bmp.close) bmp.close(); return best; }
      }
    }
    if (bmp.close) bmp.close();
    best.over = true;   // pathological image — attach it, but say so
    return best;
  },

  // Phones show a picture small, so they get a lighter copy than the big
  // screen does. A pasted picture travels through the database to every
  // phone, and that download is what Firebase bills; a link still travels
  // as a link (each phone fetches it itself). Copies are made once per
  // picture and kept, so a reveal never waits on one.
  PHONE_W: [800, 640, 520],
  PHONE_BUDGET: 40 * 1024,
  phoneCopies: new Map(),   // data URI -> Promise of its lighter copy
  forPhones(ref){
    const url = this.resolve(ref);
    if (!url || !/^data:image\//i.test(url)) return Promise.resolve(url || null);
    if (!this.phoneCopies.has(url)) this.phoneCopies.set(url, (async () => {
      const im = new Image();
      im.src = url;
      await im.decode();
      const small = await this.shrink(im, this.PHONE_W, this.PHONE_BUDGET);
      return small.url.length < url.length ? small.url : url;
    })().catch(() => url));
    return this.phoneCopies.get(url);
  },

  async attach(file, ta){
    if (!/^image\//.test(file.type)) return;
    let shot;
    try { shot = await this.shrink(file); }
    catch(e){ console.warn(e); showToast('That image could not be read.'); return; }
    const token = 'shot-' + (++this.seq);
    this.items.set(token, shot.url);
    this.save(token, shot.url);
    // Drop the reference on its own line where the cursor is
    const line = `![](${token})`;
    if (ta){
      const at = ta.selectionStart ?? ta.value.length;
      const before = ta.value.slice(0, at), after = ta.value.slice(at);
      // Always close the line: pasting at the very end used to leave the
      // token open, so the next thing typed ran onto the picture's line.
      const pad = (before && !before.endsWith('\n') ? '\n' : '') + line + (after.startsWith('\n') ? '' : '\n');
      ta.value = before + pad + after;
      const pos = before.length + pad.length;
      ta.selectionStart = ta.selectionEnd = pos;
      ta.dispatchEvent(new Event('input'));
    }
    this.render();
    const done = token;
    if (ta || shot.over) showToast(shot.over
      ? `Screenshot added at ${shot.w}×${shot.h}, but it's ${Math.round(this.bytes(shot.url)/1024)}KB. Crop it tighter so phones load it quickly.`
      : `Screenshot added: ${shot.w}×${shot.h}, ${Math.round(this.bytes(shot.url) / 1024)}KB`);
    return done;
  },

  remove(token){
    this.items.delete(token);
    this.del(token);
    this.render();
    const ta = $('quiz-input');
    if (ta && ta.value.includes(token)){
      ta.value = ta.value.split('\n').filter(l => !l.includes(`(${token})`)).join('\n');
      ta.dispatchEvent(new Event('input'));
    }
  },

  render(){
    const strip = $('shot-strip');
    if (!strip) return;
    if (!this.items.size){ strip.hidden = true; strip.innerHTML = ''; return; }
    strip.hidden = false;
    const kb = Math.round(this.total() / 1024);
    strip.innerHTML = [...this.items].map(([t, u]) =>
      `<figure class="shot"><img src="${u}" alt=""><figcaption>${t} · ${Math.round(this.bytes(u)/1024)}KB`
      + `<button type="button" class="shot-x" data-shot="${t}" title="Remove ${t}" aria-label="Remove ${t}">${ic('x')}</button></figcaption></figure>`).join('')
      + `<p class="hint shot-note">${this.items.size} screenshot${this.items.size === 1 ? '' : 's'} · ${kb}KB. Each player downloads this once per question.`
      + (kb > 600 ? ' <b>That is a lot to push to phones; consider cropping tighter.</b>' : '') + '</p>';
    strip.querySelectorAll('.shot-x').forEach(b => { b.onclick = () => this.remove(b.dataset.shot); });
  },

  // Opening a downloaded quiz: its pictures come back as attachments, so
  // the markdown stays readable instead of carrying screenfuls of base64.
  adopt(text){
    const tokenFor = url => {
      for (const [t, u] of this.items) if (u === url) return t;
      const token = 'shot-' + (++this.seq);
      this.items.set(token, url);
      this.save(token, url);
      return token;
    };
    const out = text.split('\n').map(line => /^data:image\//i.test(line.trim())
      ? `![](${tokenFor(line.trim())})`
      : line.replace(/\((data:image\/[^)\s]+)\)/gi, (_, url) => `(${tokenFor(url)})`)).join('\n');
    this.render();
    return out;
  },
  // A picture taken off a question in Build goes from the strip too, once
  // nothing else uses it: not the quiz text, and not another card (a
  // duplicate, or one still too empty to be written into the text)
  release(token){
    if (!token || !this.items.has(token)) return;
    const ta = $('quiz-input');
    if (ta && ta.value.includes(`(${token})`)) return;
    if (Builder.qs.some(q => q.image === token || q.ansImage === token)) return;
    this.items.delete(token); this.del(token); this.render();
  },
  // Forget attachments the quiz no longer uses (after New / Open)
  prune(text){
    [...this.items.keys()].forEach(t => { if (!text.includes(`(${t})`)){ this.items.delete(t); this.del(t); } });
    this.render();
  },

  /* Best-effort persistence so a reload doesn't lose your crops. */
  open(){
    return new Promise(res => {
      if (this.db) return res(this.db);
      let rq;
      try { rq = indexedDB.open('quizdash-shots', 1); } catch(e){ return res(null); }
      rq.onupgradeneeded = () => rq.result.createObjectStore('shots');
      rq.onsuccess = () => { this.db = rq.result; res(this.db); };
      rq.onerror = () => res(null);
    });
  },
  async save(token, url){
    const db = await this.open(); if (!db) return;
    try { db.transaction('shots', 'readwrite').objectStore('shots').put(url, token); } catch(e){}
  },
  async del(token){
    const db = await this.open(); if (!db) return;
    try { db.transaction('shots', 'readwrite').objectStore('shots').delete(token); } catch(e){}
  },
  async load(){
    const db = await this.open(); if (!db) return;
    try {
      const st = db.transaction('shots', 'readonly').objectStore('shots');
      const keys = await new Promise(r => { const q = st.getAllKeys(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); });
      const vals = await new Promise(r => { const q = st.getAll(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); });
      keys.forEach((k, i) => {
        this.items.set(k, vals[i]);
        const n = Number(String(k).replace('shot-', ''));
        if (n > this.seq) this.seq = n;
      });
      this.render();
    } catch(e){}
  }
};
// A picture's height over its width (1 if it can't be read), remembered
const aspects = new Map();
function pictureAspect(url){
  if (!url) return Promise.resolve(1);
  if (aspects.has(url)) return aspects.get(url);
  const p = new Promise(res => {
    const im = new Image();
    im.onload = () => res(im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1);
    im.onerror = () => res(1);
    im.src = url;
  });
  aspects.set(url, p);
  return p;
}
/* A picture vote's reveal: the picture, a glow where the taps are thick,
   everyone's dots, numbered rings round the favourites, and beside it a
   magnifying glass on each. */
const VOTE_RADIUS = 9;   // taps this close (% of the picture's width) are the same pick
// what stands for a long list: at most so many of it, evenly spread
const someOf = (list, most) => { const step = list.length / most; return step <= 1 ? list : Array.from({ length: most }, (_, i) => list[Math.floor(i * step)]); };
// how many others tapped where each of them did
function neighbours(taps, tall){
  const n = taps.length, X = Float64Array.from(taps, t => t.x), Y = Float64Array.from(taps, t => t.y * tall), R = VOTE_RADIUS ** 2, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) for (let j = i + 1, x = X[i], y = Y[i]; j < n; j++) if ((X[j] - x) ** 2 + (Y[j] - y) ** 2 <= R){ out[i]++; out[j]++; }
  return out;
}
// The spots most people picked, best first: the tightest crowd of taps,
// then the next one that isn't part of it. A spot needs two people.
function popularSpots(taps, tall, max = 3){
  const near = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * tall) <= VOTE_RADIUS;
  const out = [];
  let left = taps.slice();
  while (out.length < max && left.length > 1){
    // (in a big crowd, looking from some of the taps finds the tightest place just as well)
    let best = null, most = 0;
    for (const c of someOf(left, 400)){ let n = 0; for (const t of left) if (near(c, t)) n++; if (n > most){ most = n; best = c; } }
    best = left.filter(t => near(best, t));
    // settle on the middle of the crowd, and count again from there
    for (let k = 0; k < 3; k++){
      const mid = { x: best.reduce((a, t) => a + t.x, 0) / best.length, y: best.reduce((a, t) => a + t.y, 0) / best.length };
      const g = left.filter(t => near(mid, t));
      best = g.length >= best.length ? g : best;
      best.mid = mid;
    }
    if (best.length < 2 || (out.length && best.length < Math.max(2, taps.length * .08))) break;
    const mid = best.mid;
    out.push({ x: Math.round(mid.x * 10) / 10, y: Math.round(mid.y * 10) / 10, n: best.length });
    left = left.filter(t => Math.hypot(t.x - mid.x, (t.y - mid.y) * tall) > VOTE_RADIUS * 1.5);
  }
  return out;
}
/* …or by colour: read what's under each tap from the picture itself (the
   middle value of a few pixels, so a speck or an edge doesn't decide). A
   picture linked from a site that doesn't allow reading gives null, and
   the vote is counted by spot instead. */
async function tapColours(url, taps){
  try {
    const im = new Image();
    if (/^https?:/i.test(url)) im.crossOrigin = 'anonymous';
    await new Promise((res, rej) => { im.onload = res; im.onerror = rej; setTimeout(rej, 4000); im.src = url; });
    const W = Math.max(40, Math.min(900, im.naturalWidth || 640)), H = Math.max(10, Math.round(W * (im.naturalHeight || 400) / (im.naturalWidth || 640)));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);   // see-through parts count as paper
    g.drawImage(im, 0, 0, W, H);
    return taps.map(t => {
      const d = g.getImageData(Math.max(0, Math.min(W - 5, Math.round(t.x / 100 * W) - 2)), Math.max(0, Math.min(H - 5, Math.round(t.y / 100 * H) - 2)), 5, 5).data;
      return [0, 1, 2].map(k => { const v = []; for (let i = k; i < d.length; i += 4) v.push(d[i]); return v.sort((a, b) => a - b)[12]; });
    });
  } catch(e){ return null; }
}
// distances in CIELAB follow the eye: about 2 is barely visible, 100 is black to white
function toLab(rgb){
  const [r, g, b] = rgb.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const labDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// what people call colours, several shades to a name where a name is broad
const COLOUR_NAMES = Object.entries({ Red:'#e03131 #ff2a1a #c81e2c', Burgundy:'#7b1e2b', Orange:'#f58220 #ff9a1f #ee6a1a', Yellow:'#ffd814 #fff04a #f5c400', Gold:'#c99a2e', Cream:'#fff1c9',
  Lime:'#a5d63a #b8f000', Green:'#2f9e44 #38b000 #1fae5e #6abf4b', 'Dark green':'#1d5c36 #24451f', Mint:'#a8e6cf', Teal:'#128c8c #0f6f6c', Turquoise:'#35d0cf #19c5b4', 'Sky blue':'#8ecdf6 #b9e1fb',
  Blue:'#1f6fe0 #0a4fd6 #2b8cf0 #2440c8', Navy:'#1c2c6b #101c40', Indigo:'#4a3fb8 #3f2f9e', Purple:'#8a3ccf #a14be0 #6a2a94', Lavender:'#c6b3f2 #b9a6e0', Magenta:'#d6249f #e80f7e', Pink:'#f79ac0 #ff6fae #ffc2d8',
  Peach:'#ffc9a3', Brown:'#8a5527 #5c3a1e', Tan:'#cda978', White:'#ffffff', 'Light grey':'#cfd3d8', Grey:'#8d9196', 'Dark grey':'#4a4e55', Black:'#15151a' }).flatMap(([name, hexes]) => hexes.split(' ').map(h => [name, toLab(hexToRgb(h))]));
function popularColours(cols){
  const mean = who => [0, 1, 2].map(k => who.reduce((a, i) => a + cols[i][k], 0) / who.length);
  const labs = cols.map(toLab), out = [], shades = new Map();
  // a big crowd is sorted into shades first, so thousands of taps take no longer than hundreds
  labs.forEach((l, i) => { const k = cols.length > 400 ? l.map(v => Math.round(v / 3)).join() : i, s = shades.get(k); if (s) s.push(i); else shades.set(k, [i]); });
  let left = [...shades.values()];
  while (left.length){
    let best = null, most = 0;
    for (const a of left){ let n = 0; for (const b of left) if (labDist(labs[a[0]], labs[b[0]]) < 13) n += b.length; if (n > most){ most = n; best = a; } }
    const near = left.filter(b => labDist(labs[best[0]], labs[b[0]]) < 13);
    left = left.filter(b => !near.includes(b)); best = near.flat();
    const lab = toLab(mean(best));
    let name = '', d = 1e9;
    for (const [nm, ref] of COLOUR_NAMES){ const e = labDist(lab, ref); if (e < d){ d = e; name = nm; } }
    // two shades close enough to go by one name are one colour to the room
    const same = out.find(o => o.name === name && labDist(o.lab, lab) < 19);
    if (same) same.who.push(...best); else out.push({ name, lab, who: best });
  }
  out.forEach((o, i) => {
    o.n = o.who.length; o.hex = rgbToHex(...mean(o.who));
    // further apart than that, but still the same word: say which is which
    const twin = out.find((p, k) => k < i && p.name === o.name);
    if (twin) o.name = (o.lab[0] > twin.lab[0] ? 'Lighter ' : 'Darker ') + o.name.toLowerCase();
  });
  return out.sort((a, b) => b.n - a.n);
}
function tapVoteHTML(url, taps, tops, tall, byColour){
  const total = taps.length, box = 'votebox' + (total > 160 ? ' crowd' : total > 45 ? ' many' : '');
  const dots = someOf(taps, 700).map((d, i) => `<span class="tapdot" style="left:${d.x}%;top:${d.y}%;animation-delay:${Math.min(i * 40, 1200)}ms${d.hex ? `;background:${d.hex}` : ''}" title="${esc(d.title || '')}"></span>`).join('');
  if (byColour){
    // a bar for each colour, painted in the colour itself
    const show = tops.slice(0, tops.length > 7 ? 6 : 7), rest = tops.slice(show.length).reduce((a, g) => a + g.n, 0), most = tops[0].n;
    const bar = (hex, name, n, i) => `<li style="animation-delay:${.5 + i * .12}s"><span class="cvname">${esc(name)}</span><span class="cvtrack"><span class="cvbar" style="width:${Math.max(7, n / most * 100).toFixed(1)}%;background:${hex};animation-delay:${.6 + i * .12}s"></span></span><b>${n}</b><small>${Math.round(n / total * 100)}%</small></li>`;
    return `<div class="${box}"><div class="tapwrap done"><img src="${url}" alt="">${dots}</div><ol class="votecols sheet">`
      + show.map((g, i) => bar(g.hex, g.name, g.n, i)).join('') + (rest ? bar('#9a9aa6', 'Other', rest, show.length) : '') + `</ol></div>`;
  }
  const rings = tops.map((t, i) => `<span class="voterings${t.y * tall < 17 ? ' low' : ''}" style="left:${t.x}%;top:${t.y}%;width:${VOTE_RADIUS * 2}%;animation-delay:${1.1 + i * .25}s"><b>${i + 1}</b></span>`).join('');
  // the glass shows the picture enlarged so that a ring's width fills it
  const z = 100 / (VOTE_RADIUS * 2) * .82;
  const glass = tops.map((t, i) => `<li style="animation-delay:${1.2 + i * .25}s"><span class="loupe"><img src="${url}" alt="" style="width:${(z * 100).toFixed(1)}%;left:${(50 - t.x * z).toFixed(1)}%;top:${(50 - t.y * z * tall).toFixed(1)}%"></span>`
    + `<span><b>${i + 1}</b> ${t.n} tap${t.n === 1 ? '' : 's'}<small>${Math.round(t.n / total * 100)}%</small></span></li>`).join('');
  return `<div class="${box}"><div class="tapwrap done"><img src="${url}" alt=""><canvas class="tapheat"></canvas>${dots}${rings}</div>`
    + (glass ? `<ol class="votetops sheet">${glass}</ol>` : '') + `</div>`;
}
// Where taps pile up: soft blobs added together, then coloured by how hot
function paintHeat(cv, taps, tall){
  if (!cv || !taps.length) return;
  const W = cv.width = 160, H = cv.height = Math.max(20, Math.round(160 * tall)), g = cv.getContext('2d');
  const r = W * .105, sum = new Float32Array(W * H);
  for (const t of taps){
    const cx = t.x / 100 * W, cy = t.y / 100 * H;
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(W, cx + r); x++){
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d < 1) sum[y * W + x] += (1 - d * d) ** 2;
    }
  }
  const top = Math.max(1.6, sum.reduce((a, b) => Math.max(a, b), 0));
  const img = g.createImageData(W, H), ramp = [[255, 214, 64], [255, 122, 30], [255, 32, 88]];
  for (let i = 0; i < sum.length; i++){
    const v = sum[i] / top; if (v < .02) continue;
    const k = Math.min(1.999, v * 2), a = ramp[Math.floor(k)], b = ramp[Math.floor(k) + 1], f = k % 1;
    for (let c = 0; c < 3; c++) img.data[i * 4 + c] = a[c] + (b[c] - a[c]) * f;
    img.data[i * 4 + 3] = Math.min(1, v * 1.5) * 165;
  }
  g.putImageData(img, 0, 0);
}
// A step of the podium: who stands on it, and their name and score on its front
function setPodium(i, p){
  const el = $('pcol-' + (i + 1));
  el.dataset.id = p && p.id || '';
  el.querySelector('.pavatar').textContent = p ? av(p.emoji) : '';
  el.querySelector('.pname').textContent = p ? String(p.name) : '—';
  el.querySelector('.pscore').textContent = p ? p.score.toLocaleString() + ' pts' : '';
}
// Tween a number from 0 up to `to` over `ms` (for the vote-chart counts).
function countUp(el, to, ms){
  if (!el) return;
  const start = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - start) / ms);
    el.textContent = Math.round(t * t * (3 - 2 * t) * to); // smoothstep
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// Forgiving text-answer matching: case, accents, punctuation and extra
// whitespace never cost anyone a point ("São Paulo!" matches "sao paulo").
/* ── CSV export ─────────────────────────────────────────────────────────
   Excel-friendly: UTF-8 with a BOM (keeps emoji and accents), CRLF lines,
   RFC-4180 quoting. Player-supplied text that starts with = + - @ gets a
   leading ' so a spreadsheet shows it instead of running it as a formula. */
function csvCell(v){
  if (v === null || v === undefined) return '';
  let t = String(v);
  if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}
function saveCSV(filename, rows){
  const text = '\uFEFF' + rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function clip(t, n){ t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; }

function normAnswer(s){
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
}

// Where everybody guessed: a ruler on a sheet of the theme's own material
// (see SHEETS), the right number on a flag above it, every guess at its place.
// A room shows its faces, a crowd is dots. Guesses that fall together pile up,
// so a tall pile is a popular number. The ruler ends where the guesses thin
// out, or one wild number would squash the rest: whatever lies further out
// stands at its end, with a dashed ring. The dots pop in one after the other;
// a fill of `backwards` means a screenshot that freezes them has them all.
function renderGuessScatter(target, entries, players, targetHi = target){
  const tLo = target, tHi = targetHi, isRange = tHi !== tLo, label = closestLabel({ target, targetHi });
  let lo = tLo, hi = tHi;
  const n = entries.length, keep = n < 3 ? Infinity : Math.max(entries[n >> 1].d * 5, Math.max(Math.abs(tLo), Math.abs(tHi)) * .02, 1);   // (the nearest come first)
  for (const en of entries) if (en.d <= keep){ lo = Math.min(lo, en.g); hi = Math.max(hi, en.g); }
  if (lo === hi){ lo -= 1; hi += 1; }
  const pad = (hi - lo) * .07, min = lo - pad, max = hi + pad;
  const X = v => (v - min) / (max - min) * 100, tx = X(tLo), tx2 = X(tHi);
  // a pile for every width of a face, counted from the right number, so a guess that hits it stands exactly under its flag
  const few = n <= 16, faces = n <= 60, wide = few ? 4.6 : faces ? 3.5 : 2.2, hold = (x, half) => Math.max(half, Math.min(100 - half, x)), piles = {};
  let top = 0;
  const dots = someOf(entries, 300).map((en, i, some) => {
    const win = en.band === 0, out = en.g < min || en.g > max, p = players[en.pid] || {};
    const x = hold(tx + Math.round((hold(X(en.g), wide / 2) - tx) / wide) * wide, wide / 2 + .4), size = !win || some[3] && some[3].band === 0 ? 1 : faces ? 1.3 : 2;
    const at = piles[x.toFixed(1)] || 0; piles[x.toFixed(1)] = at + size; top = Math.max(top, at);
    return `<div class="sdot${win ? ' win' : ''}${out ? ' pin' : ''}" style="left:${x.toFixed(2)}%;--u:${at};--s:${size};animation-delay:${Math.min(i * 45, 1600)}ms" title="${esc(String(p.name || ''))}: ${num(en.g)}">${faces || win ? av(p.emoji) : ''}</div>`;
  }).join('');
  // round numbers along the ruler, whole ones if all the guesses are (and all written alike: 8,000 beside 10,000)
  const mark = v => max >= 1e4 ? v.toLocaleString() : num(v);
  const raw = (max - min) / Math.min(6, 47 / num(Math.round(max)).length), ten = 10 ** Math.floor(Math.log10(raw)), whole = [tLo, tHi, ...entries.map(en => en.g)].every(Number.isInteger);
  const step = Math.max([1, 2, 2.5, 5, 10].find(k => k * ten >= raw * .999 && !(whole && k === 2.5 && ten < 10)) * ten, whole ? 1 : 0), marks = [];
  for (let k = Math.ceil(min / step); k * step <= max; k++){ const v = Number((k * step).toPrecision(12)), half = mark(v).length * .62 + 1.4; if (X(v) > half && X(v) < 100 - half) marks.push(`<i style="left:${X(v).toFixed(2)}%">${mark(v)}</i>`); }
  return `<div class="scatter sheet${few ? ' few' : faces ? '' : ' crowd'}" style="--n:${Math.max(1, top).toFixed(1)}" role="img" aria-label="Every guess on a number line around the answer, ${label}">
    <div class="saxis">${marks.join('')}</div>
    <div class="starget${isRange ? ' band' : ''}" style="left:${tx.toFixed(2)}%${isRange ? `;width:${(tx2 - tx).toFixed(2)}%` : ''}"></div>
    <div class="sflag" style="left:${hold((tx + tx2) / 2, label.length * .95 + 1.6).toFixed(2)}%">${label}</div>
    ${dots}
  </div>`;
}

// Dynamic vote bar chart on the host reveal: one column per answer, bars
// growing to their share of the vote with the count tallying up. Winning
// answers (one for quiz, several for multi, none for polls) stay bright
// with a ✅; the rest dim. Bar colors use the contrast-guarded --bfgN so
// they stay visible on the neon themes.
function renderVoteChart(container, options, dist, winners, isPoll){
  if (!container) return;
  const max = Math.max(1, ...dist);
  container.classList.toggle('many', options.length > 4);
  container.innerHTML = options.map((o, j) => {
    const won = !isPoll && winners.includes(j);
    const state = isPoll ? '' : (won ? 'win' : 'dim');
    return `<div class="vccol a${optColor(j)} ${state}" data-i="${j}" data-p="${dist[j] / max}">
      <div class="vctrack"><div class="vccount"><span class="vcnum">0</span>${won ? ic('check') : ''}</div><div class="vcfill"></div></div>
      <div class="vcfoot"></div>
    </div>`;
  }).join('');
  const cols = container.querySelectorAll('.vccol');
  // Two frames, so that the columns are seen starting from the ground
  requestAnimationFrame(() => requestAnimationFrame(() => {
    cols.forEach((col, j) => {
      col.style.setProperty('--p', dist[j] / max);
      countUp(col.querySelector('.vcnum'), dist[j], 1000);
    });
  }));
}

/* ════════════════════════════════════════════════════════════════════════
   HOST
   ═══════════════════════════════════════════════════════════════════════ */
Host = {
  room: null, quiz: null, colors: DEFAULT_COLORS.slice(),
  qIndex: -1, players: {}, playersAtQ: 0, revealed: false,
  stopTimer: null, timeout: null, unsubPlayers: null, unsubAnswers: null,
  bots: [], botTimers: [],

  path(sub){ return 'rooms/' + this.room + (sub ? '/' + sub : ''); },

  async createRoom(){
    const parsed = parseQuiz($('quiz-input').value);
    const errBox = $('create-err');
    if (parsed.errors.length){
      // On the stage, go to the question that needs something and say what
      if (!Builder.writing){
        Builder.showAll = true;
        const n = Builder.flag(), first = Builder.qs.findIndex(q => Builder.isBlank(q) ? Builder.qs.every(x => Builder.isBlank(x)) : Builder.problem(q));
        if (n && first >= 0){ Builder.reveal(first); if (n > 1) showToast(`${n} questions still need something: look for the yellow !`); return false; }
        errBox.textContent = parsed.errors[0]; errBox.style.display = 'block'; return false;
      }
      renderParseStatus(parsed, true);
      return false;
    }
    const btn = $('btn-create');
    errBox.style.display = 'none';
    btn.disabled = true; btn.textContent = 'Connecting…';
    try {
      if (Sync.mode === 'firebase' && !(await Sync.waitConnected(12000)))
        throw new Error('no live connection to the game server. Check your network, or reload and try again');
      btn.textContent = 'Creating room…';
      await Promise.race([Pack.look($('theme-sel').value).catch(() => {}), sleep(8000)]);   // so the room opens with its look on
      await this._createRoom(parsed);
      return true;
    } catch(e){
      console.error('createRoom failed:', e);
      errBox.textContent = 'Could not create the room: ' + (e && e.message ? e.message : e) + '.\n' +
        (Sync.mode === 'firebase'
          ? 'The game server (Firebase) refused or timed out. In the Firebase console, check that the Realtime Database exists and its rules allow read/write under /rooms (rules snippet is in the README), then reload this page.'
          : 'Browser storage failed. Try a regular (non-private) window.');
      errBox.style.display = 'block';
    } finally {
      btn.disabled = false; btn.textContent = 'Create room →';
    }
  },

  async _createRoom(parsed){
    this.quiz = parsed;
    // make the phones' copies of pasted pictures while the lobby fills
    parsed.questions.forEach(q => { Shots.forPhones(q.image); Shots.forPhones(q.ansImage); });
    this.bots = []; this.stopBotAnswers();
    this._prevRanks = null;
    this.colors = readColorInputs();
    applyLook(this.colors, $('theme-sel').value);

    const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ';
    this.room = Array.from({length:4}, () => alphabet[Math.floor(Math.random()*alphabet.length)]).join('');
    if (Sync.mode === 'local') await Sync.set('rooms', null); // demo mode: clear stale rooms

    const fonts = loadFonts([$('font-display').value, $('font-body').value]);
    await withTimeout(Sync.set(this.path(), {
      meta: { title: parsed.title, colors: this.colors, fonts, theme: currentTheme, qCount: parsed.questions.length, created: Date.now() },
      state: { phase: 'lobby' }
    }), 8000, 'timed out contacting the game server');

    // Lobby UI
    $('hlobby-title').textContent = parsed.title;
    $('hlobby-code').textContent = this.room;
    homeLabels(this.testRun);
    const base = location.href.split('?')[0].split('#')[0].replace(/index\.html?$/, '');
    const isFile = location.protocol === 'file:';
    const link = isFile ? '(open this same file in another tab)' : base + '?room=' + this.room;
    $('hlobby-url-label').textContent = isFile ? 'another tab of this browser' : base.replace(/^https?:\/\//, '').replace(/\/$/, '');
    $('hlobby-link').textContent = link;

    const copyBtn = $('btn-copy');
    copyBtn.style.display = isFile || !navigator.clipboard ? 'none' : '';
    copyBtn.textContent = 'Copy join link';
    copyBtn.onclick = async () => {
      try { await navigator.clipboard.writeText(link); copyBtn.textContent = 'Copied'; setTimeout(() => copyBtn.textContent = 'Copy join link', 1600); } catch(e){}
    };

    // QR code: encodes the full deep link, so scanning lands on the join
    // screen with the room code already filled in.
    const qrWrap = $('hlobby-qr');
    if (!isFile && typeof qrcode === 'function'){
      try {
        const qr = qrcode(0, 'M');
        qr.addData(link);
        qr.make();
        $('hlobby-qr-img').innerHTML = qr.createImgTag(6, 6);
        qrWrap.style.display = '';
      } catch(e){ qrWrap.style.display = 'none'; }
    } else {
      qrWrap.style.display = 'none';
    }

    this.openDoors();
    this.openReactions();

    show('s-hlobby');
    Living.tell('lobby', { host: true });
    Band.on('song'); Band.soon('read');
  },

  /* ── Who is in the room ─────────────────────────────────────────────────
     People arrive one at a time, however many scan the code at once, so the
     list is kept one name at a time too, and the screen catches up four
     times a second at most: a thousand arrivals are as easy on it as ten. */
  MOST_NAMES: 150, came: new Map(), crowdJob: 0, crowdAt: 0,
  openDoors(){
    if (this.unsubPlayers) this.unsubPlayers();
    clearTimeout(this.crowdJob); this.crowdJob = 0; this.crowdAt = 0;
    this.players = {}; this._prevCount = 0; this.came.clear(); $('hlobby-players').innerHTML = '';
    const soon = () => {
      if (this.crowdJob) return;
      const wait = 250 - (performance.now() - this.crowdAt), show = () => { if (this.crowdJob) this.showCrowd(); };
      if (wait > 0) this.crowdJob = setTimeout(show, wait); else { this.crowdJob = -1; Promise.resolve().then(show); }
    };
    this.unsubPlayers = Sync.onEach(this.path('players'), {
      put: (id, p) => { this.players[id] = p; if (!this.came.has(id)) this.came.set(id, this.came.size); soon(); },
      drop: id => { delete this.players[id]; this.came.delete(id); soon(); }
    });
    this.showCrowd();
  },
  showCrowd(){
    clearTimeout(this.crowdJob); this.crowdJob = 0; this.crowdAt = performance.now();
    const n = Object.keys(this.players).length;
    Living.tell('players', { list: this.players });
    if (n > this._prevCount && !Band.chime(n - 1, .55)) SFX.play('join');
    this._prevCount = n;
    $('hlobby-count').textContent = n;
    $('btn-start').disabled = !n;
    $('hlobby-hint').textContent = this.testRun
      ? 'Test run: 10 pretend players are in. Press Start to walk through every screen.'
      : !n ? 'Waiting for at least 1 player…' : 'Start whenever you\'re ready.';
    // the newest name first, where its owner is looking for it, and a wall full of them at most
    const box = $('hlobby-players'), last = [...this.came.keys()].slice(-this.MOST_NAMES).reverse(), keep = new Set(last), more = n - last.length;
    for (const el of [...box.children]) if (!keep.has(el.dataset.id)) el.remove();
    let at = box.firstElementChild;
    for (const id of last){
      const p = this.players[id], text = av(p.emoji) + ' ' + String(p.name || '');
      let el = at && at.dataset.id === id ? at : null;
      if (el) at = el.nextElementSibling;
      else { el = document.createElement('span'); el.className = 'chip'; el.dataset.id = id; box.insertBefore(el, at); }
      if (el.textContent !== text) el.textContent = text;
    }
    if (more > 0){ const el = document.createElement('span'); el.className = 'chip'; el.textContent = `+${more.toLocaleString('en')} more`; box.append(el); }
  },
  // Reactions: players send an index into REACTIONS, and the big screen lets
  // them float up, eight a second at most, so a stampede stays fun
  openReactions(){
    if (this.unsubReacts) this.unsubReacts();
    let slot = 0;
    this.unsubReacts = Sync.onChildAdded(this.path('reactions'), (k, v) => {
      const i = Number(v), now = performance.now(), t = Math.max(now, slot + 130);
      if (!Number.isInteger(i) || !REACTIONS[i] || t > now + 2600) return;
      slot = t; setTimeout(() => spawnFloat(REACTIONS[i]), t - now);
    });
  },

  // The world sweeps across the screen, and what's next is behind it (end:
  // the finale; more: what has to be ready before it opens). A second press
  // in the meantime does nothing; false if the host left.
  moving: false,
  async cross(end, ...more){
    if (this.moving) return false;
    this.moving = true;
    try { await Promise.all([Living.cover(end), ...more]); } finally { this.moving = false; }
    return !!this.room;
  },

  startGame(){ if (this.crowdJob) this.showCrowd(); this.log = []; this.showQuestion(0); },

  // The answer takes the stage at every reveal: big banner, question steps
  // down to a subtitle. color = the winning answer's palette slot, soft =
  // polls and clouds (a result, not a right answer).
  showAnswer(icon, text, sub, opts = {}){
    const el = $('hq-reveal');
    el.className = 'ansbig' + (opts.soft ? ' soft' : '') + (String(text).length > 22 ? ' long' : '');
    el.style.cssText = Number.isInteger(opts.color) ? `--ans-bg:var(--b${opts.color});--ans-fg:var(--t${opts.color})`
      : opts.hex ? `--ans-bg:${opts.hex};--ans-fg:${luminance(opts.hex) < .25 ? '#ffffff' : textOn(opts.hex)}` : '';
    el.innerHTML = `<span class="ansbig-t">${ic(icon)}${esc(String(text))}</span>${sub ? `<span class="ansbig-sub">${esc(sub)}</span>` : ''}`;
    el.hidden = false;
    $('s-hquestion').classList.add('revealed');
    flareScene();
    this.tellReveal();
  },
  // who got it, so their characters can cheer (after a poll, everyone does)
  tellReveal(){
    if (Living.game.phase === 'reveal') return;
    Living.tell('reveal', { right: unscored(this.quiz.questions[this.qIndex]) ? null : Object.keys(this.players).filter(id => this.players[id].answered && this.players[id].last > 0) });
  },
  // The answer's own sound: a flourish, or something sadder if nobody got it
  ta(){
    this.tellReveal();
    const all = Object.values(this.players), sad = !unscored(this.quiz.questions[this.qIndex]) && all.some(p => p.answered) && !all.some(p => p.answered && p.last > 0);
    if (!Band.on('tada', { sad }, { fade: .06 })) SFX.play('reveal');
    Band.soon('board', { i: this.qIndex });
  },
  hideAnswer(){
    $('hq-reveal').hidden = true;
    $('s-hquestion').classList.remove('revealed');
  },

  /* ── Results log ──────────────────────────────────────────────────────
     Everyone's answer to every question, kept on the host as the game
     runs (the room itself is erased after the podium). It feeds the two
     optional CSV downloads on the podium. correct: true/false, or null
     for polls and word clouds, which have no right answer. */
  log: [],
  logResult(i, pid, p, answer, correct, a){
    const row = this.log[i] || (this.log[i] = { i, q: this.quiz.questions[i], res: {} });
    const said = answer === null || answer === undefined ? '' : String(answer);
    row.res[pid] = {
      name: String(p.name || '').slice(0, 24),
      answer: said,
      answered: said !== '',
      correct,
      secs: a && Number.isFinite(Number(a.e)) ? Math.max(0, Number(a.e)) : null
    };
  },

  /* ── 🧪 Test players ────────────────────────────────────────────────────
     Fake players for previewing the game at crowd scale (10/100/500)
     without logging in phones. They're written to the database exactly
     like real joins (one batched write), so every screen — lobby chips,
     answered counter, vote chart, leaderboard, podium — sees a full room.
     During each question they answer in a handful of batched writes so
     the counter ticks up like a live crowd. Erased with the room. */
  async addBots(n){
    if (!this.room) return;
    n = Math.min(n, 1000 - this.bots.length); // sanity cap
    if (n <= 0) return;
    const ADJ = ['Turbo','Spicy','Fuzzy','Sneaky','Mega','Tiny','Wobbly','Cosmic','Snazzy','Grumpy','Zesty','Bouncy','Sleepy','Shiny','Funky','Brave','Salty','Dizzy','Epic','Wiggly'];
    const NOUN = ['Panda','Taco','Wizard','Pickle','Rocket','Llama','Ninja','Waffle','Robot','Goblin','Disco','Yeti','Mango','Noodle','Comet','Banjo','Walrus','Bagel','Pirate','Kazoo'];
    const updates = {};
    for (let k = 0; k < n; k++){
      const id = 'bot' + Date.now().toString(36) + k + Math.random().toString(36).slice(2, 6);
      this.bots.push(id);
      updates[id] = {
        name: ADJ[Math.floor(Math.random() * ADJ.length)] + NOUN[Math.floor(Math.random() * NOUN.length)] + Math.floor(Math.random() * 100),
        emoji: AVATARS[Math.floor(Math.random() * AVATARS.length)],
        score: 0, joined: Date.now()
      };
    }
    await Sync.update(this.path('players'), updates);
  },

  stopBotAnswers(){ this.botTimers.forEach(clearTimeout); this.botTimers = []; },

  scheduleBotAnswers(i, q){
    this.stopBotAnswers();
    if (!this.bots.length) return;
    const answering = this.bots.filter(() => Math.random() < .93); // a few always doze off
    // Quiz questions lean toward the right answer; polls get an uneven
    // random spread so the reveal chart has some drama.
    const w = q.type !== 'closest' && q.type !== 'multi'
      ? q.options.map((_, j) => (j === q.correct ? 2.2 : .4 + Math.random() * 1.4))
      : null;
    const faves = Array.from({ length: 3 }, () => [14 + Math.random() * 72, 16 + Math.random() * 68]);
    // asked for a colour, test players go for the bright ones in the picture
    let vivid = null;
    if (isTapVote(q) && voteBy(q) === 'colour'){
      const pts = Array.from({ length: 160 }, () => ({ x: 2 + Math.random() * 96, y: 2 + Math.random() * 96 }));
      tapColours(Shots.resolve(q.image), pts).then(cols => {
        const near = cols && pts.map((p, k) => ({ p, lab: toLab(cols[k]) })).filter(o => Math.hypot(o.lab[1], o.lab[2]) > 52);
        if (!near || near.length < 8) return;
        // three of them are the room's darlings
        const stars = [0, 1, 2].map(() => near[Math.floor(Math.random() * near.length)].lab);
        vivid = near.flatMap(o => Array(1 + 3 * stars.filter(s => labDist(s, o.lab) < 14).length).fill(o.p));
      });
    }
    const batches = 12;
    for (let b = 0; b < batches; b++){
      const slice = answering.filter((_, k) => k % batches === b);
      if (!slice.length) continue;
      const at = q.duration * 1000 * (.1 + .7 * (b / batches) + Math.random() * .06);
      this.botTimers.push(setTimeout(() => {
        if (this.revealed || this.qIndex !== i || !this.room) return;
        const upd = {};
        for (const id of slice){
          const e = Math.round((at / 1000 + Math.random() * .8) * 100) / 100;
          if (isTapVote(q)){
            // a few favourites draw most of the room, the rest go their own way
            const g = () => vivid ? 0 : (Math.random() + Math.random() + Math.random() - 1.5) * 9;
            const f = vivid ? (p => [p.x, p.y])(vivid[Math.floor(Math.random() * vivid.length)]) : Math.random() < .82 ? faves[Math.floor(Math.pow(Math.random(), 1.7) * faves.length)] : [Math.random() * 100, Math.random() * 100];
            upd[id] = { x: Math.round(Math.max(0, Math.min(100, f[0] + g())) * 10) / 10, y: Math.round(Math.max(0, Math.min(100, f[1] + g())) * 10) / 10, e };
          } else if (q.type === 'spot'){
            // most aim near it, some are well off — a believable spread
            const near = Math.random() < .55;
            const spread = near ? q.spot.r * 1.1 : 38;
            const ang = Math.random() * Math.PI * 2, dist = Math.random() * spread;
            upd[id] = { x: Math.round(Math.max(0, Math.min(100, q.spot.x + Math.cos(ang) * dist)) * 10) / 10,
                        y: Math.round(Math.max(0, Math.min(100, q.spot.y + Math.sin(ang) * dist)) * 10) / 10, e };
          } else if (q.type === 'closest'){
            const mid = (q.target + closestHi(q)) / 2;
            upd[id] = { g: Math.round(mid * (1 + (Math.random() - .5) * .8) * 100) / 100, e };
          } else if (q.type === 'typed'){
            // ~60% type an accepted answer (sometimes SHOUTED), the rest miss
            const wrong = ['banana', '42', 'idk', 'ummm', 'pizza', 'no idea'];
            const t = Math.random() < .6
              ? (Math.random() < .3 ? q.options[0].toUpperCase() : q.options[Math.floor(Math.random() * q.options.length)])
              : wrong[Math.floor(Math.random() * wrong.length)];
            upd[id] = { t, e };
          } else if (q.type === 'cloud'){
            const pool = ['pizza', 'tacos', 'sushi', 'ramen', 'burgers', 'coffee', 'chaos', 'friday', 'more quizzes', 'love it', 'banger', 'wow', 'encore', 'snacks', 'vibes'];
            upd[id] = { t: pool[Math.floor(Math.random() * Math.min(pool.length, 3 + Math.random() * 12))], e };
          } else if (q.type === 'multi'){
            // Bots find each correct option ~70% of the time, grab wrong
            // ones ~25% of the time — a believable mixed crowd
            const picks = q.options.map((_, j) => j).filter(j => Math.random() < (q.corrects.includes(j) ? .7 : .25));
            if (!picks.length) picks.push(q.corrects[Math.floor(Math.random() * q.corrects.length)]);
            upd[id] = { m: picks, e };
          } else {
            const total = w.reduce((a, x) => a + x, 0);
            let r = Math.random() * total, c = 0;
            while (r > w[c] && c < w.length - 1){ r -= w[c]; c++; }
            upd[id] = { c, e };
          }
        }
        Sync.update(this.path('answers/' + i), upd);
      }, at));
    }
  },

  async showQuestion(i){
    const q = this.quiz.questions[i], think = { secs: q.duration, x2: !!q.x2 };
    if (!this.moving){ Band.soon('read'); Band.soon('think', think); }   // the band turns the page while the scene crosses
    if (!await this.cross()) return;
    this.qIndex = i; this.revealed = false;

    // ── Phase 1: read-only preview (question text, no answers) ──
    $('hq-progress').textContent = `Q${i+1} / ${this.quiz.questions.length}`;
    $('hq-room').textContent = this.room;
    $('hq-text').textContent = q.text;
    this.hideAnswer();
    $('hq-img').classList.remove('ansimg');
    setQImage($('hq-img'), Shots.resolve(q.image));
    $('hq-total').textContent = Object.keys(this.players).length;
    $('hq-answered').textContent = '0';
    $('hq-answers').innerHTML = '';
    $('hq-chart').innerHTML = '';
    $('btn-hq-next').style.display = 'none';
    // ⚡ double points: golden badge + pulsing glow from the preview onward
    $('hq-x2').style.display = q.x2 ? '' : 'none';
    document.getElementById('s-hquestion').classList.toggle('x2on', !!q.x2);
    show('s-hquestion');
    Living.tell('read', { q: i, n: this.quiz.questions.length });
    if (!Band.on('read', {}, { fade: .7 })) SFX.play('start');

    await Sync.set(this.path('answers/' + i), null);
    await Sync.set(this.path('reactions'), null);

    // What phones need to render the question. Closest/typed/cloud send
    // no options — and never the target or accepted answers, so the
    // answer can't be sniffed from the database mid-question.
    const freeText = q.type === 'closest' || q.type === 'typed' || q.type === 'cloud' || q.type === 'spot';
    const qPayload = freeText
      ? { text: q.text, duration: q.duration, type: q.type, vote: isTapVote(q), x2: !!q.x2 }
      : { text: q.text, options: q.options, duration: q.duration, type: q.type || 'quiz', x2: !!q.x2 };
    // A link travels as a link and every phone fetches it; a pasted
    // picture travels itself, so phones get the lighter copy
    if (q.image) qPayload.img = await Shots.forPhones(q.image);

    const pv = Number.isInteger(q.preview) ? q.preview : PREVIEW_SECS;
    this.skipPreview = false;
    if (pv > 0){
      await Sync.set(this.path('state'), {
        phase: 'preview', qIndex: i, total: this.quiz.questions.length, previewSecs: pv,
        q: qPayload
      });
      if (this.stopTimer){ this.stopTimer(); this.stopTimer = null; }
      this.showSkip('preview');
      await this.runPreview(pv);
      if (!this.room || this.revealed || this.qIndex !== i) return; // aborted (Home, etc.)
    }

    // ── Phase 2: answers open — the timer starts for everyone NOW ──
    this.playersAtQ = Object.keys(this.players).length;
    $('hq-total').textContent = this.playersAtQ;
    const bigHint = {
      closest: 'Type your guess on your phone. Closest wins.',
      typed: 'Type your answer on your phone. Small typos are fine.',
      cloud: 'Type a word or short phrase on your phone.',
      spot: q.vote ? 'Tap your pick in the picture on your phone.' : 'Find the spot in the picture on your phone.'
    }[q.type];
    if (bigHint){
      $('hq-answers').classList.remove('many');
      $('hq-answers').innerHTML = `<p class="pulse bighint" style="grid-column:1/-1;text-align:center;font-weight:700;font-size:1.25rem">${bigHint}</p>`;
    } else {
      fillAnswers($('hq-answers'), q.options, 'div');
    }
    if (pv > 0){
      await Sync.update(this.path('state'), { phase: 'question' }); // merge: q/qIndex/total stay
    } else {
      await Sync.set(this.path('state'), {
        phase: 'question', qIndex: i, total: this.quiz.questions.length,
        q: qPayload
      });
    }
    if (!Band.on('think', think, { fade: .2 })) SFX.play(q.x2 ? 'double' : 'board');
    Band.soon('hush');
    this.showSkip('question');

    this.stopTimer = startTimerUI($('hq-timer'), $('hq-timerbar'), q.duration);
    Living.tell('open', { q: i, n: this.quiz.questions.length, secs: q.duration });
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => this.endQuestion(), q.duration * 1000 + 400); // small grace for in-flight answers
    this.scheduleBotAnswers(i, q); // 🧪 test players answer like a crowd

    if (this.unsubAnswers) this.unsubAnswers();
    // Count answers child-by-child (tiny payloads) instead of re-reading
    // the whole node per change; the blip throttles so a 1000-player wave
    // ticks rather than machine-guns.
    // The count shows everyone with an answer in, finished or still being
    // typed (it saves as they go); only finished ones can close it early,
    // so nobody is cut off mid-word.
    const done = new Set(), inn = new Set();
    let lastBlip = 0, counted = 0, due = 0;
    const count = () => { clearTimeout(due); due = 0; counted = performance.now(); if (this.qIndex === i) $('hq-answered').textContent = inn.size; };
    const tick = pid => {
      if (inn.has(pid)) return;
      inn.add(pid);
      if (inn.size < 40 || performance.now() - counted > 120) count(); else if (!due) due = setTimeout(count, 120);
      Living.tell('answer', { id: pid });
      const now = Date.now();
      if (now - lastBlip > 150){ if (!Band.chime(inn.size - 1, .3)) SFX.play('blip'); lastBlip = now; }
    };
    const offAnswers = Sync.onChildAdded(this.path('answers/' + i), pid => {
      done.add(pid); tick(pid);
      // Auto-advance: everyone who was in when the question started has answered
      if (this.playersAtQ > 0 && done.size >= this.playersAtQ) this.endQuestion();
    });
    const offDrafts = Sync.onChildAdded(this.path('drafts/' + i), tick);
    this.unsubAnswers = () => { offAnswers(); offDrafts(); };
  },

  // The read-it-first countdown on the big screen. Abortable via Home.
  async runPreview(secs){
    const numEl = $('hq-timer'), barEl = $('hq-timerbar');
    numEl.classList.remove('low'); barEl.parentElement.classList.remove('low');
    barEl.style.transition = 'none'; barEl.style.width = '100%';
    const drum = $('hq-drum');
    drum.textContent = 'Read the question…';
    drum.style.display = '';
    for (let r = secs; r > 0; r--){
      numEl.textContent = r;
      if (r <= 3 && !Band.chime(3 - r, .5) && !Band.busy()) SFX.play('blip');
      await sleep(1000);
      if (!this.room || this.skipPreview) break;  // Home, or the host skipped ahead
    }
    drum.style.display = 'none';
  },

  // The host's escape hatch from waiting. During the reading countdown it
  // opens the answers early; once answers are open it ends the question
  // exactly as the timer running out would, so one player who wandered
  // off can't hold up the room. endQuestion() is idempotent, so a second
  // press (or the timer firing at the same moment) changes nothing.
  showSkip(mode){
    const b = $('btn-hq-skip');
    if (!b) return;
    if (!mode){ b.style.display = 'none'; b.onclick = null; return; }
    b.textContent = mode === 'preview' ? 'Skip reading →' : 'Skip ahead →';
    b.title = mode === 'preview'
      ? 'Open the answers now instead of waiting out the reading time'
      : 'Close answering now and reveal the answer'
    b.style.display = '';
    b.onclick = mode === 'preview'
      ? () => { this.skipPreview = true; this.showSkip(null); SFX.play('tap'); }
      : () => { this.showSkip(null); this.endQuestion(); };
  },

  async endQuestion(){
    if (this.revealed) return;
    this.revealed = true;
    this.showSkip(null);   // nothing left to skip past
    clearTimeout(this.timeout);
    if (this.stopTimer) this.stopTimer();
    if (this.unsubAnswers){ this.unsubAnswers(); this.unsubAnswers = null; }
    this.stopBotAnswers();

    const i = this.qIndex, q = this.quiz.questions[i];
    const isPoll = q.type === 'poll', isCloud = q.type === 'cloud', isVote = isTapVote(q);

    // Dramatic beat: ~2s of synchronized drumroll on the big screen AND
    // every phone before anything is revealed. The suspense line travels
    // as an index so phones show the same one (polls/clouds get their own).
    const li = Math.floor(Math.random() * SUSPENSE_LINES.length);
    $('hq-timer').textContent = '';
    const drum = $('hq-drum');
    drum.textContent = isCloud ? CLOUD_LINE : isPoll || isVote ? POLL_LINE : SUSPENSE_LINES[li];
    drum.style.display = '';
    Living.tell('hush');
    if (!Band.on('hush', {}, { fade: .15 })) SFX.play('drumroll');
    Band.soon('tada', { sad: false }); if (!unscored(this.quiz.questions[this.qIndex])) Band.soon('tada', { sad: true });
    await Sync.update(this.path('state'), { phase: 'suspense', line: li, poll: isPoll || isVote, cloud: isCloud });
    await sleep(2100);
    drum.style.display = 'none';

    const answers = (await Sync.get(this.path('answers/' + i))) || {};
    // What players had typed, picked or tapped when answering closed counts
    // too. Locking in is what claims the speed bonus, so an unlocked box or
    // set of picks scores as if given at the buzzer; a tap keeps the time
    // of the player's latest tap.
    const drafts = (await Sync.get(this.path('drafts/' + i))) || {};
    for (const [pid, d] of Object.entries(drafts)) if (d && !answers[pid]) answers[pid] = q.type === 'spot' ? d : { ...d, e: q.duration };
    if (isVote){
      await this.revealTapVote(q, answers);
    } else if (q.type === 'spot'){
      await this.revealSpot(q, answers);
    } else if (q.type === 'closest'){
      await this.revealClosest(q, answers);
    } else if (q.type === 'typed' || isCloud){
      await this.revealText(q, answers);
    } else {
      // Score everyone (players with no answer get 0 for this round).
      // Polls score nothing for anyone — q.correct is -1, so no answer
      // ever matches and every round lands on 0 points automatically.
      // Multi (pick-all-that-apply): perfect match earns full speed-scaled
      // points; otherwise partial credit — right picks count for, wrong
      // picks against, floored at zero.
      const isMulti = q.type === 'multi';
      const corrects = isMulti ? q.corrects : null;
      const dist = q.options.map(() => 0);
      const updates = {};
      let answeredN = 0, rightN = 0;
      for (const [pid, p] of Object.entries(this.players)){
        const a = answers[pid];
        let pts = 0, correct = false;
        if (isMulti && a && Array.isArray(a.m)){
          const picks = [...new Set(a.m.filter(x => Number.isInteger(x) && x >= 0 && x < q.options.length))];
          if (picks.length){
            answeredN++;
            picks.forEach(x => dist[x]++);
            const good = picks.filter(x => corrects.includes(x)).length;
            const frac = Math.max(0, (good - (picks.length - good)) / corrects.length);
            pts = Math.round(scoreFor(Math.max(0, Number(a.e) || 0), q.duration) * frac) * (q.x2 ? 2 : 1);
            correct = good === corrects.length && picks.length === good;
          }
        } else if (!isMulti && a && Number.isInteger(a.c) && a.c >= 0 && a.c < q.options.length){
          answeredN++;
          dist[a.c]++;
          correct = a.c === q.correct;
          if (correct) pts = scoreFor(Math.max(0, Number(a.e) || 0), q.duration) * (q.x2 ? 2 : 1);
        }
        const newScore = (Number(p.score) || 0) + pts; // coerce: DB values are untrusted
        const said = !a ? '' : isMulti
          ? (Array.isArray(a.m) ? [...new Set(a.m.filter(x => Number.isInteger(x) && x >= 0 && x < q.options.length))].sort((x, y) => x - y).map(x => q.options[x]).join(' | ') : '')
          : (Number.isInteger(a.c) && a.c >= 0 && a.c < q.options.length ? q.options[a.c] : '');
        this.logResult(i, pid, p, said, isPoll ? null : correct, a);
        if (correct) rightN++;
        this.players[pid] = { ...p, score: newScore, last: pts, lastCorrect: correct, answered: !!a };
        updates[pid] = this.players[pid];
      }
      await Sync.update(this.path('players'), updates); // merge per-player, so late joiners aren't clobbered

      // Host reveal UI first — the big screen is the source of truth.
      // Each answer card keeps its count/share, and a dynamic bar chart
      // below the grid visualizes the whole distribution at a glance.
      // Polls keep every option at full strength (there's no right answer).
      // For multi the share is "% of answerers who picked this" (players
      // contribute to several options), and every correct option wins.
      const winners = isPoll ? [] : isMulti ? corrects : [q.correct];
      const denom = isMulti ? answeredN : dist.reduce((a,b) => a+b, 0);
      document.querySelectorAll('#hq-answers .answer').forEach((el, j) => {
        if (!isPoll) el.classList.add(winners.includes(j) ? 'win' : 'dim');
        const pct = denom ? Math.round(dist[j] / denom * 100) : 0;
        el.insertAdjacentHTML('beforeend',
          `<span class="dist">${dist[j]} ${dist[j] === 1 ? 'vote' : 'votes'}${denom ? ` · ${pct}%` : ''}</span>`);
        el.style.setProperty('--room', el.lastElementChild.offsetWidth + 12 + 'px');
        if (winners.includes(j)) el.insertAdjacentHTML('beforeend', `<span class="tick">${ic('check')}</span>`);
      });
      renderVoteChart($('hq-chart'), q.options, dist, winners, isPoll);
      const got = n => answeredN ? `${n} of ${answeredN} got ${isMulti ? 'them all' : 'it'}` : 'Nobody answered';
      if (isPoll){
        const total = dist.reduce((a, b) => a + b, 0), most = Math.max(...dist);
        const tops = q.options.filter((_, j) => dist[j] === most);
        const tie = tops.length > 1 && tops.length <= 3;
        if (total) this.showAnswer('chart', tie ? tops.join(' & ') : tops[0],
          `${tie ? 'Tied for top pick' : 'Top pick'} · ${most} of ${total} vote${total === 1 ? '' : 's'}${tie ? ' each' : ''}`, { soft: true });
      } else if (isMulti){
        this.showAnswer('check', corrects.map(c => q.options[c]).join(' + '), got(rightN));
      } else {
        this.showAnswer('check', q.options[q.correct], got(rightN), { color: optColor(q.correct) });
      }
      $('hq-timer').innerHTML = ic(isPoll ? 'chart' : 'check');
      this.ta();

      // …then, once it's showing, tell the phones whether they got it right.
      await Sync.update(this.path('state'), { ...REVEAL_RESET, ansImg: await Shots.forPhones(q.ansImage), phase: 'reveal', correct: q.correct, dist, poll: isPoll, multi: isMulti, corrects: isMulti ? corrects : null });
    }

    // The answer's own picture, if it has one, takes the picture slot now
    if (q.ansImage){ const im = $('hq-img'); im.classList.add('ansimg'); setQImage(im, Shots.resolve(q.ansImage)); }

    this.tellReveal();   // a poll nobody answered shows no banner
    if (unscored(q)) showSnapHint('Take a screenshot to keep these results.');

    const last = i === this.quiz.questions.length - 1;
    const btn = $('btn-hq-next');
    // After a poll, word cloud or picture vote the leaderboard hasn't changed — skip it.
    const skipBoard = unscored(q);
    btn.textContent = last ? 'Reveal the winners' : skipBoard ? 'Next question →' : 'Show leaderboard →';
    btn.style.display = '';
    btn.onclick = () => last ? this.showPodium() : skipBoard ? this.showQuestion(i + 1) : this.showBoard();
  },

  // Typed-answer and word-cloud reveals: tally the (normalized) texts.
  // Typed grades against the accepted list with speed-scaled points; the
  // big screen shows the answer plus the most-typed responses. Clouds
  // score nothing and render everyone's words sized by popularity.
  async revealText(q, answers){
    const isCloud = q.type === 'cloud';
    const accepted = new Set((q.options || []).map(normAnswer));
    const tally = new Map();
    const updates = {};
    let answeredN = 0, correctN = 0;
    for (const [pid, p] of Object.entries(this.players)){
      const a = answers[pid];
      const raw = a && typeof a.t === 'string' ? a.t.slice(0, 60).trim() : '';
      let pts = 0, correct = false;
      if (raw){
        answeredN++;
        const norm = normAnswer(raw);
        const entry = tally.get(norm) || { display: raw.slice(0, 24), count: 0, correct: !isCloud && accepted.has(norm) };
        entry.count++; tally.set(norm, entry);
        if (!isCloud && accepted.has(norm)){
          correct = true; correctN++;
          pts = scoreFor(Math.max(0, Number(a.e) || 0), q.duration) * (q.x2 ? 2 : 1);
        }
      }
      const newScore = (Number(p.score) || 0) + pts;
      this.logResult(this.qIndex, pid, p, raw, isCloud ? null : correct, a);
      this.players[pid] = { ...p, score: newScore, last: pts, lastCorrect: correct, answered: !!a };
      updates[pid] = this.players[pid];
    }
    await Sync.update(this.path('players'), updates);

    if (isCloud){
      const topWord = [...tally.values()].sort((a, b) => b.count - a.count)[0];
      if (topWord) this.showAnswer('bubble', topWord.display, `Top word · ${topWord.count} of ${answeredN} said it`, { soft: true });
      renderWordCloud($('hq-answers'), tally);
      if (!tally.size) $('hq-answers').innerHTML = `<p style="grid-column:1/-1;text-align:center;font-weight:600">No answers came in.</p>`;
    } else {
      const top = [...tally.values()].sort((a, b) => b.count - a.count).slice(0, 6);
      this.showAnswer('check', String(q.options[0]), answeredN ? `${correctN} of ${answeredN} got it` : 'Nobody answered');
      $('hq-answers').innerHTML =
        (top.length ? `<div class="board" style="grid-column:1/-1;max-width:none">${top.map(w => `
          <div class="boardrow">
            <span class="rank">${ic(w.correct ? 'check' : 'x')}</span>
            <span class="bname">${esc(w.display)}</span>
            <span class="bscore">×${w.count}</span>
          </div>`).join('')}</div>` : `<p style="grid-column:1/-1;text-align:center;font-weight:600">No answers came in.</p>`);
    }
    $('hq-timer').innerHTML = ic(isCloud ? 'bubble' : 'check');
    this.ta();

    await Sync.update(this.path('state'), { ...REVEAL_RESET, ansImg: await Shots.forPhones(q.ansImage), phase: 'reveal', typed: !isCloud, cloud: isCloud, answerText: isCloud ? null : String(q.options[0]) });
  },

  // Tap-the-spot: score is a hit or a miss against the author's tolerance,
  // then speed-scaled like a normal question. The big screen shows where
  // the whole room tapped, which is the point of the format.
  async revealSpot(q, answers){
    const dots = [], hits = [];
    // Taps arrive as % across and % down, but the radius (and the ring the
    // reveal draws) is a % of the width. On anything but a square picture
    // those differ, so measure the distance in width units: otherwise a
    // tap inside the ring, above or below the target, scored as a miss.
    const tall = await pictureAspect(Shots.resolve(q.image));
    for (const [pid, p] of Object.entries(this.players)){
      const a = answers[pid];
      if (!a || !Number.isFinite(Number(a.x)) || !Number.isFinite(Number(a.y))) continue;
      const x = Number(a.x), y = Number(a.y);
      const hit = Math.hypot(x - q.spot.x, (y - q.spot.y) * tall) <= q.spot.r;
      dots.push({ x, y, hit, title: `${p.name}${hit ? ' ✓' : ''}` });
      if (hit) hits.push({ pid, e: Number(a.e) || q.duration });
    }
    const ptsBy = {};
    hits.forEach(h => { ptsBy[h.pid] = scoreFor(h.e, q.duration) * (q.x2 ? 2 : 1); });

    const updates = {};
    for (const [pid, p] of Object.entries(this.players)){
      const pts = ptsBy[pid] || 0;
      const a = answers[pid];
      const tapped = a && Number.isFinite(Number(a.x)) && Number.isFinite(Number(a.y)) ? `${Number(a.x)}%, ${Number(a.y)}%` : '';
      this.logResult(this.qIndex, pid, p, tapped, pid in ptsBy, a);
      this.players[pid] = { ...p, score: (Number(p.score) || 0) + pts, last: pts, lastCorrect: pts > 0, answered: !!answers[pid] };
      updates[pid] = this.players[pid];
    }
    await Sync.update(this.path('players'), updates);

    const votes = dots.length;
    $('hq-answers').classList.remove('many');
    $('hq-answers').innerHTML =
      `<div class="guessbox">${tapImageHTML(Shots.resolve(q.image), someOf(dots, 700), q.spot)}
       <p style="font-weight:800;font-size:1.15rem">${hits.length} of ${votes} found it${votes ? ` · ${Math.round(hits.length / votes * 100)}%` : ''}</p></div>`;
    setQImage($('hq-img'), '');   // the reveal carries its own copy
    this.showAnswer('target', votes ? `${hits.length} of ${votes} found it` : 'Nobody tapped', '');
    $('hq-timer').innerHTML = ic('target');
    this.ta();
    await Sync.update(this.path('state'), { ...REVEAL_RESET, ansImg: await Shots.forPhones(q.ansImage), phase: 'reveal', spot: true, target: q.spot });
  },

  // A picture vote: nobody is right or wrong. The big screen glows where the
  // room tapped, rings the spots most people picked, and zooms in on them.
  async revealTapVote(q, answers){
    const url = Shots.resolve(q.image), tall = await pictureAspect(url), pct = v => Math.max(0, Math.min(100, Number(v)));
    const taps = new Map();
    for (const [pid, p] of Object.entries(this.players)){
      const a = answers[pid];
      if (a && Number.isFinite(Number(a.x)) && Number.isFinite(Number(a.y))) taps.set(pid, { x: pct(a.x), y: pct(a.y), title: String(p.name || '') });
    }
    const all = [...taps.values()], n = all.length;
    // by colour, when the picture lets its pixels be read
    const cols = voteBy(q) === 'colour' && n ? await tapColours(url, all) : null, groups = cols ? popularColours(cols) : null;
    if (groups) groups.forEach(g => g.who.forEach(k => { all[k].group = g; all[k].hex = rgbToHex(...cols[k]); }));
    if (groups) all.forEach(t => { t.others = t.group.n - 1; }); else { const o = neighbours(all, tall); all.forEach((t, i) => { t.others = o[i]; }); }
    const updates = {};
    for (const [pid, p] of Object.entries(this.players)){
      const t = taps.get(pid);
      this.logResult(this.qIndex, pid, p, !t ? '' : groups ? t.group.name : `${t.x}%, ${t.y}%`, null, answers[pid]);
      // for the player's own phone: what they picked, and how many others did
      this.players[pid] = { ...p, last: 0, lastCorrect: false, answered: !!t, near: t ? t.others : 0,
        pick: t && groups ? t.group.name : null };
      updates[pid] = this.players[pid];
    }
    await Sync.update(this.path('players'), updates);

    const tops = groups || popularSpots(all, tall), tie = tops.length > 1 && tops[1].n === tops[0].n;
    if (this.log[this.qIndex]) this.log[this.qIndex].top = tops[0] || null;   // for the results file
    $('hq-answers').classList.remove('many');
    $('hq-answers').innerHTML = n ? tapVoteHTML(url, all, tops, tall, !!groups) : `<div class="guessbox">${tapImageHTML(url, [], null, 'done')}</div>`;
    if (!groups) paintHeat($('hq-answers').querySelector('.tapheat'), all, tall);
    setQImage($('hq-img'), '');   // the reveal carries its own copy
    const of = `of ${n} vote${n === 1 ? '' : 's'}`;
    if (!n) this.showAnswer('target', 'Nobody tapped', '', { soft: true });
    else if (groups) this.showAnswer('target', tie ? tops.filter(g => g.n === tops[0].n).slice(0, 3).map(g => g.name).join(' & ') : tops[0].name,
      `${tie ? 'Tied for favourite' : 'The favourite'} · ${tops[0].n} ${of}${tie ? ' each' : ''}`, tie ? { soft: true } : { hex: tops[0].hex });
    else this.showAnswer('target', !tops.length ? 'Every pick is different' : tie ? 'It’s a tie' : 'The room’s favourite',
      !tops.length ? `${n} tap${n === 1 ? '' : 's'}, no two together` : `${tops[0].n} ${of}${tie ? ' for each of the top spots' : ' for this spot'}`, { soft: true });
    $('hq-timer').innerHTML = ic('target');
    this.ta();
    await Sync.update(this.path('state'), { ...REVEAL_RESET, ansImg: await Shots.forPhones(q.ansImage), phase: 'reveal', spot: true, vote: true,
      picked: tops[0] ? tops[0].n : 0, fave: groups && tops[0] && !tie ? { name: tops[0].name, hex: tops[0].hex } : null,
      target: !groups && tops[0] ? { x: tops[0].x, y: tops[0].y, r: VOTE_RADIUS } : null });
  },

  // Closest-guess reveal: rank everyone by distance to the target. Equal
  // guesses share a band; the nearest band earns full closeness, each band
  // further proportionally less. Closeness is then speed-scaled like any
  // answer, so a locked-in guess earns its speed bonus and one left in the
  // box (timed at the buzzer) earns half.
  async revealClosest(q, answers){
    const entries = [];
    for (const pid of Object.keys(this.players)){
      const a = answers[pid];
      if (a && Number.isFinite(Number(a.g))) entries.push({ pid, g: Number(a.g), d: closestDist(q, Number(a.g)), e: Math.max(0, Number(a.e) || 0) });
    }
    entries.sort((x, y) => x.d - y.d || x.e - y.e);
    let lastD = null, band = -1;
    entries.forEach(en => { if (en.d !== lastD){ band++; lastD = en.d; } en.band = band; });
    const bands = band + 1;
    const ptsBy = {};
    entries.forEach(en => ptsBy[en.pid] = Math.round(scoreFor(en.e, q.duration) * (bands - en.band) / bands) * (q.x2 ? 2 : 1));

    const updates = {}, guess = new Map(entries.map(en => [en.pid, en]));
    for (const [pid, p] of Object.entries(this.players)){
      const pts = ptsBy[pid] || 0;
      const newScore = (Number(p.score) || 0) + pts;
      const mine = guess.get(pid);
      this.logResult(this.qIndex, pid, p, mine ? mine.g : '', mine ? mine.band === 0 : false, answers[pid]);
      this.players[pid] = { ...p, score: newScore, last: pts, lastCorrect: pts > 0, answered: !!answers[pid] };
      updates[pid] = this.players[pid];
    }
    await Sync.update(this.path('players'), updates);

    // Big screen: every guess along a number line with the right number
    // flagged, then the three closest with their points.
    const rows = entries.slice(0, 3).map(en => {
      const p = this.players[en.pid] || {};
      return `<div class="boardrow">
        <span class="rank">${en.band + 1}</span>
        <span class="bname">${av(p.emoji)} ${esc(String(p.name || ''))}</span>
        <span class="bguess">${num(en.g)}</span>
        <span class="bdelta">${en.d === 0 ? (closestHi(q) !== q.target ? 'in range' : 'spot on') : 'off by ' + num(en.d)}</span>
        <span class="bscore">+${ptsBy[en.pid]}</span>
      </div>`;
    }).join('');
    const isRange = closestHi(q) !== q.target, spotOn = entries.filter(en => en.d === 0).length;
    this.showAnswer('target', closestLabel(q), !entries.length ? 'No guesses came in'
      : spotOn ? `${spotOn} of ${entries.length} ${isRange ? 'in range' : 'spot on'}`
      : `Closest: ${num(entries[0].g)} (off by ${num(entries[0].d)})`);
    $('hq-answers').innerHTML =
      renderGuessScatter(q.target, entries, this.players, closestHi(q)) +
      (rows ? `<div class="board nearest">${rows}</div>`
            : `<p style="grid-column:1/-1;text-align:center;font-weight:600">No guesses came in.</p>`);
    $('hq-timer').innerHTML = ic('target');
    this.ta();

    await Sync.update(this.path('state'), { ...REVEAL_RESET, ansImg: await Shots.forPhones(q.ansImage), phase: 'reveal', closest: true, target: q.target, targetHi: Number.isFinite(q.targetHi) ? q.targetHi : null });
  },

  standings(){
    return Object.entries(this.players)
      .map(([id, p]) => ({ id, name: String(p.name || ''), emoji: av(p.emoji), score: Number(p.score) || 0, last: Number(p.last) || 0 }))
      .sort((a,b) => b.score - a.score || BY_NAME(a.name, b.name));
  },

  // Deliver each player's rank through their own players/<id> node (every
  // phone already subscribes there), so the shared state only has to carry
  // the top 10 — broadcasting 1000 full standings to 1000 phones was tens
  // of MB per leaderboard screen. One multi-path update = one write.
  // Rivalry data rides along: your neighbors above/below with the point
  // gap, plus the name of whoever you just overtook — phones whisper it
  // back in the theme's voice.
  async pushRanks(st){
    const prev = this._prevRanks || {};
    const upd = {};
    st.forEach((p, r) => {
      upd[p.id + '/rank'] = r + 1;
      const up = st[r - 1], dn = st[r + 1];
      // "passed": the player now directly below me who outranked me last time
      const passed = dn && prev[dn.id] != null && prev[p.id] != null && prev[dn.id] < prev[p.id] ? dn.name : null;
      upd[p.id + '/rival'] = {
        up: up ? { n: up.name, g: up.score - p.score } : null,
        dn: dn ? { n: dn.name, g: p.score - dn.score } : null,
        passed
      };
    });
    this._prevRanks = Object.fromEntries(st.map((p, r) => [p.id, r]));
    await Sync.update(this.path('players'), upd);
  },

  // The standings' track: the first fifteen drive to where their score has
  // brought them, the leader furthest. (On a small window there's room for eight.)
  renderRace(st){
    const box = $('hb-race'), shown = st.slice(0, innerWidth < 640 ? 8 : 15), k = shown.length;
    // Placing purely by score piles everyone up: a full room ends a question
    // within a few points of each other. Blend the score gap with even spacing
    // by rank: the order stays exactly right, and the field always fans out
    // across the track, however tightly bunched the scores are.
    const hi = k ? shown[0].score : 0, lo = k ? shown[k - 1].score : 0, spread = hi - lo;
    const posOf = r => {
      const even = k > 1 ? 1 - r / (k - 1) : 1;
      // Everyone level (nobody scored yet, or a clean sweep): the score
      // term says nothing, so spacing alone has to carry the whole track
      return spread <= 0 ? even : .55 * ((shown[r].score - lo) / spread) + .45 * even;
    };
    box.style.setProperty('--lanes', k > 9 && innerWidth >= 640 ? 4 : 3);
    if (!k || !Race.can()){ Race.close(); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => { if (box.clientWidth && $('s-hboard').classList.contains('active')) Race.standings(box, shown.map((p, r) => ({ ...p, rank: r, to: posOf(r), wait: r * .08 }))); }));
  },

  async showBoard(){
    const st = this.standings();
    await this.pushRanks(st);
    await Sync.update(this.path('state'), { phase: 'board', standings: st.slice(0, 10), total: st.length });
    $('hb-progress').textContent = `After Q${this.qIndex + 1} / ${this.quiz.questions.length}`;
    $('hb-room').textContent = this.room;
    $('hb-rows').dataset.all = ''; $('hb-rows').classList.remove('hall');
    $('hb-rows').innerHTML = st.slice(0, 8).map((p, r) => `
      <div class="boardrow">
        <span class="rank">${r+1}</span>
        <span class="bname">${p.emoji} ${esc(p.name)}</span>
        ${p.last ? `<span class="bdelta">+${p.last}</span>` : ''}
        <span class="bscore">${p.score.toLocaleString()}</span>
      </div>`).join('');
    this.renderRace(st);
    // Label AND handler both reset every time: renderFinalBoard repurposes
    // this button, and a stale "← Back to podium" label survived Play-again.
    const nextBtn = $('btn-hb-next');
    nextBtn.textContent = 'Next question →';
    nextBtn.onclick = () => this.showQuestion(this.qIndex + 1);
    show('s-hboard');
    Living.tell('board');
    if (!Band.on('board', { i: this.qIndex })) SFX.play('board');
    if (this.qIndex < this.quiz.questions.length - 1) Band.soon('read');
  },

  // The track fades out over the podium, and is put away once it is out of
  // sight: by the look of it, not by the clock, which a busy computer outruns
  fadeRace(){
    const w = Race.w, box = $('hp-race'); if (!w || w.strip) return; const t0 = performance.now();
    const look = () => { if (Race.w !== w || box.closest('.racing')) return; if (getComputedStyle(box).visibility === 'hidden' || performance.now() - t0 > 4000) Race.close(); else setTimeout(look, 120); }; setTimeout(look, 600);
  },
  async showPodium(){
    const st = this.standings();
    // 🏁 Mario-Kart finale: the top five race, the field thins from the
    // back, and the survivor sprints for the flag. Everything about the
    // run is re-rolled each game — which of three formats plays out
    // (solo / pairs / photo finish), lanes, paint order, drift speeds,
    // how wide riders roam, the beat, the gaps between exits, the exit
    // move, whether someone makes a breakaway, the sprint — so a room
    // that has seen it before still can't read the ending from the
    // motion. Phones are told the race length so their reveal lands
    // after it.
    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const contenders = st.slice(0, Math.min(5, st.length));
    const n = contenders.length;
    const doRace = n >= 2 && Race.can();
    const mode = pick(n > 2 ? ['solo', 'pairs', 'photo'] : ['solo', 'photo']);
    // Ranks to drop, back to front — one per group. Pairs takes two at a
    // time but never pulls the leader into a group.
    const groups = [];
    if (mode === 'pairs') for (let r = n - 1; r >= 1; r -= 2) groups.push(r - 1 >= 1 ? [r, r - 1] : [r]);
    else for (let r = n - 1; r >= 1; r--) groups.push([r]);
    const photo = mode === 'photo';
    // Everything is counted in strides, which are also the music's: the band
    // knows the plan and plays the race as it is run
    const beat = Math.round(rnd(640, 860));                    // one stride, in ms
    const waits = groups.map(() => photo ? 1 : Math.round(rnd(mode === 'pairs' ? 3 : 2, mode === 'pairs' ? 5 : 4)));
    const lead = 1, hold = 1, sprint = photo ? 1 : 2;           // off they go; a breath before the end; the run for the flag
    const charge = photo ? Math.round(rnd(2, 3)) : 0;           // everyone's run at the line
    const crawl = waits.reduce((s, b) => s + b, 0);
    const bask = 1000;                                          // over the line, before the podium
    const raceMs = doRace ? (lead + charge + crawl + hold + sprint) * beat + bask : 0;
    const tune = { beat: beat / 1000, lead, charge, waits, hold, sprint };
    if (this.moving) return;
    Band.soon(...doRace ? ['race', tune] : ['hush']);
    // While the curtain closes the ranks travel and the band gets ready, and it
    // opens when the finale is in place. (A line that is down doesn't hold it
    // up: what is sent arrives in order, sooner or later)
    const ranks = this.pushRanks(st).catch(e => console.warn('ranks not sent:', e));
    if (!await this.cross(true, Promise.race([ranks, sleep(1500)]), Band.ready('race', 1500))) return;
    // The phones hear of it when the race is about to run, not while a slow
    // computer is still painting the track: they would give the winner away
    const tell = () => Sync.update(this.path('state'), { phase: 'podium', standings: st.slice(0, 10), total: st.length, raceMs });
    show('s-hpodium');
    Living.tell('podium');
    $('hp-drum').style.display = '';
    $('hp-title').textContent = 'And the winners are…';
    ['pcol-1','pcol-2','pcol-3'].forEach(id => $(id).classList.remove('shown'));
    // The end-of-game controls are revealed with the winner at the bottom of
    // this function and never hidden again, so a second game (Play again)
    // would otherwise inherit them — and the screenshot nudge — mid-race.
    ['btn-hp-board','btn-hp-erase','btn-hp-home','btn-hp-again','hp-privacy','hp-csv'].forEach(id => { $(id).style.display = 'none'; });
    hideSnapHint();

    for (let i = 0; i < 3; i++) setPodium(i, st[i]);

    const podiumEl = document.querySelector('#s-hpodium .podium'), scr = $('s-hpodium');
    const alive = () => this.room && scr.classList.contains('active');
    if (doRace){
      podiumEl.style.display = 'none'; scr.classList.add('racing');
      const lo = rnd(.2, .28), span = rnd(.4, .5);  // how wide the pack roams
      // Lanes are drawn at random: with the leader always nearest (or always
      // furthest) the room would know by the second game
      const lanes = contenders.map((_, i) => i).sort(() => Math.random() - .5);
      Race.open($('hp-race'), lanes.map((rank, lane) => ({ ...contenders[rank], rank, lane, col: lane, x: rnd(-.28, -.12) })), { beat });
      // A breakaway: one racer — drawn uniformly, so just as often the
      // eventual winner as not — surges clear for a few beats. Being out
      // front means nothing, which is the point.
      const star = (!photo && Math.random() < .55) ? Math.floor(Math.random() * n) : -1;
      let breakBeats = star >= 0 ? Math.round(rnd(3, 6)) : 0;
      const gone = new Set();
      // Everybody still in it gets a new place, and chance decides who gets
      // which: of a few draws, the one that hides the fewest names
      const spread = (from, to) => {
        const on = lanes.filter(r => !gone.has(r)), draw = () => on.map((_, i) => from + (to - from) * (i + rnd(.15, .85)) / on.length).sort(() => Math.random() - .5).map((x, i) => [on[i], x]);
        return Array.from({ length: 14 }, draw).map(d => [d, Race.hidden(d)]).sort((a, b) => a[1] - b[1])[0][0];
      };
      const jockey = () => spread(lo, lo + span).forEach(([rank, x]) => Race.to(rank, breakBeats > 0 && rank === star ? rnd(.68, .78) : x, rnd(1.7, 2.8)));
      $('hp-drum').textContent = '';
      await sleep(30); await tell(); if (!alive()) return;
      // Told by the clock, not by one wait after another: those would drift from the music
      const off = performance.now(); let run = 0; const strides = async k => { run += k; await sleep(Math.max(0, off + run * beat - performance.now())); };
      const band = Band.on('race', tune, { fade: .25 }); if (!band) SFX.play('drumroll');
      Band.soon('win');
      jockey(); await strides(lead);
      if (photo){
        // Everyone charges the line together and arrives level, and there time
        // all but stands still while the line sorts them out, one by one
        spread(.6, .7).forEach(([rank, x]) => Race.to(rank, x, rnd(2, 3)));
        Race.finish(charge * beat, .93, .1);
        await strides(charge); if (!alive()) return;
        Race.finish((crawl + hold) * beat, .8, .07);
      } else jockey();
      // Thin the field from the back, one group at a time
      for (let g = 0; g < groups.length; g++){
        const w = waits[g];
        for (let t = 0; t < w; t++){
          await strides(1); if (!alive()) return;
          if (breakBeats > 0) breakBeats--;
          if (!photo && t < w - 1) jockey();
        }
        groups[g].forEach(r => { gone.add(r); Race.out(r); });
        if (!band) SFX.play('wrong');
        // (seen, not read: these words are only for somebody who can't see it)
        const who = groups[g].map(r => `${contenders[r].emoji} ${contenders[r].name}`).join('  &  ');
        const where = groups[g].length > 1
          ? groups[g].map(r => ordinal(r + 1)).join(' & ')
          : `${ordinal(groups[g][0] + 1)} place`;
        $('hp-drum').textContent = `${where}: ${who}`;
        if (g < groups.length - 1 && !band) SFX.play('drumroll');
      }
      // The last one left takes the flag
      await strides(hold); if (!alive()) return;
      Race.sprint(0, sprint * beat, photo);
      if (!band) SFX.play('start');
      await strides(sprint); await sleep(bask); if (!alive()) return;
      scr.classList.remove('racing'); this.fadeRace();
      podiumEl.style.display = '';
    } else {
      await tell(); if (!Band.on('hush')) SFX.play('drumroll');
      await sleep(1200); if (!alive()) return;
    }
    // Third, second, first: a step each, and the fanfare on the last
    const fan = Band.on('win', {}, { fade: .3 }), up = performance.now(), step = k => sleep(Math.max(0, up + k * 350 - performance.now()));
    $('hp-drum').style.display = 'none';
    $('hp-title').textContent = st[0] ? `${st[0].emoji} ${st[0].name} wins` : 'No winner';
    if (st[2]) $('pcol-3').classList.add('shown');
    await step(1); if (!alive()) return;
    if (st[1]) $('pcol-2').classList.add('shown');
    await step(2); if (!alive()) return;
    $('pcol-1').classList.add('shown');
    Living.tell('win');
    flareScene();
    if (!fan) SFX.play('fanfare');
    Confetti.fire(220); setTimeout(() => Confetti.fire(160), 900);
    showSnapHint('Take a screenshot to keep the final results.');

    // Privacy: the game is over, so all room data (nicknames, answers,
    // scores) is now disposable. Erase it when the host tab closes, or
    // immediately via the button / when starting a new game.
    Sync.onDisconnectRemove(this.path());
    const eraseBtn = $('btn-hp-erase');
    eraseBtn.disabled = false; eraseBtn.textContent = 'Erase game data';
    eraseBtn.style.display = '';
    eraseBtn.onclick = async () => {
      await Sync.set(this.path(), null);
      eraseBtn.textContent = 'Game data erased';
      eraseBtn.disabled = true;
    };
    $('hp-privacy').style.display = '';
    $('btn-hp-home').style.display = '';
    // Built from the host's own log, so these still work after Erase
    if (this.log.some(Boolean)){
      $('hp-csv').style.display = 'flex';
      $('btn-csv-players').style.display = this.gradedRows().length ? '' : 'none';
      const name = kind => `${(this.quiz.title || 'Quiz').replace(/[^\w '&-]+/g, '').trim().slice(0, 40) || 'Quiz'} - ${kind} ${new Date().toISOString().slice(0, 10)}.csv`;
      $('btn-csv-players').onclick = () => { saveCSV(name('player results'), this.playersCSV()); showToast('Player results downloaded.'); };
      $('btn-csv-questions').onclick = () => { saveCSV(name('question summary'), this.questionsCSV()); showToast('Question summary downloaded.'); };
    }

    $('btn-hp-board').style.display = '';
    $('btn-hp-board').onclick = () => { this.renderFinalBoard(st); };
    $('btn-hp-again').style.display = '';
    $('btn-hp-again').onclick = async () => { Band.stop(); await Sync.set(this.path(), null); show('s-setup'); };
  },

  // Who goes in the files: real players. Test players only appear when
  // nobody else played (a 🧪 test run), so a host can try the export.
  resultPlayers(){
    const seen = new Map();
    this.log.forEach(row => row && Object.entries(row.res).forEach(([pid, r]) => seen.set(pid, r.name)));
    Object.entries(this.players).forEach(([pid, p]) => seen.set(pid, String(p.name || '').slice(0, 24)));
    let ids = [...seen.keys()];
    if (ids.some(id => !id.startsWith('bot'))) ids = ids.filter(id => !id.startsWith('bot'));
    return ids.map(id => ({ id, name: seen.get(id) }));
  },
  gradedRows(){ return this.log.filter(row => row && !unscored(row.q)); },

  // Player results: Name, Accuracy, then Correct / Incorrect / No answer
  // for every graded question. A–Z so it lines up with a class list.
  playersCSV(){
    const graded = this.gradedRows();
    const head = ['Name', 'Accuracy', ...graded.map(row => `Q${row.i + 1}: ${clip(row.q.text, 40)}`)];
    const rows = this.resultPlayers()
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      .map(pl => {
        let right = 0;
        const cells = graded.map(row => {
          const r = row.res[pl.id];
          if (!r || !r.answered) return 'No answer';
          if (r.correct) right++;
          return r.correct ? 'Correct' : 'Incorrect';
        });
        return [pl.name, graded.length ? Math.round(right / graded.length * 100) + '%' : '—', ...cells];
      });
    return [head, ...rows];
  },

  // Question summary: what landed and what to re-teach
  questionsCSV(){
    const keep = new Set(this.resultPlayers().map(pl => pl.id));
    const head = ['#', 'Question', 'Type', 'Right answer', 'Answered', '% correct', 'Avg seconds', 'Most common wrong answer'];
    const rows = this.log.filter(Boolean).map(row => {
      const q = row.q;
      const rs = Object.entries(row.res).filter(([pid]) => keep.has(pid)).map(([, r]) => r);
      const ans = rs.filter(r => r.answered);
      const graded = !unscored(q);
      const right = {
        quiz: () => q.options[q.correct],
        multi: () => (q.corrects || []).map(c => q.options[c]).join(', '),
        typed: () => (q.options || []).join(' / '),
        closest: () => closestLabel(q),
        spot: () => q.vote ? '—' : q.spot ? `tap at ${q.spot.x}%, ${q.spot.y}%` : ''
      }[q.type];
      const secs = ans.filter(r => r.secs !== null);
      const avg = secs.length ? (secs.reduce((t, r) => t + r.secs, 0) / secs.length).toFixed(1) : '';
      // most common among the wrong answers (or the top pick, for polls & clouds)
      const pool = graded ? ans.filter(r => !r.correct) : ans;
      const counts = new Map();
      pool.forEach(r => {
        const k = q.type === 'typed' || q.type === 'cloud' ? normAnswer(r.answer) : r.answer;
        const c = counts.get(k) || { show: r.answer, n: 0 };
        c.n++; counts.set(k, c);
      });
      const top = [...counts.values()].sort((a, b) => b.n - a.n)[0];
      let common = '';
      if (q.type === 'closest' && pool.length){
        const g = pool.map(r => Number(r.answer)).filter(Number.isFinite);
        common = g.length ? `guesses ranged ${Math.min(...g)} to ${Math.max(...g)}` : '';
      } else if (isTapVote(q)){
        common = !row.top ? '' : `top pick: ${row.top.name || `around ${Math.round(row.top.x)}%, ${Math.round(row.top.y)}%`} (${row.top.n})`;
      } else if (q.type === 'spot' && pool.length){
        common = `${pool.length} tapped somewhere else`;
      } else if (top){
        common = (graded ? '' : 'top pick: ') + `${top.show} (${top.n})`;
      }
      return [
        row.i + 1, q.text, KINDS[kindOf(q)] || q.type, right ? right() : '—',
        `${ans.length} of ${rs.length}`,
        graded ? (ans.length ? Math.round(ans.filter(r => r.correct).length / ans.length * 100) + '%' : '—') : '—',
        avg, common
      ];
    });
    return [head, ...rows];
  },

  renderFinalBoard(st){
    $('hb-progress').textContent = 'Final standings';
    $('hb-room').textContent = this.room;
    this.renderRace(st);
    $('hb-rows').dataset.all = '1'; $('hb-rows').classList.toggle('hall', st.length > 300);
    $('hb-rows').innerHTML = st.map((p, r) => `
      <div class="boardrow"><span class="rank">${r+1}</span><span class="bname">${p.emoji} ${esc(p.name)}</span><span class="bscore">${p.score.toLocaleString()}</span></div>`).join('');
    const btn = $('btn-hb-next');
    btn.textContent = '← Back to podium';
    btn.onclick = () => show('s-hpodium'); // music keeps playing — podium has it too now
    show('s-hboard');
    if (!Band.busy()) Band.on('board');   // the party goes on over the final standings
  }
};
// Says so when the theme moved the background colour (see fitStage)
function fitNote(){
  const sel = $('theme-sel'), t = sel.value, picked = readColorInputs()[0];
  const moved = fitStage([picked], t)[0].toUpperCase() !== picked.toUpperCase();
  const name = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : t;
  $('col-fit').hidden = !moved;
  $('col-fit').textContent = moved ? `${name} is drawn on a ${luminance(THEME_COLORS[t][0]) < .5 ? 'dark' : 'light'} background, so your background colour tints it instead of replacing it.` : '';
}
// ── Quiz editor gutter ───────────────────────────────────────────────────
// Numbers every line so "Line 3: …" in the error box points somewhere you
// can actually find, and marks the lines the parser complained about.
let gutterMirror = null, gutterBad = new Set();
function syncGutter(){
  const ta = $('quiz-input'), out = $('quiz-lines');
  if (!ta || !out) return;
  const lines = ta.value.split('\n');
  const cs = getComputedStyle(ta);
  const inner = ta.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  if (inner > 0){
    // Measure in a hidden twin of the text column: same width, font and
    // wrapping, so a line that wraps to three rows gets a three-row number.
    if (!gutterMirror){
      gutterMirror = document.createElement('div');
      gutterMirror.setAttribute('aria-hidden', 'true');
      gutterMirror.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word;padding:0;border:0';
      document.body.appendChild(gutterMirror);
    }
    Object.assign(gutterMirror.style, {
      width: inner + 'px', fontFamily: cs.fontFamily, fontSize: cs.fontSize,
      fontWeight: cs.fontWeight, letterSpacing: cs.letterSpacing, lineHeight: cs.lineHeight
    });
    gutterMirror.textContent = '';
    const rows = lines.map(l => {
      const d = document.createElement('div');
      d.textContent = l || ' '; // an empty line still occupies one row
      gutterMirror.appendChild(d);
      return d;
    });
    // Fractional heights matter: a 21.6px line rounded to 22 drifts a
    // fifth of a line every ten rows, which is plainly visible down a
    // long quiz.
    const heights = rows.map(d => d.getBoundingClientRect().height);
    out.innerHTML = lines.map((_, i) =>
      `<b${gutterBad.has(i + 1) ? ' class="bad"' : ''} style="height:${heights[i].toFixed(3)}px">${i + 1}</b>`).join('');
  }
  out.style.transform = `translateY(${-ta.scrollTop}px)`;
}
/* ▼ BUILDER */
/* ════════════════ THE BUILDER ═══════════════════════════════════════════
   A second view of the same quiz. It never holds state of its own for long:
   every edit updates a model, quizToText() writes that model back into the
   text box, and the text stays the single source of truth. Coming back from
   the text re-reads it, so pasting a whole quiz and then building on it
   works without any syncing.
   One question at a time stands on the stage (at; -1 is the quiz's cover),
   and is typed straight onto the things it is made of in the game. The row
   along the bottom (#qlist) holds a card for each: pick one, drag it
   somewhere else, or press + to put a new one right after the one you're at.
   ═══════════════════════════════════════════════════════════════════════ */
const KINDS = { quiz: 'Multiple choice', multi: 'Pick all that apply', closest: 'Closest number', typed: 'Type the answer', spot: 'Find the spot', poll: 'Poll', vote: 'Vote on a picture', cloud: 'Word cloud' };
const kindOf = q => isTapVote(q) ? 'vote' : q.type;
// …each as a small picture of what it looks like on the big screen
const kindArt = k => {
  const F = 'font-family:var(--font-display);font-weight:800', box = (x, y, j, on) => `<rect x="${x}" y="${y}" width="57" height="29" rx="5" fill="var(--b${j})"/>` + (on ? `<path d="m${x + 21} ${y + 15} 5.5 5.5 10-11" fill="none" stroke="var(--t${j})" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : '');
  const pic = '<rect x="12" y="6" width="108" height="68" rx="5" fill="#bfe3ff"/><circle cx="98" cy="22" r="8" fill="#ffd54d"/><path d="M12 62 42 30l19 20 15-13 44 32v1a4 4 0 0 1-4 4H17a5 5 0 0 1-5-5z" fill="#4d9a63"/><path d="m42 30 9 9.500-7 3-5-4-6 4z" fill="#fff"/>';
  const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--b1)" stroke="#fff" stroke-width="2.200"/>`;
  return `<svg viewBox="0 0 132 80" aria-hidden="true">` + ({
    quiz: () => box(6, 8, 0) + box(69, 8, 1, 1) + box(6, 43, 2) + box(69, 43, 3),
    multi: () => box(6, 8, 0, 1) + box(69, 8, 1) + box(6, 43, 2, 1) + box(69, 43, 3, 1),
    poll: () => [84, 118, 40, 62].map((w, j) => `<rect x="6" y="${8 + j * 17}" width="${w}" height="12" rx="4" fill="var(--b${j})"/>`).join(''),
    closest: () => `<path d="M8 60h116M20 54v12M36 57v6M52 57v6M68 54v12M84 57v6M100 57v6M116 54v12" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M84 58V10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M85 10h28l-7 8 7 8H85z" fill="var(--b0)"/>` + [[30, 2], [73, 1], [108, 3]].map(([x, j]) => `<circle cx="${x}" cy="60" r="7" fill="var(--b${j})" stroke="var(--desk)" stroke-width="2.500"/>`).join(''),
    typed: () => `<rect x="9" y="20" width="114" height="42" rx="6" fill="#fff"/><text x="20" y="50" style="${F};font-size:27px" fill="#1c1633">Abc</text><path d="M73 28v26" stroke="var(--b1)" stroke-width="3.500" stroke-linecap="round"/>`,
    spot: () => pic + `<circle cx="42" cy="33" r="15" fill="none" stroke="#fff" stroke-width="6"/><circle cx="42" cy="33" r="15" fill="none" stroke="var(--b1)" stroke-width="3.500" stroke-dasharray="6 4"/>`,
    vote: () => pic + dot(36, 40) + dot(47, 46) + dot(41, 52) + dot(95, 25) + dot(82, 58) + dot(51, 37),
    cloud: () => [['wow', 48, 50, 37, 1], ['yes', 100, 27, 23, 0], ['fun', 22, 22, 19, 2], ['pizza', 99, 66, 21, 3], ['hm', 14, 68, 15, 0]].map(([t, x, y, s, j]) => `<text x="${x}" y="${y}" text-anchor="middle" style="${F};font-size:${s}px" fill="var(--bfg${j},var(--b${j}))">${t}</text>`).join('')
  })[k]() + '</svg>';
};
// a field on top of a copy of its own words, which give it its size
const grow = (attrs, val, ph) => `<div class="grow"><span class="echo" aria-hidden="true">${esc(val || ph)}</span><textarea rows="1" ${attrs} placeholder="${esc(ph)}">${esc(val)}</textarea></div>`;
// …and one of a single line
const fitin = (attrs, val, ph) => `<span class="fitin"><span class="echo" aria-hidden="true">${esc(String(val) || ph)}</span><input ${attrs} value="${esc(val)}" placeholder="${esc(ph)}"></span>`;
const echo = ta => { const e = ta.previousElementSibling; if (e && e.classList.contains('echo')) e.textContent = ta.value || ta.placeholder; };
Builder = {
  qs: [], title: '', dur: 20, prev: PREVIEW_SECS, at: -1,
  touched: new WeakSet(), cards: new WeakMap(),
  showAll: false,   // after a failed Create, every question speaks up
  blank(){ return { text:'', type:'quiz', options:['',''], correct:0, corrects:[], accepted:[''], target:'', targetHi:'', range:false, image:'', ansImage:'', spot:null, vote:false, by:null, x2:false }; },
  get writing(){ return $('build-pane').hidden; },

  // Re-read the text: what stands there is always what's true
  seed(){
    const parsed = parseQuiz($('quiz-input').value), old = this.qs;
    this.title = parsed.title === 'Untitled Quiz' ? '' : parsed.title;
    // Quiz-wide defaults come from the title line. A question keeps its own
    // timing only where it really differs — otherwise changing the quiz-wide
    // timer would leave every existing question pinned to the old value.
    this.dur = parsed.duration;
    this.prev = parsed.preview;
    $('q-title').value = this.title; echo($('q-title'));
    $('q-timer').value = this.dur;
    $('q-read').value = this.prev;
    this.qs = parsed.questions.map(q => ({
      text: q.text || '', type: q.type || 'quiz',
      options: q.type === 'typed' ? ['',''] : (q.options.length ? q.options.slice() : ['','']),
      correct: q.correct, corrects: (q.corrects || []).slice(),
      accepted: q.type === 'typed' ? ((q.accepted && q.accepted.length ? q.accepted : q.options).slice()) : [''],
      target: q.target === undefined ? '' : q.target,
      targetHi: q.targetHi === undefined ? '' : q.targetHi,
      range: q.targetHi !== undefined,
      image: q.image || '', ansImage: q.ansImage || '', spot: q.spot || null, vote: !!q.vote, by: q.by || null, x2: !!q.x2,
      duration: q.duration !== this.dur ? q.duration : undefined,
      preview: q.preview !== this.prev ? q.preview : undefined
    }));
    if (!this.qs.length) this.qs = [this.blank()];
    // the cards in the row stay the same things, with other words on them
    this.qs.forEach((q, i) => { const c = old[i] && this.cards.get(old[i]); if (c) this.cards.set(q, c); if (old[i] && this.touched.has(old[i])) this.touched.add(q); });
    this.at = Math.min(this.at, this.qs.length - 1);
  },

  // A question nobody has typed into yet — left out of the quiz, never an error
  isBlank(q){
    return !q.text.trim() && !q.image && !q.ansImage && q.target === '' && (q.targetHi === undefined || q.targetHi === '') && !q.options.some(o => (o || '').trim()) && !q.accepted.some(a => a.trim());
  },
  isRight: (q, j) => q.type === 'multi' ? q.corrects.includes(j) : q.type === 'quiz' && q.correct === j,

  // What still stops a question from being played, in plain words
  problem(q){
    const opts = q.options.filter(o => (o || '').trim()).length;
    if (!q.text.trim()) return 'Type the question.';
    if (q.type === 'quiz'){
      if (opts < 2) return 'It needs at least 2 answers.';
      if (!(q.options[q.correct] || '').trim()) return 'Which one is right? Click its ring.';
    }
    if (q.type === 'multi'){
      if (opts < 2) return 'It needs at least 2 answers.';
      if (!q.corrects.some(c => (q.options[c] || '').trim())) return 'Which ones are right? Click their rings.';
    }
    if (q.type === 'poll' && opts < 2) return 'It needs at least 2 answers.';
    if (q.type === 'closest' && (q.target === '' || !Number.isFinite(Number(q.target)))) return q.range ? 'Where does the range start and end?' : 'Which number wins?';
    if (q.type === 'closest' && q.range && (q.targetHi === '' || !Number.isFinite(Number(q.targetHi)))) return 'Where does the range end?';
    if (q.type === 'typed' && !q.accepted.some(a => a.trim())) return 'What do they have to type?';
    if (q.type === 'spot' && !q.image) return q.vote ? 'Which picture do they vote on?' : 'Which picture do they search?';
    if (q.type === 'spot' && !q.vote && !q.spot) return 'Click the spot they have to find.';
    return '';
  },
  // Say what's missing without rebuilding anything (typing keeps its caret).
  // A question only complains once it's been worked on, or after Create.
  flag(){
    let n = 0;
    this.qs.forEach((q, i) => {
      const msg = this.isBlank(q) ? (this.showAll && this.qs.every(x => this.isBlank(x)) ? 'Type the question.' : '') : this.problem(q);
      const say = !!msg && (this.showAll || this.touched.has(q)), card = this.cards.get(q);
      if (msg) n++;
      if (card) card.classList.toggle('warn', say);
      if (i === this.at){
        const box = $('b-q'), w = box.querySelector('.qwarn');
        // while it's being written, only what was looked at and left open counts
        if (w){ const now = say && (this.showAll || q.left); w.textContent = now ? msg : ''; w.hidden = !now; box.dataset.need = now && /ring/.test(msg) ? 'mark' : ''; }
        // which way a picture vote counts can follow from the question's words
        box.querySelectorAll('[data-by]').forEach(b => b.setAttribute('aria-pressed', b.dataset.by === voteBy(q)));
      }
    });
    return n;
  },

  // Model -> text -> read again. Everything downstream already listens.
  sync(){
    const ta = $('quiz-input');
    ta.value = quizToText({ title: this.title || 'My Quiz', duration: this.dur, preview: this.prev, questions: this.qs.filter(q => !this.isBlank(q)).map(q => ({
      ...q,
      options: q.type === 'typed' ? q.accepted.filter(a => a.trim()) : Array.from(q.options, o => o || ''),
      accepted: q.accepted.filter(a => a.trim()),
      target: q.target === '' ? undefined : Number(q.target),
      targetHi: q.range && q.targetHi !== '' && Number.isFinite(Number(q.targetHi)) ? Number(q.targetHi) : undefined
    })) });
    ta.dispatchEvent(new Event('input'));
    this.flag();
  },
  // Which line of the text a question ended up on (the first is 1)
  lineOf(i){
    i = this.qs.slice(0, i).filter(q => !this.isBlank(q)).length;
    const q = parseQuiz($('quiz-input').value).questions[i];
    return q ? q.line + 1 : null;
  },

  /* ── The row ─────────────────────────────────────────────────────────── */
  card(q, i){
    let el = q && this.cards.get(q);
    if (!el){
      el = document.createElement('div'); el.className = 'qcard'; el.setAttribute('role', 'listitem');
      el.innerHTML = '<button type="button" class="qc"><b class="qc-n"></b><span class="qc-t"></span><span class="qc-all"></span><span class="qc-a"></span></button>';
      if (q) this.cards.set(q, el);
    }
    this.face(el, q, i); return el;
  },
  // what a card says: its number, the question, and its answers in brief
  face(el, q, i){
    const on = i === this.at, bare = !q.text.trim(), k = kindOf(q);
    el.dataset.q = i; el.dataset.i = i % 4; el.classList.toggle('on', on); el.classList.toggle('void', bare);
    for (let j = 0; j < 4; j++) el.classList.toggle('a' + j, i % 4 === j);
    const [n, t, all, a] = el.firstElementChild.tagName === 'CANVAS' ? el.children[1].children : el.firstElementChild.children, set = (e, html) => { if (e.innerHTML !== html) e.innerHTML = html; };
    n.textContent = i + 1; n.classList.toggle('two', i > 8); t.textContent = q.text.trim() || (this.isBlank(q) ? 'New question' : 'No question yet');
    const opts = q.options.map((o, j) => ({ o: (o || '').trim(), j })).filter(x => x.o), pic = q.image ? `<img src="${esc(Shots.resolve(q.image))}" alt="">` : '', say = s => `<em>${esc(s)}</em>`;
    set(a, pic + ({ closest: () => q.target === '' ? '' : say(q.range && q.targetHi !== '' ? `${q.target} to ${q.targetHi}` : String(q.target)), typed: () => say(q.accepted.find(x => x.trim()) || ''), spot: () => pic ? '' : say(KINDS[k]), cloud: () => say(KINDS.cloud) }[q.type] || (() => opts.map(({ j }) => `<i${this.isRight(q, j) ? ' class="ok"' : ''} style="--p:var(--b${optColor(j)})"></i>`).join('')))() + (q.x2 ? '<em class="x2">2×</em>' : ''));
    const b = t.parentElement; b.setAttribute('aria-label', `Question ${i + 1}: ${t.textContent}`); b.setAttribute('aria-current', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    // spread out, it lists its answers too
    set(all, opts.slice(0, opts.length > 4 ? 3 : 4).map(({ o, j }) => `<span${this.isRight(q, j) ? ' class="ok"' : ''}><i style="--p:var(--b${optColor(j)})"></i>${esc(o)}</span>`).join('') + (opts.length > 4 ? `<span>+ ${opts.length - 3}</span>` : ''));
  },
  coverCard(){
    let el = this.front;
    if (!el){
      el = this.front = document.createElement('div'); el.className = 'qcard qcover a1'; el.setAttribute('role', 'listitem'); el.dataset.q = -1;
      el.innerHTML = '<button type="button" class="qc"><span class="qc-t"></span><span class="qc-a"><em>Look &amp; timing</em></span></button>';
    }
    const b = el.querySelector('.qc'), on = this.at < 0;
    el.classList.toggle('on', on); el.classList.toggle('void', !this.title.trim());
    b.querySelector('.qc-t').textContent = this.title.trim() || 'Your quiz';
    b.setAttribute('aria-label', 'The cover: name, timing and look'); b.setAttribute('aria-current', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    return el;
  },
  // + between two cards: a new one right after the one you're at
  plus(where){
    const b = this.next || (this.next = document.createElement('button')); b.type = 'button'; b.className = 'qplus next'; b.dataset.addbelow = ''; b.textContent = '+'; b.title = where; b.setAttribute('aria-label', where); return b;
  },
  // …and at the end a blank one, to be filled in
  empty(){
    let el = this.end; const n = this.qs.length;
    if (!el){ el = this.end = document.createElement('div'); el.setAttribute('role', 'listitem'); el.innerHTML = '<button type="button" class="qc qplus" id="btn-addq" title="New question" aria-label="New question"><b class="qc-n"></b><span class="plus">+</span></button>'; }
    el.className = 'qcard qblank a' + n % 4; el.dataset.i = n % 4; const b = el.querySelector('.qc-n'); b.textContent = n + 1; b.classList.toggle('two', n > 8); return el;
  },
  row(){
    const row = $('qlist'), want = [this.coverCard()], last = this.qs.length - 1;
    this.qs.forEach((q, i) => { want.push(this.card(q, i)); if (i === this.at && i < last) want.push(this.plus(`New question after question ${i + 1}`)); });
    want.push(this.empty());
    let at = row.firstElementChild;
    for (const el of want){ if (el === at) at = at.nextElementSibling; else row.insertBefore(el, at); }
    while (at){ const n = at.nextElementSibling; at.remove(); at = n; }
    Skins.sweep(row);
  },
  // slide the row along so the current card is in sight, with a neighbour each side
  center(quick){
    const row = $('qlist'), el = this.at < 0 ? this.front : this.cards.get(this.qs[this.at]); if (!el || !row.offsetParent) return;
    const calm = quick || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ($('s-setup').classList.contains('spread')) el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    else row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  },

  /* ── The stage ───────────────────────────────────────────────────────── */
  render(way){
    if (!this.qs.length) this.qs = [this.blank()];
    this.at = Math.max(-1, Math.min(this.at, this.qs.length - 1));
    this.row(); this.stage(way);
  },
  // step to a question (or the cover, -1); type: start typing at once
  go(i, type){
    const from = this.at, was = this.qs[from];
    if (was){ if (!this.isBlank(was)) was.left = true; this.tidy(was); }
    this.at = Math.max(-1, Math.min(i, this.qs.length - 1));
    if (this.writing) this.toLine(this.at);
    this.render(Math.sign(this.at - from)); this.center(); this.scenery();
    if (type && !this.writing){ const t = this.at < 0 ? $('q-title') : $('b-q').querySelector('[data-text]'); if (t) t.focus({ preventScroll: innerWidth > 760 }); }
  },
  // empty answers in between move to the end
  tidy(q){
    const keep = q.options.map((o, j) => j).filter(j => (q.options[j] || '').trim());
    if (!keep.length || keep.every((j, k) => j === k)) return;
    const right = q.corrects.map(c => keep.indexOf(c)).filter(c => c >= 0);
    q.correct = keep.indexOf(q.correct); q.corrects = right; q.options = keep.map(j => q.options[j]); while (q.options.length < 2) q.options.push('');
  },
  stage(way){
    const box = $('b-q'), cover = this.at < 0, q = this.qs[this.at];
    $('b-cover').hidden = !cover; box.hidden = cover;
    $('btn-first').parentElement.hidden = !this.qs.every(x => this.isBlank(x)) || !!this.title.trim() && this.qs.length > 1;
    if (!cover){ box.className = 'bfit bq' + (q.image && q.type !== 'spot' && !matchMedia('(max-width:760px)').matches ? ' withpic' : ''); box.innerHTML = this.page(q, this.at); if (q.type !== 'spot' && q.image) setQImage(box.querySelector('.qimg'), Shots.resolve(q.image)); }
    this.kinds(false);
    if (way){ const el = cover ? $('b-cover') : box; el.style.setProperty('--way', way); el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
    this.flag(); this.fit();
  },
  tile(q, j){
    const v = q.options[j] || '', full = !!v.trim(), right = this.isRight(q, j);
    return `<div class="answer a${optColor(j)}${full ? right ? ' win' : '' : ' ghost'}" data-i="${j}"><span class="shape">${SHAPES[j % SHAPES.length]}</span>`
      + grow(`data-opt="${j}" aria-label="Answer ${j + 1}"`, v, ['First answer', 'Second answer', 'Third, if you like', 'Fourth, if you like'][j] || 'One more')
      + (q.type === 'poll' ? '' : `<button type="button" class="bright" data-mark="${j}" aria-pressed="${right}" aria-label="Answer ${j + 1} is right" title="${q.type === 'multi' ? 'One of the right answers' : 'The right answer'}"><svg viewBox="0 0 26 26" aria-hidden="true">${q.type === 'multi' ? '<rect class="o" x="2.500" y="2.500" width="21" height="21" rx="5"/><path class="v" d="M6 1h14a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H6a5 5 0 0 1-5-5V6a5 5 0 0 1 5-5z' : '<circle class="o" cx="13" cy="13" r="10.500"/><path class="v" d="M13 1a12 12 0 1 0 0 24 12 12 0 0 0 0-24z'}M5.900 13.600 8.100 11.400 11.300 14.600 17.900 7.600 20.200 9.800 11.400 19.100z"/></svg></button>`)
      + `<button type="button" class="bdrop" data-delopt="${j}" tabindex="-1" title="Remove" aria-label="Remove answer ${j + 1}">${ic('x')}</button></div>`;
  },
  // how many places for answers to show: four, and in a poll always one more than are filled
  places(q){ let n = 0; q.options.forEach((o, j) => { if ((o || '').trim()) n = j + 1; }); return q.type === 'poll' ? Math.max(4, Math.min(POLL_MAX, n + 1)) : 4; },
  page(q, i){
    const k = kindOf(q), dur = q.duration || this.dur, prev = Number.isInteger(q.preview) ? q.preview : this.prev, bt = (attrs, words, icon) => `<button type="button" class="bt" ${attrs}>${icon ? ic(icon) : ''}<span${icon ? ' class="w"' : ''}>${words}</span></button>`;
    const frame = words => `<button type="button" class="bframe" data-addimg>${ic('camera')}${words}<small>or drop or paste one here</small></button>`;
    const onpic = '<div class="bpic-t"><button type="button" data-addimg>Change</button><button type="button" data-delimg title="Take the picture off" aria-label="Take the picture off">' + ic('x') + '</button></div>';
    let body = '';
    if (q.type === 'closest'){
      const num = (a, v, ph, l) => fitin(`type="number" step="any" ${a} aria-label="${l}"`, v, ph);
      body = `<div class="ansbig" style="--ans-bg:var(--b0);--ans-fg:var(--t0)"><span class="ansbig-t">${num('data-target', q.target, q.range ? '275' : '206', q.range ? 'Range starts at' : 'The winning number')}${q.range ? '<small>to</small>' + num('data-targethi', q.targetHi, '300', 'Range ends at') : ''}</span></div>`
        + `<div class="bseg" role="group" aria-label="Exactly this number, or a range">` + bt(`data-mode="exact" aria-pressed="${!q.range}"`, 'This number') + bt(`data-mode="range" aria-pressed="${!!q.range}"`, 'Anything in between') + '</div>';
    } else if (q.type === 'typed'){
      const more = q.accepted.slice(1).filter(a => a.trim()), field = (v, j) => `<span class="pill">${fitin(`type="text" data-acc="${j}" aria-label="Also right"`, v, 'another spelling')}${v ? `<button type="button" data-delacc="${j}" title="Remove" aria-label="Remove">${ic('x')}</button>` : ''}</span>`;
      q.accepted = [q.accepted[0] || '', ...more];
      body = `<div class="ansbig" style="--ans-bg:var(--b0);--ans-fg:var(--t0)"><span class="ansbig-t">${fitin('type="text" data-acc="0" aria-label="The answer"', q.accepted[0], 'The answer')}</span></div>`
        + `<div class="bor"><span>Also right:</span>${more.map((a, j) => field(a, j + 1)).join('')}${field('', more.length + 1)}</div>`;
    } else if (q.type === 'spot'){
      body = !q.image ? frame(q.vote ? 'The picture they vote on' : 'The picture they search')
        : `<div class="bpic">${tapImageHTML(Shots.resolve(q.image), [], q.vote ? null : q.spot, 'aimimg')}${onpic}</div>`
          + (q.vote ? `<div class="bseg" role="group" aria-label="Count taps by"><span>Count taps by</span>` + ['spot', 'colour'].map(b => bt(`data-by="${b}" aria-pressed="${voteBy(q) === b}"`, b === 'spot' ? 'Spot' : 'Colour')).join('') + '</div>'
            : q.spot ? `<div class="bseg" role="group" aria-label="How close is close enough"><span>Close enough</span>` + [[6, 'Tight'], [SPOT_RADIUS, 'Fair'], [16, 'Generous']].map(([r, n]) => bt(`data-ring="${r}" aria-pressed="${q.spot.r === r}"`, n)).join('') + '</div>' : '');
    } else if (q.type === 'cloud'){
      body = '<div class="bcloud" aria-label="Everybody sends a word, and the words fill the screen">' + [['their', 2.1, 3], ['words', 4.4, 1], ['will', 1.7, 2], ['fill', 2.6, 0], ['the', 1.3, 3], ['screen', 3.3, 2]].map(([w, s, j]) => `<span style="font-size:${s}rem;color:var(--bfg${j},var(--b${j}))">${w}</span>`).join('') + '</div>';
    } else body = `<div class="answers${this.places(q) > 4 ? ' many' : ''}">${Array.from({ length: this.places(q) }, (_, j) => this.tile(q, j)).join('')}</div>`;
    return `<div class="btools" role="toolbar" aria-label="Question ${i + 1}">`
        + `<button type="button" class="bt bkind" data-kinds aria-haspopup="true" aria-expanded="false" title="Another kind of question">${KINDS[k]}${ic('down')}</button><hr>`
        + (unscored(q) ? '' : bt(`data-x2 aria-pressed="${!!q.x2}"`, 'Double points'))
        + (q.image || q.type === 'spot' ? '' : bt('data-addimg title="Shown with the question"', 'Picture'))
        + (q.ansImage ? '' : bt('data-addans title="Stays hidden until the answer is revealed"', 'Answer picture'))
        + '<hr>' + bt('data-dup title="Duplicate this question"', 'Duplicate', 'copy') + bt('data-del title="Delete this question"', 'Delete', 'trash') + '</div>'
      + `<div class="hoststats bstats"><label class="timernum btime"><input type="number" min="1" max="300" inputmode="numeric" data-dur value="${dur}" aria-label="Seconds to answer this question"><small>s</small></label>`
        + `<div class="timerbar bbar"><div style="width:${Math.min(100, dur / 60 * 100)}%"></div><input type="range" min="0" max="60" step="5" value="${Math.min(60, dur)}" data-dur aria-label="Seconds to answer this question" title="Seconds to answer this question"></div>`
        + `<span class="pill bread" title="Time to read the question before the answers open"><button type="button" data-less aria-label="1 second less to read">−</button><span>Read</span><input type="number" min="0" max="30" inputmode="numeric" data-prev value="${prev}" aria-label="Seconds to read this question"><span>s</span><button type="button" data-more aria-label="1 second more to read">+</button></span>`
        + (q.duration || Number.isInteger(q.preview) ? `<button type="button" class="bown" data-own title="The same time as the rest of the quiz: ${this.dur} seconds, after ${this.prev} to read">Like the rest</button>` : '') + '</div>'
      + (q.x2 && !unscored(q) ? '<div class="bx2"><span class="x2badge">2× Double points</span></div>' : '')
      + `<div class="qtext">${grow('data-text aria-label="The question"', q.text, 'Type your question')}</div>`
      + '<p class="qwarn" role="status" hidden></p>'
      + (q.image && q.type !== 'spot' ? `<div class="bpic"><img class="qimg" alt="" hidden>${onpic}</div>` : '') + body
      + (q.ansImage ? `<div class="bans"><img src="${esc(Shots.resolve(q.ansImage))}" alt=""><span>Comes out with the answer</span><button type="button" class="bt" data-addans>Change</button><button type="button" class="bt" data-delans title="Remove" aria-label="Remove the answer's picture">${ic('x')}</button></div>` : '');
  },

  // Everything stays between the tools at the top and the row at the bottom:
  // the picture gives way first, then the question's size, and only then is
  // all of it set smaller. On a phone the page scrolls instead. A big window
  // gets a bigger cover (questions keep the size they'll have in the game).
  fit(){
    const st = $('build-pane'), el = this.at < 0 ? $('b-cover') : $('b-q'); if (!st.offsetParent) return;
    const words = el.querySelector('.qtext,.btitle'); el.style.zoom = ''; el.style.removeProperty('--pic'); words.style.fontSize = '';
    for (const p of el.querySelectorAll('.bpic')){ const im = p.querySelector('.qimg:not([hidden]),.tapwrap img'); p.classList.toggle('tiny', !!im && im.offsetWidth > 0 && im.offsetWidth < 260); }
    // a long answer on its banner is set smaller, it can't go on a second line
    const big = el.querySelector('.ansbig-t'); if (big){ big.style.fontSize = ''; const over = Math.max(...[...big.querySelectorAll('.echo')].map(e => e.clientWidth ? e.scrollWidth / e.clientWidth : 1)); if (over > 1) big.style.fontSize = Math.max(15, parseFloat(getComputedStyle(big).fontSize) / over * .96).toFixed(1) + 'px'; }
    if (matchMedia('(min-width:761px) and (min-height:521px)').matches){
      const over = () => st.scrollHeight - st.clientHeight, im = el.querySelector('.qimg:not([hidden]),.tapwrap img'); let x = over();
      if (x > 0 && im && im.offsetHeight){ el.style.setProperty('--pic', Math.max(140, Math.floor(im.offsetHeight - x)) + 'px'); x = over(); }
      for (let f = parseFloat(getComputedStyle(words).fontSize), k = .92; k > .62 && x > 0; k -= .07){ words.style.setProperty('font-size', (f * k).toFixed(1) + 'px', 'important'); x = over(); }
      for (let k = 0; k < 5 && x > 0; k++){ const z = Number(el.style.zoom) || 1, h = el.getBoundingClientRect().height; if (z <= .6) break; el.style.zoom = Math.max(.6, z * (h - x - 1) / h).toFixed(3); x = over(); }
      if (this.at < 0 && x <= 0){ const z = Math.min(1.7, (st.clientHeight - 48) / el.offsetHeight, st.clientWidth * (currentTheme === 'editorial' ? .74 : .8) / 1160); if (z > 1.03) el.style.zoom = z.toFixed(3); }
    }
    Skins.sweep(st);
  },
  // the builder has come onto the screen
  arrive(){ this.fit(); this.center(true); Skins.sweep($('qlist')); this.scenery(); },
  // The scene goes to where this question will be asked, once you've stayed a moment
  scenery(){ if ($('s-setup').classList.contains('active')) Living.scout(this.at, this.qs.length); },

  /* ── Which kind ──────────────────────────────────────────────────────── */
  kinds(open){
    let box = $('b-kinds'); const by = document.querySelector('#b-q [data-kinds]');
    if (!open){ if (box) box.hidden = true; if (by) by.setAttribute('aria-expanded', 'false'); return; }
    if (!box){ box = document.createElement('div'); box.id = 'b-kinds'; box.className = 'bkinds'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'Kind of question'); $('build-pane').appendChild(box); }
    const now = kindOf(this.qs[this.at]);
    box.innerHTML = Object.entries(KINDS).map(([k, n]) => `<button type="button" role="radio" aria-checked="${k === now}" data-kind="${k}">${kindArt(k)}${n}</button>`).join('');
    box.hidden = false; box.style.top = by.closest('.btools').getBoundingClientRect().bottom - $('build-pane').getBoundingClientRect().top + $('build-pane').scrollTop + 8 + 'px';
    if (by) by.setAttribute('aria-expanded', 'true');
    (box.querySelector('[aria-checked=true]') || box.firstElementChild).focus({ preventScroll: true });
  },
  setKind(k){
    const q = this.qs[this.at], type = k === 'vote' ? 'spot' : k;
    this.tidy(q); q.type = type; q.vote = k === 'vote';
    if (type === 'multi' && !q.corrects.length && q.correct >= 0) q.corrects = [q.correct];
    if (type === 'quiz' && !(q.correct >= 0)) q.correct = q.corrects.length ? q.corrects[0] : 0;
    if (type !== 'poll' && q.options.length > 4){ q.options.length = 4; q.corrects = q.corrects.filter(c => c < 4); }
    if (unscored(q)) q.x2 = false;
    this.changed();
    const t = $('b-q').querySelector('[data-text]'); if (!q.text.trim()) t.focus({ preventScroll: true }); else $('b-q').querySelector('[data-kinds]').focus({ preventScroll: true });
  },
  changed(){ this.sync(); this.render(); },

  /* ── New, copied, deleted, moved ─────────────────────────────────────── */
  add(i, q){ this.qs.splice(i, 0, q || this.blank()); if (q) this.sync(); this.go(i, !q); this.glow(i); SFX.play('blip'); },
  glow(i){ const c = this.cards.get(this.qs[i]); if (!c) return; c.classList.remove('fresh'); void c.offsetWidth; c.classList.add('fresh'); const done = () => c.classList.remove('fresh'); c.addEventListener('animationend', done, { once: true }); c.addEventListener('animationcancel', done, { once: true }); },
  // Bring a question onto the stage with a brief glow on its card (the one a test run ended on)
  reveal(i, type){ this.go(i, type); this.glow(i); },
  remove(i){
    const gone = this.qs.splice(i, 1)[0];
    if (!this.qs.length) this.qs = [this.blank()];
    this.sync(); this.at = -2; this.go(Math.min(i, this.qs.length - 1));
    // its pictures are let go once the chance to undo has passed
    setTimeout(() => { Shots.release(gone.image); Shots.release(gone.ansImage); }, 7600);
    if (this.isBlank(gone)) return;       // nothing worth an undo
    showToast(`Deleted question ${i + 1}`, 7000, { label: 'Undo', run: () => {
      if (this.qs.length === 1 && this.isBlank(this.qs[0])) this.qs = [];
      const at = Math.min(i, this.qs.length); this.qs.splice(at, 0, gone); this.sync(); this.reveal(at);
    } });
  },
  move(from, to){
    if (to < 0 || to >= this.qs.length || to === from) return;
    const here = this.qs[this.at]; this.qs.splice(to, 0, this.qs.splice(from, 1)[0]);
    if (here) this.at = this.qs.indexOf(here);
    this.sync(); this.row(); this.stage(); this.scenery();
  },
  // a picture for the question ('image') or its answer ('ansImage')
  async take(file, slot = 'image'){
    const q = this.qs[this.at]; if (!q) return;
    const token = await Shots.attach(file, null); if (!token) return;
    const was = q[slot]; q[slot] = token; if (slot === 'image') q.spot = null;
    this.changed(); Shots.release(was);
  },
  choose(slot){ const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = () => { if (f.files && f.files[0]) this.take(f.files[0], slot); }; f.click(); },

  // Several lines pasted at once: a whole question, or a list of answers
  paste(text, el){
    const q = this.qs[this.at], lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean); if (lines.length < 2 || !q) return false;
    const bare = l => l.replace(/^(?:[-•–*]\s+|\(?[a-dA-D1-9][).:]\s+)/, ''), right = l => /\s*[*✓✔]\s*$/.test(l), clean = l => bare(l).replace(/\s*[*✓✔]\s*$/, '');
    let j = Number(el.dataset.opt);
    if (el.matches('[data-text]')){ q.text = (el.value.trim() ? el.value.trim() + ' ' : '') + lines.shift().replace(/^#+\s*/, ''); j = 0; }
    if (['quiz', 'multi', 'poll'].includes(q.type)){
      const max = q.type === 'poll' ? POLL_MAX : 4, put = lines.slice(0, max - j), marks = put.map((l, n) => right(l) ? j + n : -1).filter(n => n >= 0);
      put.forEach((l, n) => { q.options[j + n] = clean(l); });
      if (q.type !== 'poll' && marks.length > 1){ q.type = 'multi'; q.corrects = marks; } else if (marks.length){ q.correct = marks[0]; if (q.type === 'multi') q.corrects = marks; }
    } else if (q.type === 'typed') q.accepted = lines.map(clean);
    this.touched.add(q); this.changed(); return true;
  },

  /* ── Hands and keys ──────────────────────────────────────────────────── */
  start(){
    const pane = $('build-pane'), box = $('b-q'), row = $('qlist'), set = $('s-setup'), q = () => this.qs[this.at];
    const update = () => { const c = this.cards.get(q()); if (c) this.face(c, q(), this.at); this.sync(); };
    // typing never rebuilds anything: that would steal the caret mid-word
    box.addEventListener('input', e => {
      const t = e.target, d = t.dataset, Q = q(); if (!Q) return;
      if (t.tagName === 'TEXTAREA'){ if (/[\r\n]/.test(t.value)) t.value = t.value.replace(/\s*[\r\n]+\s*/g, ' '); }
      echo(t); this.touched.add(Q);
      if ('text' in d) Q.text = t.value;
      else if ('opt' in d){
        const j = Number(d.opt), tile = t.closest('.answer'); Q.options[j] = t.value;
        const full = !!t.value.trim(); tile.classList.toggle('ghost', !full); tile.classList.toggle('win', full && this.isRight(Q, j));
        const grid = tile.parentElement; while (grid.children.length < this.places(Q)) grid.insertAdjacentHTML('beforeend', this.tile(Q, grid.children.length)); grid.classList.toggle('many', grid.children.length > 4);
      }
      else if ('acc' in d){ Q.accepted[Number(d.acc)] = t.value; }
      else if ('target' in d || 'targethi' in d){ Q['target' in d ? 'target' : 'targetHi'] = t.value; }
      else if ('dur' in d){
        const v = t.type === 'range' ? Math.max(5, Number(t.value)) : Math.round(Number(t.value)); if (!(v >= 1 && v <= 300)) return;
        Q.duration = v !== this.dur ? v : undefined;
        for (const o of box.querySelectorAll('[data-dur]')) if (o !== t) o.value = v;
        box.querySelector('.bbar>div').style.width = Math.min(100, v / 60 * 100) + '%'; this.own(Q);
      }
      else if ('prev' in d){ const raw = t.value.trim(), v = Math.round(Number(raw)); if (raw === '' || !(v >= 0 && v <= 30)) return; Q.preview = v !== this.prev ? v : undefined; this.own(Q); }
      update(); this.fit();
    });
    // a number left empty goes back to what counts
    box.addEventListener('change', e => { const d = e.target.dataset, Q = q(); if (!Q) return; if ('dur' in d) e.target.value = e.target.type === 'range' ? Math.min(60, Q.duration || this.dur) : Q.duration || this.dur; if ('prev' in d) e.target.value = Number.isInteger(Q.preview) ? Q.preview : this.prev; if ('acc' in d && e.target.value.trim() && !box.querySelector('.bor .pill:last-child input:placeholder-shown')) this.stage(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('button'), Q = q(); if (!Q) return;
      if (!b){
        const pic = e.target.closest('.tapwrap');
        if (pic && Q.type === 'spot' && !Q.vote) return this.aim(e, pic);
        const tile = e.target.closest('.answer,.qtext'); if (tile && !e.target.matches('textarea')) tile.querySelector('textarea').focus(); return;
      }
      const d = b.dataset; this.touched.add(Q);
      if ('kinds' in d) this.kinds(b.getAttribute('aria-expanded') !== 'true');
      else if ('mark' in d){
        const j = Number(d.mark); if (Q.type === 'multi') Q.corrects = Q.corrects.includes(j) ? Q.corrects.filter(c => c !== j) : [...Q.corrects, j]; else Q.correct = j;
        box.querySelectorAll('.answer').forEach((t, n) => { const on = this.isRight(Q, n); t.classList.toggle('win', on && !t.classList.contains('ghost')); const m = t.querySelector('[data-mark]'); if (m) m.setAttribute('aria-pressed', on); });
        SFX.play('blip'); update();
      }
      else if ('delopt' in d){ Q.options[Number(d.delopt)] = ''; this.tidy(Q); this.changed(); }
      else if ('delacc' in d){ Q.accepted.splice(Number(d.delacc), 1); this.changed(); }
      else if ('x2' in d){ Q.x2 = !Q.x2; this.changed(); }
      else if ('mode' in d){ Q.range = d.mode === 'range'; this.changed(); }
      else if ('by' in d){ Q.by = d.by; this.changed(); }
      else if ('ring' in d){ Q.spot.r = Number(d.ring); this.changed(); }
      else if ('own' in d){ Q.duration = Q.preview = undefined; this.changed(); }
      else if ('less' in d || 'more' in d){ const f = box.querySelector('[data-prev]'); f.value = Math.max(0, Math.min(30, (Number(f.value) || 0) + ('more' in d ? 1 : -1))); f.dispatchEvent(new Event('input', { bubbles: true })); }
      else if ('dup' in d) this.add(this.at + 1, JSON.parse(JSON.stringify(Q)));
      else if ('del' in d) this.remove(this.at);
      else if ('addimg' in d) this.choose('image');
      else if ('addans' in d) this.choose('ansImage');
      else if ('delimg' in d){ const was = Q.image; Q.image = ''; Q.spot = null; this.changed(); Shots.release(was); }
      else if ('delans' in d){ const was = Q.ansImage; Q.ansImage = ''; this.changed(); Shots.release(was); }
    });
    // Enter goes on to the next thing to write; Backspace in an empty answer goes back
    box.addEventListener('keydown', e => {
      const t = e.target, fields = [...box.querySelectorAll('[data-text],[data-opt],[data-target],[data-targethi],[data-acc]')], k = fields.indexOf(t); if (k < 0 || e.isComposing) return;
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey){ e.preventDefault(); const n = fields[k + 1]; if (n) n.focus(); else (row.querySelector('.qplus.next') || $('btn-addq')).focus(); }
      if (e.key === 'Backspace' && !t.value && fields[k - 1] && 'opt' in t.dataset){ e.preventDefault(); const p = fields[k - 1]; p.focus(); p.setSelectionRange(p.value.length, p.value.length); }
    });
    box.addEventListener('focusout', e => { const Q = q(); if (Q && !box.contains(e.relatedTarget) && !this.isBlank(Q)){ Q.left = true; this.flag(); this.fit(); } });
    $('q-title').addEventListener('input', e => { const t = e.target; if (/[\r\n]/.test(t.value)) t.value = t.value.replace(/\s*[\r\n]+\s*/g, ' '); echo(t); this.title = t.value; this.coverCard(); this.sync(); this.fit(); });
    $('q-title').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && !e.ctrlKey && !e.metaKey){ e.preventDefault(); this.go(0, true); } });
    $('btn-first').onclick = () => this.go(0, true);
    // anywhere: Ctrl/⌘ + Enter adds a question, Page Up/Down turns to another
    set.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !this.writing){ e.preventDefault(); this.add(this.at + 1); }
      if ((e.key === 'PageDown' || e.key === 'PageUp') && !this.writing){ e.preventDefault(); this.go(this.at + (e.key === 'PageDown' ? 1 : -1)); }
      if (e.key === 'Escape'){ if ($('b-kinds') && !$('b-kinds').hidden){ this.kinds(false); const b = box.querySelector('[data-kinds]'); if (b) b.focus(); } else if (set.classList.contains('spread')) this.spread(false); }
    });
    pane.addEventListener('click', e => { const k = e.target.closest('[data-kind]'); if (k) return this.setKind(k.dataset.kind); if (!e.target.closest('[data-kinds],#b-kinds')) this.kinds(false); });
    pane.addEventListener('keydown', e => { const k = e.target.closest('[data-kind]'), D = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key]; if (!k || !D) return; e.preventDefault(); const all = [...k.parentElement.children], n = all[(all.indexOf(k) + D + all.length) % all.length]; n.focus(); });
    // pictures: dropped anywhere on the stage, or pasted
    const files = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    set.addEventListener('dragover', e => { if (files(e) && !this.writing && this.at >= 0){ e.preventDefault(); set.classList.add('dropping'); } });
    set.addEventListener('dragleave', e => { if (!set.contains(e.relatedTarget)) set.classList.remove('dropping'); });
    set.addEventListener('drop', e => { set.classList.remove('dropping'); const f = files(e) && !this.writing && [...e.dataTransfer.files].find(x => /^image\//.test(x.type)); if (f){ e.preventDefault(); this.take(f); } });
    document.addEventListener('paste', e => {
      if (!set.classList.contains('active') || this.writing || this.at < 0 || !e.clipboardData) return;
      const it = [...e.clipboardData.items].find(x => x.type.startsWith('image/')), f = it && it.getAsFile();
      if (f){ e.preventDefault(); return this.take(f); }
      const t = e.target; if (t.matches && t.matches('[data-text],[data-opt]') && this.paste(e.clipboardData.getData('text/plain'), t)) e.preventDefault();
    });
    // the row
    row.addEventListener('click', e => {
      if (this.dragged) return;
      const c = e.target.closest('.qcard'), p = e.target.closest('.qplus');
      if (p) return this.spread(false), this.add('addbelow' in p.dataset ? this.at + 1 : this.qs.length);
      if (c){ this.spread(false); this.go(Number(c.dataset.q)); }
    });
    row.addEventListener('keydown', e => {
      const c = e.target.closest('.qcard'), D = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!c || c === this.end) return;
      const i = Number(c.dataset.q), focus = () => { const el = this.at < 0 ? this.front : this.cards.get(this.qs[this.at]); if (el) el.querySelector('.qc').focus({ preventScroll: true }); };
      if (D){ e.preventDefault(); if (e.shiftKey && i >= 0){ this.at = i; this.move(i, i + D); this.center(); } else this.go(i + D); focus(); }
      if (e.key === 'Delete' && i >= 0){ e.preventDefault(); this.remove(i); focus(); }
    });
    row.addEventListener('scroll', () => { clearTimeout(this.scr); this.scr = setTimeout(() => Skins.sweep(row), 60); });
    row.addEventListener('wheel', e => { if (!set.classList.contains('spread') && Math.abs(e.deltaY) > Math.abs(e.deltaX) && row.scrollWidth > row.clientWidth){ e.preventDefault(); row.scrollLeft += e.deltaY; } }, { passive: false });
    this.hold(row);
    $('btn-all').onclick = () => this.spread(!set.classList.contains('spread'));
    addEventListener('resize', () => { clearTimeout(this.rsz); this.rsz = setTimeout(() => { if (set.classList.contains('active') && !this.writing && this.at >= 0 && !box.contains(document.activeElement)) this.stage(); else this.fit(); this.center(true); }, 80); });
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => this.fit());
    pane.addEventListener('load', () => this.fit(), true);
  },
  // a question with a time of its own can go back to the quiz's
  own(q){ const b = $('b-q').querySelector('[data-own]'), need = q.duration || Number.isInteger(q.preview); if (need && !b) $('b-q').querySelector('.bstats').insertAdjacentHTML('beforeend', '<button type="button" class="bown" data-own title="The same time as the rest of the quiz">Like the rest</button>'); if (!need && b) b.remove(); },
  // the spot players have to find is set by clicking it
  aim(e, pic){
    const q = this.qs[this.at], r = pic.querySelector('img').getBoundingClientRect(); if (!r.width) return;
    const at = (v, a, l) => Math.round(Math.max(0, Math.min(100, (v - a) / l * 100)) * 10) / 10;
    q.spot = { x: at(e.clientX, r.left, r.width), y: at(e.clientY, r.top, r.height), r: q.spot ? q.spot.r : SPOT_RADIUS }; this.touched.add(q); SFX.play('blip'); this.changed();
  },
  spread(on){
    const s = $('s-setup'); if (s.classList.contains('spread') === on) return;
    s.classList.toggle('spread', on); $('btn-all').setAttribute('aria-pressed', on);
    Skins.sweep($('qlist')); if (!on) this.fit(); this.center(true);
  },

  // Drag a card to another place in the row. A mouse picks it up as soon as
  // it moves; a finger holds it for a moment first, because moving at once
  // scrolls the row. The others make room as it passes.
  hold(row){
    let g = null;
    const slots = () => [...row.querySelectorAll('.qcard:not(.qcover,.qblank,.fly)')];
    const lift = () => {
      const r = g.el.getBoundingClientRect(); g.on = this.dragged = true; g.dx = g.x - r.left; g.dy = g.y - r.top;
      g.fly = g.el.cloneNode(true); g.fly.classList.add('fly'); g.fly.style.width = r.width + 'px'; g.fly.style.height = r.height + 'px';
      const a = g.el.querySelector('canvas'), b = g.fly.querySelector('canvas'); if (a && b){ b.width = a.width; b.height = a.height; b.getContext('2d').drawImage(a, 0, 0); }
      $('s-setup').appendChild(g.fly); g.el.classList.add('held'); row.style.cursor = 'grabbing'; if (navigator.vibrate) navigator.vibrate(12);
      g.raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      if (!g || !g.on) return;
      g.fly.style.transform = `translate(${g.x - g.dx}px,${g.y - g.dy - 6}px) rotate(-2.5deg) scale(1.05)`;
      const spread = $('s-setup').classList.contains('spread'), b = row.getBoundingClientRect();
      if (spread) row.scrollTop += g.y < b.top + 60 ? -11 : g.y > b.bottom - 60 ? 11 : 0; else row.scrollLeft += g.x < b.left + 80 ? -11 : g.x > b.right - 80 ? 11 : 0;
      const all = slots(), from = all.indexOf(g.el), was = new Map(all.map(c => [c, c.getBoundingClientRect()])), mid = g.x - g.dx + g.fly.offsetWidth / 2, my = g.y - g.dy + g.fly.offsetHeight / 2;
      let to = 0; all.forEach(c => { if (c === g.el) return; const r = was.get(c), x = r.left + r.width / 2; if (spread ? (my > r.bottom + 11 || (my > r.top - 11 && mid > x)) : mid > x) to++; });
      if (to !== from){
        const rest = all.filter(c => c !== g.el), next = rest[to]; if (next) row.insertBefore(g.el, next); else rest[rest.length - 1].after(g.el);
        slots().forEach((c, i) => { const b = c.querySelector('.qc-n'); b.textContent = i + 1; b.classList.toggle('two', i > 8); const a = was.get(c), z = c.getBoundingClientRect(); if (c !== g.el && (a.left !== z.left || a.top !== z.top) && !matchMedia('(prefers-reduced-motion: reduce)').matches) c.animate([{ translate: `${a.left - z.left}px ${a.top - z.top}px` }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' }); });
      }
      g.raf = requestAnimationFrame(tick);
    };
    const drop = ok => {
      if (!g) return; const it = g; g = null; clearTimeout(it.t); if (!it.on) return;
      cancelAnimationFrame(it.raf); it.fly.remove(); it.el.classList.remove('held'); row.style.cursor = '';
      const from = it.i, to = slots().indexOf(it.el);
      if (ok && to !== from){ this.move(from, to); SFX.play('blip'); } else this.row();
      setTimeout(() => { this.dragged = false; }, 0);
    };
    row.addEventListener('pointerdown', e => {
      const c = e.target.closest('.qcard:not(.qcover,.qblank)'); if (!c || e.button > 0 || this.qs.length < 2) return;
      g = { el: c, i: Number(c.dataset.q), x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse', id: e.pointerId };
      if (g.touch) g.t = setTimeout(() => { if (g) lift(); }, 340);
    });
    addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return; g.x = e.clientX; g.y = e.clientY;
      if (!g.on && Math.hypot(g.x - g.x0, g.y - g.y0) > 7){ if (g.touch){ clearTimeout(g.t); g = null; } else lift(); }
    });
    addEventListener('pointerup', () => drop(true)); addEventListener('pointercancel', () => drop(false));
    row.addEventListener('touchmove', e => { if (g && g.on) e.preventDefault(); }, { passive: false });
    row.addEventListener('dragstart', e => e.preventDefault());
    row.addEventListener('contextmenu', e => { if (g) e.preventDefault(); });
  },

  /* ── As text ─────────────────────────────────────────────────────────── */
  setMode(mode, remember = true){
    const build = mode === 'build';
    $('build-pane').hidden = !build;
    $('write-pane').hidden = build;
    for (const [id, on] of [['tab-build', build], ['tab-write', !build]]){ $(id).classList.toggle('on', on); $(id).setAttribute('aria-pressed', on); }
    this.spread(false); this.seed(); this.render();
    if (remember) { try { localStorage.setItem('qd-mode', mode); } catch(e){} }
    if (!build){ syncGutter(); renderParseStatus(parseQuiz($('quiz-input').value)); if (this.at >= 0) this.toLine(this.at); }
    this.center(true);
  },
  // the row keeps up with the text, and the question the caret is in is the current one
  reread(){ if (!this.writing) return; this.seed(); this.follow(true); },
  follow(redo){
    const ta = $('quiz-input'), line = ta.value.slice(0, ta.selectionStart).split('\n').length, qs = parseQuiz(ta.value).questions; let at = -1;
    qs.forEach((q, i) => { if (q.line < line) at = i; });
    if (at !== this.at || redo){ const moved = at !== this.at; this.at = at; this.row(); this.flag(); if (moved){ this.center(); this.scenery(); } }
  },
  toLine(i, n = i < 0 ? 1 : this.lineOf(i)){
    const ta = $('quiz-input'); if (n == null) return;
    const lines = ta.value.split('\n'), at = lines.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); ta.focus({ preventScroll: true }); ta.setSelectionRange(at + (lines[n - 1] || '').length, at + (lines[n - 1] || '').length);
    const b = $('quiz-lines').children[n - 1]; if (b) ta.scrollTop = Math.max(0, b.offsetTop - 60);
  }
};
// The wall of looks on the cover: a poster for every theme (photographs of
// the real scenes, see looks/). They are only fetched once somebody builds a
// quiz; without them each theme is a plate in its own colours.
const Looks = {
  start(){
    const wall = $('look-wall'), sel = $('theme-sel');
    wall.innerHTML = [...sel.options].map(o => { const c = THEME_COLORS[o.value]; return `<button type="button" role="radio" class="lk" data-look="${o.value}" aria-label="${esc(o.textContent)}" style="background:linear-gradient(120deg,${c[0]} 62%,${c[1]} 62% 75%,${c[2]} 75% 88%,${c[3]} 88%)"><b>${esc(o.textContent)}</b></button>`; }).join('');
    const pick = t => { if (sel.value === t) return; sel.value = t; sel.dispatchEvent(new Event('change')); };
    wall.addEventListener('click', e => { const b = e.target.closest('.lk'); if (b) pick(b.dataset.look); });
    wall.addEventListener('keydown', e => {
      const all = [...wall.children], i = all.indexOf(e.target.closest('.lk')), across = getComputedStyle(wall).gridTemplateColumns.split(' ').length, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key]; if (i < 0 || !d) return;
      e.preventDefault(); const n = all[(i + d + all.length) % all.length]; pick(n.dataset.look); n.focus();
    });
    this.mark();
  },
  load(){
    if (this.loaded) return; this.loaded = true;
    for (const b of $('look-wall').children){ const im = new Image(); im.alt = ''; im.decoding = 'async'; im.onload = () => { im.className = 'ok'; b.prepend(im); }; im.src = `looks/${b.dataset.look}.webp`; }
  },
  mark(){ const t = $('theme-sel').value; for (const b of $('look-wall').children){ const on = b.dataset.look === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } }
};
// a star on a card in the row
const cardStar = (g, x, y, r, fill) => Brush.mark(g, { i: 3 }, p => { g.fillStyle = Array.isArray(fill) ? rgba(fill) : fill; g.fill(p); }, x, y, r);
/* ▲ BUILDER */

/* ── Keeping the quiz ───────────────────────────────────────────────────
   Nothing is stored online, and a form builder makes that easy to forget:
   people build a quiz, close the tab, and expect to find it again. So the
   quiz autosaves in this browser, Download writes a file that opens
   anywhere, and Create room asks (once) when there are changes that
   haven't been downloaded. */
const Draft = {
  KEY: 'qd-draft', SAVED: 'qd-saved',
  asked: false,
  hash(s){
    let h = 2166136261;
    for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  },
  text(){ return $('quiz-input').value; },
  store(){
    const v = this.text();
    try { if (v.trim()) localStorage.setItem(this.KEY, v); else localStorage.removeItem(this.KEY); } catch(e){}
    this.mark();
    this.nudge();
  },
  // A new quiz that's grown to three real questions and was never saved
  // gets one friendly reminder. Dismissed or downloaded, it stays gone
  // until the host starts another quiz with New.
  NUDGED: 'qd-nudged',
  nudge(){
    const box = $('save-nudge');
    if (!box) return;
    let seen = false;
    try { seen = localStorage.getItem(this.NUDGED) === '1'; } catch(e){}
    if (seen || !this.dirty()){ box.hidden = true; return; }
    const n = parseQuiz(this.text()).questions.filter(q => (q.text || '').trim()).length;
    if (n >= 3 && box.hidden){ box.hidden = false; SFX.play('blip'); }
  },
  unnudge(forget){
    try { if (forget) localStorage.removeItem(this.NUDGED); else localStorage.setItem(this.NUDGED, '1'); } catch(e){}
    const box = $('save-nudge'); if (box) box.hidden = true;
  },
  restore(){ try { return localStorage.getItem(this.KEY) || ''; } catch(e){ return ''; } },
  // Downloaded, opened from a file, or the untouched example: nothing to lose
  markSaved(){
    try { localStorage.setItem(this.SAVED, this.hash(this.text().trim())); } catch(e){}
    this.mark();
  },
  dirty(){
    const v = this.text().trim();
    if (!v) return false;
    let saved = null;
    try { saved = localStorage.getItem(this.SAVED); } catch(e){}
    return saved !== this.hash(v);
  },
  mark(){
    const b = $('btn-download');
    if (!b) return;
    const due = this.dirty();
    b.classList.toggle('due', due);
    b.title = due ? 'You have changes that aren\'t in a downloaded file yet' : 'Save this quiz as a file (pictures included)';
  },
  download(){
    if (!this.text().trim()){ showToast('Nothing to download yet. Add a question first.'); return; }
    // Attachments only exist in this browser, so write them into the file
    let text = this.text();
    Shots.items.forEach((url, token) => { text = text.split(`(${token})`).join(`(${url})`); });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
    a.download = (parseQuiz(this.text()).title.replace(/[^\w -]+/g, '').trim().slice(0, 40) || 'quiz') + '.md';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    this.markSaved();
    this.unnudge();
    showToast(`Downloaded ${a.download}. Open it here any time to play or edit.`);
  },
  // Swap in a whole quiz (New / Open / the example); the cards re-read it
  replace(text){
    const ta = $('quiz-input');
    ta.value = text;
    ta.dispatchEvent(new Event('input'));
    renderParseStatus(parseQuiz(text));
    Builder.at = -1; Builder.showAll = false; Builder.seed(); Builder.go(-1);
    this.store();
  },
  async open(file){
    let text;
    try { text = await file.text(); } catch(e){ showToast('That file could not be read.'); return; }
    if (!/^\s*#/m.test(text)){ showToast('That doesn\'t look like a quiz file. It needs # and ## lines.'); return; }
    text = Shots.adopt(text);
    Shots.prune(text);
    this.replace(text);
    this.markSaved();
    showToast('Opened ' + file.name);
  },
  // Before anything replaces work that only exists in this browser.
  // Resolves true when it's fine to go ahead.
  async okToReplace(what){
    if (!this.dirty()) return true;
    const k = await askBox('Download this quiz first?',
      `The quiz you're working on hasn't been downloaded, so ${what} will lose it for good.`,
      [{ key: 'go', label: 'Don\'t save' }, { key: 'save', label: 'Download first', primary: true }]);
    if (k === 'save') this.download();
    return k !== null;
  }
};

// A small yes/no card over the page. Resolves with the chosen button's
// key, or null if the host backs out (Esc, or a click outside).
function askBox(title, body, buttons){
  return new Promise(res => {
    const back = document.createElement('div');
    back.className = 'aimback';
    back.innerHTML = `<div class="aimbox savebox" role="dialog" aria-modal="true" aria-labelledby="askbox-h">`
      + `<h3 id="askbox-h">${title}</h3><p>${body}</p><div class="row">`
      + buttons.map(b => `<button type="button" class="btn${b.primary ? '' : ' ghost'}" data-k="${b.key}">${b.label}</button>`).join('')
      + `</div></div>`;
    document.body.appendChild(back);
    const onKey = e => { if (e.key === 'Escape') done(null); };
    const done = k => { back.remove(); document.removeEventListener('keydown', onKey); res(k); };
    document.addEventListener('keydown', onKey);
    back.onclick = e => { if (e.target === back) done(null); };
    back.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => done(b.dataset.k); });
    const main = back.querySelector('.btn:not(.ghost)');
    if (main) main.focus();
  });
}

// What's wrong with the text, each message a way to its line. On the stage
// the questions speak for themselves (see Builder.flag).
function renderParseStatus(parsed, force){
  const box = $('parse-errors'), errors = parsed.errors || [], line = e => { const m = /^Line (\d+):\s*([^]*)$/.exec(e); return m ? [Number(m[1]), m[2]] : [0, e]; };
  gutterBad = new Set(errors.map(e => line(e)[0]).filter(Boolean));
  syncGutter();
  const say = errors.length && $('quiz-input').value.trim() && (Builder.writing || force);
  box.innerHTML = say ? errors.map(e => { const [n, words] = line(e); return n ? `<button type="button" data-line="${n}"><b>${n}</b> ${esc(words)}</button>` : `<span>${esc(words)}</span>`; }).join('') : '';
  box.style.display = say ? 'block' : 'none';
}

/* ▼ RACE */
/* ════════════════ THE LAST LAP ═══════════════════════════════════════════
   At the end of a game the top five race for it, each on something from the
   theme's own world: a sledge, a submarine, a witch's broom. showPodium()
   decides what happens and when (who drops out, who breaks away, when the
   sprint comes); this paints it, across the whole window. The standings
   between questions use a slice of the same track, with the first fifteen.

   The world runs past in perspective: what stands on the ground at height y
   is at(y) times its size and goes by at(y) times as fast. Sizes are in
   units: a racer is about 100 high, w.k pixels each. RACE.<theme> has
     sky(g, w)        what lies behind, painted once
     hills(w)         strips of country that pass more slowly: [{ len, h, v, y(w), draw(g, len, h, w) }]
     ground(g, L, D)  the ground from above, painted once: it repeats every L
     light(g, w)      light and shade over the ground, painted once
     far, near        things beside the track (see beside())
     ride(c, r, w)    one racer facing right, wheels on the ground at 0, 0
     trail(w, r, dt)  what it leaves behind, and bit(c, b, w) paints a bit of it
     post(g, w)       the sign at the finish, and post0(g, w) the near post
     lost(c, r, w, u) a racer that has dropped out u seconds ago
     flag(g, r, w, W, H) what a name is written on; says { bg, fg }
   ══════════════════════════════════════════════════════════════════════ */
Race = {
  star(x, y, R, a0 = -Math.PI / 2){ return Brush.poly(Array.from({ length: 10 }, (_, i) => { const a = a0 + i * Math.PI / 5, q = i % 2 ? R * .44 : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); },
  w: null,
  // is there a track to run on? (its own, or the first theme's; neither, if no look has come through)
  can(){ return !!(RACE[currentTheme] || RACE.classic); },
  pace: w => w.mod.pace || 7,      // lengths a second
  open(box, list, o = {}){
    this.close();
    const theme = RACE[currentTheme] ? currentTheme : 'classic', mod = RACE[theme], cv = box.querySelector('canvas') || box.appendChild(Object.assign(document.createElement('canvas'), { className: 'race' })), scr = box.closest('.screen');
    const w = this.w = { box, cv, mod, theme, strip: !!o.strip, lanes: o.lanes, named: !!o.strip && innerWidth >= 640, made: new Map(), riders: [], bits: [], cam: 0, v: 0, t: 0, gateX: null, path: null, crossed: 0, zoom: 1, zx: .5, zy: .7, shake: 0, hero: null, show: !o.strip && !!mod.show, live: false, stride: o.beat || 750, beat: 0, kick: 0, flow: 1, still: 1, f: 0, T: 0, end: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, cost: 0, late: [], sum: 0, was: 0, stay: null,
      // (a machine that found it heavy before starts with the softer picture)
      fine: !o.strip && !mod.pixel && (this.soft || Living.w && Living.w.lite) ? 1 : 0 };
    const st = getComputedStyle(document.documentElement), hex = (v, d) => { const x = st.getPropertyValue(v).trim(); return hexToRgb(/^#[0-9a-f]{6}$/i.test(x) ? x : d); }, own = THEME_COLORS[theme];
    w.cols = ['--c1', '--c2', '--c3', '--c4'].map((v, i) => hex(v, own[i])); w.dark = luminance(rgbToHex(...w.cols[0])) < .3;
    w.font = st.getPropertyValue('--font-display').trim(); w.body = st.getPropertyValue('--font-body').trim();
    w.team = [0, 1, 2, 3, 4, 5, 6, 7].map(i => hex('--b' + i, own[1 + i % 3]));
    list.forEach((p, i) => w.riders.push({ ...p, i, lane: p.lane ?? i, col: w.team[(p.col ?? i) % w.team.length], seed: 31 + i * 17, x: p.x ?? -.2, vx: 0, tx: .3, soft: 3, hop: 0, vh: 0, lean: 0, joy: 0, sag: 0, in: 0, lv: 0, roll: Math.random() * 90, push: .5, go: 0, own: 1, out: false, u: 0, p: Math.random() * TAU, t: Math.random() * 9 }));
    // (a contest goes on in the theme's own world, where the others make room for it)
    if (w.show){ w.live = !!mod.live && !!Living.w && !Living.w.first; if (w.live) Living.guests(list.map(p => p.id)); }
    this.size();
    // somebody who asked for less motion sees the racers move, not the world
    if (w.calm && !w.strip && !w.show) w.gateX = this.wx(W0(w) * w.W, w.mid);
    w.v = w.strip || w.calm || w.show ? 0 : w.U * this.pace(w);
    w.onresize = () => {
      if (this.w !== w) return;
      // (once the leaderboard is gone its track measures nothing, and there is nothing to paint)
      if (w.strip){ const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return this.close(); if (W === w.W && H === w.H) return; }
      this.size(); if (w.strip) this.line(); this.draw();
    };
    if (w.strip){ w.eye = new ResizeObserver(w.onresize); w.eye.observe(box); } else addEventListener('resize', w.onresize);
    // (a world that stands still has to be told that nothing may be in front of this)
    if (!w.strip && !w.live && Living.w && Living.w.calm) Living.paint();
    if (o.still) return w;
    // (there from the first moment: an empty track would be a flash)
    if (!w.strip) this.draw(); w.last = performance.now();
    const tick = now => {
      if (this.w !== w) return; if (!cv.isConnected || !scr.classList.contains('active')){ scr.classList.remove('racing'); return this.close(); }
      w.raf = requestAnimationFrame(tick); const gap = now - w.last; if (gap < (w.easy ? 30 : 11)) return; w.last = now;
      const t0 = performance.now(); this.run(gap / 1000); this.draw();
      w.cost += (performance.now() - t0 - w.cost) * .1; this.heed(gap);
      // at rest: a strip whose people dance goes on, more slowly, where that costs next to nothing
      if (w.strip && w.t > 2 && !w.bits.length && w.riders.every(r => !(r.wait > 0) && Math.abs(r.vx) < .0004 && Math.abs(r.tx - r.x) < .001)){ if (w.mod.lively && !w.calm && w.cost < 7 && !(Living.w && Living.w.lite)) w.easy = true; else { cancelAnimationFrame(w.raf); w.raf = 0; } }
    };
    w.raf = requestAnimationFrame(tick);
    return w;
  },
  /* A machine that finds it heavy gets a softer picture, not a slower race:
     fewer points on the screen, while everything painted so far is kept. The
     new picture is there before the old one can be missed. Half of the
     pictures of a second have to come late for it (one hiccup says
     nothing), and where it doesn't help it is not done again. */
  heed(gap){
    const w = this.w; if (w.px || w.strip || w.out <= .8) return; w.sum += gap; if (w.late.push(gap) < 9 || w.sum < 900) return; const mid = w.late.sort((a, b) => a - b)[w.late.length >> 1]; w.late = []; w.sum = 0;
    if ((w.cost > 13 || mid > 34 && (!w.live || Living.w && Living.w.lite)) && !(w.was && mid > w.was * .87)){ w.was = mid; this.soften(Math.max(.75, w.out * Math.max(.5, Math.min(.75, Math.sqrt(30 / mid))))); }
  },
  soften(k){ const w = this.w; this.soft = w.fine = w.out = w.res = k; w.cv.width = Math.round(w.W * k); w.cv.height = Math.round(w.H * k); this.draw(); },
  // the standings: they set off from the left for p.to (0…1), one after the other
  standings(box, list){
    const w = this.open(box, list.map(p => ({ ...p, x: -.06, col: p.rank, crown: !p.rank && p.score > 0, big: p.rank ? 0 : 1.18 })), { strip: true, lanes: list.length > 9 && innerWidth >= 640 ? 4 : 3 }); this.line();
    for (const r of w.riders){ r.soft = 2.1; if (w.calm) r.x = r.tx, r.wait = 0; }
    this.draw(); return w;
  },
  // …which is measured in racers' lengths from both ends
  ends(){ const w = this.w, U = w.U / w.W; return [w.named ? Math.min(.22, (w.riders[w.riders.length - 1].len + 10) / w.W) : Math.min(.14, U * 1.1), 1 - Math.max(U * 2.7, U * 1.35 + (180 * Math.min(w.k, w.H * .00142) + 6) / w.W)]; },
  // Who is how far is settled by the score; the lane is the one where nobody
  // sits in front of a name, and nobody is on top of somebody else
  deal(){
    const w = this.w, n = w.lanes, put = [], over = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
    for (const r of w.riders){ r.name1 = null; if (w.named) this.tag(r); r.len = w.named ? r.name1.W + 8 - (r.hitch || w.mod.hitch || [-54])[0] * w.k : w.U * .55; }
    const [a, b] = this.ends(), half = w.U * .55, head = w.U * .36; w.riders.forEach((r, i) => {
      const x = lerp(a, b, r.to) * w.W, L = x - r.len, N = L + (w.named ? r.name1.W : 0); let least = Infinity;
      for (let l = 0; l < n; l++){
        let bad = i ? ((l * 7 + i * 3) % n) * .5 : Math.abs(l - 1) * 99;       // the leader in the middle
        for (const q of put){
          if (q.l === l) bad += 5 + 14 * over(L - 14, x + half, q.L, q.x + half);
          else if (q.l === l + 1) bad += 9 * over(L, N, q.x - head, q.x + head) + .4 * over(L, x + half, q.L, q.x + half);
          else if (q.l === l - 1) bad += 9 * over(q.L, q.N, x - head, x + head) + .4 * over(L, x + half, q.L, q.x + half);
        }
        if (bad < least){ least = bad; r.lane = l; }
      }
      put.push({ x, L, N, l: r.lane });
    });
  },
  line(){ const w = this.w, [a, b] = this.ends(); w.gateX = this.wx(b * w.W + w.U * 1.35, w.mid); for (const r of w.riders){ const rest = Math.abs(r.x - r.tx) < .002 && !(r.wait > 0); r.tx = lerp(a, b, r.to); if (rest) r.x = r.tx; r.sx = r.x * w.W; } },
  close(){ const w = this.w; if (!w) return; this.w = null; cancelAnimationFrame(w.raf); removeEventListener('resize', w.onresize); if (w.eye) w.eye.disconnect(); if (!w.strip) w.cv.width = w.cv.height = 1; },
  run(s){ for (let left = Math.min(.4, s); left > .0005; left -= .034) this.step(Math.min(.034, left)); },
  size(){
    const w = this.w, m = w.mod, W = w.W = Math.max(100, w.strip ? w.box.clientWidth : innerWidth), H = w.H = Math.max(60, w.strip ? w.box.clientHeight : innerHeight);
    w.px = m.pixel ? w.strip || W < 640 ? 2 : Math.max(2, Math.round(innerHeight / (w.show ? 320 : 250))) : 0; w.out = Math.min(w.fine || 1.5, devicePixelRatio || 1);
    // things are painted w.dpr points to the pixel, and shown at w.res
    w.res = w.dpr = w.px ? 1 / w.px : w.out;
    // on a hillside (tilt: how steep, in the race and on the leaderboard) everything is shifted down the further right it is
    w.tan = m.tilt ? m.tilt[w.strip ? 1 : 0] : 0; w.pivot = W * .6; w.dip = Math.ceil(w.tan * w.pivot); w.V = 0;
    w.cv.width = Math.round(W * w.out); w.cv.height = Math.round(H * w.out); w.oc = w.cv.getContext('2d'); if (w.px) [w.low, w.c] = layer(null, W, H, w.dpr); else w.c = w.oc;
    if (w.show) return this.places();
    // the ground: from its far edge y0 to its near edge y1, the lanes in between
    w.y0 = Math.round(w.strip ? H * (m.brim || .235) : H * (m.y0 || .42)); w.y1 = w.strip ? H - Math.max(18, H * .15) : H * (m.y1 || .95); if (w.strip && w.tan){ w.y0 += w.dip * .5; w.y1 -= (W - w.pivot) * w.tan * .8; } w.mid = (w.y0 + w.y1) / 2; w.small = W < 640;
    const n = w.strip ? w.lanes : w.riders.length, h = w.y1 - w.y0, a = w.y0 + h * (w.strip ? .2 : .2), b = w.y1 - h * (w.strip ? .03 : .05), gap = w.gap = n > 1 ? (b - a) / (n - 1) : h * .5;
    w.U = w.strip ? Math.min(H * .37, W * .12, Math.max(36, gap * 1.45)) : Math.min(H * .185, W * .2, n > 3 ? gap * 1.75 : H); w.k = w.U / 100;
    w.fs = w.strip ? Math.max(12.5, Math.min(24, H * .054)) : Math.max(12, Math.min(27, H * .0235, W * .042)); if (w.strip) this.deal();
    w.rows = m.ramps && !w.strip && !w.calm ? w.riders.map(r => ({ lane: r.lane, y: n > 1 ? a + gap * r.lane : w.y0 + h * .6 })).sort((p, q) => p.y - q.y) : [];
    for (const r of w.riders){ r.y = n > 1 ? a + gap * r.lane : w.y0 + h * .6; if (!w.strip) r.name1 = null; r.s = this.at(r.y) * w.k; r.sx = r.x * W; }
    w.made.clear(); w.still0 = w.flat = null;
    const id = [w.theme, W, H, w.dpr, w.U, w.cols, w.team].join(); if (w.strip && this.kept && this.kept.id === id){ w.still0 = this.kept.cv; w.own = this.kept.own; w.strips = []; return; }
    const set = (cv, k) => { const g = cv[1]; g.k = k; g.lineCap = g.lineJoin = 'round'; return cv; }, D = w.D = H - w.y0 + w.dip, L = w.L = Math.round(w.strip ? Math.max(700, W * 1.4) : 22 * w.U);
    [w.gr] = set(layer(null, L, D, w.dpr), w.dpr); m.ground(w.gr.getContext('2d'), L, D, w);
    [w.over] = set(layer(null, W, D, w.dpr), w.dpr); const og = w.over.getContext('2d'); og.translate(0, -w.y0); if (m.light) m.light(og, w);
    if (w.strip){ w.strips = []; const [cv, g] = set(layer(null, W, H, w.dpr), w.dpr); g.imageSmoothingEnabled = !w.px; this.slope(g); this.turf(g); g.drawImage(w.over, 0, w.y0, W, D); if (m.slice) m.slice(g, w); w.still0 = cv; this.kept = { id, cv, own: w.own }; return; }
    [w.sky] = set(layer(null, W, H, w.dpr), w.dpr); m.sky(w.sky.getContext('2d'), w);
    w.strips = (m.hills ? m.hills(w) : []).map(s => { const len = Math.round(s.len * w.k), sh = Math.round(s.h * w.k), [cv, g] = layer(null, len, sh, w.dpr); g.k = w.dpr * w.k; g.scale(w.k, w.k); g.lineCap = g.lineJoin = 'round'; for (const o of [0, -s.len, s.len]){ g.save(); g.translate(o, 0); s.draw(g, s.len, s.h, w); g.restore(); } return { ...s, cv, len, sh }; });
  },
  /* ── where things are ── */
  slope(c){ const w = this.w; if (w.tan) c.transform(1, w.tan, 0, 1, 0, -w.pivot * w.tan); },
  upright(c, lean = 0){ const w = this.w; if (w.tan){ c.transform(1, -w.tan, 0, 1, 0, 0); if (lean) c.rotate(Math.atan(w.tan) * lean); } },
  at(y){ const w = this.w; return w.strip ? lerp(.9, 1.1, (y - w.y0) / (w.y1 - w.y0)) : lerp(.76, 1.18, (y - w.y0) / (w.y1 - w.y0)); },
  sx(X, y){ const w = this.w; return w.W / 2 + (X - w.cam) * this.at(y); },
  wx(x, y){ const w = this.w; return w.cam + (x - w.W / 2) / this.at(y); },
  // chance that stays the same for the same thing, however often it's asked
  luck(i, k = 0){ let h = Math.imul(i ^ 0x5bd1e995, 0x27d4eb2d) ^ Math.imul(k + 11, 0x165667b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; },
  // a picture kept: W×H units with 0, 0 at ox, oy, made at the size it's needed
  keep(key, ox, oy, W, H, draw, big = 1){
    const w = this.w; let s = w.made.get(key); if (s) return s;
    const k = w.px ? w.k * w.dpr * big : Math.max(.5, w.k * w.dpr * 1.3 * big), [cv, g] = layer(null, W, H, k); g.k = k; g.lineJoin = g.lineCap = 'round'; if (w.px){ ox = Math.round(ox * k) / k; oy = Math.round(oy * k) / k; g.setTransform(k, 0, 0, k, Math.round(ox * k), Math.round(oy * k)); } else g.translate(ox, oy); draw(g); if (w.px) this.crisp(cv, g, w.mod.edge && w.mod.edge(key)); s = { cv, ox, oy, W: w.px ? cv.width / k : W, H: w.px ? cv.height / k : H }; w.made.set(key, s); return s;
  },
  part(c, key, ox, oy, W, H, draw, big){ const s = this.keep(key, ox, oy, W, H, draw, big); c.drawImage(s.cv, -s.ox, -s.oy, s.W, s.H); },
  /* Pixels, for a theme that is made of them (pixel: true): the world is
     painted on a small canvas and enlarged; pictures are kept at exactly the
     size they're shown, without soft edges, and set down on whole pixels. */
  crisp(cv, g, edge){ const { width: W, height: H } = cv; if (!W || !H) return; const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4){ if (D[i + 3] < 118){ D[i + 3] = 0; continue; } D[i + 3] = 255; for (let j = 0; j < 3; j++) D[i + j] = Math.round(D[i + j] / 17) * 17; } if (edge){ const A = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] === 255, out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!A(x, y) && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) out.push((y * W + x) * 4); for (const i of out){ [D[i], D[i + 1], D[i + 2]] = edge; D[i + 3] = 255; } } g.putImageData(im, 0, 0); },
  snap(c){ if (!this.w.px) return; const m = c.getTransform(), k = Math.hypot(m.a, m.b); c.setTransform(k, 0, 0, k, Math.round(m.e), Math.round(m.f)); },
  // f(W, H, k) paints in whole pixels, k of them to a unit
  grid(g, W, H, f){ const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f)); f(Math.round(W * m.a), Math.round(H * m.d), m.a); g.restore(); },
  // the same, turned: a wheel of radius R that has rolled r.roll units
  wheel(c, r, key, x, y, R, draw){ c.save(); c.translate(x, y); c.rotate(r.roll / R); this.part(c, key, R + 2, R + 2, R * 2 + 4, R * 2 + 4, draw); c.restore(); },
  // a strip of ground across the track, X to X + d, between two heights
  slab(c, X, d, ya, yb){ c.moveTo(this.sx(X, ya), ya); c.lineTo(this.sx(X + d, ya), ya); c.lineTo(this.sx(X + d, yb), yb); c.lineTo(this.sx(X, yb), yb); c.closePath(); },
  // for ground(): draw something at x, and again where it sticks out over the seam
  round(g, L, x, half, draw){ for (const o of [0, -L, L]) if (x + o > -half && x + o < L + half){ g.save(); g.translate(x + o, 0); draw(g); g.restore(); } },
  /* Things beside the track: every `gap` units one, standing at height y(w),
     s times as large as a racer's world there. n variants of draw(g, i, w),
     W×H units with the foot in the middle, `foot` above the lower edge.
     odds: some places stay empty; jit: not all exactly in place; hop: how
     high they jump for joy. */
  beside(c, list){
    const w = this.w; if (!list || w.strip) return;
    for (const S of list){
      const y = S.y(w), p = this.at(Math.min(y, w.y1)) * (S.s || 1), K = w.k * p, gap = S.gap * w.k, a = Math.floor((w.cam - (w.W / 2 + S.W * K) / p) / gap), b = Math.ceil((w.cam + (w.W / 2 + S.W * K) / p) / gap);
      for (let i = a; i <= b; i++){
        if (S.odds && this.luck(i, S.salt || 3) > S.odds) continue;
        const x = w.W / 2 + ((i + (S.jit || 0) * (this.luck(i, 5) - .5)) * gap - w.cam) * p; if (x < -S.W * K || x > w.W + S.W * K) continue;
        const v = S.n ? Math.floor(this.luck(i, 7) * S.n) : 0, s = this.keep(S.key + v, S.W / 2, S.H - (S.foot || 0), S.W, S.H, g => S.draw(g, v, w), w.px ? p : p * .8), f = S.flip && this.luck(i, 9) > .5 ? -1 : 1;
        c.save(); c.translate(x, y); this.upright(c); if (S.hop && !w.calm) c.translate(0, -Math.abs(Math.sin(w.t * (S.beat || 5.2) + i * 1.9)) * S.hop * K); c.scale(K * f, K); if (S.sway) c.rotate(Math.sin(w.t * 1.6 + i) * S.sway); this.snap(c); c.drawImage(s.cv, -s.ox, -s.oy, s.W, s.H); if (S.live) S.live(c, w, i, v); c.restore();
      }
    }
  },
  /* ── what showPodium() asks for ── */
  rider(rank){ return this.w && this.w.riders.find(r => r.rank === rank); },
  to(rank, x, soft = 3){ const r = this.rider(rank); if (r && !r.out){ r.tx = this.w.show ? x : this.room(r, x); r.soft = soft; } },
  // far enough in for the name behind it to be on the screen as well
  room(r, x){ const w = this.w, [hx] = r.hitch || w.mod.hitch || [-54]; return Math.max(x, Math.min(.66, ((r.name1 ? r.name1.W : 90) + 12 - hx * r.s) / w.W)); },
  // how many names would be hidden behind the racer in the next lane if [rank, x] were so
  hidden(places){
    const w = this.w, at = new Map(places); let n = 0; if (!w || w.show) return 0;
    const L = w.riders.filter(r => at.has(r.rank)).sort((a, b) => a.y - b.y); for (let i = 0; i < L.length - 1; i++){ const a = L[i], b = L[i + 1], [hx] = a.hitch || w.mod.hitch || [-54], W = (a.name1 ? a.name1.W : 110) + 8, mid = this.room(a, at.get(a.rank)) * w.W + hx * a.s - W / 2, head = this.room(b, at.get(b.rank)) * w.W + (w.mod.head || [0])[0] * b.s, over = (W / 2 + 34 * b.s) - Math.abs(mid - head); if (over > 0) n += over; }
    return n;
  },
  // no name at this spot?
  free(x, y){ return !this.w.riders.some(r => r.tag && !(r.out && r.u > 1.7) && x > r.tag.x - 6 && x < r.tag.x + r.tag.w + 10 && y > r.tag.y - 8 && y < r.tag.y + r.tag.h + 8); },
  // the finish comes up the track: at x (of the window) in ms, still going v times the usual speed
  finish(ms, x, v = 1){
    const w = this.w; if (w && w.show){ w.still = Math.min(1, v); if (w.mod.near) w.mod.near(w, ms, v); } if (!w || w.calm || w.show) return; const V = w.U * this.pace(w) * this.at(w.mid), T = Math.max(.05, ms / 1000), v1 = V * v, v0 = Math.max(V * .04, w.v * this.at(w.mid));
    if (w.gateX === null){ w.stay = new Map(w.rows.map(r => [r.lane, this.wx(w.W + w.mod.ramps.W * this.at(r.y) * w.k, r.y)])); w.gateX = this.wx(x * w.W + (v0 + v1) / 2 * T, w.mid); }
    w.path = { t: w.t, T, x0: this.sx(w.gateX, w.mid), v0, x1: x * w.W, v1 };
  },
  out(rank){
    const w = this.w, r = this.rider(rank); if (!r || r.out) return; r.out = true; r.u = 0; r.spin = Math.random() < .5 ? -1 : 1; r.way = Math.floor(Math.random() * 3); if (w.show){ if (w.mod.sent) w.mod.sent(w, r); return; } w.shake = Math.max(w.shake, .55);
    if (!w.mod.lost) r.vh = r.way === 1 ? 5.4 : 2.4;
    if (w.mod.crash) w.mod.crash(w, r); else for (let i = 0; i < 16; i++) this.bit(r, { vx: (Math.random() - .35) * 300, vy: -60 - Math.random() * 260, up: (20 + Math.random() * 40) * w.k, r: (5 + Math.random() * 9) * w.k, max: .5 + Math.random() * .6 });
  },
  sprint(rank, ms, photo){
    const w = this.w, r = this.rider(rank); if (!r) return; w.hero = r; r.push = 1; if (w.show){ w.still = 1; w.date = w.t + ms * .00066; r.tx = .2 + .6 * (w.mod.goal || 1.12); r.soft = 2600 / ms + 1.6; return; } r.tx = w.calm ? .9 : photo ? .8 : .64; r.soft = photo || w.calm ? 5 : 3.6;
    this.finish(ms * .66, photo ? .74 : .58, 1.05); w.date = w.t + ms * .00066;
  },
  // one bit of dust, spray or sparks at racer r
  bit(r, b){ const w = this.w; if (w.bits.length < 320) w.bits.push({ x: r ? r.sx : 0, z: r ? r.y : 0, up: 0, vx: 0, vy: 0, g: 420, r: 6 * w.k, life: 0, max: .8, col: r ? r.col : WHITE, seed: Math.random(), a: Math.random() * TAU, va: 0, r0: r, ...b }); },
  /* ── a moment later ── */
  step(dt){
    if (this.w.show) return this.play(dt); const w = this.w, V = w.U * this.pace(w); w.t += dt;
    if (w.date && !w.crossed && w.t >= w.date){ w.crossed = w.t; w.shake = 1; this.cheer(); if (w.mod.won) w.mod.won(w); }
    // the world: under way, or arriving where the finish has to be
    const cam0 = w.cam, P = w.path;
    if (w.strip || w.calm) w.v = 0;
    else if (P && w.t < P.t + P.T){ const u = clamp01((w.t - P.t) / P.T), h = P.T, x = (2 * u ** 3 - 3 * u * u + 1) * P.x0 - (u ** 3 - 2 * u * u + u) * h * P.v0 + (3 * u * u - 2 * u ** 3) * P.x1 - (u ** 3 - u * u) * h * P.v1; w.cam = Math.max(cam0, w.gateX - (x - w.W / 2) / this.at(w.mid)); w.v = (w.cam - cam0) / dt; }
    else { const want = w.crossed ? .2 : P ? P.v1 / this.at(w.mid) / V : 1; w.v += (want * V - w.v) * Math.min(1, dt * (w.crossed ? 4 : 2.6)); w.cam += w.v * dt; }
    const go = w.go = clamp01(w.v / V);
    w.zoom += ((w.hero && !w.calm ? 1.42 : 1) - w.zoom) * Math.min(1, dt * 2.2); w.shake = Math.max(0, w.shake - dt * 2.2);
    if (w.hero){ w.zx += (clamp01(w.hero.x + .05) - w.zx) * Math.min(1, dt * 3); w.zy += ((w.hero.y + w.tan * (w.hero.x * w.W - w.pivot)) / w.H - w.zy) * Math.min(1, dt * 3); }
    for (const r of w.riders){
      const s = r.s = this.at(r.y) * w.k, x0 = r.x; r.t += dt; if (r.wait > 0){ r.wait -= dt; continue; }
      if (r.out){ r.u += dt; r.own = Math.exp(-r.u * 2.4); r.vx = -(w.v * this.at(r.y) / w.W + .3 * (1 - go)) * (1 - r.own); r.x += r.vx * dt; }
      else {
        const a = (r.tx - r.x) * r.soft * r.soft - r.vx * r.soft * 1.8; r.vx += a * dt; r.x += r.vx * dt;
        r.lean += (Math.max(-1, Math.min(1, a * .8)) - r.lean) * Math.min(1, dt * 7);
        r.push += ((r === w.hero ? 1 : clamp01(.45 + r.vx * 2.4)) - r.push) * Math.min(1, dt * 5);
        if (r.hop <= 0 && !r.vh && !w.strip && go > .5 && Math.random() < dt * .5) r.vh = 1 + Math.random() * 1.2;      // a bump in the track
        if (w.crossed && r === w.hero && r.hop <= 0 && !r.vh) r.vh = 2.6 + Math.random();                          // over the line, jumping for joy
      }
      if (r.vh || r.hop > 0){ r.vh -= 11 * dt; r.hop += r.vh * dt; if (r.hop <= 0){ r.hop = 0; r.vh = 0; r.thud = r.t; } }
      r.sx = r.x * w.W; if (w.mod.ramps && !w.strip && !w.calm && !r.out) this.climb(r); r.roll += (w.v * this.at(r.y) * r.own + (r.x - x0) * w.W / dt) / s * dt; r.go = w.strip || w.calm ? clamp01(Math.abs(r.vx) * 3) : go * r.own;
      if (w.mod.trail && !w.calm && r.sx > -200 && r.sx < w.W + 200) w.mod.trail(w, r, dt);
    }
    const drift = w.v * dt;
    w.bits = w.bits.filter(b => { b.life += dt; b.x += b.vx * w.k * dt - drift * this.at(b.z) * (b.free ? 0 : 1); b.vy += b.g * dt; b.up -= b.vy * w.k * dt; if (b.up < 0 && !b.deep){ b.up = 0; b.vy *= -.3; b.vx *= .6; } b.a += b.va * dt; return b.life < b.max && b.x > -300; });
  },
  /* Ramps (ramps: { gap, W, H }): every lane has its own, a chance gap apart,
     none near the finish (but those in sight when that is settled stay). Up
     it goes, and off the end into the air. */
  ramp(i, lane){ const w = this.w, G = w.mod.ramps.gap * w.U; if (this.luck(i * 13 + lane * 5, 61) > .62) return null; const X = (i + .15 + .7 * this.luck(i * 7 + lane, 60)) * G; return w.gateX !== null && Math.abs(X - w.gateX) < w.U * 8 && !(w.stay && X < w.stay.get(lane)) ? null : X; },
  climb(r){
    const w = this.w, R = w.mod.ramps, G = R.gap * w.U, X = this.wx(r.sx, r.y), i = Math.floor(X / G), was = r.X0; r.X0 = X; r.ramp = 0; if (r.hop > 0) return;
    for (const j of [i, i + 1]){ const P = this.ramp(j, r.lane), u = P === null ? -1 : 1 - (P - X) / (R.W * w.k); if (u > 0 && u <= 1) r.ramp = R.H * u; }
    for (const j of [i - 1, i]){ const P = this.ramp(j, r.lane); if (P !== null && was !== undefined && was < P && X >= P){ r.hop = R.H / (w.mod.leap || 22); r.vh = 3 + this.luck(j, 62) * 1.2; if (w.mod.crash) for (let k = 0; k < 9; k++) this.bit(r, { vx: (Math.random() - .7) * 260, vy: -60 - Math.random() * 200, up: R.H * r.s, r: (3 + Math.random() * 7) * w.k, g: 620, max: .35 + Math.random() * .4, col: R.col || WHITE }); } }
  },
  ramps(c, r){ const w = this.w, R = w.mod.ramps, G = R.gap * w.U, s = this.at(r.y) * w.k, a = Math.floor(this.wx(-R.W * s, r.y) / G) - 1, b = Math.ceil(this.wx(w.W + R.W * s, r.y) / G); for (let i = a; i <= b; i++){ const X = this.ramp(i, r.lane); if (X === null) continue; c.save(); c.translate(this.sx(X, r.y), r.y); this.upright(c, 1); c.scale(s, s); this.part(c, 'ramp' + (i & 1), R.W + 10, R.H + 34, R.W + 60, R.H + 50, g => R.draw(g, R.W, R.H, w, i & 1)); c.restore(); } },
  cheer(){ const w = this.w; if (w.calm || w.mod.quiet) return; for (let i = 0; i < 110; i++){ const z = lerp(w.y0, w.y1, i / 110); this.bit(null, { x: this.sx(w.gateX, z), z, up: w.U * (.4 + Math.random() * 1.7), vx: (Math.random() - .1) * 560, vy: -200 - Math.random() * 460, g: 560, r: (4 + Math.random() * 5) * w.k, max: 1.7 + Math.random() * 1.2, va: (Math.random() - .5) * 16, col: w.team[i % 5], paper: true, r0: null }); } },
  /* ── the picture ── */
  draw(){
    if (this.w.show) return this.stage(); const w = this.w, { c, W, H, mod: m } = w;
    c.setTransform(w.res, 0, 0, w.res, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = !w.px; c.lineCap = c.lineJoin = 'round'; c.k = w.res; c.clearRect(0, 0, W, H); this.eyes(c);
    if (w.strip){ c.drawImage(w.still0, 0, 0, W, H); if (m.lit) m.lit(c, w); }
    else {
      c.drawImage(w.sky, 0, 0, W, H); if (m.back) m.back(c, w);
      const band = near => { for (const s of w.strips) if (!!s.over === near){ const y = s.y ? s.y(w) : w.y0, o = ((w.cam * s.v) % s.len + s.len) % s.len; c.save(); if (!s.flat) this.slope(c); for (let x = -o; x < W; x += s.len) c.drawImage(s.cv, w.px ? Math.round(x / w.px) * w.px : x, y - s.sh, s.len, s.sh); c.restore(); } }; band(false);
      c.save(); this.slope(c); this.floor(c); c.restore(); band(true); c.save(); this.slope(c); if (m.pass) m.pass(c, w);
      this.beside(c, m.far); c.restore();
    }
    c.save(); this.slope(c);
    const gx = w.gateX === null ? null : this.sx(w.gateX, w.mid), on = gx !== null && gx > -w.U * 5 && gx < W + w.U * 7;
    if (on){ c.save(); this.gate(c, 0); c.restore(); }
    const puff = b => { if (!this.free(b.x, b.z - b.up)) return; c.save(); if (b.paper){ c.globalAlpha = Math.min(1, (b.max - b.life) * 2); c.translate(b.x, b.z - b.up); c.rotate(b.a); c.scale(1, Math.cos(b.a * 1.7)); c.fillStyle = rgba(b.col); c.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); } else if (m.bit) m.bit(c, b, w); else stamp(c, b.col, b.x, b.z - b.up, b.r * (1 + b.life * 2), .5 * (1 - b.life / b.max)); c.restore(); };
    let row = 0; const ramps = y => { while (row < w.rows.length && w.rows[row].y <= y) this.ramps(c, w.rows[row++]); };
    for (const r of w.riders.slice().sort((p, q) => p.y - q.y || p.x - q.x)){
      ramps(r.y); for (const b of w.bits) if (b.r0 === r && !b.over) puff(b);
      if (r.sx > -300 && r.sx < W + 300) this.racer(c, r);
      for (const b of w.bits) if (b.r0 === r && b.over) puff(b);
    }
    ramps(1e9); for (const b of w.bits) if (!b.r0) puff(b);
    if (on){ c.save(); this.gate(c, 1); c.restore(); }
    this.beside(c, m.near); c.restore(); if (m.veil) m.veil(c, w);
    if (w.px){ const o = w.oc; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.imageSmoothingEnabled = false; o.clearRect(0, 0, w.cv.width, w.cv.height); o.drawImage(w.low, 0, 0, w.low.width * w.px * w.out, w.low.height * w.px * w.out); o.setTransform(w.out, 0, 0, w.out, 0, 0); this.eyes(o); for (const r of w.riders) if (!r.out && r.sx > -300 && r.sx < W + 300){ o.save(); o.translate(r.sx, r.y); o.scale(r.s, r.s); if (w.strip && m.over) m.over(o, r, w); if (!w.strip || w.named) this.flag(o, r); o.restore(); } }
  },
  // where we look: closer to the winner, shaken by a crash
  // (a step closer while it shakes, or the edge of the picture would show)
  eyes(c){ const w = this.w, { W, H } = w, j = w.calm ? 0 : w.shake ** 2 * w.U * .045, z = w.zoom + j * 3.6 / H, at = (L, u, d) => Math.max(L * (1 - z), Math.min(0, u * L * (1 - z) + d)); c.translate(at(W, w.zx, Math.sin(w.t * 61) * j), at(H, w.zy, Math.cos(w.t * 53) * j)); c.scale(z, z); },
  // the ground with its light and shade. On a hillside it is put together flat
  // and tilted in one go: hundreds of strips tilted one by one are what a
  // computer finds heaviest of all
  floor(c){
    const w = this.w, { W, D, y0 } = w, all = c => { this.turf(c); c.globalAlpha = 1; c.drawImage(w.over, 0, y0, W, D); }; if (!w.tan) return all(c);
    if (!w.flat || w.flat[2] !== w.res) w.flat = [...layer(null, W, D, w.res), w.res]; const [cv, g] = w.flat; g.setTransform(w.res, 0, 0, w.res, 0, -y0 * w.res); g.clearRect(0, y0, W, D); all(g); c.drawImage(cv, 0, y0, W, D);
  },
  // the ground, a few pixels at a time: the nearer, the faster it goes by
  turf(c){
    const w = this.w, { gr, W, H, L, y0 } = w, st = w.px || Math.max(2, 3 / w.res), k = w.dpr;
    for (let y = y0; y < H + w.dip; y += st){
      const s = this.at(y), span = W / s, h = Math.min(st, H + w.dip - y); let a = ((w.cam - span / 2) % L + L) % L, x = 0;
      while (x < span - .01){ const d = Math.min(L - a, span - x); if (d > .01) c.drawImage(gr, a * k, (y - y0) * k, d * k, h * k, x * s, y, d * s + .7, h + (w.px ? 0 : .6)); x += d; a = 0; }
    }
  },
  /* The standings' track is a slice of that ground. For slice(g, w): cut away
     what lies above the line top(x) and below bottom(x) */
  cut(g, w, top, bottom){ const p = new Path2D(), st = 4; p.moveTo(-9, top(0)); for (let x = 0; x <= w.W + st; x += st) p.lineTo(x, top(x)); for (let x = w.W + st; x >= -st; x -= st) p.lineTo(x, bottom(x)); p.closePath(); g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.fill(p); g.restore(); return p; },
  racer(c, r){
    const w = this.w, m = w.mod, s = r.s, big = w.strip ? 1.24 : 1;
    r.lift = r.hop * (m.leap || 22) + (r.ramp || 0) + (m.floats ? m.floats + Math.sin(r.t * 2.6 + r.p) * 3.5 * (.4 + .6 * r.go) : 0);
    r.face = (x, y, size, rot = 0) => { const d = size * 1.24 * big, cv = Living.emo(r.emoji, m.look, m.look ? 'race-' + w.theme : ''); c.save(); c.translate(x, y - (big - 1) * size * .5); if (rot) c.rotate(rot); c.imageSmoothingEnabled = true; c.drawImage(cv, -d / 2, -d / 2, d, d); c.restore(); };
    c.save(); c.translate(r.sx, r.y); this.upright(c, 1); c.scale(s, s);
    if (r.out && m.lost) m.lost(c, r, w, r.u);
    else {
      if (r.out) c.globalAlpha = clamp01((1.7 - r.u) * 2.5);
      this.shade(c, r); if ((!w.strip || w.named) && !w.px) this.flag(c, r);
      if (r.big) c.scale(r.big, r.big); this.pose(c, r); m.ride(c, r, w); if (r.crown) this.crown(c, r, m.head || [0, -72]);
    }
    c.restore();
  },
  crown(c, r, [x, y]){ this.part({ drawImage: (i, a, b, W, H) => c.drawImage(i, x + a, y - 37 + b, W, H) }, 'crown', 20, 22, 40, 30, g => {
    const p = new Path2D('M-15 4 -17 -11 -8 -3 0 -16 8 -3 17 -11 15 4Q0 8-15 4Z'); g.strokeStyle = 'rgba(70,36,0,.75)'; g.lineWidth = 3; g.stroke(p); g.fillStyle = Brush.grad(g, -16, -14, 14, 6, [0, '#fff3b0'], [.4, '#ffcf3f'], [1, '#c97a10']); g.fill(p);
    for (const [a, b, col] of [[-17, -12, '#ffe27a'], [0, -17, '#ffe27a'], [17, -12, '#ffe27a'], [-7, 1, '#ff5a6e'], [0, 2, '#5ad0ff'], [7, 1, '#ff5a6e']]){ g.fillStyle = col; g.beginPath(); g.arc(a, b, 2.3, 0, TAU); g.fill(); } }); },
  // where it stands right now: in the air, over a bump, leaning into it, or tumbling
  pose(c, r){
    const w = this.w; c.translate(0, -r.lift + (w.mod.floats ? 0 : (Math.sin(r.t * 31 + r.p) * .8 + Math.sin(r.t * 17 + r.p * 2) * .7) * r.go));
    if (r.out){ const u = r.u; c.translate(0, -40); if (r.way === 0) c.scale(Math.cos(u * r.spin * 6), 1); else c.rotate(r.way === 1 ? u * r.spin * 5 : -Math.min(1.9, u * 4)); c.translate(0, 40); }
    else c.rotate(-r.lean * .1 - (r === w.hero && !w.crossed ? .05 : 0) - (r.hop > 0 ? r.vh * .035 : 0));
  },
  shade(c, r){ const m = this.w.mod, k = 1 - Math.min(.45, r.lift * .006); if (m.shade === 'none') return; c.fillStyle = m.shade || 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 1, (m.wide || 74) * k, 8 * k, 0, 0, TAU); c.fill(); },
  /* The name flies behind its racer: painted once on the theme's own cloth,
     then drawn in slices that lift and fall. */
  tag(r){
    const w = this.w, m = w.mod, F = m.name || {}, [, q] = layer(null, 1, 1, 1); let fs = F.snap ? Math.max(F.snap * 2, Math.round(w.fs / F.snap) * F.snap) : w.fs * (F.k || 1); const face = () => `${F.weight || 700} ${fs}px ${F.font || (F.body ? w.body : w.font)}`; let font = face(); q.font = font; let t = String(r.name); if (F.upper) t = t.toUpperCase();
    const n = w.riders.length, max = w.strip ? fs * 8 : r.whole ? w.W * .72 - fs * (F.pad || 1.5) : w.show ? (w.small && n > 2 ? (w.W - 12) / Math.ceil(n / 2) - 4 : w.gap * .97) - fs * (F.pad || 1.5) : Math.min(w.W * .26, fs * 12);
    // (side by side there's less room: smaller letters rather than half a name)
    if (w.show && !F.snap) for (let k = 0; k < 10 && q.measureText(t).width > max; k++){ fs *= .96; font = face(); q.font = font; }
    if (w.show && F.snap) while (fs > F.snap * 1.5 && q.measureText(t).width > max){ fs -= F.snap / 2; font = face(); q.font = font; }
    let cut = false; if (q.measureText(t).width > max){ cut = true; while (t.length > 2 && q.measureText(t + '…').width > max) t = t.slice(0, -1); t = t.trim() + '…'; }
    const W = Math.ceil(q.measureText(t).width + fs * (F.pad || 1.5)), H = Math.ceil(fs * (F.h || 1.62)), [cv, g] = layer(null, W + 16, H + 16, w.out * (F.snap ? 1 : 1.15)); g.k = w.out; g.translate(8, 8); g.lineJoin = g.lineCap = 'round';
    const col = m.flag(g, r, w, W, H) || {}, fg = col.fg || textOn(col.bg); g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = fg;
    g.fillText(t, W / 2 + (F.dx || 0) * fs, H / 2 + (g.measureText('H').actualBoundingBoxAscent || fs * .7) / 2 + (F.dy || 0) * fs);
    r.name1 = { cv, W, H, t, bg: col.bg, fg, cut };
  },
  flag(c, r){
    if (!r.name1) this.tag(r); const w = this.w, m = w.mod, F = m.name || {}, N = r.name1, s = 1 / r.s, [hx, hy0] = r.hitch || m.hitch || [-54, -58], hy = w.strip ? Math.max(hy0, -30) : hy0, amp = (F.wave ?? 1) * 2.4 * (w.calm ? 0 : .35 + .65 * r.go), n = F.wave === 0 ? 1 : 14, sw = (N.W + 16) / n;
    c.save(); c.translate(hx, hy - r.lift); c.scale(s, s); if (F.snap) this.snap(c); r.tag = { x: r.sx + hx * r.s - N.W - 6, y: r.y + (hy - r.lift) * r.s - N.H / 2, w: N.W, h: N.H };
    if (m.rope) m.rope(c, r, w, N);
    for (let i = 0; i < n; i++){ const far = 1 - (i + .5) / n, y = Math.sin(r.t * 9 + far * 5 + r.p) * amp * far * 1.4; c.drawImage(N.cv, i * N.cv.width / n, 0, N.cv.width / n, N.cv.height, -N.W - 14 + i * sw, y - N.H / 2 - 8, sw + .5, N.H + 16); }
    c.restore();
  },
  // the finish most themes share: a chequered line and, facing us, a sign
  gate(c, front){
    const w = this.w, { y0, y1, gateX: X, mod: m } = w; if (m.gate) return m.gate(c, w, front);
    const put = (key, ox, oy, W, H, y, big, draw, live) => { const K = (front ? w.k : Math.min(w.k, w.H * .00142)) * this.at(y) * big, s = this.keep(key, ox, oy, W, H, draw, K / w.k); c.save(); c.translate(this.sx(X, y), y); this.upright(c); c.scale(K, K); this.snap(c); c.drawImage(s.cv, -s.ox, -s.oy, s.W, s.H); if (live) live(c, w); c.restore(); };
    if (!front){
      const n = 9, d = w.U * .3, [a, b] = m.chequer || ['#fff', '#14141c']; if (m.line) m.line(c, w, X); else for (const o of [0, 1]){ c.fillStyle = o ? b : a; c.beginPath(); for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) if (((i + j) & 1) === o) this.slab(c, X + (i - 1) * d, d + .4, lerp(y0, y1, j / n) - .3, lerp(y0, y1, (j + 1) / n) + .3); c.fill(); }
      put('sign', 170, 250, 340, 262, y0 + 2, 1.15, g => m.post(g, w), m.signLive);
    } else if (m.post0) put('post0', 60, 190, 120, 200, y1 + 4, 1, g => m.post0(g, w));
  },
  // lettering for a sign, as large as fits into W
  sign(g, w, text, x, y, W, size, fill, o = {}){ const set = () => { g.font = `${o.weight || 800} ${size}px ${o.font || w.font}`; }; set(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(text).width; if (m > W){ size *= W / m; set(); } const h = g.measureText('H').actualBoundingBoxAscent || size * .7; if (o.line){ g.lineWidth = o.lw || 4; g.strokeStyle = o.line; g.strokeText(text, x, y + h / 2); } g.fillStyle = fill; g.fillText(text, x, y + h / 2); return h; }
};
const W0 = w => .8;      // where the finish stands when the world doesn't move
// a line of hills that meets itself again after one length: u goes 0…1, parts are [how many, how high]
Race.wavy = (seed, parts) => { const r = sceneRand(seed), P = parts.map(([n, a]) => [n * TAU, a, r() * TAU]); return u => { let s = 0; for (const [n, a, p] of P) s += Math.sin(u * n + p) * a; return s; }; };
/* ── A contest instead of a race ─────────────────────────────────────────
   Nobody drives through a discotheque. Where it suits a theme better, the
   last five stand side by side, and the better somebody is doing the higher
   they get: on a column of light, on a tower of ice cream, in a balloon.
   showPodium() tells it as it tells a race. RACE.<theme> then has
     show: true         …
     live               it is played in the theme's own world, which goes on
                        behind it (without: back() paints the whole window)
     set(w)             once the size of the window is known
     back, front(c, w)  what is behind and in front of them all
     act(c, r, w)       one of them, on whatever they stand on: r.hx is their
                        place, r.y their feet
     gone(c, r, w, u)   the same, u seconds after they were sent off
     won(w)             it is decided
     world(P, w)        what is different from the world outside for them
   r.lv says how they are doing: 0…1, and more than that for the winner. */
Object.assign(Race, {
  // everybody's place, and how high it goes
  places(){
    const w = this.w, m = w.mod, { W, H } = w, n = w.riders.length;
    w.small = W < 640; w.gap = w.small ? Math.min(W / n, H * .3) : Math.min(W * [1, .4, .3, .235, .2, .172][Math.min(5, n)], H * .46); w.s = Math.min(H * .098, w.gap * (w.small ? .42 : .36));
    w.fs = Math.max(12, Math.min(33, H * .027, W * .042)); w.top = H * (w.small ? .2 : .15); w.base = H * (w.small ? .83 : .9); w.rise = w.base - w.top - w.s * 2.5; w.nameY = w.small ? H * .85 + w.fs * 2.2 : H * .95; w.y0 = w.top; w.U = w.s * 2; w.k = H / 760; w.made.clear(); w.veil = null;
    for (const r of w.riders){ r.name1 = null; r.hx = W / 2 + (r.lane - (n - 1) / 2) * w.gap; r.sx = r.hx; }
    if (m.set) m.set(w); for (const r of w.riders) this.stand(r);
  },
  stand(r){ const w = this.w; r.lv = Math.max(0, Math.min(1.7, (r.x - .2) / .6)); r.y = w.mod.foot ? w.mod.foot(r, w) : w.base - r.lv * w.rise; },
  play(dt){
    const w = this.w, m = w.mod, L = Living.w; w.t += dt; w.beat += dt * 2000 / w.stride; w.flow += (w.still - w.flow) * Math.min(1, dt * 5); w.f = w.calm ? 0 : dt * w.flow; w.T += w.f;
    w.kick = w.calm ? 0 : Math.exp(-(w.beat % 1) * 4.2) * w.flow; w.shake = Math.max(0, w.shake - dt * 2.2); w.end = clamp01(w.end + (w.hero ? dt * 1.4 : 0));
    if (w.date && !w.crossed && w.t >= w.date){ w.crossed = w.t; w.shake = .6; if (m.won) m.won(w); }
    for (const r of w.riders){
      r.t += dt; r.in = w.calm ? 1 : sstep(0, .8, w.t - r.lane * .06); if (r.out) r.u += dt;
      else {
        const a = (r.tx - r.x) * r.soft * r.soft - r.vx * r.soft * 1.8; r.vx += a * dt; r.x += r.vx * dt; r.lean += (Math.max(-1, Math.min(1, r.vx * 3)) - r.lean) * Math.min(1, dt * 6);
        // whoever gets on well jumps for it, and the winner doesn't stop
        const glad = r === w.hero ? (w.crossed ? 1 : .8) : clamp01(r.vx * 5); r.joy += (glad - r.joy) * Math.min(1, dt * 6); r.sag += ((r === w.hero ? 0 : clamp01(-r.vx * 3.4) * .5) - r.sag) * Math.min(1, dt * 5);
        if (w.crossed && r === w.hero && !w.calm && r.hop <= 0 && !r.vh) r.vh = 2.2 + Math.random() * .8;
      }
      if (r.vh || r.hop > 0){ r.vh -= 11 * dt; r.hop += r.vh * dt; if (r.hop <= 0){ r.hop = 0; r.vh = 0; } }
      this.stand(r);
    }
    w.bits = w.bits.filter(b => { const d = w.calm ? dt : w.f || dt * .1; b.life += d; if (b.drag){ const f = Math.exp(-b.drag * d); b.vx *= f; b.vy *= f; } b.x += b.vx * w.k * d; b.vy += b.g * d; b.z += b.vy * w.k * d; b.a += b.va * d; return b.life < b.max && b.z < w.H + 60; });
    if (m.step) m.step(w, dt);
  },
  // one of the theme's own people, feet at x, y; a person is about 2.4 s high
  person(c, r, x, y, s, o = {}){
    const w = this.w, L = Living.w, M = LIVE[w.theme]; if (!L || L.theme !== w.theme || !M || !M.actor || !L.here && M.where){ c.save(); c.translate(x, y); const d = s * 1.3; c.drawImage(Living.emo(r.emoji), -d / 2, -s * 1.9 - d / 2, d, d); c.restore(); return { fx: x, fy: y - s * 1.9, fs: s }; }
    if (!r.a){ let h = 7; for (const ch of String(r.id)) h = (h * 31 + ch.charCodeAt(0)) % 9973; r.a = { id: r.id, seed: h, emoji: av(r.emoji), name: r.name, hv: 0, inn: false, mood: 0, moodFor: 0, show: 1, row: 0, p: h * .37, place: 0, press: 0 }; }
    // (their world has its own clock: it can stand still for a photo finish)
    if (!w.P || Object.getPrototypeOf(w.P) !== L) w.P = Object.create(L); const P = w.P; P.ctx = c; if (w.show){ P.beat = w.beat; P.kick = w.kick; P.t = w.calm ? 0 : w.T; } P.hush = 0; P.rnd = Math.random; P.calm = w.calm; if (P.dtl !== undefined) P.dtl = 1 / 60; if (w.mod.world) w.mod.world(P, w);
    const a = Object.assign(r.a, { id: 0, x, y, s, hop: r.hop * (o.leap ?? 1), sag: r.out ? 1 : r.sag, joy: r.out ? 0 : r.joy, inn: false, col: w.team[r.a.seed % w.team.length] }, o);
    // (id 0: in some worlds the leader wears a crown, and here that would give it away)
    c.save(); M.actor(P, c, a); c.restore(); return a;
  },
  // a picture W×H pixels large, painted once
  pic(key, W, H, draw){ const w = this.w; let p = w.made.get(key); if (!p){ const [cv, g] = layer(null, W, H, w.dpr); g.k = w.dpr; g.lineCap = g.lineJoin = 'round'; draw(g); w.made.set(key, p = cv); } return p; },
  // the winner's crown comes down from above
  crowned(c, a, w = this.w){ if (!w.crossed || !(a.fs > 0)) return; const u = w.calm ? 1 : clamp01((w.t - w.crossed) * 2.4), e = a.fs * .62, y = a.fy - a.fs * .5 - e * (a.cap || .74) - (1 - u) ** 2 * w.H * .3; c.globalAlpha = clamp01(u * 4); c.drawImage(Living.emo('👑'), a.fx - e / 2, y, e, e); c.globalAlpha = 1; },
  // The lights go down, but not where somebody is: spots are [x, y, rx, ry, how much]
  dusk(c, col, a, spots = []){
    const w = this.w, k = 8, W = Math.ceil(w.W / k), H = Math.ceil(w.H / k); if (!spots.length){ c.fillStyle = rgba(col, a); return c.fillRect(0, 0, w.W, w.H); }
    const [cv, g] = w.veil || (w.veil = layer(null, W, H, 1)); g.globalCompositeOperation = 'copy'; g.fillStyle = rgba(col, a); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
    for (const [x, y, rx, ry, v] of spots) if (v > .01){ g.save(); g.translate(x / k, y / k); g.scale(rx / k, ry / k); stamp(g, BLACK, 0, 0, 1, Math.min(1, v)); g.restore(); } g.globalAlpha = 1; c.drawImage(cv, 0, 0, W * k, H * k);
  },
  // Where the camera is: the same as for the world behind, d as there
  lay(c, d = 1){ const w = this.w, L = Living.w, o = w.res; if (!w.live || !L){ c.setTransform(o, 0, 0, o, 0, 0); return; } const k = L.cam, A = L.lean * d; if (L.px){ c.setTransform(o, 0, 0, o, Math.round((k.x * A + k.sx) / L.px) * L.px * o, Math.round((k.y * A * .5 + k.sy) / L.px) * L.px * o); return; } const s = 1.012 + .028 * d + k.zoom * (.35 + .65 * d); c.setTransform(o * s, 0, 0, o * s, o * (w.W / 2 * (1 - s) + k.x * A + k.sx), o * (w.H * .46 * (1 - s) + k.y * A * .5 + k.sy)); },
  stage(){
    const w = this.w, { c, W, H, mod: m } = w; c.setTransform(w.res, 0, 0, w.res, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = !w.px; c.lineCap = c.lineJoin = 'round'; c.k = w.res; c.clearRect(0, 0, W, H);
    const clean = () => { c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }, puff = b => { c.save(); m.bit ? m.bit(c, b, w) : this.fleck(c, b); c.restore(); }, L = w.riders.slice().sort((a, b) => (a === w.hero) - (b === w.hero) || a.lane - b.lane);
    if (m.back) m.back(c, w); clean(); this.lay(c); for (const b of w.bits) if (b.under) puff(b);
    for (const r of L){ if (r.out && r.u > 3) continue; c.save(); if (r.out) m.gone(c, r, w, r.u); else m.act(c, r, w); c.restore(); clean(); }
    for (const b of w.bits) if (!b.under) puff(b); clean(); if (m.front) m.front(c, w); clean(); c.setTransform(w.res, 0, 0, w.res, 0, 0);
    if (w.px){ const o = w.oc; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.imageSmoothingEnabled = false; o.clearRect(0, 0, w.cv.width, w.cv.height); o.drawImage(w.low, 0, 0, w.low.width * w.px * w.out, w.low.height * w.px * w.out); o.setTransform(w.out, 0, 0, w.out, 0, 0); for (const r of L) this.plate(o, r); } else for (const r of L) this.plate(c, r);
  },
  fleck(c, b){ c.globalAlpha = Math.min(1, (b.max - b.life) * 2); c.translate(b.x, b.z); c.rotate(b.a); c.scale(1, Math.cos(b.a * 1.7)); c.fillStyle = rgba(b.col); c.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); },
  // The name on the theme's own cloth, below its owner; on a narrow window every other one a line lower
  plate(c, r){
    const w = this.w, m = w.mod; if (!r.name1) this.tag(r);
    // (with the window to themselves, the winner gets their whole name)
    if (w.crossed && r === w.hero && r.name1.cut && !r.whole){ r.whole = 1; this.tag(r); } const N = r.name1, v = r.out ? clamp01(1 - r.u / .6) : r.in, two = w.small && w.riders.length > 2, win = w.crossed && r === w.hero ? w.calm ? 1 : sstep(0, .35, w.t - w.crossed) : 0, z = 1 + win * (w.small ? .1 : .3);
    let [x, y] = m.plateAt ? m.plateAt(r, w) : [r.sx, w.nameY]; if (two) y += (r.lane % 2 ? .6 : -.6) * N.H; x = Math.max(N.W * z / 2 + 4, Math.min(w.W - N.W * z / 2 - 4, x)); y = Math.min(w.H - N.H * z / 2 - 4, y) + (1 - v) * N.H * .8; r.tag = { x: x - N.W * z / 2, y: y - N.H * z / 2, w: N.W * z, h: N.H * z };
    if (v < .01) return; c.globalAlpha = v; if (m.rope && !r.out) m.rope(c, r, w, N, x, y); c.drawImage(N.cv, x - (N.W / 2 + 8) * z, y - (N.H / 2 + 8) * z, (N.W + 16) * z, (N.H + 16) * z); c.globalAlpha = 1;
  }
});
/* ▲ RACE */

/* ▼ AIR */
/* ════════════════ AMBIENCE ════════════════════════════════════════════════
   While a room is open, the big screen sounds like the place it shows: the
   weight of deep water, rain on a street, a studio audience settling. Built
   from noise and tones on the spot like the rest of the sound, so there is
   nothing to download. It sits well under the music and the game's own
   sounds, ducks for both, and follows the mute button. Scenes call out
   their moments (the wolf's howl, thunder after lightning) with
   Living.say(name), so what you hear is what you see.
   ═══════════════════════════════════════════════════════════════════════ */
Air = {
  live: null,
  // a room to put sounds in: a master, and an echo made of fading noise
  open(c){
    const out = c.createGain(), lid = c.createDynamicsCompressor(); out.gain.value = 0;
    lid.threshold.value = -16; lid.ratio.value = 5; out.connect(lid).connect(c.destination);
    const n = Math.floor(c.sampleRate * 2.6), ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++){ const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4); }
    const wet = c.createConvolver(), wg = c.createGain(); wet.buffer = ir; wg.gain.value = .5; wet.connect(wg).connect(out);
    return { c, out, wet, events: [], nodes: [], bufs: {} };
  },
  // five seconds of noise: white, brown (deep, rolling), or a crowd clapping
  buf(a, kind){
    if (a.bufs[kind]) return a.bufs[kind];
    const c = a.c, R = c.sampleRate, n = Math.floor(R * (kind === 'clap' ? 2.8 : 5)), b = c.createBuffer(1, n, R), d = b.getChannelData(0);
    if (kind === 'clap'){
      for (let k = 0; k < 900; k++){ const u = Math.random(), at = Math.floor((.04 + u * .9) * n), v = Math.min(1, u * 7) * Math.pow(1 - u, .8) * (.3 + Math.random() * .7), m = Math.floor(R * .014); for (let j = 0; j < m && at + j < n; j++) d[at + j] += (Math.random() * 2 - 1) * Math.exp(-j / (R * .0028)) * v; }
    } else { let last = 0; for (let i = 0; i < n; i++){ const w = Math.random() * 2 - 1; if (kind === 'brown'){ last = (last + .02 * w) / 1.02; d[i] = last * 3.4; } else d[i] = w * .6; } }
    // the loop's ends meet, so it never clicks
    if (kind !== 'clap'){ const m = Math.floor(R * .1); for (let i = 0; i < m; i++){ const f = i / m; d[i] = d[i] * f + d[n - m + i] * (1 - f); } }
    return a.bufs[kind] = b;
  },
  // a steady wash of filtered noise that swells and thins by itself
  wash(a, { kind = 'white', type = 'bandpass', hz = 800, q = .6, vol = .02, sway = [.1, .4], drift, wet = 0 }){
    const c = a.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.buf(a, kind); s.loop = true; s.loopEnd = s.buffer.duration - .1; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol;
    const lfo = (rate, amt, to) => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = rate; og.gain.value = amt; o.connect(og).connect(to); o.start(); a.nodes.push(o); };
    if (sway) lfo(sway[0], vol * sway[1], g.gain);
    if (drift) lfo(drift[0], drift[1], f.frequency);
    s.connect(f).connect(g).connect(a.out); if (wet){ const wg = c.createGain(); wg.gain.value = wet; g.connect(wg).connect(a.wet); }
    s.start(0, Math.random() * 3); a.nodes.push(s);
  },
  hum(a, freqs, { type = 'sine', vol = .01, trem = [.07, .3], hz = 0 }){
    const c = a.c, g = c.createGain(), f = c.createBiquadFilter(), o2 = c.createOscillator(), og = c.createGain();
    g.gain.value = vol; f.type = 'lowpass'; f.frequency.value = hz || 8000; o2.frequency.value = trem[0]; og.gain.value = vol * trem[1]; o2.connect(og).connect(g.gain); o2.start(); a.nodes.push(o2);
    for (const fr of freqs){ const o = c.createOscillator(); o.type = type; o.frequency.value = fr; o.connect(f); o.start(); a.nodes.push(o); }
    f.connect(g).connect(a.out);
  },
  // one note, or a glide through [seconds, hz] points
  note(a, at, hz, dur, { type = 'sine', vol = .03, path, vib, wet = 0, rise = .02, lp = 0, dry = 1 } = {}){
    const c = a.c, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(20, path ? path[0][1] : hz), at);
    if (path) for (const [t, f] of path.slice(1)) o.frequency.exponentialRampToValueAtTime(Math.max(20, f), at + t);
    if (vib){ const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = vib[0]; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(vib[1], at + dur * .4); v.connect(vg).connect(o.frequency); v.start(at); v.stop(at + dur + .1); }
    g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + rise); g.gain.setValueAtTime(vol, at + Math.max(rise, dur * .55)); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    let end = o; if (lp){ const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); end = f; }
    end.connect(g); if (dry) g.connect(a.out); if (wet){ const wg = c.createGain(); wg.gain.value = wet; g.connect(wg).connect(a.wet); }
    o.start(at); o.stop(at + dur + .1);
  },
  puff(a, at, dur, vol, hz, { kind = 'white', type = 'bandpass', q = .8, to = 0, rise = .01, wet = 0 } = {}){
    const c = a.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.buf(a, kind); s.loop = kind !== 'clap'; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, at); if (to) f.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + dur);
    g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + rise); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    s.connect(f).connect(g).connect(a.out); if (wet){ const wg = c.createGain(); wg.gain.value = wet; g.connect(wg).connect(a.wet); }
    s.start(at, kind === 'clap' ? 0 : Math.random() * 4); s.stop(at + dur + .05);
  },
  // something that happens every so often: fn(when)
  // tune: it has a tune or a beat of its own, so it's silent while the band plays
  every(a, lo, hi, fn, tune){ a.events.push({ lo, hi, fn, tune, next: a.c.currentTime + lo * Math.random() + .3 }); },
  pump(a, until){ const band = Band.busy(); for (const e of a.events) while (e.next < until){ if (!(e.tune && band)) e.fn(e.next); e.next += e.lo + Math.random() * (e.hi - e.lo); } },

  play(theme){
    this.stop();
    if (SFX.muted || !this.BEDS[theme] || !SFX.ensure()) return;
    const a = this.live = this.open(SFX.ctx); a.theme = theme;
    this.BEDS[theme](a); a.level = -1;
    const tick = () => {
      const c = a.c, w = Living.w, lvl = SFX.muted ? 0 : Band.busy() ? Band.AIR[Band.now.name] || .3 : w && w.hush > .4 ? .3 : 1;
      if (lvl !== a.level){ a.level = lvl; a.out.gain.setTargetAtTime(lvl, c.currentTime, lvl ? .7 : .1); }
      if (c.state === 'running' && !document.hidden){ for (const e of a.events) if (e.next < c.currentTime) e.next = c.currentTime + .1; this.pump(a, c.currentTime + .7); }
      // a heartbeat as the clock runs out, quicker and quicker (the band has its own way of saying so)
      if (w && w.tense > .12 && !Band.busy('think') && w.left > 0 && w.left < 60 && lvl && c.currentTime > (a.beat || 0)){ const t = c.currentTime + .03, v = .05 + .09 * w.tense; this.note(a, t, 58, .16, { vol: v }); this.note(a, t + .2, 50, .18, { vol: v * .7 }); a.beat = t + 1.05 - .45 * w.tense; }
    };
    a.timer = setInterval(tick, 200); tick();
  },
  stop(){
    const a = this.live; if (!a) return; this.live = null; clearInterval(a.timer);
    try { a.out.gain.setTargetAtTime(0, a.c.currentTime, .25); } catch(e){}
    setTimeout(() => { a.nodes.forEach(n => { try { n.stop(); } catch(e){} }); try { a.out.disconnect(); a.wet.disconnect(); } catch(e){} }, 1400);
  },
  voice(name, vol = 1){
    const a = this.live; if (!a || SFX.muted || a.c.state !== 'running' || document.hidden) return;
    const f = this.VOICES[name === 'sweep' ? 'sweep_' + a.theme : name] || (name === 'sweep' ? this.VOICES.whoosh : null);
    if (f) f(a, a.c.currentTime + .02, vol);
  },

  // ── The places ──
  BEDS: {
    classic(a){          // an audience settling: a murmur in three parts, air in the rafters
      for (const [hz, r] of [[320, .31], [560, .47], [900, .39]]) Air.wash(a, { hz, q: 1.4, vol: .03, sway: [r, .7], drift: [r * 2.3, hz * .22], wet: .25 });
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 160, vol: .1, sway: [.06, .3] });
      Air.every(a, 5, 13, at => Air.puff(a, at, .16, .02, 700, { q: 2, to: 420, wet: .5 }));                                  // someone coughs
      Air.every(a, 7, 16, at => { for (let i = 0; i < 3; i++) Air.note(a, at + i * .13, 900 + Math.random() * 500, .08, { vol: .004, wet: .8 }); });
    },
    deepsea(a){          // the weight of the water, a current, strings of bubbles, a whale far off
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 230, vol: .3, sway: [.07, .4] });
      Air.wash(a, { hz: 620, q: .5, vol: .012, sway: [.11, .7], drift: [.05, 240] });
      Air.every(a, 1.4, 4.2, at => { const n = 2 + Math.random() * 6; let t = at; for (let i = 0; i < n; i++){ const f = 300 + Math.random() * 520; Air.note(a, t, f, .09, { path: [[0, f], [.07, f * 1.75]], vol: .014, wet: .5 }); t += .04 + Math.random() * .1; } });
      Air.every(a, 11, 24, at => Air.VOICES.whale(a, at, .8));
    },
    space(a){            // a ship under way: engines through the hull, and telemetry
      Air.hum(a, [55, 55.4, 82.6], { type: 'sawtooth', vol: .05, hz: 190, trem: [.05, .4] });
      Air.wash(a, { hz: 1300, q: .4, vol: .005, sway: [.09, .6] });
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 120, vol: .16, sway: [.13, .3] });
      Air.every(a, 3, 8, at => { const f = [1320, 1760, 1980, 1480][Math.floor(Math.random() * 4)], n = 1 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) Air.note(a, at + i * .12, f, .05, { vol: .006, wet: .9 }); });
      Air.every(a, 9, 19, at => Air.note(a, at, 0, 3.4, { path: [[0, 210], [1.6, 330], [3.2, 196]], vol: .012, wet: 1, rise: 1 }));
    },
    winter(a){           // wind round the eaves, a fire inside, bells across the snow
      Air.wash(a, { hz: 480, q: 2.2, vol: .035, sway: [.13, .8], drift: [.09, 230], wet: .3 });
      Air.wash(a, { hz: 1500, q: 1.2, vol: .006, sway: [.21, .9], drift: [.17, 500] });
      Air.every(a, .16, .9, at => Air.puff(a, at, .02 + Math.random() * .03, .012 + Math.random() * .02, 1800 + Math.random() * 2600, { q: 2 }));
      Air.every(a, 10, 21, at => Air.VOICES.sleigh(a, at, .7), 1);
    },
    disco(a){            // the record in the next room, and its crackle
      Air.wash(a, { type: 'highpass', hz: 5200, vol: .0016, sway: null });
      Air.every(a, .04, .5, at => Air.puff(a, at, .004, .012, 4200, { q: .7 }));
      let k = 0; const beat = 60 / 118.2;
      a.events.push({ lo: beat, hi: beat, tune: 1, next: a.c.currentTime + .2, fn: at => { Air.note(a, at, 0, .2, { path: [[0, 108], [.1, 46]], vol: .085 }); if (k % 2) Air.puff(a, at, .09, .014, 1700, { q: .9 }); const root = [55, 55, 65.4, 49][Math.floor(k / 8) % 4]; Air.note(a, at + beat / 2, root * (k % 4 === 3 ? 2 : 1), .17, { type: 'triangle', vol: .04, lp: 260 }); Air.puff(a, at + beat / 2, .03, .006, 7800, { type: 'highpass' }); k++; } });
    },
    spooky(a){           // crickets, a low wind, an owl
      Air.wash(a, { hz: 300, q: 2.6, vol: .034, sway: [.09, .8], drift: [.07, 130], wet: .5 });
      Air.every(a, .75, 1.5, at => { for (let i = 0; i < 3; i++) Air.note(a, at + i * .055, 4300, .035, { vol: .0045 }); });
      Air.every(a, .9, 2.1, at => { for (let i = 0; i < 4; i++) Air.note(a, at + i * .047, 3850, .03, { vol: .003, wet: .3 }); });
      Air.every(a, 10, 22, at => Air.VOICES.owl(a, at, 1));
      Air.every(a, 14, 30, at => Air.note(a, at, 0, 1.6, { path: [[0, 180], [.5, 240], [1.6, 150]], type: 'sawtooth', lp: 700, vol: .006, wet: .9, rise: .4 }));       // a gate
    },
    candy(a){            // a music box turning over by itself, small birds
      const scale = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5];
      Air.wash(a, { hz: 2400, q: .4, vol: .003, sway: [.1, .5] });
      Air.every(a, .5, 2.1, at => { const f = scale[Math.floor(Math.random() * 8)]; Air.note(a, at, f, 1.1, { vol: .012, wet: .7, rise: .003 }); Air.note(a, at, f * 3, .3, { vol: .003, rise: .002 }); }, 1);
      Air.every(a, 3, 8, at => { const n = 2 + Math.random() * 4; for (let i = 0; i < n; i++){ const f = 2400 + Math.random() * 900; Air.note(a, at + i * .13, f, .09, { path: [[0, f], [.04, f * 1.35], [.09, f * .95]], vol: .005, wet: .4 }); } });
    },
    noir(a){             // rain, a gutter, the city a few streets away, a saxophone somewhere
      Air.wash(a, { type: 'highpass', hz: 1900, vol: .011, sway: [.08, .35] });
      Air.wash(a, { hz: 620, q: .4, vol: .016, sway: [.12, .4] });
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 130, vol: .15, sway: [.05, .4] });
      Air.every(a, .18, .9, at => { const f = 900 + Math.random() * 1400; Air.note(a, at, f, .05, { path: [[0, f], [.04, f * .55]], vol: .007, wet: .4 }); });
      const blues = [233.1, 277.2, 311.1, 329.6, 349.2, 415.3, 466.2];
      Air.every(a, 13, 26, at => { let t = at, i = 3 + Math.floor(Math.random() * 4); const n = 3 + Math.floor(Math.random() * 4); for (let k = 0; k < n; k++){ const f = blues[i], d = k === n - 1 ? 1.9 : .22 + Math.random() * .4; Air.note(a, t, 0, d + .1, { path: [[0, f * .95], [.07, f]], type: 'sawtooth', lp: 1100, vol: .011, vib: [5.2, k === n - 1 ? 6 : 2], wet: .9, rise: .05 }); t += d; i = Math.max(0, Math.min(6, i + (Math.random() < .65 ? -1 : 1))); } }, 1);
      Air.every(a, 26, 60, at => Air.puff(a, at, 4.5, .12, 90, { kind: 'brown', type: 'lowpass', rise: 1.2, wet: .5 }));
    },
    arcade(a){           // a row of cabinets talking to themselves
      Air.hum(a, [60, 120.3], { type: 'square', vol: .004, hz: 300 });
      Air.wash(a, { hz: 500, q: .5, vol: .008, sway: [.3, .6], wet: .3 });
      const tunes = [[523, 659, 784, 1047], [440, 523, 440, 330], [784, 740, 698, 659], [330, 392, 494, 587], [988, 1319]];
      Air.every(a, 1.6, 4.4, at => { const t = tunes[Math.floor(Math.random() * tunes.length)], far = Math.random(); t.forEach((f, i) => Air.note(a, at + i * .085, f, .075, { type: 'square', vol: .006 * (.4 + far * .6), lp: 1200 + far * 2400, wet: .7 })); }, 1);
      Air.every(a, 4, 11, at => Air.note(a, at, 0, .3, { path: [[0, 1400], [.28, 160]], type: 'square', lp: 2200, vol: .005, wet: .6 }));
    },
    terminal(a){         // a fan, mains hum, a disk thinking
      Air.wash(a, { type: 'lowpass', hz: 420, vol: .02, sway: [.05, .15] });
      Air.hum(a, [60, 120, 180.4], { type: 'triangle', vol: .013, hz: 400, trem: [.3, .1] });
      Air.every(a, 1.2, 5, at => { const n = 3 + Math.random() * 12; let t = at; for (let i = 0; i < n; i++){ Air.puff(a, t, .012, .014, 1500 + Math.random() * 900, { q: 5 }); t += .03 + Math.random() * .07; } });
      Air.every(a, 8, 20, at => { for (let i = 0; i < 9; i++) Air.note(a, at + i * .06, [1200, 1650, 2100, 980][Math.floor(Math.random() * 4)], .05, { type: 'square', vol: .003, lp: 2600, wet: .3 }); });
    },
    blueprint(a){        // a drawing office: a clock, a pencil, a radiator
      Air.wash(a, { type: 'lowpass', hz: 300, vol: .012, sway: [.04, .3] });
      let k = 0; a.events.push({ lo: 1, hi: 1, tune: 1, next: a.c.currentTime + .2, fn: at => { Air.puff(a, at, .018, .018, k++ % 2 ? 2300 : 2900, { q: 6, wet: .25 }); } });
      Air.every(a, 1.4, 4, at => { let t = at; const n = 1 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++){ const d = .12 + Math.random() * .3; Air.puff(a, t, d, .008, 2600 + Math.random() * 900, { q: 1.6, to: 3400, rise: d * .4 }); t += d + .04; } });
      Air.every(a, 14, 30, at => { for (let i = 0; i < 3; i++) Air.note(a, at + i * .5 + Math.random() * .2, 240, .25, { vol: .008, wet: .8, rise: .004 }); });
    },
    doodle(a){           // a classroom after lunch: a pencil, a playground through the window
      for (const [hz, r] of [[1100, .43], [1700, .61]]) Air.wash(a, { hz, q: 2.2, vol: .006, sway: [r, .9], drift: [r * 1.7, hz * .25], wet: .7 });
      Air.every(a, .7, 2.6, at => { let t = at; const n = 2 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++){ const d = .06 + Math.random() * .14; Air.puff(a, t, d, .011, 3100 + Math.random() * 1100, { q: 1.4, rise: d * .3 }); t += d + .015; } });
      Air.every(a, 6, 15, at => { const f = 1700 + Math.random() * 500; for (let i = 0; i < 2; i++) Air.note(a, at + i * .16, f, .12, { path: [[0, f], [.1, f * .8]], vol: .004, wet: .6 }); });
      Air.every(a, 16, 34, at => Air.puff(a, at, .5, .012, 260, { q: 3, to: 190, rise: .1 }));      // a chair
    },
    scrapbook(a){        // a bedroom after school: a gel pen, sticky tape, somebody's stereo through the wall, and the modem
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 240, vol: .07, sway: [.05, .3] });
      Air.wash(a, { type: 'highpass', hz: 6200, vol: .0012, sway: null });
      Air.every(a, 1.6, 5, at => Air.VOICES.scribble(a, at, .5 + Math.random() * .4));
      Air.every(a, 7, 17, at => { const d = .28 + Math.random() * .3; Air.puff(a, at, d, .013, 1500, { q: 1.3, to: 4200, rise: d * .7 }); Air.puff(a, at + d + .1, .03, .02, 2900, { q: 2 }); });
      Air.every(a, 9, 20, at => { Air.puff(a, at, .34, .012, 2100, { q: .7, to: 900, rise: .13 }); Air.puff(a, at + .3, .09, .013, 620, { q: 1 }); });
      Air.every(a, 24, 50, at => Air.VOICES.ring(a, at, .16));
      Air.every(a, 38, 80, at => Air.VOICES.modem(a, at, 1));
      let k = 0; const step = 60 / 98 / 2;
      a.events.push({ lo: step, hi: step, tune: 1, next: a.c.currentTime + .2, fn: at => { const b = k % 8, root = [82.4, 65.4, 55, 61.7][Math.floor(k / 8) % 4]; if ([0, 3, 4].includes(b)) Air.note(a, at, 0, .16, { path: [[0, 104], [.09, 50]], vol: .06 }); if (b === 2 || b === 6) Air.puff(a, at, .08, .009, 1100, { q: 1.1, wet: .2 }); if (b !== 2 && b !== 6) Air.note(a, at, root * (b === 7 ? 1.5 : 1), .2, { type: 'triangle', vol: .03, lp: 240 }); k++; } });
    },
    editorial(a){        // the press downstairs, typewriters up here
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 150, vol: .14, sway: [.05, .2] });
      let k = 0; a.events.push({ lo: .46, hi: .46, tune: 1, next: a.c.currentTime + .2, fn: at => { Air.puff(a, at, k % 2 ? .07 : .12, k % 2 ? .012 : .024, k % 2 ? 820 : 240, { q: 1.2, wet: .3 }); k++; } });
      Air.every(a, 1.5, 4.5, at => { let t = at; const n = 4 + Math.floor(Math.random() * 12); for (let i = 0; i < n; i++){ Air.puff(a, t, .02, .014, 2300 + Math.random() * 700, { q: 3 }); t += .07 + Math.random() * .09; } if (Math.random() < .3) Air.note(a, t + .1, 2637, .7, { vol: .006, wet: .5, rise: .002 }); });
    },
    brutalist(a){        // a street: traffic, a spray can, a train over the bridge
      Air.wash(a, { kind: 'brown', type: 'lowpass', hz: 260, vol: .2, sway: [.09, .5] });
      Air.wash(a, { hz: 900, q: .5, vol: .008, sway: [.15, .6] });
      Air.every(a, 5, 12, at => { for (let i = 0; i < 5; i++) Air.puff(a, at + i * .11, .02, .013, 2600, { q: 7 }); Air.puff(a, at + .8, .5 + Math.random() * .7, .013, 5200, { type: 'highpass', rise: .04 }); });
      Air.every(a, 9, 22, at => Air.puff(a, at, 3.4, .05, 340, { q: 1.2, to: 220, rise: 1.4 }));
      Air.every(a, 18, 40, at => { for (let i = 0; i < 14; i++) Air.puff(a, at + i * .17 + (i % 2) * .05, .06, .02 * Math.sin(Math.PI * i / 13), 180, { kind: 'brown', type: 'lowpass', wet: .4 }); });
    }
  },
  // ── Moments the scenes call out ──
  VOICES: {
    whoosh(a, at, v){ Air.puff(a, at, .95, .06 * v, 260, { q: .7, to: 2400, rise: .38, wet: .3 }); },
    whale(a, at, v){ const f = 120 + Math.random() * 60, p = [[0, f], [.9, f * 1.9], [1.5, f * 1.6], [2.6, f * 2.5], [3.6, f * 1.2]]; Air.note(a, at, 0, 3.8, { path: p, vol: .026 * v, wet: 1, rise: .5, vib: [4.4, 5] }); Air.note(a, at, 0, 3.6, { path: p.map(([t, h]) => [t, h * 2.02]), type: 'triangle', vol: .006 * v, wet: 1, rise: .8 }); },
    howl(a, at, v){ const p = [[0, 310], [.35, 470], [.8, 640], [1.9, 620], [2.5, 560], [3.1, 380]]; Air.note(a, at, 0, 3.2, { path: p, vol: .04 * v, vib: [5.4, 9], wet: .9, rise: .18 }); Air.note(a, at + .02, 0, 3.1, { path: p.map(([t, h]) => [t, h * 2]), type: 'triangle', vol: .008 * v, vib: [5.4, 16], wet: .8, rise: .3 }); },
    owl(a, at, v){ for (const [t, f, d] of [[0, 392, .2], [.32, 375, .16], [.55, 370, .5]]) Air.note(a, at + t, 0, d, { path: [[0, f * .93], [.05, f], [d, f * .92]], vol: .02 * v, wet: .8, rise: .04 }); },
    thunder(a, at, v){ Air.puff(a, at, .14, .1 * v, 1700, { type: 'highpass', wet: .4 }); Air.puff(a, at + .05, 3.6, .55 * v, 170, { kind: 'brown', type: 'lowpass', to: 60, rise: .08, wet: .5 }); Air.puff(a, at + .7, 3, .3 * v, 110, { kind: 'brown', type: 'lowpass', to: 50, rise: .3, wet: .5 }); },
    cheer(a, at, v){ Air.puff(a, at, 2.7, .2 * v, 1500, { kind: 'clap', q: .35, wet: .22 }); Air.puff(a, at + .05, 1.9, .045 * v, 760, { q: 1.6, to: 980, rise: .35, wet: .4 }); },
    sleigh(a, at, v){ for (let i = 0; i < 12; i++){ const t = at + i * .19, e = v * Math.sin(Math.PI * (i + 1) / 13); for (const f of [4200, 5300, 6700]) Air.note(a, t + Math.random() * .012, f + Math.random() * 60, .09, { vol: .003 * e, wet: .4, rise: .002 }); } },
    bats(a, at, v){ for (let i = 0; i < 26; i++) Air.puff(a, at + i * .035 + Math.random() * .02, .03, .02 * v * Math.sin(Math.PI * (i + 1) / 27), 700 + Math.random() * 500, { q: 1.5 }); for (let i = 0; i < 7; i++){ const f = 5200 + Math.random() * 1500; Air.note(a, at + Math.random() * .8, f, .04, { path: [[0, f], [.03, f * .8]], vol: .003 * v }); } },
    splash(a, at, v){ for (let i = 0; i < 26; i++){ const t = at + Math.random() * .8, f = 240 + Math.random() * 800; Air.note(a, t, f, .1, { path: [[0, f], [.08, f * 1.8]], vol: .012 * v, wet: .4 }); } Air.puff(a, at, .9, .05 * v, 500, { q: .6, to: 1500, rise: .3 }); },
    ting(a, at, v){ for (const f of [1568, 2093, 3136]) Air.note(a, at, f, .5, { vol: .007 * v, wet: .5, rise: .002 }); },
    coin(a, at, v){ Air.note(a, at, 988, .08, { type: 'square', vol: .01 * v, lp: 4000 }); Air.note(a, at + .08, 1319, .3, { type: 'square', vol: .01 * v, lp: 4000 }); },
    boing(a, at, v){ Air.note(a, at, 0, .5, { path: [[0, 170], [.08, 420], [.2, 250], [.32, 360], [.5, 280]], type: 'triangle', vol: .03 * v }); },
    boom(a, at, v){ Air.note(a, at, 0, .7, { path: [[0, 120], [.5, 34]], vol: .16 * v }); Air.puff(a, at, 1.1, .1 * v, 900, { q: .4, to: 160, wet: .5 }); },
    car(a, at, v){ Air.puff(a, at, 2.8, .05 * v, 300, { q: .8, to: 190, rise: 1.1 }); Air.puff(a, at + .2, 2.4, .02 * v, 2100, { type: 'highpass', rise: 1 }); },
    whistle(a, at, v){ for (const [t, d] of [[0, .16], [.27, .62]]){ for (const f of [622, 784, 932]) Air.note(a, at + t, 0, d, { path: [[0, f * .94], [.05, f], [d, f * .985]], type: 'triangle', vol: .011 * v, wet: .5, rise: .03 }); Air.puff(a, at + t, d, .012 * v, 2600, { q: .8, rise: .03, wet: .3 }); } },
    clack(a, at, v){ Air.puff(a, at, .03, .05 * v, 1900, { q: 4 }); Air.puff(a, at + .05, .05, .04 * v, 700, { q: 2 }); },
    // glue, gel pens, telephones and the rest of the scrapbook
    paste(a, at, v){ Air.puff(a, at, .05, .32 * v, 460, { q: 1.1 }); Air.puff(a, at + .004, .03, .2 * v, 2700, { q: 1.4 }); Air.puff(a, at + .07, .11, .05 * v, 1700, { q: 1.2, to: 2600, rise: .05 }); },
    scribble(a, at, v){ let t = at; const n = 4 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++){ const d = .035 + Math.random() * .085; Air.puff(a, t, d, .05 * v * (.6 + Math.random() * .6), 3000 + Math.random() * 1500, { q: 1.7, to: 3000 + Math.random() * 1800, rise: d * .35 }); t += d + .008 + (Math.random() < .2 ? .09 : 0); } },
    roar(a, at, v){ Air.puff(a, at, 4.2, .24 * v, 1400, { kind: 'clap', q: .3, wet: .4 }); for (const [hz, to, q] of [[620, 900, 1.3], [1050, 1500, 1.6], [2100, 2700, 1.5]]) Air.puff(a, at + .03, 3.6, .05 * v, hz, { q, to, rise: .5, wet: .45 }); for (let i = 0; i < 9; i++){ const f = 880 + Math.random() * 700, d = .7 + Math.random() * .9; Air.note(a, at + .1 + Math.random() * 1.1, 0, d, { path: [[0, f * .8], [.16, f * 1.25], [d, f * 1.05]], type: 'triangle', vol: .0034 * v, vib: [6.4, 26], wet: 1, rise: .12 }); } },
    skip(a, at, v){ for (let i = 0; i < 8; i++){ const t = at + i * .094; for (const f of [659, 988]) Air.note(a, t, f, .06, { type: 'sawtooth', lp: 2600, vol: .011 * v, rise: .002 }); Air.puff(a, t + .062, .008, .05 * v, 3600, { q: 1 }); } for (const r of [1, 1.5]) Air.note(a, at + .78, 0, .8, { path: [[0, 659 * r], [.3, 400 * r], [.76, 60 * r]], type: 'sawtooth', lp: 1900, vol: .015 * v }); },
    ring(a, at, v){ for (const q of [0, .52]) for (let i = 0; i < 9; i++) Air.note(a, at + q + i * .042, i % 2 ? 1244 : 988, .05, { type: 'square', lp: 3400, vol: .017 * v, wet: .35, rise: .004 }); },
    squeal(a, at, v){ for (let i = 0; i < 5; i++){ const f = 760 + i * 95 + Math.random() * 130, d = .6 + Math.random() * .5; Air.note(a, at + i * .07 + Math.random() * .05, 0, d, { path: [[0, f], [.14, f * 1.75], [.34, f * 1.6], [d, f * 1.25]], type: 'triangle', vol: .0075 * v, vib: [7, 34], wet: .6, rise: .05 }); } Air.puff(a, at + .15, 1.8, .13 * v, 1700, { kind: 'clap', q: .4, wet: .2 }); },
    hangup(a, at, v){ Air.puff(a, at, .03, .09 * v, 1500, { q: 2 }); Air.puff(a, at + .05, .08, .1 * v, 420, { q: 1.4 }); Air.note(a, at + .03, 0, .12, { path: [[0, 210], [.1, 120]], type: 'triangle', vol: .05 * v }); for (let i = 0; i < 5; i++) for (const f of [480, 620]) Air.note(a, at + .5 + i * .5, f, .26, { vol: .013 * v, rise: .008 }); },
    tada(a, at, v){ [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => { const t = at + [0, .08, .16, .24, .4, .48][i], d = i === 5 ? .7 : .09; Air.note(a, t, f, d, { type: 'square', lp: 3800, vol: .011 * v, wet: .3, rise: .003 }); Air.note(a, t, f / 2, d, { type: 'triangle', vol: .013 * v, rise: .003 }); }); },
    shutter(a, at, v){ let t = at; for (let i = 0; i < 24; i++){ const e = Math.min(1, .35 + i * .05); Air.puff(a, t, .028, .09 * v * e, 1500 + (i % 3) * 420, { q: 3.2, wet: .25 }); Air.puff(a, t + .012, .03, .035 * v * e, 480, { q: 1.6 }); t += .075 - i * .0021; } Air.puff(a, t, .3, .13 * v, 300, { q: .7, to: 130, wet: .4 }); Air.note(a, t, 0, .3, { path: [[0, 120], [.24, 48]], vol: .055 * v }); for (let i = 0; i < 4; i++) Air.puff(a, t + .07 + i * .06, .03, .03 * v * (1 - i * .2), 2100, { q: 5, wet: .3 }); },
    jam(a, at, v){ Air.note(a, at, 0, .09, { path: [[0, 420], [.07, 250]], type: 'triangle', vol: .045 * v, rise: .002 }); Air.puff(a, at, .025, .05 * v, 1900, { q: 2.4 }); },
    unlock(a, at, v){ for (const [t, hz] of [[0, 2600], [.13, 1900], [.21, 3100]]) Air.puff(a, at + t, .022, .06 * v, hz, { q: 4 }); Air.note(a, at + .3, 0, .24, { path: [[0, 380], [.05, 980], [.22, 820]], type: 'triangle', vol: .02 * v }); [1319, 1661, 1976, 2637].forEach((f, i) => Air.note(a, at + .42 + i * .065, f, .8, { vol: .011 * v, wet: .7, rise: .003 })); },
    slam(a, at, v){ Air.puff(a, at, .12, .05 * v, 700, { q: .8, to: 300, rise: .09 }); Air.note(a, at + .11, 0, .34, { path: [[0, 150], [.28, 42]], vol: .075 * v, rise: .004 }); Air.puff(a, at + .11, .22, .16 * v, 360, { q: .6, to: 150, wet: .3 }); for (let i = 0; i < 3; i++) Air.puff(a, at + .2 + i * .055, .02, .04 * v * (1 - i * .25), 2700, { q: 6 }); },
    beep(a, at, v){ [1865, 2217, 1865].forEach((f, i) => Air.note(a, at + i * .1, f, .06, { type: 'square', lp: 4200, vol: .01 * v, rise: .002 })); },
    // somebody goes online: seven digits, a long tone, and two machines being rude to each other
    modem(a, at, v){ const L = [697, 770, 852, 941], H = [1209, 1336, 1477]; for (let i = 0; i < 7; i++){ const t = at + i * .1; Air.note(a, t, L[Math.floor(Math.random() * 4)], .07, { vol: .0042 * v }); Air.note(a, t, H[Math.floor(Math.random() * 3)], .07, { vol: .0042 * v }); } Air.note(a, at + 1.1, 2100, .6, { vol: .004 * v, lp: 3000 }); for (let i = 0; i < 16; i++) Air.note(a, at + 1.75 + i * .035, i % 2 ? 1180 : 980, .036, { type: 'triangle', vol: .005 * v, rise: .003 }); Air.puff(a, at + 2.35, .3, .016 * v, 1300, { q: 3, to: 2500 }); Air.puff(a, at + 2.62, 1.1, .013 * v, 1800, { q: .9, to: 2200, rise: .05 }); },
    // the shutter and its flash, a little motor, a pen, a good shake while the picture comes up
    sweep_scrapbook(a, at, v){
      Air.puff(a, at + .05, .025, .11 * v, 2700, { q: 2.2 }); Air.puff(a, at + .1, .03, .08 * v, 1500, { q: 2 }); Air.note(a, at + .06, 0, 1.1, { path: [[0, 2600], [1, 7800]], vol: .0016 * v, rise: .1 });
      Air.note(a, at + .16, 0, .42, { path: [[0, 120], [.07, 212], [.4, 200]], type: 'sawtooth', lp: 1300, vol: .022 * v, rise: .02 }); Air.puff(a, at + .16, .4, .03 * v, 2300, { q: 1.4, rise: .05 });
      for (let i = 0, t = at + .5; i < 9; i++){ const d = .03 + Math.random() * .035; Air.puff(a, t, d, .045 * v, 3100 + Math.random() * 1500, { q: 1.7, rise: d * .3 }); t += d + .012; }
      for (let i = 0; i < 8; i++) Air.puff(a, at + .94 + i * .077, .062, .11 * v * Math.sin(Math.PI * (i + 1) / 9), i % 2 ? 700 : 900, { q: .9, to: i % 2 ? 1100 : 600, rise: .02 });
      Air.puff(a, at + 1.5, .62, .045 * v, 420, { q: .7, to: 1900, rise: .4, wet: .2 });
    },
    sweep_classic(a, at, v){ Air.puff(a, at, .5, .05 * v, 700, { q: .6, to: 2400, rise: .3 }); Air.puff(a, at + .5, .6, .04 * v, 2200, { q: .6, to: 600, rise: .1 }); },
    sweep_deepsea(a, at, v){ Air.VOICES.splash(a, at, 1.2 * v); },
    sweep_space(a, at, v){ Air.note(a, at, 0, 1.1, { path: [[0, 60], [.45, 900], [1.1, 90]], type: 'sawtooth', lp: 900, vol: .035 * v, wet: .6, rise: .3 }); Air.puff(a, at, 1, .05 * v, 300, { q: .5, to: 5000, rise: .42 }); },
    sweep_winter(a, at, v){ Air.puff(a, at, 1.2, .08 * v, 420, { q: 1.6, to: 1300, rise: .4, wet: .4 }); Air.VOICES.sleigh(a, at, .5 * v); },
    sweep_disco(a, at, v){ for (let i = 0; i < 10; i++) Air.note(a, at + i * .04, 880 * Math.pow(1.12, i), .16, { type: 'triangle', vol: .008 * v, wet: .5 }); Air.puff(a, at, .8, .03 * v, 5200, { type: 'highpass', rise: .35 }); },
    sweep_spooky(a, at, v){ Air.VOICES.bats(a, at, 1.3 * v); Air.VOICES.whoosh(a, at, .6 * v); },
    sweep_candy(a, at, v){ [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => Air.note(a, at + i * .06, f, .5, { vol: .012 * v, wet: .6, rise: .003 })); Air.puff(a, at, 1, .07 * v, 260, { q: .7, to: 900, rise: .4, wet: .2 }); for (let i = 0; i < 9; i++){ const f = 150 + Math.random() * 220; Air.note(a, at + Math.random() * .8, 0, .16, { path: [[0, f], [.13, f * 2.1]], vol: .012 * v, wet: .3 }); } },
    sweep_noir(a, at, v){ Air.puff(a, at, .9, .04 * v, 500, { q: .6, to: 1700, rise: .4 }); for (let i = 0; i < 12; i++) Air.puff(a, at + i * .07, .012, .01 * v, 3000, { q: 3 }); },
    sweep_arcade(a, at, v){ for (let i = 0; i < 12; i++) Air.note(a, at + i * .055, 200 * Math.pow(1.19, i), .06, { type: 'square', lp: 3200, vol: .01 * v }); },
    sweep_terminal(a, at, v){ Air.note(a, at, 0, .35, { path: [[0, 9000], [.3, 300]], type: 'square', lp: 6000, vol: .008 * v }); Air.puff(a, at + .36, .3, .03 * v, 1200, { q: .5 }); Air.note(a, at + .42, 0, .4, { path: [[0, 200], [.35, 7000]], vol: .006 * v }); },
    sweep_blueprint(a, at, v){ Air.puff(a, at, .9, .035 * v, 1500, { q: .7, to: 3400, rise: .35 }); },
    sweep_doodle(a, at, v){ Air.puff(a, at, .55, .06 * v, 1700, { q: .6, to: 4600, rise: .28 }); Air.puff(a, at + .5, .16, .04 * v, 900, { q: .8 }); },
    sweep_editorial(a, at, v){ for (let i = 0; i < 6; i++) Air.puff(a, at + i * .1, .08, .03 * v * (1 - i * .1), 900 + i * 300, { q: .9 }); Air.VOICES.clack(a, at + .6, 1.4 * v); for (const q of [.95, 1.07, 1.19]){ Air.puff(a, at + q - .05, .05, .02 * v, 3400, { q: 2, to: 6200 }); Air.puff(a, at + q, .022, .034 * v, 5200, { q: 5 }); } Air.puff(a, at + 1.24, .4, .022 * v, 2300, { q: .5, to: 700 }); },
    sweep_brutalist(a, at, v){ Air.puff(a, at, .5, .07 * v, 2600, { q: .5, to: 900, rise: .06 }); Air.puff(a, at + .4, .1, .08 * v, 300, { q: 1 }); }
  }
};
/* ▲ AIR */

/* ════════════════ START ════════════════════════════════════════════════ */
(function(){
  // 🧪 Test players (host lobby): preview the game at crowd scale
  document.querySelectorAll('#hlobby-test button').forEach(b => {
    b.onclick = () => Host.addBots(Number(b.dataset.bots));
  });

  const onFontChange = () => { loadFonts([$('font-display').value, $('font-body').value]); saveLook(); };
  $('font-display').onchange = onFontChange;
  $('font-body').onchange = onFontChange;

  // A random palette, pairing and theme (always another theme than the
  // current one, so every press visibly changes the look)
  $('btn-random').onclick = () => {
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    pal.forEach((c, i) => { $('hex-' + i).value = c; $('col-' + i).value = c; });
    $('font-display').value = DISPLAY_FONTS[Math.floor(Math.random() * DISPLAY_FONTS.length)][0];
    $('font-body').value = BODY_FONTS[Math.floor(Math.random() * BODY_FONTS.length)][0];
    const others = THEMES.filter(t => t !== $('theme-sel').value);
    $('theme-sel').value = others[Math.floor(Math.random() * others.length)];
    onFontChange();
    refreshLook(); // reads colors, fonts and the theme dropdown
    SFX.play('start');
  };
  Looks.start();
  Builder.start();

  // Setup: quiz parsing (live, debounced). The main button doubles as a
  // guide: with an empty quiz box it reads "Add questions" and jumps the
  // host to the box instead of failing a create.
  const syncCreateBtn = () => {
    const empty = !$('quiz-input').value.trim();
    $('btn-create').textContent = empty ? 'Add questions' : 'Create room →';
    $('btn-create').dataset.empty = empty ? '1' : '';
  };
  let t;
  $('quiz-input').addEventListener('input', () => {
    syncCreateBtn();
    syncGutter(); // numbers keep up with typing; the parse stays debounced
    clearTimeout(t); t = setTimeout(() => { renderParseStatus(parseQuiz($('quiz-input').value)); Builder.reread(); Draft.store(); }, 400);
  });
  // …and whatever was typed in the last 400ms still makes it on the way out
  addEventListener('pagehide', () => Draft.store());
  $('quiz-input').addEventListener('scroll', syncGutter);
  for (const ev of ['click', 'keyup']) $('quiz-input').addEventListener(ev, () => Builder.follow());
  $('parse-errors').onclick = e => { const b = e.target.closest('[data-line]'); if (b) Builder.toLine(null, Number(b.dataset.line)); };
  // Paste or drop a screenshot straight into the quiz box. Text pastes are
  // untouched — we only step in when the clipboard actually holds an image.
  const ta = $('quiz-input');
  ta.addEventListener('paste', e => {
    const item = [...((e.clipboardData && e.clipboardData.items) || [])].find(i => i.type.startsWith('image/'));
    if (!item) return;
    const file = item.getAsFile();
    if (!file) return;
    e.preventDefault();
    Shots.attach(file, ta);
  });
  ta.addEventListener('dragover', e => {
    if ([...e.dataTransfer.types].includes('Files')){ e.preventDefault(); ta.classList.add('dropping'); }
  });
  ['dragleave','drop'].forEach(ev => ta.addEventListener(ev, () => ta.classList.remove('dropping')));
  ta.addEventListener('drop', e => {
    const files = [...(e.dataTransfer.files || [])].filter(f => /^image\//.test(f.type));
    if (!files.length) return;
    e.preventDefault();
    files.forEach(f => Shots.attach(f, ta));
  });
  $('btn-download').onclick = () => Draft.download();
  $('nudge-save').onclick = () => Draft.download();
  $('nudge-x').onclick = () => Draft.unnudge();
  $('btn-open').onclick = () => $('file-open').click();
  $('file-open').onchange = async e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';                        // so the same file can be opened twice
    if (f && await Draft.okToReplace('opening another file')) Draft.open(f);
  };
  $('btn-new').onclick = async () => {
    if (!(await Draft.okToReplace('starting a new one'))) return;
    Shots.prune('');
    Draft.unnudge(true);   // a new quiz earns its own reminder
    Draft.replace('');
    showToast('A new quiz.');
  };
  // Pictures load from IndexedDB a beat after the text, so let the stage
  // and the checks look again once they're in.
  Shots.load().then(() => {
    if (!ta.value.trim()) return;
    renderParseStatus(parseQuiz(ta.value));
    Builder.seed(); Builder.render();
  });
  $('tab-build').onclick = () => Builder.setMode('build');
  $('tab-write').onclick = () => Builder.setMode('write');
  $('q-timer').addEventListener('input', e => {
    Builder.dur = Math.max(1, Math.min(300, +e.target.value || 20));
    // a question that matched the old default now simply follows the new one
    Builder.qs.forEach(q => { if (q.duration === Builder.dur) q.duration = undefined; });
    Builder.sync();
  });
  $('q-read').addEventListener('input', e => {
    Builder.prev = Math.max(0, Math.min(30, +e.target.value || 0));
    Builder.qs.forEach(q => { if (q.preview === Builder.prev) q.preview = undefined; });
    Builder.sync();
  });
  // − / + beside each: step, clamp to the field's range, and show the result
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
    const inp = $(b.dataset.step);
    const v = Math.max(+inp.min, Math.min(+inp.max, (+inp.value || 0) + Number(b.dataset.d)));
    inp.value = v;
    inp.dispatchEvent(new Event('input'));
  }));
  // Bring back the quiz from last time — closing the tab shouldn't cost it
  const draft = Draft.restore();
  let restored = false;
  if (draft.trim()){ ta.value = draft; restored = true; }
  // New hosts get the stage; anyone who switches keeps their choice.
  let mode = 'build';
  try { mode = localStorage.getItem('qd-mode') || 'build'; } catch(e){}
  Builder.setMode(mode, false);
  // Width changes re-wrap the text, which changes how tall each line is
  addEventListener('resize', syncGutter);
  $('btn-sample-b').onclick = () => $('btn-sample').onclick();
  $('btn-sample').onclick = async () => {
    if (!(await Draft.okToReplace('loading the example'))) return;
    Draft.replace(Shots.adopt(SAMPLE_QUIZ));
    Draft.markSaved();   // nothing of yours in it yet
    Builder.go(0);
  };
  syncCreateBtn();
  syncGutter();
  Draft.mark();
  // Say so the first time the host opens the editor, not on the landing page
  Host.open = () => {
    show('s-setup');
    if (restored){ restored = false; showToast('Your quiz is back where you left it. Download keeps a copy of your own.'); }
  };

  // Setup: colors (picker <-> hex, live theme)
  const refreshLook = () => { applyLook(readColorInputs(), $('theme-sel').value); saveLook(); fitNote(); Looks.mark(); Builder.fit(); };
  $('theme-sel').onchange = () => {
    // a theme comes with its fonts; the pickers can still change them after
    const t = $('theme-sel').value, [fd, fb] = themeFonts(t);
    $('font-display').value = fd; $('font-body').value = fb;
    loadFonts([fd, fb]);
    THEME_COLORS[t].forEach((c, i) => { $('hex-' + i).value = c; $('col-' + i).value = c; });
    refreshLook(); SFX.play('blip');
  };
  for (let i = 0; i < 4; i++){
    const pick = $('col-' + i), hex = $('hex-' + i);
    pick.addEventListener('input', () => { hex.value = pick.value.toUpperCase(); refreshLook(); });
    hex.addEventListener('input', () => {
      let v = hex.value.trim(); if (v && v[0] !== '#') v = '#' + v;
      if (/^#[0-9a-fA-F]{6}$/.test(v)){ pick.value = v; refreshLook(); }
    });
  }
  $('btn-derive').onclick = () => {
    const base = $('hex-1').value;
    const c3 = rotateHue(base, 140), c4 = rotateHue(base, 220);
    $('hex-2').value = c3.toUpperCase(); $('col-2').value = c3;
    $('hex-3').value = c4.toUpperCase(); $('col-3').value = c4;
    refreshLook();
  };
  $('btn-resetcols').onclick = () => {
    THEME_COLORS[$('theme-sel').value].forEach((c,i) => { $('hex-' + i).value = c; $('col-' + i).value = c; });
    refreshLook();
  };

  fitNote(); Looks.mark();

  $('btn-create').onclick = async () => {
    if ($('btn-create').dataset.empty){
      if (Builder.writing) $('quiz-input').focus(); else Builder.go(0, true);
      SFX.play('blip');
      return;
    }
    // Once per visit, and only for a quiz that's ready to play: the moment
    // a host is done building is the moment to make sure they keep it.
    if (!Draft.asked && Draft.dirty() && !parseQuiz(Draft.text()).errors.length){
      Draft.asked = true;
      const k = await askBox('Keep a copy of this quiz?',
        'QuizDash doesn\'t store quizzes online. This browser remembers your draft, but that\'s the only copy. Download it to keep it safe, share it, or run it from another computer.',
        [{ key: 'skip', label: 'Not now' }, { key: 'save', label: 'Download and continue', primary: true }]);
      if (k === null) return;
      if (k === 'save') Draft.download();
    }
    Host.testRun = false;
    Host.createRoom();
  };
  // Same room, same flow — plus 10 pretend players, so a host can see every
  // screen (and learn where Next lives) before a real crowd is watching
  $('btn-test').onclick = async () => {
    if ($('btn-create').dataset.empty) return $('btn-create').onclick();
    Host.testRun = true;
    if (await Host.createRoom()){
      await Host.addBots(10);
      showToast('Test run: 10 pretend players joined. Press Start (or →) and they\'ll answer every question.', 7000);
    } else Host.testRun = false;
  };
  $('btn-start').onclick = () => Host.startGame();
  // Presenter keys: → / Space / PageDown press whichever button moves the
  // game on. Clickers send exactly these. Typing and focused buttons keep
  // their normal behaviour.
  document.addEventListener('keydown', e => {
    if (!['ArrowRight', ' ', 'PageDown'].includes(e.key) || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName) || t.isContentEditable)) return;
    if (document.querySelector('.aimback')) return;
    const scr = document.querySelector('.screen.active');
    const visible = id => { const b = $(id); return b && b.offsetParent !== null && !b.disabled ? b : null; };
    const btn = scr && ({
      's-hlobby': () => visible('btn-start'),
      's-hquestion': () => visible('btn-hq-next') || visible('btn-hq-skip'),
      's-hboard': () => visible('btn-hb-next')
    }[scr.id] || (() => null))();
    if (!btn) return;
    e.preventDefault();
    btn.click();
  });
})();
Pack.here.add('big.js');
