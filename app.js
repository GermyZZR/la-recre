/*! QR Code Generator for JavaScript — Copyright (c) 2009 Kazuhiko Arase — MIT license */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});
;
/*!
 * matter-js 0.19.0 by @liabru
 * http://brm.io/matter-js/
 * License MIT
 */
!function(e,t){"object"==typeof exports&&"object"==typeof module?module.exports=t():"function"==typeof define&&define.amd?define("Matter",[],t):"object"==typeof exports?exports.Matter=t():e.Matter=t()}(this,(function(){return function(e){var t={};function n(i){if(t[i])return t[i].exports;var o=t[i]={i:i,l:!1,exports:{}};return e[i].call(o.exports,o,o.exports,n),o.l=!0,o.exports}return n.m=e,n.c=t,n.d=function(e,t,i){n.o(e,t)||Object.defineProperty(e,t,{enumerable:!0,get:i})},n.r=function(e){"undefined"!=typeof Symbol&&Symbol.toStringTag&&Object.defineProperty(e,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(e,"__esModule",{value:!0})},n.t=function(e,t){if(1&t&&(e=n(e)),8&t)return e;if(4&t&&"object"==typeof e&&e&&e.__esModule)return e;var i=Object.create(null);if(n.r(i),Object.defineProperty(i,"default",{enumerable:!0,value:e}),2&t&&"string"!=typeof e)for(var o in e)n.d(i,o,function(t){return e[t]}.bind(null,o));return i},n.n=function(e){var t=e&&e.__esModule?function(){return e.default}:function(){return e};return n.d(t,"a",t),t},n.o=function(e,t){return Object.prototype.hasOwnProperty.call(e,t)},n.p="",n(n.s=20)}([function(e,t){var n={};e.exports=n,function(){n._baseDelta=1e3/60,n._nextId=0,n._seed=0,n._nowStartTime=+new Date,n._warnedOnce={},n._decomp=null,n.extend=function(e,t){var i,o;"boolean"==typeof t?(i=2,o=t):(i=1,o=!0);for(var r=i;r<arguments.length;r++){var a=arguments[r];if(a)for(var s in a)o&&a[s]&&a[s].constructor===Object?e[s]&&e[s].constructor!==Object?e[s]=a[s]:(e[s]=e[s]||{},n.extend(e[s],o,a[s])):e[s]=a[s]}return e},n.clone=function(e,t){return n.extend({},t,e)},n.keys=function(e){if(Object.keys)return Object.keys(e);var t=[];for(var n in e)t.push(n);return t},n.values=function(e){var t=[];if(Object.keys){for(var n=Object.keys(e),i=0;i<n.length;i++)t.push(e[n[i]]);return t}for(var o in e)t.push(e[o]);return t},n.get=function(e,t,n,i){t=t.split(".").slice(n,i);for(var o=0;o<t.length;o+=1)e=e[t[o]];return e},n.set=function(e,t,i,o,r){var a=t.split(".").slice(o,r);return n.get(e,t,0,-1)[a[a.length-1]]=i,i},n.shuffle=function(e){for(var t=e.length-1;t>0;t--){var i=Math.floor(n.random()*(t+1)),o=e[t];e[t]=e[i],e[i]=o}return e},n.choose=function(e){return e[Math.floor(n.random()*e.length)]},n.isElement=function(e){return"undefined"!=typeof HTMLElement?e instanceof HTMLElement:!!(e&&e.nodeType&&e.nodeName)},n.isArray=function(e){return"[object Array]"===Object.prototype.toString.call(e)},n.isFunction=function(e){return"function"==typeof e},n.isPlainObject=function(e){return"object"==typeof e&&e.constructor===Object},n.isString=function(e){return"[object String]"===toString.call(e)},n.clamp=function(e,t,n){return e<t?t:e>n?n:e},n.sign=function(e){return e<0?-1:1},n.now=function(){if("undefined"!=typeof window&&window.performance){if(window.performance.now)return window.performance.now();if(window.performance.webkitNow)return window.performance.webkitNow()}return Date.now?Date.now():new Date-n._nowStartTime},n.random=function(t,n){return n=void 0!==n?n:1,(t=void 0!==t?t:0)+e()*(n-t)};var e=function(){return n._seed=(9301*n._seed+49297)%233280,n._seed/233280};n.colorToNumber=function(e){return 3==(e=e.replace("#","")).length&&(e=e.charAt(0)+e.charAt(0)+e.charAt(1)+e.charAt(1)+e.charAt(2)+e.charAt(2)),parseInt(e,16)},n.logLevel=1,n.log=function(){console&&n.logLevel>0&&n.logLevel<=3&&console.log.apply(console,["matter-js:"].concat(Array.prototype.slice.call(arguments)))},n.info=function(){console&&n.logLevel>0&&n.logLevel<=2&&console.info.apply(console,["matter-js:"].concat(Array.prototype.slice.call(arguments)))},n.warn=function(){console&&n.logLevel>0&&n.logLevel<=3&&console.warn.apply(console,["matter-js:"].concat(Array.prototype.slice.call(arguments)))},n.warnOnce=function(){var e=Array.prototype.slice.call(arguments).join(" ");n._warnedOnce[e]||(n.warn(e),n._warnedOnce[e]=!0)},n.deprecated=function(e,t,i){e[t]=n.chain((function(){n.warnOnce("🔅 deprecated 🔅",i)}),e[t])},n.nextId=function(){return n._nextId++},n.indexOf=function(e,t){if(e.indexOf)return e.indexOf(t);for(var n=0;n<e.length;n++)if(e[n]===t)return n;return-1},n.map=function(e,t){if(e.map)return e.map(t);for(var n=[],i=0;i<e.length;i+=1)n.push(t(e[i]));return n},n.topologicalSort=function(e){var t=[],i=[],o=[];for(var r in e)i[r]||o[r]||n._topologicalSort(r,i,o,e,t);return t},n._topologicalSort=function(e,t,i,o,r){var a=o[e]||[];i[e]=!0;for(var s=0;s<a.length;s+=1){var l=a[s];i[l]||(t[l]||n._topologicalSort(l,t,i,o,r))}i[e]=!1,t[e]=!0,r.push(e)},n.chain=function(){for(var e=[],t=0;t<arguments.length;t+=1){var n=arguments[t];n._chained?e.push.apply(e,n._chained):e.push(n)}var i=function(){for(var t,n=new Array(arguments.length),i=0,o=arguments.length;i<o;i++)n[i]=arguments[i];for(i=0;i<e.length;i+=1){var r=e[i].apply(t,n);void 0!==r&&(t=r)}return t};return i._chained=e,i},n.chainPathBefore=function(e,t,i){return n.set(e,t,n.chain(i,n.get(e,t)))},n.chainPathAfter=function(e,t,i){return n.set(e,t,n.chain(n.get(e,t),i))},n.setDecomp=function(e){n._decomp=e},n.getDecomp=function(){var e=n._decomp;try{e||"undefined"==typeof window||(e=window.decomp),e||"undefined"==typeof global||(e=global.decomp)}catch(t){e=null}return e}}()},function(e,t){var n={};e.exports=n,n.create=function(e){var t={min:{x:0,y:0},max:{x:0,y:0}};return e&&n.update(t,e),t},n.update=function(e,t,n){e.min.x=1/0,e.max.x=-1/0,e.min.y=1/0,e.max.y=-1/0;for(var i=0;i<t.length;i++){var o=t[i];o.x>e.max.x&&(e.max.x=o.x),o.x<e.min.x&&(e.min.x=o.x),o.y>e.max.y&&(e.max.y=o.y),o.y<e.min.y&&(e.min.y=o.y)}n&&(n.x>0?e.max.x+=n.x:e.min.x+=n.x,n.y>0?e.max.y+=n.y:e.min.y+=n.y)},n.contains=function(e,t){return t.x>=e.min.x&&t.x<=e.max.x&&t.y>=e.min.y&&t.y<=e.max.y},n.overlaps=function(e,t){return e.min.x<=t.max.x&&e.max.x>=t.min.x&&e.max.y>=t.min.y&&e.min.y<=t.max.y},n.translate=function(e,t){e.min.x+=t.x,e.max.x+=t.x,e.min.y+=t.y,e.max.y+=t.y},n.shift=function(e,t){var n=e.max.x-e.min.x,i=e.max.y-e.min.y;e.min.x=t.x,e.max.x=t.x+n,e.min.y=t.y,e.max.y=t.y+i}},function(e,t){var n={};e.exports=n,n.create=function(e,t){return{x:e||0,y:t||0}},n.clone=function(e){return{x:e.x,y:e.y}},n.magnitude=function(e){return Math.sqrt(e.x*e.x+e.y*e.y)},n.magnitudeSquared=function(e){return e.x*e.x+e.y*e.y},n.rotate=function(e,t,n){var i=Math.cos(t),o=Math.sin(t);n||(n={});var r=e.x*i-e.y*o;return n.y=e.x*o+e.y*i,n.x=r,n},n.rotateAbout=function(e,t,n,i){var o=Math.cos(t),r=Math.sin(t);i||(i={});var a=n.x+((e.x-n.x)*o-(e.y-n.y)*r);return i.y=n.y+((e.x-n.x)*r+(e.y-n.y)*o),i.x=a,i},n.normalise=function(e){var t=n.magnitude(e);return 0===t?{x:0,y:0}:{x:e.x/t,y:e.y/t}},n.dot=function(e,t){return e.x*t.x+e.y*t.y},n.cross=function(e,t){return e.x*t.y-e.y*t.x},n.cross3=function(e,t,n){return(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x)},n.add=function(e,t,n){return n||(n={}),n.x=e.x+t.x,n.y=e.y+t.y,n},n.sub=function(e,t,n){return n||(n={}),n.x=e.x-t.x,n.y=e.y-t.y,n},n.mult=function(e,t){return{x:e.x*t,y:e.y*t}},n.div=function(e,t){return{x:e.x/t,y:e.y/t}},n.perp=function(e,t){return{x:(t=!0===t?-1:1)*-e.y,y:t*e.x}},n.neg=function(e){return{x:-e.x,y:-e.y}},n.angle=function(e,t){return Math.atan2(t.y-e.y,t.x-e.x)},n._temp=[n.create(),n.create(),n.create(),n.create(),n.create(),n.create()]},function(e,t,n){var i={};e.exports=i;var o=n(2),r=n(0);i.create=function(e,t){for(var n=[],i=0;i<e.length;i++){var o=e[i],r={x:o.x,y:o.y,index:i,body:t,isInternal:!1};n.push(r)}return n},i.fromPath=function(e,t){var n=[];return e.replace(/L?\s*([-\d.e]+)[\s,]*([-\d.e]+)*/gi,(function(e,t,i){n.push({x:parseFloat(t),y:parseFloat(i)})})),i.create(n,t)},i.centre=function(e){for(var t,n,r,a=i.area(e,!0),s={x:0,y:0},l=0;l<e.length;l++)r=(l+1)%e.length,t=o.cross(e[l],e[r]),n=o.mult(o.add(e[l],e[r]),t),s=o.add(s,n);return o.div(s,6*a)},i.mean=function(e){for(var t={x:0,y:0},n=0;n<e.length;n++)t.x+=e[n].x,t.y+=e[n].y;return o.div(t,e.length)},i.area=function(e,t){for(var n=0,i=e.length-1,o=0;o<e.length;o++)n+=(e[i].x-e[o].x)*(e[i].y+e[o].y),i=o;return t?n/2:Math.abs(n)/2},i.inertia=function(e,t){for(var n,i,r=0,a=0,s=e,l=0;l<s.length;l++)i=(l+1)%s.length,r+=(n=Math.abs(o.cross(s[i],s[l])))*(o.dot(s[i],s[i])+o.dot(s[i],s[l])+o.dot(s[l],s[l])),a+=n;return t/6*(r/a)},i.translate=function(e,t,n){n=void 0!==n?n:1;var i,o=e.length,r=t.x*n,a=t.y*n;for(i=0;i<o;i++)e[i].x+=r,e[i].y+=a;return e},i.rotate=function(e,t,n){if(0!==t){var i,o,r,a,s=Math.cos(t),l=Math.sin(t),c=n.x,u=n.y,d=e.length;for(a=0;a<d;a++)o=(i=e[a]).x-c,r=i.y-u,i.x=c+(o*s-r*l),i.y=u+(o*l+r*s);return e}},i.contains=function(e,t){for(var n,i=t.x,o=t.y,r=e.length,a=e[r-1],s=0;s<r;s++){if(n=e[s],(i-a.x)*(n.y-a.y)+(o-a.y)*(a.x-n.x)>0)return!1;a=n}return!0},i.scale=function(e,t,n,r){if(1===t&&1===n)return e;var a,s;r=r||i.centre(e);for(var l=0;l<e.length;l++)a=e[l],s=o.sub(a,r),e[l].x=r.x+s.x*t,e[l].y=r.y+s.y*n;return e},i.chamfer=function(e,t,n,i,a){t="number"==typeof t?[t]:t||[8],n=void 0!==n?n:-1,i=i||2,a=a||14;for(var s=[],l=0;l<e.length;l++){var c=e[l-1>=0?l-1:e.length-1],u=e[l],d=e[(l+1)%e.length],p=t[l<t.length?l:t.length-1];if(0!==p){var f=o.normalise({x:u.y-c.y,y:c.x-u.x}),v=o.normalise({x:d.y-u.y,y:u.x-d.x}),y=Math.sqrt(2*Math.pow(p,2)),m=o.mult(r.clone(f),p),g=o.normalise(o.mult(o.add(f,v),.5)),x=o.sub(u,o.mult(g,y)),h=n;-1===n&&(h=1.75*Math.pow(p,.32)),(h=r.clamp(h,i,a))%2==1&&(h+=1);for(var b=Math.acos(o.dot(f,v))/h,S=0;S<h;S++)s.push(o.add(o.rotate(m,b*S),x))}else s.push(u)}return s},i.clockwiseSort=function(e){var t=i.mean(e);return e.sort((function(e,n){return o.angle(t,e)-o.angle(t,n)})),e},i.isConvex=function(e){var t,n,i,o,r=0,a=e.length;if(a<3)return null;for(t=0;t<a;t++)if(i=(t+2)%a,o=(e[n=(t+1)%a].x-e[t].x)*(e[i].y-e[n].y),(o-=(e[n].y-e[t].y)*(e[i].x-e[n].x))<0?r|=1:o>0&&(r|=2),3===r)return!1;return 0!==r||null},i.hull=function(e){var t,n,i=[],r=[];for((e=e.slice(0)).sort((function(e,t){var n=e.x-t.x;return 0!==n?n:e.y-t.y})),n=0;n<e.length;n+=1){for(t=e[n];r.length>=2&&o.cross3(r[r.length-2],r[r.length-1],t)<=0;)r.pop();r.push(t)}for(n=e.length-1;n>=0;n-=1){for(t=e[n];i.length>=2&&o.cross3(i[i.length-2],i[i.length-1],t)<=0;)i.pop();i.push(t)}return i.pop(),r.pop(),i.concat(r)}},function(e,t,n){var i={};e.exports=i;var o=n(3),r=n(2),a=n(7),s=n(0),l=n(1),c=n(11);!function(){i._timeCorrection=!0,i._inertiaScale=4,i._nextCollidingGroupId=1,i._nextNonCollidingGroupId=-1,i._nextCategory=1,i._baseDelta=1e3/60,i.create=function(t){var n={id:s.nextId(),type:"body",label:"Body",parts:[],plugin:{},angle:0,vertices:o.fromPath("L 0 0 L 40 0 L 40 40 L 0 40"),position:{x:0,y:0},force:{x:0,y:0},torque:0,positionImpulse:{x:0,y:0},constraintImpulse:{x:0,y:0,angle:0},totalContacts:0,speed:0,angularSpeed:0,velocity:{x:0,y:0},angularVelocity:0,isSensor:!1,isStatic:!1,isSleeping:!1,motion:0,sleepThreshold:60,density:.001,restitution:0,friction:.1,frictionStatic:.5,frictionAir:.01,collisionFilter:{category:1,mask:4294967295,group:0},slop:.05,timeScale:1,render:{visible:!0,opacity:1,strokeStyle:null,fillStyle:null,lineWidth:null,sprite:{xScale:1,yScale:1,xOffset:0,yOffset:0}},events:null,bounds:null,chamfer:null,circleRadius:0,positionPrev:null,anglePrev:0,parent:null,axes:null,area:0,mass:0,inertia:0,deltaTime:1e3/60,_original:null},i=s.extend(n,t);return e(i,t),i},i.nextGroup=function(e){return e?i._nextNonCollidingGroupId--:i._nextCollidingGroupId++},i.nextCategory=function(){return i._nextCategory=i._nextCategory<<1,i._nextCategory};var e=function(e,t){t=t||{},i.set(e,{bounds:e.bounds||l.create(e.vertices),positionPrev:e.positionPrev||r.clone(e.position),anglePrev:e.anglePrev||e.angle,vertices:e.vertices,parts:e.parts||[e],isStatic:e.isStatic,isSleeping:e.isSleeping,parent:e.parent||e}),o.rotate(e.vertices,e.angle,e.position),c.rotate(e.axes,e.angle),l.update(e.bounds,e.vertices,e.velocity),i.set(e,{axes:t.axes||e.axes,area:t.area||e.area,mass:t.mass||e.mass,inertia:t.inertia||e.inertia});var n=e.isStatic?"#14151f":s.choose(["#f19648","#f5d259","#f55a3c","#063e7b","#ececd1"]),a=e.isStatic?"#555":"#ccc",u=e.isStatic&&null===e.render.fillStyle?1:0;e.render.fillStyle=e.render.fillStyle||n,e.render.strokeStyle=e.render.strokeStyle||a,e.render.lineWidth=e.render.lineWidth||u,e.render.sprite.xOffset+=-(e.bounds.min.x-e.position.x)/(e.bounds.max.x-e.bounds.min.x),e.render.sprite.yOffset+=-(e.bounds.min.y-e.position.y)/(e.bounds.max.y-e.bounds.min.y)};i.set=function(e,t,n){var o;for(o in"string"==typeof t&&(o=t,(t={})[o]=n),t)if(Object.prototype.hasOwnProperty.call(t,o))switch(n=t[o],o){case"isStatic":i.setStatic(e,n);break;case"isSleeping":a.set(e,n);break;case"mass":i.setMass(e,n);break;case"density":i.setDensity(e,n);break;case"inertia":i.setInertia(e,n);break;case"vertices":i.setVertices(e,n);break;case"position":i.setPosition(e,n);break;case"angle":i.setAngle(e,n);break;case"velocity":i.setVelocity(e,n);break;case"angularVelocity":i.setAngularVelocity(e,n);break;case"speed":i.setSpeed(e,n);break;case"angularSpeed":i.setAngularSpeed(e,n);break;case"parts":i.setParts(e,n);break;case"centre":i.setCentre(e,n);break;default:e[o]=n}},i.setStatic=function(e,t){for(var n=0;n<e.parts.length;n++){var i=e.parts[n];i.isStatic=t,t?(i._original={restitution:i.restitution,friction:i.friction,mass:i.mass,inertia:i.inertia,density:i.density,inverseMass:i.inverseMass,inverseInertia:i.inverseInertia},i.restitution=0,i.friction=1,i.mass=i.inertia=i.density=1/0,i.inverseMass=i.inverseInertia=0,i.positionPrev.x=i.position.x,i.positionPrev.y=i.position.y,i.anglePrev=i.angle,i.angularVelocity=0,i.speed=0,i.angularSpeed=0,i.motion=0):i._original&&(i.restitution=i._original.restitution,i.friction=i._original.friction,i.mass=i._original.mass,i.inertia=i._original.inertia,i.density=i._original.density,i.inverseMass=i._original.inverseMass,i.inverseInertia=i._original.inverseInertia,i._original=null)}},i.setMass=function(e,t){var n=e.inertia/(e.mass/6);e.inertia=n*(t/6),e.inverseInertia=1/e.inertia,e.mass=t,e.inverseMass=1/e.mass,e.density=e.mass/e.area},i.setDensity=function(e,t){i.setMass(e,t*e.area),e.density=t},i.setInertia=function(e,t){e.inertia=t,e.inverseInertia=1/e.inertia},i.setVertices=function(e,t){t[0].body===e?e.vertices=t:e.vertices=o.create(t,e),e.axes=c.fromVertices(e.vertices),e.area=o.area(e.vertices),i.setMass(e,e.density*e.area);var n=o.centre(e.vertices);o.translate(e.vertices,n,-1),i.setInertia(e,i._inertiaScale*o.inertia(e.vertices,e.mass)),o.translate(e.vertices,e.position),l.update(e.bounds,e.vertices,e.velocity)},i.setParts=function(e,t,n){var r;for(t=t.slice(0),e.parts.length=0,e.parts.push(e),e.parent=e,r=0;r<t.length;r++){var a=t[r];a!==e&&(a.parent=e,e.parts.push(a))}if(1!==e.parts.length){if(n=void 0===n||n){var s=[];for(r=0;r<t.length;r++)s=s.concat(t[r].vertices);o.clockwiseSort(s);var l=o.hull(s),c=o.centre(l);i.setVertices(e,l),o.translate(e.vertices,c)}var u=i._totalProperties(e);e.area=u.area,e.parent=e,e.position.x=u.centre.x,e.position.y=u.centre.y,e.positionPrev.x=u.centre.x,e.positionPrev.y=u.centre.y,i.setMass(e,u.mass),i.setInertia(e,u.inertia),i.setPosition(e,u.centre)}},i.setCentre=function(e,t,n){n?(e.positionPrev.x+=t.x,e.positionPrev.y+=t.y,e.position.x+=t.x,e.position.y+=t.y):(e.positionPrev.x=t.x-(e.position.x-e.positionPrev.x),e.positionPrev.y=t.y-(e.position.y-e.positionPrev.y),e.position.x=t.x,e.position.y=t.y)},i.setPosition=function(e,t,n){var i=r.sub(t,e.position);n?(e.positionPrev.x=e.position.x,e.positionPrev.y=e.position.y,e.velocity.x=i.x,e.velocity.y=i.y,e.speed=r.magnitude(i)):(e.positionPrev.x+=i.x,e.positionPrev.y+=i.y);for(var a=0;a<e.parts.length;a++){var s=e.parts[a];s.position.x+=i.x,s.position.y+=i.y,o.translate(s.vertices,i),l.update(s.bounds,s.vertices,e.velocity)}},i.setAngle=function(e,t,n){var i=t-e.angle;n?(e.anglePrev=e.angle,e.angularVelocity=i,e.angularSpeed=Math.abs(i)):e.anglePrev+=i;for(var a=0;a<e.parts.length;a++){var s=e.parts[a];s.angle+=i,o.rotate(s.vertices,i,e.position),c.rotate(s.axes,i),l.update(s.bounds,s.vertices,e.velocity),a>0&&r.rotateAbout(s.position,i,e.position,s.position)}},i.setVelocity=function(e,t){var n=e.deltaTime/i._baseDelta;e.positionPrev.x=e.position.x-t.x*n,e.positionPrev.y=e.position.y-t.y*n,e.velocity.x=(e.position.x-e.positionPrev.x)/n,e.velocity.y=(e.position.y-e.positionPrev.y)/n,e.speed=r.magnitude(e.velocity)},i.getVelocity=function(e){var t=i._baseDelta/e.deltaTime;return{x:(e.position.x-e.positionPrev.x)*t,y:(e.position.y-e.positionPrev.y)*t}},i.getSpeed=function(e){return r.magnitude(i.getVelocity(e))},i.setSpeed=function(e,t){i.setVelocity(e,r.mult(r.normalise(i.getVelocity(e)),t))},i.setAngularVelocity=function(e,t){var n=e.deltaTime/i._baseDelta;e.anglePrev=e.angle-t*n,e.angularVelocity=(e.angle-e.anglePrev)/n,e.angularSpeed=Math.abs(e.angularVelocity)},i.getAngularVelocity=function(e){return(e.angle-e.anglePrev)*i._baseDelta/e.deltaTime},i.getAngularSpeed=function(e){return Math.abs(i.getAngularVelocity(e))},i.setAngularSpeed=function(e,t){i.setAngularVelocity(e,s.sign(i.getAngularVelocity(e))*t)},i.translate=function(e,t,n){i.setPosition(e,r.add(e.position,t),n)},i.rotate=function(e,t,n,o){if(n){var r=Math.cos(t),a=Math.sin(t),s=e.position.x-n.x,l=e.position.y-n.y;i.setPosition(e,{x:n.x+(s*r-l*a),y:n.y+(s*a+l*r)},o),i.setAngle(e,e.angle+t,o)}else i.setAngle(e,e.angle+t,o)},i.scale=function(e,t,n,r){var a=0,s=0;r=r||e.position;for(var u=0;u<e.parts.length;u++){var d=e.parts[u];o.scale(d.vertices,t,n,r),d.axes=c.fromVertices(d.vertices),d.area=o.area(d.vertices),i.setMass(d,e.density*d.area),o.translate(d.vertices,{x:-d.position.x,y:-d.position.y}),i.setInertia(d,i._inertiaScale*o.inertia(d.vertices,d.mass)),o.translate(d.vertices,{x:d.position.x,y:d.position.y}),u>0&&(a+=d.area,s+=d.inertia),d.position.x=r.x+(d.position.x-r.x)*t,d.position.y=r.y+(d.position.y-r.y)*n,l.update(d.bounds,d.vertices,e.velocity)}e.parts.length>1&&(e.area=a,e.isStatic||(i.setMass(e,e.density*a),i.setInertia(e,s))),e.circleRadius&&(t===n?e.circleRadius*=t:e.circleRadius=null)},i.update=function(e,t){var n=(t=(void 0!==t?t:1e3/60)*e.timeScale)*t,a=i._timeCorrection?t/(e.deltaTime||t):1,u=1-e.frictionAir*(t/s._baseDelta),d=(e.position.x-e.positionPrev.x)*a,p=(e.position.y-e.positionPrev.y)*a;e.velocity.x=d*u+e.force.x/e.mass*n,e.velocity.y=p*u+e.force.y/e.mass*n,e.positionPrev.x=e.position.x,e.positionPrev.y=e.position.y,e.position.x+=e.velocity.x,e.position.y+=e.velocity.y,e.deltaTime=t,e.angularVelocity=(e.angle-e.anglePrev)*u*a+e.torque/e.inertia*n,e.anglePrev=e.angle,e.angle+=e.angularVelocity;for(var f=0;f<e.parts.length;f++){var v=e.parts[f];o.translate(v.vertices,e.velocity),f>0&&(v.position.x+=e.velocity.x,v.position.y+=e.velocity.y),0!==e.angularVelocity&&(o.rotate(v.vertices,e.angularVelocity,e.position),c.rotate(v.axes,e.angularVelocity),f>0&&r.rotateAbout(v.position,e.angularVelocity,e.position,v.position)),l.update(v.bounds,v.vertices,e.velocity)}},i.updateVelocities=function(e){var t=i._baseDelta/e.deltaTime,n=e.velocity;n.x=(e.position.x-e.positionPrev.x)*t,n.y=(e.position.y-e.positionPrev.y)*t,e.speed=Math.sqrt(n.x*n.x+n.y*n.y),e.angularVelocity=(e.angle-e.anglePrev)*t,e.angularSpeed=Math.abs(e.angularVelocity)},i.applyForce=function(e,t,n){var i=t.x-e.position.x,o=t.y-e.position.y;e.force.x+=n.x,e.force.y+=n.y,e.torque+=i*n.y-o*n.x},i._totalProperties=function(e){for(var t={mass:0,area:0,inertia:0,centre:{x:0,y:0}},n=1===e.parts.length?0:1;n<e.parts.length;n++){var i=e.parts[n],o=i.mass!==1/0?i.mass:1;t.mass+=o,t.area+=i.area,t.inertia+=i.inertia,t.centre=r.add(t.centre,r.mult(i.position,o))}return t.centre=r.div(t.centre,t.mass),t}}()},function(e,t,n){var i={};e.exports=i;var o=n(0);i.on=function(e,t,n){for(var i,o=t.split(" "),r=0;r<o.length;r++)i=o[r],e.events=e.events||{},e.events[i]=e.events[i]||[],e.events[i].push(n);return n},i.off=function(e,t,n){if(t){"function"==typeof t&&(n=t,t=o.keys(e.events).join(" "));for(var i=t.split(" "),r=0;r<i.length;r++){var a=e.events[i[r]],s=[];if(n&&a)for(var l=0;l<a.length;l++)a[l]!==n&&s.push(a[l]);e.events[i[r]]=s}}else e.events={}},i.trigger=function(e,t,n){var i,r,a,s,l=e.events;if(l&&o.keys(l).length>0){n||(n={}),i=t.split(" ");for(var c=0;c<i.length;c++)if(a=l[r=i[c]]){(s=o.clone(n,!1)).name=r,s.source=e;for(var u=0;u<a.length;u++)a[u].apply(e,[s])}}}},function(e,t,n){var i={};e.exports=i;var o=n(5),r=n(0),a=n(1),s=n(4);i.create=function(e){return r.extend({id:r.nextId(),type:"composite",parent:null,isModified:!1,bodies:[],constraints:[],composites:[],label:"Composite",plugin:{},cache:{allBodies:null,allConstraints:null,allComposites:null}},e)},i.setModified=function(e,t,n,o){if(e.isModified=t,t&&e.cache&&(e.cache.allBodies=null,e.cache.allConstraints=null,e.cache.allComposites=null),n&&e.parent&&i.setModified(e.parent,t,n,o),o)for(var r=0;r<e.composites.length;r++){var a=e.composites[r];i.setModified(a,t,n,o)}},i.add=function(e,t){var n=[].concat(t);o.trigger(e,"beforeAdd",{object:t});for(var a=0;a<n.length;a++){var s=n[a];switch(s.type){case"body":if(s.parent!==s){r.warn("Composite.add: skipped adding a compound body part (you must add its parent instead)");break}i.addBody(e,s);break;case"constraint":i.addConstraint(e,s);break;case"composite":i.addComposite(e,s);break;case"mouseConstraint":i.addConstraint(e,s.constraint)}}return o.trigger(e,"afterAdd",{object:t}),e},i.remove=function(e,t,n){var r=[].concat(t);o.trigger(e,"beforeRemove",{object:t});for(var a=0;a<r.length;a++){var s=r[a];switch(s.type){case"body":i.removeBody(e,s,n);break;case"constraint":i.removeConstraint(e,s,n);break;case"composite":i.removeComposite(e,s,n);break;case"mouseConstraint":i.removeConstraint(e,s.constraint)}}return o.trigger(e,"afterRemove",{object:t}),e},i.addComposite=function(e,t){return e.composites.push(t),t.parent=e,i.setModified(e,!0,!0,!1),e},i.removeComposite=function(e,t,n){var o=r.indexOf(e.composites,t);if(-1!==o&&i.removeCompositeAt(e,o),n)for(var a=0;a<e.composites.length;a++)i.removeComposite(e.composites[a],t,!0);return e},i.removeCompositeAt=function(e,t){return e.composites.splice(t,1),i.setModified(e,!0,!0,!1),e},i.addBody=function(e,t){return e.bodies.push(t),i.setModified(e,!0,!0,!1),e},i.removeBody=function(e,t,n){var o=r.indexOf(e.bodies,t);if(-1!==o&&i.removeBodyAt(e,o),n)for(var a=0;a<e.composites.length;a++)i.removeBody(e.composites[a],t,!0);return e},i.removeBodyAt=function(e,t){return e.bodies.splice(t,1),i.setModified(e,!0,!0,!1),e},i.addConstraint=function(e,t){return e.constraints.push(t),i.setModified(e,!0,!0,!1),e},i.removeConstraint=function(e,t,n){var o=r.indexOf(e.constraints,t);if(-1!==o&&i.removeConstraintAt(e,o),n)for(var a=0;a<e.composites.length;a++)i.removeConstraint(e.composites[a],t,!0);return e},i.removeConstraintAt=function(e,t){return e.constraints.splice(t,1),i.setModified(e,!0,!0,!1),e},i.clear=function(e,t,n){if(n)for(var o=0;o<e.composites.length;o++)i.clear(e.composites[o],t,!0);return t?e.bodies=e.bodies.filter((function(e){return e.isStatic})):e.bodies.length=0,e.constraints.length=0,e.composites.length=0,i.setModified(e,!0,!0,!1),e},i.allBodies=function(e){if(e.cache&&e.cache.allBodies)return e.cache.allBodies;for(var t=[].concat(e.bodies),n=0;n<e.composites.length;n++)t=t.concat(i.allBodies(e.composites[n]));return e.cache&&(e.cache.allBodies=t),t},i.allConstraints=function(e){if(e.cache&&e.cache.allConstraints)return e.cache.allConstraints;for(var t=[].concat(e.constraints),n=0;n<e.composites.length;n++)t=t.concat(i.allConstraints(e.composites[n]));return e.cache&&(e.cache.allConstraints=t),t},i.allComposites=function(e){if(e.cache&&e.cache.allComposites)return e.cache.allComposites;for(var t=[].concat(e.composites),n=0;n<e.composites.length;n++)t=t.concat(i.allComposites(e.composites[n]));return e.cache&&(e.cache.allComposites=t),t},i.get=function(e,t,n){var o,r;switch(n){case"body":o=i.allBodies(e);break;case"constraint":o=i.allConstraints(e);break;case"composite":o=i.allComposites(e).concat(e)}return o?0===(r=o.filter((function(e){return e.id.toString()===t.toString()}))).length?null:r[0]:null},i.move=function(e,t,n){return i.remove(e,t),i.add(n,t),e},i.rebase=function(e){for(var t=i.allBodies(e).concat(i.allConstraints(e)).concat(i.allComposites(e)),n=0;n<t.length;n++)t[n].id=r.nextId();return e},i.translate=function(e,t,n){for(var o=n?i.allBodies(e):e.bodies,r=0;r<o.length;r++)s.translate(o[r],t);return e},i.rotate=function(e,t,n,o){for(var r=Math.cos(t),a=Math.sin(t),l=o?i.allBodies(e):e.bodies,c=0;c<l.length;c++){var u=l[c],d=u.position.x-n.x,p=u.position.y-n.y;s.setPosition(u,{x:n.x+(d*r-p*a),y:n.y+(d*a+p*r)}),s.rotate(u,t)}return e},i.scale=function(e,t,n,o,r){for(var a=r?i.allBodies(e):e.bodies,l=0;l<a.length;l++){var c=a[l],u=c.position.x-o.x,d=c.position.y-o.y;s.setPosition(c,{x:o.x+u*t,y:o.y+d*n}),s.scale(c,t,n)}return e},i.bounds=function(e){for(var t=i.allBodies(e),n=[],o=0;o<t.length;o+=1){var r=t[o];n.push(r.bounds.min,r.bounds.max)}return a.create(n)}},function(e,t,n){var i={};e.exports=i;var o=n(4),r=n(5),a=n(0);i._motionWakeThreshold=.18,i._motionSleepThreshold=.08,i._minBias=.9,i.update=function(e,t){for(var n=t/a._baseDelta,r=i._motionSleepThreshold,s=0;s<e.length;s++){var l=e[s],c=o.getSpeed(l),u=o.getAngularSpeed(l),d=c*c+u*u;if(0===l.force.x&&0===l.force.y){var p=Math.min(l.motion,d),f=Math.max(l.motion,d);l.motion=i._minBias*p+(1-i._minBias)*f,l.sleepThreshold>0&&l.motion<r?(l.sleepCounter+=1,l.sleepCounter>=l.sleepThreshold/n&&i.set(l,!0)):l.sleepCounter>0&&(l.sleepCounter-=1)}else i.set(l,!1)}},i.afterCollisions=function(e){for(var t=i._motionSleepThreshold,n=0;n<e.length;n++){var o=e[n];if(o.isActive){var r=o.collision,a=r.bodyA.parent,s=r.bodyB.parent;if(!(a.isSleeping&&s.isSleeping||a.isStatic||s.isStatic)&&(a.isSleeping||s.isSleeping)){var l=a.isSleeping&&!a.isStatic?a:s,c=l===a?s:a;!l.isStatic&&c.motion>t&&i.set(l,!1)}}}},i.set=function(e,t){var n=e.isSleeping;t?(e.isSleeping=!0,e.sleepCounter=e.sleepThreshold,e.positionImpulse.x=0,e.positionImpulse.y=0,e.positionPrev.x=e.position.x,e.positionPrev.y=e.position.y,e.anglePrev=e.angle,e.speed=0,e.angularSpeed=0,e.motion=0,n||r.trigger(e,"sleepStart")):(e.isSleeping=!1,e.sleepCounter=0,n&&r.trigger(e,"sleepEnd"))}},function(e,t,n){var i={};e.exports=i;var o,r,a,s=n(3),l=n(9);o=[],r={overlap:0,axis:null},a={overlap:0,axis:null},i.create=function(e,t){return{pair:null,collided:!1,bodyA:e,bodyB:t,parentA:e.parent,parentB:t.parent,depth:0,normal:{x:0,y:0},tangent:{x:0,y:0},penetration:{x:0,y:0},supports:[]}},i.collides=function(e,t,n){if(i._overlapAxes(r,e.vertices,t.vertices,e.axes),r.overlap<=0)return null;if(i._overlapAxes(a,t.vertices,e.vertices,t.axes),a.overlap<=0)return null;var o,c,u=n&&n.table[l.id(e,t)];u?o=u.collision:((o=i.create(e,t)).collided=!0,o.bodyA=e.id<t.id?e:t,o.bodyB=e.id<t.id?t:e,o.parentA=o.bodyA.parent,o.parentB=o.bodyB.parent),e=o.bodyA,t=o.bodyB,c=r.overlap<a.overlap?r:a;var d=o.normal,p=o.supports,f=c.axis,v=f.x,y=f.y;v*(t.position.x-e.position.x)+y*(t.position.y-e.position.y)<0?(d.x=v,d.y=y):(d.x=-v,d.y=-y),o.tangent.x=-d.y,o.tangent.y=d.x,o.depth=c.overlap,o.penetration.x=d.x*o.depth,o.penetration.y=d.y*o.depth;var m=i._findSupports(e,t,d,1),g=0;if(s.contains(e.vertices,m[0])&&(p[g++]=m[0]),s.contains(e.vertices,m[1])&&(p[g++]=m[1]),g<2){var x=i._findSupports(t,e,d,-1);s.contains(t.vertices,x[0])&&(p[g++]=x[0]),g<2&&s.contains(t.vertices,x[1])&&(p[g++]=x[1])}return 0===g&&(p[g++]=m[0]),p.length=g,o},i._overlapAxes=function(e,t,n,i){var o,r,a,s,l,c,u=t.length,d=n.length,p=t[0].x,f=t[0].y,v=n[0].x,y=n[0].y,m=i.length,g=Number.MAX_VALUE,x=0;for(l=0;l<m;l++){var h=i[l],b=h.x,S=h.y,w=p*b+f*S,A=v*b+y*S,P=w,C=A;for(c=1;c<u;c+=1)(s=t[c].x*b+t[c].y*S)>P?P=s:s<w&&(w=s);for(c=1;c<d;c+=1)(s=n[c].x*b+n[c].y*S)>C?C=s:s<A&&(A=s);if((o=(r=P-A)<(a=C-w)?r:a)<g&&(g=o,x=l,o<=0))break}e.axis=i[x],e.overlap=g},i._projectToAxis=function(e,t,n){for(var i=t[0].x*n.x+t[0].y*n.y,o=i,r=1;r<t.length;r+=1){var a=t[r].x*n.x+t[r].y*n.y;a>o?o=a:a<i&&(i=a)}e.min=i,e.max=o},i._findSupports=function(e,t,n,i){var r,a,s,l,c,u=t.vertices,d=u.length,p=e.position.x,f=e.position.y,v=n.x*i,y=n.y*i,m=Number.MAX_VALUE;for(c=0;c<d;c+=1)(l=v*(p-(a=u[c]).x)+y*(f-a.y))<m&&(m=l,r=a);return m=v*(p-(s=u[(d+r.index-1)%d]).x)+y*(f-s.y),v*(p-(a=u[(r.index+1)%d]).x)+y*(f-a.y)<m?(o[0]=r,o[1]=a,o):(o[0]=r,o[1]=s,o)}},function(e,t,n){var i={};e.exports=i;var o=n(16);i.create=function(e,t){var n=e.bodyA,o=e.bodyB,r={id:i.id(n,o),bodyA:n,bodyB:o,collision:e,contacts:[],activeContacts:[],separation:0,isActive:!0,confirmedActive:!0,isSensor:n.isSensor||o.isSensor,timeCreated:t,timeUpdated:t,inverseMass:0,friction:0,frictionStatic:0,restitution:0,slop:0};return i.update(r,e,t),r},i.update=function(e,t,n){var i=e.contacts,r=t.supports,a=e.activeContacts,s=t.parentA,l=t.parentB,c=s.vertices.length;e.isActive=!0,e.timeUpdated=n,e.collision=t,e.separation=t.depth,e.inverseMass=s.inverseMass+l.inverseMass,e.friction=s.friction<l.friction?s.friction:l.friction,e.frictionStatic=s.frictionStatic>l.frictionStatic?s.frictionStatic:l.frictionStatic,e.restitution=s.restitution>l.restitution?s.restitution:l.restitution,e.slop=s.slop>l.slop?s.slop:l.slop,t.pair=e,a.length=0;for(var u=0;u<r.length;u++){var d=r[u],p=d.body===s?d.index:c+d.index,f=i[p];f?a.push(f):a.push(i[p]=o.create(d))}},i.setActive=function(e,t,n){t?(e.isActive=!0,e.timeUpdated=n):(e.isActive=!1,e.activeContacts.length=0)},i.id=function(e,t){return e.id<t.id?"A"+e.id+"B"+t.id:"A"+t.id+"B"+e.id}},function(e,t,n){var i={};e.exports=i;var o=n(3),r=n(2),a=n(7),s=n(1),l=n(11),c=n(0);i._warming=.4,i._torqueDampen=1,i._minLength=1e-6,i.create=function(e){var t=e;t.bodyA&&!t.pointA&&(t.pointA={x:0,y:0}),t.bodyB&&!t.pointB&&(t.pointB={x:0,y:0});var n=t.bodyA?r.add(t.bodyA.position,t.pointA):t.pointA,i=t.bodyB?r.add(t.bodyB.position,t.pointB):t.pointB,o=r.magnitude(r.sub(n,i));t.length=void 0!==t.length?t.length:o,t.id=t.id||c.nextId(),t.label=t.label||"Constraint",t.type="constraint",t.stiffness=t.stiffness||(t.length>0?1:.7),t.damping=t.damping||0,t.angularStiffness=t.angularStiffness||0,t.angleA=t.bodyA?t.bodyA.angle:t.angleA,t.angleB=t.bodyB?t.bodyB.angle:t.angleB,t.plugin={};var a={visible:!0,lineWidth:2,strokeStyle:"#ffffff",type:"line",anchors:!0};return 0===t.length&&t.stiffness>.1?(a.type="pin",a.anchors=!1):t.stiffness<.9&&(a.type="spring"),t.render=c.extend(a,t.render),t},i.preSolveAll=function(e){for(var t=0;t<e.length;t+=1){var n=e[t],i=n.constraintImpulse;n.isStatic||0===i.x&&0===i.y&&0===i.angle||(n.position.x+=i.x,n.position.y+=i.y,n.angle+=i.angle)}},i.solveAll=function(e,t){for(var n=c.clamp(t/c._baseDelta,0,1),o=0;o<e.length;o+=1){var r=e[o],a=!r.bodyA||r.bodyA&&r.bodyA.isStatic,s=!r.bodyB||r.bodyB&&r.bodyB.isStatic;(a||s)&&i.solve(e[o],n)}for(o=0;o<e.length;o+=1)a=!(r=e[o]).bodyA||r.bodyA&&r.bodyA.isStatic,s=!r.bodyB||r.bodyB&&r.bodyB.isStatic,a||s||i.solve(e[o],n)},i.solve=function(e,t){var n=e.bodyA,o=e.bodyB,a=e.pointA,s=e.pointB;if(n||o){n&&!n.isStatic&&(r.rotate(a,n.angle-e.angleA,a),e.angleA=n.angle),o&&!o.isStatic&&(r.rotate(s,o.angle-e.angleB,s),e.angleB=o.angle);var l=a,c=s;if(n&&(l=r.add(n.position,a)),o&&(c=r.add(o.position,s)),l&&c){var u=r.sub(l,c),d=r.magnitude(u);d<i._minLength&&(d=i._minLength);var p,f,v,y,m,g=(d-e.length)/d,x=e.stiffness>=1||0===e.length?e.stiffness*t:e.stiffness*t*t,h=e.damping*t,b=r.mult(u,g*x),S=(n?n.inverseMass:0)+(o?o.inverseMass:0),w=S+((n?n.inverseInertia:0)+(o?o.inverseInertia:0));if(h>0){var A=r.create();v=r.div(u,d),m=r.sub(o&&r.sub(o.position,o.positionPrev)||A,n&&r.sub(n.position,n.positionPrev)||A),y=r.dot(v,m)}n&&!n.isStatic&&(f=n.inverseMass/S,n.constraintImpulse.x-=b.x*f,n.constraintImpulse.y-=b.y*f,n.position.x-=b.x*f,n.position.y-=b.y*f,h>0&&(n.positionPrev.x-=h*v.x*y*f,n.positionPrev.y-=h*v.y*y*f),p=r.cross(a,b)/w*i._torqueDampen*n.inverseInertia*(1-e.angularStiffness),n.constraintImpulse.angle-=p,n.angle-=p),o&&!o.isStatic&&(f=o.inverseMass/S,o.constraintImpulse.x+=b.x*f,o.constraintImpulse.y+=b.y*f,o.position.x+=b.x*f,o.position.y+=b.y*f,h>0&&(o.positionPrev.x+=h*v.x*y*f,o.positionPrev.y+=h*v.y*y*f),p=r.cross(s,b)/w*i._torqueDampen*o.inverseInertia*(1-e.angularStiffness),o.constraintImpulse.angle+=p,o.angle+=p)}}},i.postSolveAll=function(e){for(var t=0;t<e.length;t++){var n=e[t],c=n.constraintImpulse;if(!(n.isStatic||0===c.x&&0===c.y&&0===c.angle)){a.set(n,!1);for(var u=0;u<n.parts.length;u++){var d=n.parts[u];o.translate(d.vertices,c),u>0&&(d.position.x+=c.x,d.position.y+=c.y),0!==c.angle&&(o.rotate(d.vertices,c.angle,n.position),l.rotate(d.axes,c.angle),u>0&&r.rotateAbout(d.position,c.angle,n.position,d.position)),s.update(d.bounds,d.vertices,n.velocity)}c.angle*=i._warming,c.x*=i._warming,c.y*=i._warming}}},i.pointAWorld=function(e){return{x:(e.bodyA?e.bodyA.position.x:0)+(e.pointA?e.pointA.x:0),y:(e.bodyA?e.bodyA.position.y:0)+(e.pointA?e.pointA.y:0)}},i.pointBWorld=function(e){return{x:(e.bodyB?e.bodyB.position.x:0)+(e.pointB?e.pointB.x:0),y:(e.bodyB?e.bodyB.position.y:0)+(e.pointB?e.pointB.y:0)}}},function(e,t,n){var i={};e.exports=i;var o=n(2),r=n(0);i.fromVertices=function(e){for(var t={},n=0;n<e.length;n++){var i=(n+1)%e.length,a=o.normalise({x:e[i].y-e[n].y,y:e[n].x-e[i].x}),s=0===a.y?1/0:a.x/a.y;t[s=s.toFixed(3).toString()]=a}return r.values(t)},i.rotate=function(e,t){if(0!==t)for(var n=Math.cos(t),i=Math.sin(t),o=0;o<e.length;o++){var r,a=e[o];r=a.x*n-a.y*i,a.y=a.x*i+a.y*n,a.x=r}}},function(e,t,n){var i={};e.exports=i;var o=n(3),r=n(0),a=n(4),s=n(1),l=n(2);i.rectangle=function(e,t,n,i,s){s=s||{};var l={label:"Rectangle Body",position:{x:e,y:t},vertices:o.fromPath("L 0 0 L "+n+" 0 L "+n+" "+i+" L 0 "+i)};if(s.chamfer){var c=s.chamfer;l.vertices=o.chamfer(l.vertices,c.radius,c.quality,c.qualityMin,c.qualityMax),delete s.chamfer}return a.create(r.extend({},l,s))},i.trapezoid=function(e,t,n,i,s,l){l=l||{};var c,u=n*(s*=.5),d=u+(1-2*s)*n,p=d+u;c=s<.5?"L 0 0 L "+u+" "+-i+" L "+d+" "+-i+" L "+p+" 0":"L 0 0 L "+d+" "+-i+" L "+p+" 0";var f={label:"Trapezoid Body",position:{x:e,y:t},vertices:o.fromPath(c)};if(l.chamfer){var v=l.chamfer;f.vertices=o.chamfer(f.vertices,v.radius,v.quality,v.qualityMin,v.qualityMax),delete l.chamfer}return a.create(r.extend({},f,l))},i.circle=function(e,t,n,o,a){o=o||{};var s={label:"Circle Body",circleRadius:n};a=a||25;var l=Math.ceil(Math.max(10,Math.min(a,n)));return l%2==1&&(l+=1),i.polygon(e,t,l,n,r.extend({},s,o))},i.polygon=function(e,t,n,s,l){if(l=l||{},n<3)return i.circle(e,t,s,l);for(var c=2*Math.PI/n,u="",d=.5*c,p=0;p<n;p+=1){var f=d+p*c,v=Math.cos(f)*s,y=Math.sin(f)*s;u+="L "+v.toFixed(3)+" "+y.toFixed(3)+" "}var m={label:"Polygon Body",position:{x:e,y:t},vertices:o.fromPath(u)};if(l.chamfer){var g=l.chamfer;m.vertices=o.chamfer(m.vertices,g.radius,g.quality,g.qualityMin,g.qualityMax),delete l.chamfer}return a.create(r.extend({},m,l))},i.fromVertices=function(e,t,n,i,c,u,d,p){var f,v,y,m,g,x,h,b,S,w,A=r.getDecomp();for(f=Boolean(A&&A.quickDecomp),i=i||{},y=[],c=void 0!==c&&c,u=void 0!==u?u:.01,d=void 0!==d?d:10,p=void 0!==p?p:.01,r.isArray(n[0])||(n=[n]),S=0;S<n.length;S+=1)if(g=n[S],!(m=o.isConvex(g))&&!f&&r.warnOnce("Bodies.fromVertices: Install the 'poly-decomp' library and use Common.setDecomp or provide 'decomp' as a global to decompose concave vertices."),m||!f)g=m?o.clockwiseSort(g):o.hull(g),y.push({position:{x:e,y:t},vertices:g});else{var P=g.map((function(e){return[e.x,e.y]}));A.makeCCW(P),!1!==u&&A.removeCollinearPoints(P,u),!1!==p&&A.removeDuplicatePoints&&A.removeDuplicatePoints(P,p);var C=A.quickDecomp(P);for(x=0;x<C.length;x++){var M=C[x].map((function(e){return{x:e[0],y:e[1]}}));d>0&&o.area(M)<d||y.push({position:o.centre(M),vertices:M})}}for(x=0;x<y.length;x++)y[x]=a.create(r.extend(y[x],i));if(c)for(x=0;x<y.length;x++){var B=y[x];for(h=x+1;h<y.length;h++){var _=y[h];if(s.overlaps(B.bounds,_.bounds)){var k=B.vertices,I=_.vertices;for(b=0;b<B.vertices.length;b++)for(w=0;w<_.vertices.length;w++){var T=l.magnitudeSquared(l.sub(k[(b+1)%k.length],I[w])),R=l.magnitudeSquared(l.sub(k[b],I[(w+1)%I.length]));T<5&&R<5&&(k[b].isInternal=!0,I[w].isInternal=!0)}}}}return y.length>1?(v=a.create(r.extend({parts:y.slice(0)},i)),a.setPosition(v,{x:e,y:t}),v):y[0]}},function(e,t,n){var i={};e.exports=i;var o=n(0),r=n(8);i.create=function(e){return o.extend({bodies:[],pairs:null},e)},i.setBodies=function(e,t){e.bodies=t.slice(0)},i.clear=function(e){e.bodies=[]},i.collisions=function(e){var t,n,o=[],a=e.pairs,s=e.bodies,l=s.length,c=i.canCollide,u=r.collides;for(s.sort(i._compareBoundsX),t=0;t<l;t++){var d=s[t],p=d.bounds,f=d.bounds.max.x,v=d.bounds.max.y,y=d.bounds.min.y,m=d.isStatic||d.isSleeping,g=d.parts.length,x=1===g;for(n=t+1;n<l;n++){var h=s[n];if((B=h.bounds).min.x>f)break;if(!(v<B.min.y||y>B.max.y)&&(!m||!h.isStatic&&!h.isSleeping)&&c(d.collisionFilter,h.collisionFilter)){var b=h.parts.length;if(x&&1===b)(C=u(d,h,a))&&o.push(C);else for(var S=b>1?1:0,w=g>1?1:0;w<g;w++)for(var A=d.parts[w],P=(p=A.bounds,S);P<b;P++){var C,M=h.parts[P],B=M.bounds;p.min.x>B.max.x||p.max.x<B.min.x||p.max.y<B.min.y||p.min.y>B.max.y||(C=u(A,M,a))&&o.push(C)}}}}return o},i.canCollide=function(e,t){return e.group===t.group&&0!==e.group?e.group>0:0!=(e.mask&t.category)&&0!=(t.mask&e.category)},i._compareBoundsX=function(e,t){return e.bounds.min.x-t.bounds.min.x}},function(e,t,n){var i={};e.exports=i;var o=n(0);i.create=function(e){var t={};return e||o.log("Mouse.create: element was undefined, defaulting to document.body","warn"),t.element=e||document.body,t.absolute={x:0,y:0},t.position={x:0,y:0},t.mousedownPosition={x:0,y:0},t.mouseupPosition={x:0,y:0},t.offset={x:0,y:0},t.scale={x:1,y:1},t.wheelDelta=0,t.button=-1,t.pixelRatio=parseInt(t.element.getAttribute("data-pixel-ratio"),10)||1,t.sourceEvents={mousemove:null,mousedown:null,mouseup:null,mousewheel:null},t.mousemove=function(e){var n=i._getRelativeMousePosition(e,t.element,t.pixelRatio);e.changedTouches&&(t.button=0,e.preventDefault()),t.absolute.x=n.x,t.absolute.y=n.y,t.position.x=t.absolute.x*t.scale.x+t.offset.x,t.position.y=t.absolute.y*t.scale.y+t.offset.y,t.sourceEvents.mousemove=e},t.mousedown=function(e){var n=i._getRelativeMousePosition(e,t.element,t.pixelRatio);e.changedTouches?(t.button=0,e.preventDefault()):t.button=e.button,t.absolute.x=n.x,t.absolute.y=n.y,t.position.x=t.absolute.x*t.scale.x+t.offset.x,t.position.y=t.absolute.y*t.scale.y+t.offset.y,t.mousedownPosition.x=t.position.x,t.mousedownPosition.y=t.position.y,t.sourceEvents.mousedown=e},t.mouseup=function(e){var n=i._getRelativeMousePosition(e,t.element,t.pixelRatio);e.changedTouches&&e.preventDefault(),t.button=-1,t.absolute.x=n.x,t.absolute.y=n.y,t.position.x=t.absolute.x*t.scale.x+t.offset.x,t.position.y=t.absolute.y*t.scale.y+t.offset.y,t.mouseupPosition.x=t.position.x,t.mouseupPosition.y=t.position.y,t.sourceEvents.mouseup=e},t.mousewheel=function(e){t.wheelDelta=Math.max(-1,Math.min(1,e.wheelDelta||-e.detail)),e.preventDefault()},i.setElement(t,t.element),t},i.setElement=function(e,t){e.element=t,t.addEventListener("mousemove",e.mousemove),t.addEventListener("mousedown",e.mousedown),t.addEventListener("mouseup",e.mouseup),t.addEventListener("mousewheel",e.mousewheel),t.addEventListener("DOMMouseScroll",e.mousewheel),t.addEventListener("touchmove",e.mousemove),t.addEventListener("touchstart",e.mousedown),t.addEventListener("touchend",e.mouseup)},i.clearSourceEvents=function(e){e.sourceEvents.mousemove=null,e.sourceEvents.mousedown=null,e.sourceEvents.mouseup=null,e.sourceEvents.mousewheel=null,e.wheelDelta=0},i.setOffset=function(e,t){e.offset.x=t.x,e.offset.y=t.y,e.position.x=e.absolute.x*e.scale.x+e.offset.x,e.position.y=e.absolute.y*e.scale.y+e.offset.y},i.setScale=function(e,t){e.scale.x=t.x,e.scale.y=t.y,e.position.x=e.absolute.x*e.scale.x+e.offset.x,e.position.y=e.absolute.y*e.scale.y+e.offset.y},i._getRelativeMousePosition=function(e,t,n){var i,o,r=t.getBoundingClientRect(),a=document.documentElement||document.body.parentNode||document.body,s=void 0!==window.pageXOffset?window.pageXOffset:a.scrollLeft,l=void 0!==window.pageYOffset?window.pageYOffset:a.scrollTop,c=e.changedTouches;return c?(i=c[0].pageX-r.left-s,o=c[0].pageY-r.top-l):(i=e.pageX-r.left-s,o=e.pageY-r.top-l),{x:i/(t.clientWidth/(t.width||t.clientWidth)*n),y:o/(t.clientHeight/(t.height||t.clientHeight)*n)}}},function(e,t,n){var i={};e.exports=i;var o=n(0);i._registry={},i.register=function(e){if(i.isPlugin(e)||o.warn("Plugin.register:",i.toString(e),"does not implement all required fields."),e.name in i._registry){var t=i._registry[e.name],n=i.versionParse(e.version).number,r=i.versionParse(t.version).number;n>r?(o.warn("Plugin.register:",i.toString(t),"was upgraded to",i.toString(e)),i._registry[e.name]=e):n<r?o.warn("Plugin.register:",i.toString(t),"can not be downgraded to",i.toString(e)):e!==t&&o.warn("Plugin.register:",i.toString(e),"is already registered to different plugin object")}else i._registry[e.name]=e;return e},i.resolve=function(e){return i._registry[i.dependencyParse(e).name]},i.toString=function(e){return"string"==typeof e?e:(e.name||"anonymous")+"@"+(e.version||e.range||"0.0.0")},i.isPlugin=function(e){return e&&e.name&&e.version&&e.install},i.isUsed=function(e,t){return e.used.indexOf(t)>-1},i.isFor=function(e,t){var n=e.for&&i.dependencyParse(e.for);return!e.for||t.name===n.name&&i.versionSatisfies(t.version,n.range)},i.use=function(e,t){if(e.uses=(e.uses||[]).concat(t||[]),0!==e.uses.length){for(var n=i.dependencies(e),r=o.topologicalSort(n),a=[],s=0;s<r.length;s+=1)if(r[s]!==e.name){var l=i.resolve(r[s]);l?i.isUsed(e,l.name)||(i.isFor(l,e)||(o.warn("Plugin.use:",i.toString(l),"is for",l.for,"but installed on",i.toString(e)+"."),l._warned=!0),l.install?l.install(e):(o.warn("Plugin.use:",i.toString(l),"does not specify an install function."),l._warned=!0),l._warned?(a.push("🔶 "+i.toString(l)),delete l._warned):a.push("✅ "+i.toString(l)),e.used.push(l.name)):a.push("❌ "+r[s])}a.length>0&&o.info(a.join("  "))}else o.warn("Plugin.use:",i.toString(e),"does not specify any dependencies to install.")},i.dependencies=function(e,t){var n=i.dependencyParse(e),r=n.name;if(!(r in(t=t||{}))){e=i.resolve(e)||e,t[r]=o.map(e.uses||[],(function(t){i.isPlugin(t)&&i.register(t);var r=i.dependencyParse(t),a=i.resolve(t);return a&&!i.versionSatisfies(a.version,r.range)?(o.warn("Plugin.dependencies:",i.toString(a),"does not satisfy",i.toString(r),"used by",i.toString(n)+"."),a._warned=!0,e._warned=!0):a||(o.warn("Plugin.dependencies:",i.toString(t),"used by",i.toString(n),"could not be resolved."),e._warned=!0),r.name}));for(var a=0;a<t[r].length;a+=1)i.dependencies(t[r][a],t);return t}},i.dependencyParse=function(e){return o.isString(e)?(/^[\w-]+(@(\*|[\^~]?\d+\.\d+\.\d+(-[0-9A-Za-z-+]+)?))?$/.test(e)||o.warn("Plugin.dependencyParse:",e,"is not a valid dependency string."),{name:e.split("@")[0],range:e.split("@")[1]||"*"}):{name:e.name,range:e.range||e.version}},i.versionParse=function(e){var t=/^(\*)|(\^|~|>=|>)?\s*((\d+)\.(\d+)\.(\d+))(-[0-9A-Za-z-+]+)?$/;t.test(e)||o.warn("Plugin.versionParse:",e,"is not a valid version or range.");var n=t.exec(e),i=Number(n[4]),r=Number(n[5]),a=Number(n[6]);return{isRange:Boolean(n[1]||n[2]),version:n[3],range:e,operator:n[1]||n[2]||"",major:i,minor:r,patch:a,parts:[i,r,a],prerelease:n[7],number:1e8*i+1e4*r+a}},i.versionSatisfies=function(e,t){t=t||"*";var n=i.versionParse(t),o=i.versionParse(e);if(n.isRange){if("*"===n.operator||"*"===e)return!0;if(">"===n.operator)return o.number>n.number;if(">="===n.operator)return o.number>=n.number;if("~"===n.operator)return o.major===n.major&&o.minor===n.minor&&o.patch>=n.patch;if("^"===n.operator)return n.major>0?o.major===n.major&&o.number>=n.number:n.minor>0?o.minor===n.minor&&o.patch>=n.patch:o.patch===n.patch}return e===t||"*"===e}},function(e,t){var n={};e.exports=n,n.create=function(e){return{vertex:e,normalImpulse:0,tangentImpulse:0}}},function(e,t,n){var i={};e.exports=i;var o=n(7),r=n(18),a=n(13),s=n(19),l=n(5),c=n(6),u=n(10),d=n(0),p=n(4);i.create=function(e){e=e||{};var t=d.extend({positionIterations:6,velocityIterations:4,constraintIterations:2,enableSleeping:!1,events:[],plugin:{},gravity:{x:0,y:1,scale:.001},timing:{timestamp:0,timeScale:1,lastDelta:0,lastElapsed:0}},e);return t.world=e.world||c.create({label:"World"}),t.pairs=e.pairs||s.create(),t.detector=e.detector||a.create(),t.grid={buckets:[]},t.world.gravity=t.gravity,t.broadphase=t.grid,t.metrics={},t},i.update=function(e,t){var n,p=d.now(),f=e.world,v=e.detector,y=e.pairs,m=e.timing,g=m.timestamp;t=void 0!==t?t:d._baseDelta,t*=m.timeScale,m.timestamp+=t,m.lastDelta=t;var x={timestamp:m.timestamp,delta:t};l.trigger(e,"beforeUpdate",x);var h=c.allBodies(f),b=c.allConstraints(f);for(f.isModified&&(a.setBodies(v,h),c.setModified(f,!1,!1,!0)),e.enableSleeping&&o.update(h,t),i._bodiesApplyGravity(h,e.gravity),t>0&&i._bodiesUpdate(h,t),u.preSolveAll(h),n=0;n<e.constraintIterations;n++)u.solveAll(b,t);u.postSolveAll(h),v.pairs=e.pairs;var S=a.collisions(v);s.update(y,S,g),e.enableSleeping&&o.afterCollisions(y.list),y.collisionStart.length>0&&l.trigger(e,"collisionStart",{pairs:y.collisionStart});var w=d.clamp(20/e.positionIterations,0,1);for(r.preSolvePosition(y.list),n=0;n<e.positionIterations;n++)r.solvePosition(y.list,t,w);for(r.postSolvePosition(h),u.preSolveAll(h),n=0;n<e.constraintIterations;n++)u.solveAll(b,t);for(u.postSolveAll(h),r.preSolveVelocity(y.list),n=0;n<e.velocityIterations;n++)r.solveVelocity(y.list,t);return i._bodiesUpdateVelocities(h),y.collisionActive.length>0&&l.trigger(e,"collisionActive",{pairs:y.collisionActive}),y.collisionEnd.length>0&&l.trigger(e,"collisionEnd",{pairs:y.collisionEnd}),i._bodiesClearForces(h),l.trigger(e,"afterUpdate",x),e.timing.lastElapsed=d.now()-p,e},i.merge=function(e,t){if(d.extend(e,t),t.world){e.world=t.world,i.clear(e);for(var n=c.allBodies(e.world),r=0;r<n.length;r++){var a=n[r];o.set(a,!1),a.id=d.nextId()}}},i.clear=function(e){s.clear(e.pairs),a.clear(e.detector)},i._bodiesClearForces=function(e){for(var t=e.length,n=0;n<t;n++){var i=e[n];i.force.x=0,i.force.y=0,i.torque=0}},i._bodiesApplyGravity=function(e,t){var n=void 0!==t.scale?t.scale:.001,i=e.length;if((0!==t.x||0!==t.y)&&0!==n)for(var o=0;o<i;o++){var r=e[o];r.isStatic||r.isSleeping||(r.force.y+=r.mass*t.y*n,r.force.x+=r.mass*t.x*n)}},i._bodiesUpdate=function(e,t){for(var n=e.length,i=0;i<n;i++){var o=e[i];o.isStatic||o.isSleeping||p.update(o,t)}},i._bodiesUpdateVelocities=function(e){for(var t=e.length,n=0;n<t;n++)p.updateVelocities(e[n])}},function(e,t,n){var i={};e.exports=i;var o=n(3),r=n(0),a=n(1);i._restingThresh=2,i._restingThreshTangent=Math.sqrt(6),i._positionDampen=.9,i._positionWarming=.8,i._frictionNormalMultiplier=5,i._frictionMaxStatic=Number.MAX_VALUE,i.preSolvePosition=function(e){var t,n,i,o=e.length;for(t=0;t<o;t++)(n=e[t]).isActive&&(i=n.activeContacts.length,n.collision.parentA.totalContacts+=i,n.collision.parentB.totalContacts+=i)},i.solvePosition=function(e,t,n){var o,a,s,l,c,u,d,p,f=i._positionDampen*(n||1),v=r.clamp(t/r._baseDelta,0,1),y=e.length;for(o=0;o<y;o++)(a=e[o]).isActive&&!a.isSensor&&(l=(s=a.collision).parentA,c=s.parentB,u=s.normal,a.separation=u.x*(c.positionImpulse.x+s.penetration.x-l.positionImpulse.x)+u.y*(c.positionImpulse.y+s.penetration.y-l.positionImpulse.y));for(o=0;o<y;o++)(a=e[o]).isActive&&!a.isSensor&&(l=(s=a.collision).parentA,c=s.parentB,u=s.normal,p=a.separation-a.slop*v,(l.isStatic||c.isStatic)&&(p*=2),l.isStatic||l.isSleeping||(d=f/l.totalContacts,l.positionImpulse.x+=u.x*p*d,l.positionImpulse.y+=u.y*p*d),c.isStatic||c.isSleeping||(d=f/c.totalContacts,c.positionImpulse.x-=u.x*p*d,c.positionImpulse.y-=u.y*p*d))},i.postSolvePosition=function(e){for(var t=i._positionWarming,n=e.length,r=o.translate,s=a.update,l=0;l<n;l++){var c=e[l],u=c.positionImpulse,d=u.x,p=u.y,f=c.velocity;if(c.totalContacts=0,0!==d||0!==p){for(var v=0;v<c.parts.length;v++){var y=c.parts[v];r(y.vertices,u),s(y.bounds,y.vertices,f),y.position.x+=d,y.position.y+=p}c.positionPrev.x+=d,c.positionPrev.y+=p,d*f.x+p*f.y<0?(u.x=0,u.y=0):(u.x*=t,u.y*=t)}}},i.preSolveVelocity=function(e){var t,n,i=e.length;for(t=0;t<i;t++){var o=e[t];if(o.isActive&&!o.isSensor){var r=o.activeContacts,a=r.length,s=o.collision,l=s.parentA,c=s.parentB,u=s.normal,d=s.tangent;for(n=0;n<a;n++){var p=r[n],f=p.vertex,v=p.normalImpulse,y=p.tangentImpulse;if(0!==v||0!==y){var m=u.x*v+d.x*y,g=u.y*v+d.y*y;l.isStatic||l.isSleeping||(l.positionPrev.x+=m*l.inverseMass,l.positionPrev.y+=g*l.inverseMass,l.anglePrev+=l.inverseInertia*((f.x-l.position.x)*g-(f.y-l.position.y)*m)),c.isStatic||c.isSleeping||(c.positionPrev.x-=m*c.inverseMass,c.positionPrev.y-=g*c.inverseMass,c.anglePrev-=c.inverseInertia*((f.x-c.position.x)*g-(f.y-c.position.y)*m))}}}}},i.solveVelocity=function(e,t){var n,o,a,s,l=t/r._baseDelta,c=l*l*l,u=-i._restingThresh*l,d=i._restingThreshTangent,p=i._frictionNormalMultiplier*l,f=i._frictionMaxStatic,v=e.length;for(a=0;a<v;a++){var y=e[a];if(y.isActive&&!y.isSensor){var m=y.collision,g=m.parentA,x=m.parentB,h=g.velocity,b=x.velocity,S=m.normal.x,w=m.normal.y,A=m.tangent.x,P=m.tangent.y,C=y.activeContacts,M=C.length,B=1/M,_=g.inverseMass+x.inverseMass,k=y.friction*y.frictionStatic*p;for(h.x=g.position.x-g.positionPrev.x,h.y=g.position.y-g.positionPrev.y,b.x=x.position.x-x.positionPrev.x,b.y=x.position.y-x.positionPrev.y,g.angularVelocity=g.angle-g.anglePrev,x.angularVelocity=x.angle-x.anglePrev,s=0;s<M;s++){var I=C[s],T=I.vertex,R=T.x-g.position.x,V=T.y-g.position.y,E=T.x-x.position.x,L=T.y-x.position.y,D=h.x-V*g.angularVelocity,O=h.y+R*g.angularVelocity,F=D-(b.x-L*x.angularVelocity),H=O-(b.y+E*x.angularVelocity),j=S*F+w*H,q=A*F+P*H,W=y.separation+j,G=Math.min(W,1),U=(G=W<0?0:G)*k;q<-U||q>U?(o=q>0?q:-q,(n=y.friction*(q>0?1:-1)*c)<-o?n=-o:n>o&&(n=o)):(n=q,o=f);var N=R*w-V*S,z=E*w-L*S,X=B/(_+g.inverseInertia*N*N+x.inverseInertia*z*z),Q=(1+y.restitution)*j*X;if(n*=X,j<u)I.normalImpulse=0;else{var Y=I.normalImpulse;I.normalImpulse+=Q,I.normalImpulse>0&&(I.normalImpulse=0),Q=I.normalImpulse-Y}if(q<-d||q>d)I.tangentImpulse=0;else{var Z=I.tangentImpulse;I.tangentImpulse+=n,I.tangentImpulse<-o&&(I.tangentImpulse=-o),I.tangentImpulse>o&&(I.tangentImpulse=o),n=I.tangentImpulse-Z}var $=S*Q+A*n,J=w*Q+P*n;g.isStatic||g.isSleeping||(g.positionPrev.x+=$*g.inverseMass,g.positionPrev.y+=J*g.inverseMass,g.anglePrev+=(R*J-V*$)*g.inverseInertia),x.isStatic||x.isSleeping||(x.positionPrev.x-=$*x.inverseMass,x.positionPrev.y-=J*x.inverseMass,x.anglePrev-=(E*J-L*$)*x.inverseInertia)}}}}},function(e,t,n){var i={};e.exports=i;var o=n(9),r=n(0);i.create=function(e){return r.extend({table:{},list:[],collisionStart:[],collisionActive:[],collisionEnd:[]},e)},i.update=function(e,t,n){var i,r,a,s,l=e.list,c=l.length,u=e.table,d=t.length,p=e.collisionStart,f=e.collisionEnd,v=e.collisionActive;for(p.length=0,f.length=0,v.length=0,s=0;s<c;s++)l[s].confirmedActive=!1;for(s=0;s<d;s++)(a=(i=t[s]).pair)?(a.isActive?v.push(a):p.push(a),o.update(a,i,n),a.confirmedActive=!0):(u[(a=o.create(i,n)).id]=a,p.push(a),l.push(a));var y=[];for(c=l.length,s=0;s<c;s++)(a=l[s]).confirmedActive||(o.setActive(a,!1,n),f.push(a),a.collision.bodyA.isSleeping||a.collision.bodyB.isSleeping||y.push(s));for(s=0;s<y.length;s++)a=l[r=y[s]-s],l.splice(r,1),delete u[a.id]},i.clear=function(e){return e.table={},e.list.length=0,e.collisionStart.length=0,e.collisionActive.length=0,e.collisionEnd.length=0,e}},function(e,t,n){var i=e.exports=n(21);i.Axes=n(11),i.Bodies=n(12),i.Body=n(4),i.Bounds=n(1),i.Collision=n(8),i.Common=n(0),i.Composite=n(6),i.Composites=n(22),i.Constraint=n(10),i.Contact=n(16),i.Detector=n(13),i.Engine=n(17),i.Events=n(5),i.Grid=n(23),i.Mouse=n(14),i.MouseConstraint=n(24),i.Pair=n(9),i.Pairs=n(19),i.Plugin=n(15),i.Query=n(25),i.Render=n(26),i.Resolver=n(18),i.Runner=n(27),i.SAT=n(28),i.Sleeping=n(7),i.Svg=n(29),i.Vector=n(2),i.Vertices=n(3),i.World=n(30),i.Engine.run=i.Runner.run,i.Common.deprecated(i.Engine,"run","Engine.run ➤ use Matter.Runner.run(engine) instead")},function(e,t,n){var i={};e.exports=i;var o=n(15),r=n(0);i.name="matter-js",i.version="0.19.0",i.uses=[],i.used=[],i.use=function(){o.use(i,Array.prototype.slice.call(arguments))},i.before=function(e,t){return e=e.replace(/^Matter./,""),r.chainPathBefore(i,e,t)},i.after=function(e,t){return e=e.replace(/^Matter./,""),r.chainPathAfter(i,e,t)}},function(e,t,n){var i={};e.exports=i;var o=n(6),r=n(10),a=n(0),s=n(4),l=n(12),c=a.deprecated;i.stack=function(e,t,n,i,r,a,l){for(var c,u=o.create({label:"Stack"}),d=e,p=t,f=0,v=0;v<i;v++){for(var y=0,m=0;m<n;m++){var g=l(d,p,m,v,c,f);if(g){var x=g.bounds.max.y-g.bounds.min.y,h=g.bounds.max.x-g.bounds.min.x;x>y&&(y=x),s.translate(g,{x:.5*h,y:.5*x}),d=g.bounds.max.x+r,o.addBody(u,g),c=g,f+=1}else d+=r}p+=y+a,d=e}return u},i.chain=function(e,t,n,i,s,l){for(var c=e.bodies,u=1;u<c.length;u++){var d=c[u-1],p=c[u],f=d.bounds.max.y-d.bounds.min.y,v=d.bounds.max.x-d.bounds.min.x,y=p.bounds.max.y-p.bounds.min.y,m={bodyA:d,pointA:{x:v*t,y:f*n},bodyB:p,pointB:{x:(p.bounds.max.x-p.bounds.min.x)*i,y:y*s}},g=a.extend(m,l);o.addConstraint(e,r.create(g))}return e.label+=" Chain",e},i.mesh=function(e,t,n,i,s){var l,c,u,d,p,f=e.bodies;for(l=0;l<n;l++){for(c=1;c<t;c++)u=f[c-1+l*t],d=f[c+l*t],o.addConstraint(e,r.create(a.extend({bodyA:u,bodyB:d},s)));if(l>0)for(c=0;c<t;c++)u=f[c+(l-1)*t],d=f[c+l*t],o.addConstraint(e,r.create(a.extend({bodyA:u,bodyB:d},s))),i&&c>0&&(p=f[c-1+(l-1)*t],o.addConstraint(e,r.create(a.extend({bodyA:p,bodyB:d},s)))),i&&c<t-1&&(p=f[c+1+(l-1)*t],o.addConstraint(e,r.create(a.extend({bodyA:p,bodyB:d},s))))}return e.label+=" Mesh",e},i.pyramid=function(e,t,n,o,r,a,l){return i.stack(e,t,n,o,r,a,(function(t,i,a,c,u,d){var p=Math.min(o,Math.ceil(n/2)),f=u?u.bounds.max.x-u.bounds.min.x:0;if(!(c>p||a<(c=p-c)||a>n-1-c))return 1===d&&s.translate(u,{x:(a+(n%2==1?1:-1))*f,y:0}),l(e+(u?a*f:0)+a*r,i,a,c,u,d)}))},i.newtonsCradle=function(e,t,n,i,a){for(var s=o.create({label:"Newtons Cradle"}),c=0;c<n;c++){var u=l.circle(e+c*(1.9*i),t+a,i,{inertia:1/0,restitution:1,friction:0,frictionAir:1e-4,slop:1}),d=r.create({pointA:{x:e+c*(1.9*i),y:t},bodyB:u});o.addBody(s,u),o.addConstraint(s,d)}return s},c(i,"newtonsCradle","Composites.newtonsCradle ➤ moved to newtonsCradle example"),i.car=function(e,t,n,i,a){var c=s.nextGroup(!0),u=.5*-n+20,d=.5*n-20,p=o.create({label:"Car"}),f=l.rectangle(e,t,n,i,{collisionFilter:{group:c},chamfer:{radius:.5*i},density:2e-4}),v=l.circle(e+u,t+0,a,{collisionFilter:{group:c},friction:.8}),y=l.circle(e+d,t+0,a,{collisionFilter:{group:c},friction:.8}),m=r.create({bodyB:f,pointB:{x:u,y:0},bodyA:v,stiffness:1,length:0}),g=r.create({bodyB:f,pointB:{x:d,y:0},bodyA:y,stiffness:1,length:0});return o.addBody(p,f),o.addBody(p,v),o.addBody(p,y),o.addConstraint(p,m),o.addConstraint(p,g),p},c(i,"car","Composites.car ➤ moved to car example"),i.softBody=function(e,t,n,o,r,s,c,u,d,p){d=a.extend({inertia:1/0},d),p=a.extend({stiffness:.2,render:{type:"line",anchors:!1}},p);var f=i.stack(e,t,n,o,r,s,(function(e,t){return l.circle(e,t,u,d)}));return i.mesh(f,n,o,c,p),f.label="Soft Body",f},c(i,"softBody","Composites.softBody ➤ moved to softBody and cloth examples")},function(e,t,n){var i={};e.exports=i;var o=n(9),r=n(0),a=r.deprecated;i.create=function(e){return r.extend({buckets:{},pairs:{},pairsList:[],bucketWidth:48,bucketHeight:48},e)},i.update=function(e,t,n,o){var r,a,s,l,c,u=n.world,d=e.buckets,p=!1;for(r=0;r<t.length;r++){var f=t[r];if((!f.isSleeping||o)&&(!u.bounds||!(f.bounds.max.x<u.bounds.min.x||f.bounds.min.x>u.bounds.max.x||f.bounds.max.y<u.bounds.min.y||f.bounds.min.y>u.bounds.max.y))){var v=i._getRegion(e,f);if(!f.region||v.id!==f.region.id||o){f.region&&!o||(f.region=v);var y=i._regionUnion(v,f.region);for(a=y.startCol;a<=y.endCol;a++)for(s=y.startRow;s<=y.endRow;s++){l=d[c=i._getBucketId(a,s)];var m=a>=v.startCol&&a<=v.endCol&&s>=v.startRow&&s<=v.endRow,g=a>=f.region.startCol&&a<=f.region.endCol&&s>=f.region.startRow&&s<=f.region.endRow;!m&&g&&g&&l&&i._bucketRemoveBody(e,l,f),(f.region===v||m&&!g||o)&&(l||(l=i._createBucket(d,c)),i._bucketAddBody(e,l,f))}f.region=v,p=!0}}}p&&(e.pairsList=i._createActivePairsList(e))},a(i,"update","Grid.update ➤ replaced by Matter.Detector"),i.clear=function(e){e.buckets={},e.pairs={},e.pairsList=[]},a(i,"clear","Grid.clear ➤ replaced by Matter.Detector"),i._regionUnion=function(e,t){var n=Math.min(e.startCol,t.startCol),o=Math.max(e.endCol,t.endCol),r=Math.min(e.startRow,t.startRow),a=Math.max(e.endRow,t.endRow);return i._createRegion(n,o,r,a)},i._getRegion=function(e,t){var n=t.bounds,o=Math.floor(n.min.x/e.bucketWidth),r=Math.floor(n.max.x/e.bucketWidth),a=Math.floor(n.min.y/e.bucketHeight),s=Math.floor(n.max.y/e.bucketHeight);return i._createRegion(o,r,a,s)},i._createRegion=function(e,t,n,i){return{id:e+","+t+","+n+","+i,startCol:e,endCol:t,startRow:n,endRow:i}},i._getBucketId=function(e,t){return"C"+e+"R"+t},i._createBucket=function(e,t){return e[t]=[]},i._bucketAddBody=function(e,t,n){var i,r=e.pairs,a=o.id,s=t.length;for(i=0;i<s;i++){var l=t[i];if(!(n.id===l.id||n.isStatic&&l.isStatic)){var c=a(n,l),u=r[c];u?u[2]+=1:r[c]=[n,l,1]}}t.push(n)},i._bucketRemoveBody=function(e,t,n){var i,a=e.pairs,s=o.id;t.splice(r.indexOf(t,n),1);var l=t.length;for(i=0;i<l;i++){var c=a[s(n,t[i])];c&&(c[2]-=1)}},i._createActivePairsList=function(e){var t,n,i=e.pairs,o=r.keys(i),a=o.length,s=[];for(n=0;n<a;n++)(t=i[o[n]])[2]>0?s.push(t):delete i[o[n]];return s}},function(e,t,n){var i={};e.exports=i;var o=n(3),r=n(7),a=n(14),s=n(5),l=n(13),c=n(10),u=n(6),d=n(0),p=n(1);i.create=function(e,t){var n=(e?e.mouse:null)||(t?t.mouse:null);n||(e&&e.render&&e.render.canvas?n=a.create(e.render.canvas):t&&t.element?n=a.create(t.element):(n=a.create(),d.warn("MouseConstraint.create: options.mouse was undefined, options.element was undefined, may not function as expected")));var o={type:"mouseConstraint",mouse:n,element:null,body:null,constraint:c.create({label:"Mouse Constraint",pointA:n.position,pointB:{x:0,y:0},length:.01,stiffness:.1,angularStiffness:1,render:{strokeStyle:"#90EE90",lineWidth:3}}),collisionFilter:{category:1,mask:4294967295,group:0}},r=d.extend(o,t);return s.on(e,"beforeUpdate",(function(){var t=u.allBodies(e.world);i.update(r,t),i._triggerEvents(r)})),r},i.update=function(e,t){var n=e.mouse,i=e.constraint,a=e.body;if(0===n.button){if(i.bodyB)r.set(i.bodyB,!1),i.pointA=n.position;else for(var c=0;c<t.length;c++)if(a=t[c],p.contains(a.bounds,n.position)&&l.canCollide(a.collisionFilter,e.collisionFilter))for(var u=a.parts.length>1?1:0;u<a.parts.length;u++){var d=a.parts[u];if(o.contains(d.vertices,n.position)){i.pointA=n.position,i.bodyB=e.body=a,i.pointB={x:n.position.x-a.position.x,y:n.position.y-a.position.y},i.angleB=a.angle,r.set(a,!1),s.trigger(e,"startdrag",{mouse:n,body:a});break}}}else i.bodyB=e.body=null,i.pointB=null,a&&s.trigger(e,"enddrag",{mouse:n,body:a})},i._triggerEvents=function(e){var t=e.mouse,n=t.sourceEvents;n.mousemove&&s.trigger(e,"mousemove",{mouse:t}),n.mousedown&&s.trigger(e,"mousedown",{mouse:t}),n.mouseup&&s.trigger(e,"mouseup",{mouse:t}),a.clearSourceEvents(t)}},function(e,t,n){var i={};e.exports=i;var o=n(2),r=n(8),a=n(1),s=n(12),l=n(3);i.collides=function(e,t){for(var n=[],i=t.length,o=e.bounds,s=r.collides,l=a.overlaps,c=0;c<i;c++){var u=t[c],d=u.parts.length,p=1===d?0:1;if(l(u.bounds,o))for(var f=p;f<d;f++){var v=u.parts[f];if(l(v.bounds,o)){var y=s(v,e);if(y){n.push(y);break}}}}return n},i.ray=function(e,t,n,r){r=r||1e-100;for(var a=o.angle(t,n),l=o.magnitude(o.sub(t,n)),c=.5*(n.x+t.x),u=.5*(n.y+t.y),d=s.rectangle(c,u,l,r,{angle:a}),p=i.collides(d,e),f=0;f<p.length;f+=1){var v=p[f];v.body=v.bodyB=v.bodyA}return p},i.region=function(e,t,n){for(var i=[],o=0;o<e.length;o++){var r=e[o],s=a.overlaps(r.bounds,t);(s&&!n||!s&&n)&&i.push(r)}return i},i.point=function(e,t){for(var n=[],i=0;i<e.length;i++){var o=e[i];if(a.contains(o.bounds,t))for(var r=1===o.parts.length?0:1;r<o.parts.length;r++){var s=o.parts[r];if(a.contains(s.bounds,t)&&l.contains(s.vertices,t)){n.push(o);break}}}return n}},function(e,t,n){var i={};e.exports=i;var o=n(4),r=n(0),a=n(6),s=n(1),l=n(5),c=n(2),u=n(14);!function(){var e,t;"undefined"!=typeof window&&(e=window.requestAnimationFrame||window.webkitRequestAnimationFrame||window.mozRequestAnimationFrame||window.msRequestAnimationFrame||function(e){window.setTimeout((function(){e(r.now())}),1e3/60)},t=window.cancelAnimationFrame||window.mozCancelAnimationFrame||window.webkitCancelAnimationFrame||window.msCancelAnimationFrame),i._goodFps=30,i._goodDelta=1e3/60,i.create=function(e){var t={engine:null,element:null,canvas:null,mouse:null,frameRequestId:null,timing:{historySize:60,delta:0,deltaHistory:[],lastTime:0,lastTimestamp:0,lastElapsed:0,timestampElapsed:0,timestampElapsedHistory:[],engineDeltaHistory:[],engineElapsedHistory:[],elapsedHistory:[]},options:{width:800,height:600,pixelRatio:1,background:"#14151f",wireframeBackground:"#14151f",hasBounds:!!e.bounds,enabled:!0,wireframes:!0,showSleeping:!0,showDebug:!1,showStats:!1,showPerformance:!1,showBounds:!1,showVelocity:!1,showCollisions:!1,showSeparations:!1,showAxes:!1,showPositions:!1,showAngleIndicator:!1,showIds:!1,showVertexNumbers:!1,showConvexHulls:!1,showInternalEdges:!1,showMousePosition:!1}},n=r.extend(t,e);return n.canvas&&(n.canvas.width=n.options.width||n.canvas.width,n.canvas.height=n.options.height||n.canvas.height),n.mouse=e.mouse,n.engine=e.engine,n.canvas=n.canvas||p(n.options.width,n.options.height),n.context=n.canvas.getContext("2d"),n.textures={},n.bounds=n.bounds||{min:{x:0,y:0},max:{x:n.canvas.width,y:n.canvas.height}},n.controller=i,n.options.showBroadphase=!1,1!==n.options.pixelRatio&&i.setPixelRatio(n,n.options.pixelRatio),r.isElement(n.element)&&n.element.appendChild(n.canvas),n},i.run=function(t){!function o(r){t.frameRequestId=e(o),n(t,r),i.world(t,r),(t.options.showStats||t.options.showDebug)&&i.stats(t,t.context,r),(t.options.showPerformance||t.options.showDebug)&&i.performance(t,t.context,r)}()},i.stop=function(e){t(e.frameRequestId)},i.setPixelRatio=function(e,t){var n=e.options,i=e.canvas;"auto"===t&&(t=f(i)),n.pixelRatio=t,i.setAttribute("data-pixel-ratio",t),i.width=n.width*t,i.height=n.height*t,i.style.width=n.width+"px",i.style.height=n.height+"px"},i.lookAt=function(e,t,n,i){i=void 0===i||i,t=r.isArray(t)?t:[t],n=n||{x:0,y:0};for(var o={min:{x:1/0,y:1/0},max:{x:-1/0,y:-1/0}},a=0;a<t.length;a+=1){var s=t[a],l=s.bounds?s.bounds.min:s.min||s.position||s,c=s.bounds?s.bounds.max:s.max||s.position||s;l&&c&&(l.x<o.min.x&&(o.min.x=l.x),c.x>o.max.x&&(o.max.x=c.x),l.y<o.min.y&&(o.min.y=l.y),c.y>o.max.y&&(o.max.y=c.y))}var d=o.max.x-o.min.x+2*n.x,p=o.max.y-o.min.y+2*n.y,f=e.canvas.height,v=e.canvas.width/f,y=d/p,m=1,g=1;y>v?g=y/v:m=v/y,e.options.hasBounds=!0,e.bounds.min.x=o.min.x,e.bounds.max.x=o.min.x+d*m,e.bounds.min.y=o.min.y,e.bounds.max.y=o.min.y+p*g,i&&(e.bounds.min.x+=.5*d-d*m*.5,e.bounds.max.x+=.5*d-d*m*.5,e.bounds.min.y+=.5*p-p*g*.5,e.bounds.max.y+=.5*p-p*g*.5),e.bounds.min.x-=n.x,e.bounds.max.x-=n.x,e.bounds.min.y-=n.y,e.bounds.max.y-=n.y,e.mouse&&(u.setScale(e.mouse,{x:(e.bounds.max.x-e.bounds.min.x)/e.canvas.width,y:(e.bounds.max.y-e.bounds.min.y)/e.canvas.height}),u.setOffset(e.mouse,e.bounds.min))},i.startViewTransform=function(e){var t=e.bounds.max.x-e.bounds.min.x,n=e.bounds.max.y-e.bounds.min.y,i=t/e.options.width,o=n/e.options.height;e.context.setTransform(e.options.pixelRatio/i,0,0,e.options.pixelRatio/o,0,0),e.context.translate(-e.bounds.min.x,-e.bounds.min.y)},i.endViewTransform=function(e){e.context.setTransform(e.options.pixelRatio,0,0,e.options.pixelRatio,0,0)},i.world=function(e,t){var n,o=r.now(),d=e.engine,p=d.world,f=e.canvas,v=e.context,m=e.options,g=e.timing,x=a.allBodies(p),h=a.allConstraints(p),b=m.wireframes?m.wireframeBackground:m.background,S=[],w=[],A={timestamp:d.timing.timestamp};if(l.trigger(e,"beforeRender",A),e.currentBackground!==b&&y(e,b),v.globalCompositeOperation="source-in",v.fillStyle="transparent",v.fillRect(0,0,f.width,f.height),v.globalCompositeOperation="source-over",m.hasBounds){for(n=0;n<x.length;n++){var P=x[n];s.overlaps(P.bounds,e.bounds)&&S.push(P)}for(n=0;n<h.length;n++){var C=h[n],M=C.bodyA,B=C.bodyB,_=C.pointA,k=C.pointB;M&&(_=c.add(M.position,C.pointA)),B&&(k=c.add(B.position,C.pointB)),_&&k&&((s.contains(e.bounds,_)||s.contains(e.bounds,k))&&w.push(C))}i.startViewTransform(e),e.mouse&&(u.setScale(e.mouse,{x:(e.bounds.max.x-e.bounds.min.x)/e.options.width,y:(e.bounds.max.y-e.bounds.min.y)/e.options.height}),u.setOffset(e.mouse,e.bounds.min))}else w=h,S=x,1!==e.options.pixelRatio&&e.context.setTransform(e.options.pixelRatio,0,0,e.options.pixelRatio,0,0);!m.wireframes||d.enableSleeping&&m.showSleeping?i.bodies(e,S,v):(m.showConvexHulls&&i.bodyConvexHulls(e,S,v),i.bodyWireframes(e,S,v)),m.showBounds&&i.bodyBounds(e,S,v),(m.showAxes||m.showAngleIndicator)&&i.bodyAxes(e,S,v),m.showPositions&&i.bodyPositions(e,S,v),m.showVelocity&&i.bodyVelocity(e,S,v),m.showIds&&i.bodyIds(e,S,v),m.showSeparations&&i.separations(e,d.pairs.list,v),m.showCollisions&&i.collisions(e,d.pairs.list,v),m.showVertexNumbers&&i.vertexNumbers(e,S,v),m.showMousePosition&&i.mousePosition(e,e.mouse,v),i.constraints(w,v),m.hasBounds&&i.endViewTransform(e),l.trigger(e,"afterRender",A),g.lastElapsed=r.now()-o},i.stats=function(e,t,n){for(var i=e.engine,o=i.world,r=a.allBodies(o),s=0,l=0,c=0;c<r.length;c+=1)s+=r[c].parts.length;var u={Part:s,Body:r.length,Cons:a.allConstraints(o).length,Comp:a.allComposites(o).length,Pair:i.pairs.list.length};for(var d in t.fillStyle="#0e0f19",t.fillRect(l,0,302.5,44),t.font="12px Arial",t.textBaseline="top",t.textAlign="right",u){var p=u[d];t.fillStyle="#aaa",t.fillText(d,l+55,8),t.fillStyle="#eee",t.fillText(p,l+55,26),l+=55}},i.performance=function(e,t){var n=e.engine,o=e.timing,r=o.deltaHistory,a=o.elapsedHistory,s=o.timestampElapsedHistory,l=o.engineDeltaHistory,c=o.engineElapsedHistory,u=n.timing.lastDelta,p=d(r),f=d(a),v=d(l),y=d(c),m=d(s)/p||0,g=1e3/p||0;t.fillStyle="#0e0f19",t.fillRect(0,50,370,34),i.status(t,10,69,60,4,r.length,Math.round(g)+" fps",g/i._goodFps,(function(e){return r[e]/p-1})),i.status(t,82,69,60,4,l.length,u.toFixed(2)+" dt",i._goodDelta/u,(function(e){return l[e]/v-1})),i.status(t,154,69,60,4,c.length,y.toFixed(2)+" ut",1-y/i._goodFps,(function(e){return c[e]/y-1})),i.status(t,226,69,60,4,a.length,f.toFixed(2)+" rt",1-f/i._goodFps,(function(e){return a[e]/f-1})),i.status(t,298,69,60,4,s.length,m.toFixed(2)+" x",m*m*m,(function(e){return(s[e]/r[e]/m||0)-1}))},i.status=function(e,t,n,i,o,a,s,l,c){e.strokeStyle="#888",e.fillStyle="#444",e.lineWidth=1,e.fillRect(t,n+7,i,1),e.beginPath(),e.moveTo(t,n+7-o*r.clamp(.4*c(0),-2,2));for(var u=0;u<i;u+=1)e.lineTo(t+u,n+7-(u<a?o*r.clamp(.4*c(u),-2,2):0));e.stroke(),e.fillStyle="hsl("+r.clamp(25+95*l,0,120)+",100%,60%)",e.fillRect(t,n-7,4,4),e.font="12px Arial",e.textBaseline="middle",e.textAlign="right",e.fillStyle="#eee",e.fillText(s,t+i,n-5)},i.constraints=function(e,t){for(var n=t,i=0;i<e.length;i++){var o=e[i];if(o.render.visible&&o.pointA&&o.pointB){var a,s,l=o.bodyA,u=o.bodyB;if(a=l?c.add(l.position,o.pointA):o.pointA,"pin"===o.render.type)n.beginPath(),n.arc(a.x,a.y,3,0,2*Math.PI),n.closePath();else{if(s=u?c.add(u.position,o.pointB):o.pointB,n.beginPath(),n.moveTo(a.x,a.y),"spring"===o.render.type)for(var d,p=c.sub(s,a),f=c.perp(c.normalise(p)),v=Math.ceil(r.clamp(o.length/5,12,20)),y=1;y<v;y+=1)d=y%2==0?1:-1,n.lineTo(a.x+p.x*(y/v)+f.x*d*4,a.y+p.y*(y/v)+f.y*d*4);n.lineTo(s.x,s.y)}o.render.lineWidth&&(n.lineWidth=o.render.lineWidth,n.strokeStyle=o.render.strokeStyle,n.stroke()),o.render.anchors&&(n.fillStyle=o.render.strokeStyle,n.beginPath(),n.arc(a.x,a.y,3,0,2*Math.PI),n.arc(s.x,s.y,3,0,2*Math.PI),n.closePath(),n.fill())}}},i.bodies=function(e,t,n){var i,o,r,a,s=n,l=(e.engine,e.options),c=l.showInternalEdges||!l.wireframes;for(r=0;r<t.length;r++)if((i=t[r]).render.visible)for(a=i.parts.length>1?1:0;a<i.parts.length;a++)if((o=i.parts[a]).render.visible){if(l.showSleeping&&i.isSleeping?s.globalAlpha=.5*o.render.opacity:1!==o.render.opacity&&(s.globalAlpha=o.render.opacity),o.render.sprite&&o.render.sprite.texture&&!l.wireframes){var u=o.render.sprite,d=v(e,u.texture);s.translate(o.position.x,o.position.y),s.rotate(o.angle),s.drawImage(d,d.width*-u.xOffset*u.xScale,d.height*-u.yOffset*u.yScale,d.width*u.xScale,d.height*u.yScale),s.rotate(-o.angle),s.translate(-o.position.x,-o.position.y)}else{if(o.circleRadius)s.beginPath(),s.arc(o.position.x,o.position.y,o.circleRadius,0,2*Math.PI);else{s.beginPath(),s.moveTo(o.vertices[0].x,o.vertices[0].y);for(var p=1;p<o.vertices.length;p++)!o.vertices[p-1].isInternal||c?s.lineTo(o.vertices[p].x,o.vertices[p].y):s.moveTo(o.vertices[p].x,o.vertices[p].y),o.vertices[p].isInternal&&!c&&s.moveTo(o.vertices[(p+1)%o.vertices.length].x,o.vertices[(p+1)%o.vertices.length].y);s.lineTo(o.vertices[0].x,o.vertices[0].y),s.closePath()}l.wireframes?(s.lineWidth=1,s.strokeStyle="#bbb",s.stroke()):(s.fillStyle=o.render.fillStyle,o.render.lineWidth&&(s.lineWidth=o.render.lineWidth,s.strokeStyle=o.render.strokeStyle,s.stroke()),s.fill())}s.globalAlpha=1}},i.bodyWireframes=function(e,t,n){var i,o,r,a,s,l=n,c=e.options.showInternalEdges;for(l.beginPath(),r=0;r<t.length;r++)if((i=t[r]).render.visible)for(s=i.parts.length>1?1:0;s<i.parts.length;s++){for(o=i.parts[s],l.moveTo(o.vertices[0].x,o.vertices[0].y),a=1;a<o.vertices.length;a++)!o.vertices[a-1].isInternal||c?l.lineTo(o.vertices[a].x,o.vertices[a].y):l.moveTo(o.vertices[a].x,o.vertices[a].y),o.vertices[a].isInternal&&!c&&l.moveTo(o.vertices[(a+1)%o.vertices.length].x,o.vertices[(a+1)%o.vertices.length].y);l.lineTo(o.vertices[0].x,o.vertices[0].y)}l.lineWidth=1,l.strokeStyle="#bbb",l.stroke()},i.bodyConvexHulls=function(e,t,n){var i,o,r,a=n;for(a.beginPath(),o=0;o<t.length;o++)if((i=t[o]).render.visible&&1!==i.parts.length){for(a.moveTo(i.vertices[0].x,i.vertices[0].y),r=1;r<i.vertices.length;r++)a.lineTo(i.vertices[r].x,i.vertices[r].y);a.lineTo(i.vertices[0].x,i.vertices[0].y)}a.lineWidth=1,a.strokeStyle="rgba(255,255,255,0.2)",a.stroke()},i.vertexNumbers=function(e,t,n){var i,o,r,a=n;for(i=0;i<t.length;i++){var s=t[i].parts;for(r=s.length>1?1:0;r<s.length;r++){var l=s[r];for(o=0;o<l.vertices.length;o++)a.fillStyle="rgba(255,255,255,0.2)",a.fillText(i+"_"+o,l.position.x+.8*(l.vertices[o].x-l.position.x),l.position.y+.8*(l.vertices[o].y-l.position.y))}}},i.mousePosition=function(e,t,n){var i=n;i.fillStyle="rgba(255,255,255,0.8)",i.fillText(t.position.x+"  "+t.position.y,t.position.x+5,t.position.y-5)},i.bodyBounds=function(e,t,n){var i=n,o=(e.engine,e.options);i.beginPath();for(var r=0;r<t.length;r++){if(t[r].render.visible)for(var a=t[r].parts,s=a.length>1?1:0;s<a.length;s++){var l=a[s];i.rect(l.bounds.min.x,l.bounds.min.y,l.bounds.max.x-l.bounds.min.x,l.bounds.max.y-l.bounds.min.y)}}o.wireframes?i.strokeStyle="rgba(255,255,255,0.08)":i.strokeStyle="rgba(0,0,0,0.1)",i.lineWidth=1,i.stroke()},i.bodyAxes=function(e,t,n){var i,o,r,a,s=n,l=(e.engine,e.options);for(s.beginPath(),o=0;o<t.length;o++){var c=t[o],u=c.parts;if(c.render.visible)if(l.showAxes)for(r=u.length>1?1:0;r<u.length;r++)for(i=u[r],a=0;a<i.axes.length;a++){var d=i.axes[a];s.moveTo(i.position.x,i.position.y),s.lineTo(i.position.x+20*d.x,i.position.y+20*d.y)}else for(r=u.length>1?1:0;r<u.length;r++)for(i=u[r],a=0;a<i.axes.length;a++)s.moveTo(i.position.x,i.position.y),s.lineTo((i.vertices[0].x+i.vertices[i.vertices.length-1].x)/2,(i.vertices[0].y+i.vertices[i.vertices.length-1].y)/2)}l.wireframes?(s.strokeStyle="indianred",s.lineWidth=1):(s.strokeStyle="rgba(255, 255, 255, 0.4)",s.globalCompositeOperation="overlay",s.lineWidth=2),s.stroke(),s.globalCompositeOperation="source-over"},i.bodyPositions=function(e,t,n){var i,o,r,a,s=n,l=(e.engine,e.options);for(s.beginPath(),r=0;r<t.length;r++)if((i=t[r]).render.visible)for(a=0;a<i.parts.length;a++)o=i.parts[a],s.arc(o.position.x,o.position.y,3,0,2*Math.PI,!1),s.closePath();for(l.wireframes?s.fillStyle="indianred":s.fillStyle="rgba(0,0,0,0.5)",s.fill(),s.beginPath(),r=0;r<t.length;r++)(i=t[r]).render.visible&&(s.arc(i.positionPrev.x,i.positionPrev.y,2,0,2*Math.PI,!1),s.closePath());s.fillStyle="rgba(255,165,0,0.8)",s.fill()},i.bodyVelocity=function(e,t,n){var i=n;i.beginPath();for(var r=0;r<t.length;r++){var a=t[r];if(a.render.visible){var s=o.getVelocity(a);i.moveTo(a.position.x,a.position.y),i.lineTo(a.position.x+s.x,a.position.y+s.y)}}i.lineWidth=3,i.strokeStyle="cornflowerblue",i.stroke()},i.bodyIds=function(e,t,n){var i,o,r=n;for(i=0;i<t.length;i++)if(t[i].render.visible){var a=t[i].parts;for(o=a.length>1?1:0;o<a.length;o++){var s=a[o];r.font="12px Arial",r.fillStyle="rgba(255,255,255,0.5)",r.fillText(s.id,s.position.x+10,s.position.y-10)}}},i.collisions=function(e,t,n){var i,o,r,a,s=n,l=e.options;for(s.beginPath(),r=0;r<t.length;r++)if((i=t[r]).isActive)for(o=i.collision,a=0;a<i.activeContacts.length;a++){var c=i.activeContacts[a].vertex;s.rect(c.x-1.5,c.y-1.5,3.5,3.5)}for(l.wireframes?s.fillStyle="rgba(255,255,255,0.7)":s.fillStyle="orange",s.fill(),s.beginPath(),r=0;r<t.length;r++)if((i=t[r]).isActive&&(o=i.collision,i.activeContacts.length>0)){var u=i.activeContacts[0].vertex.x,d=i.activeContacts[0].vertex.y;2===i.activeContacts.length&&(u=(i.activeContacts[0].vertex.x+i.activeContacts[1].vertex.x)/2,d=(i.activeContacts[0].vertex.y+i.activeContacts[1].vertex.y)/2),o.bodyB===o.supports[0].body||!0===o.bodyA.isStatic?s.moveTo(u-8*o.normal.x,d-8*o.normal.y):s.moveTo(u+8*o.normal.x,d+8*o.normal.y),s.lineTo(u,d)}l.wireframes?s.strokeStyle="rgba(255,165,0,0.7)":s.strokeStyle="orange",s.lineWidth=1,s.stroke()},i.separations=function(e,t,n){var i,o,r,a,s,l=n,c=e.options;for(l.beginPath(),s=0;s<t.length;s++)if((i=t[s]).isActive){r=(o=i.collision).bodyA;var u=1;(a=o.bodyB).isStatic||r.isStatic||(u=.5),a.isStatic&&(u=0),l.moveTo(a.position.x,a.position.y),l.lineTo(a.position.x-o.penetration.x*u,a.position.y-o.penetration.y*u),u=1,a.isStatic||r.isStatic||(u=.5),r.isStatic&&(u=0),l.moveTo(r.position.x,r.position.y),l.lineTo(r.position.x+o.penetration.x*u,r.position.y+o.penetration.y*u)}c.wireframes?l.strokeStyle="rgba(255,165,0,0.5)":l.strokeStyle="orange",l.stroke()},i.inspector=function(e,t){e.engine;var n,i=e.selected,o=e.render,r=o.options;if(r.hasBounds){var a=o.bounds.max.x-o.bounds.min.x,s=o.bounds.max.y-o.bounds.min.y,l=a/o.options.width,c=s/o.options.height;t.scale(1/l,1/c),t.translate(-o.bounds.min.x,-o.bounds.min.y)}for(var u=0;u<i.length;u++){var d=i[u].data;switch(t.translate(.5,.5),t.lineWidth=1,t.strokeStyle="rgba(255,165,0,0.9)",t.setLineDash([1,2]),d.type){case"body":n=d.bounds,t.beginPath(),t.rect(Math.floor(n.min.x-3),Math.floor(n.min.y-3),Math.floor(n.max.x-n.min.x+6),Math.floor(n.max.y-n.min.y+6)),t.closePath(),t.stroke();break;case"constraint":var p=d.pointA;d.bodyA&&(p=d.pointB),t.beginPath(),t.arc(p.x,p.y,10,0,2*Math.PI),t.closePath(),t.stroke()}t.setLineDash([]),t.translate(-.5,-.5)}null!==e.selectStart&&(t.translate(.5,.5),t.lineWidth=1,t.strokeStyle="rgba(255,165,0,0.6)",t.fillStyle="rgba(255,165,0,0.1)",n=e.selectBounds,t.beginPath(),t.rect(Math.floor(n.min.x),Math.floor(n.min.y),Math.floor(n.max.x-n.min.x),Math.floor(n.max.y-n.min.y)),t.closePath(),t.stroke(),t.fill(),t.translate(-.5,-.5)),r.hasBounds&&t.setTransform(1,0,0,1,0,0)};var n=function(e,t){var n=e.engine,o=e.timing,r=o.historySize,a=n.timing.timestamp;o.delta=t-o.lastTime||i._goodDelta,o.lastTime=t,o.timestampElapsed=a-o.lastTimestamp||0,o.lastTimestamp=a,o.deltaHistory.unshift(o.delta),o.deltaHistory.length=Math.min(o.deltaHistory.length,r),o.engineDeltaHistory.unshift(n.timing.lastDelta),o.engineDeltaHistory.length=Math.min(o.engineDeltaHistory.length,r),o.timestampElapsedHistory.unshift(o.timestampElapsed),o.timestampElapsedHistory.length=Math.min(o.timestampElapsedHistory.length,r),o.engineElapsedHistory.unshift(n.timing.lastElapsed),o.engineElapsedHistory.length=Math.min(o.engineElapsedHistory.length,r),o.elapsedHistory.unshift(o.lastElapsed),o.elapsedHistory.length=Math.min(o.elapsedHistory.length,r)},d=function(e){for(var t=0,n=0;n<e.length;n+=1)t+=e[n];return t/e.length||0},p=function(e,t){var n=document.createElement("canvas");return n.width=e,n.height=t,n.oncontextmenu=function(){return!1},n.onselectstart=function(){return!1},n},f=function(e){var t=e.getContext("2d");return(window.devicePixelRatio||1)/(t.webkitBackingStorePixelRatio||t.mozBackingStorePixelRatio||t.msBackingStorePixelRatio||t.oBackingStorePixelRatio||t.backingStorePixelRatio||1)},v=function(e,t){var n=e.textures[t];return n||((n=e.textures[t]=new Image).src=t,n)},y=function(e,t){var n=t;/(jpg|gif|png)$/.test(t)&&(n="url("+t+")"),e.canvas.style.background=n,e.canvas.style.backgroundSize="contain",e.currentBackground=t}}()},function(e,t,n){var i={};e.exports=i;var o=n(5),r=n(17),a=n(0);!function(){var e,t,n;("undefined"!=typeof window&&(e=window.requestAnimationFrame||window.webkitRequestAnimationFrame||window.mozRequestAnimationFrame||window.msRequestAnimationFrame,t=window.cancelAnimationFrame||window.mozCancelAnimationFrame||window.webkitCancelAnimationFrame||window.msCancelAnimationFrame),e)||(e=function(e){n=setTimeout((function(){e(a.now())}),1e3/60)},t=function(){clearTimeout(n)});i.create=function(e){var t=a.extend({fps:60,deltaSampleSize:60,counterTimestamp:0,frameCounter:0,deltaHistory:[],timePrev:null,frameRequestId:null,isFixed:!1,enabled:!0},e);return t.delta=t.delta||1e3/t.fps,t.deltaMin=t.deltaMin||1e3/t.fps,t.deltaMax=t.deltaMax||1e3/(.5*t.fps),t.fps=1e3/t.delta,t},i.run=function(t,n){return void 0!==t.positionIterations&&(n=t,t=i.create()),function o(r){t.frameRequestId=e(o),r&&t.enabled&&i.tick(t,n,r)}(),t},i.tick=function(e,t,n){var i,a=t.timing;e.isFixed?i=e.delta:(i=n-e.timePrev||e.delta,e.timePrev=n,e.deltaHistory.push(i),e.deltaHistory=e.deltaHistory.slice(-e.deltaSampleSize),i=(i=(i=Math.min.apply(null,e.deltaHistory))<e.deltaMin?e.deltaMin:i)>e.deltaMax?e.deltaMax:i,e.delta=i);var s={timestamp:a.timestamp};o.trigger(e,"beforeTick",s),e.frameCounter+=1,n-e.counterTimestamp>=1e3&&(e.fps=e.frameCounter*((n-e.counterTimestamp)/1e3),e.counterTimestamp=n,e.frameCounter=0),o.trigger(e,"tick",s),o.trigger(e,"beforeUpdate",s),r.update(t,i),o.trigger(e,"afterUpdate",s),o.trigger(e,"afterTick",s)},i.stop=function(e){t(e.frameRequestId)},i.start=function(e,t){i.run(e,t)}}()},function(e,t,n){var i={};e.exports=i;var o=n(8),r=n(0).deprecated;i.collides=function(e,t){return o.collides(e,t)},r(i,"collides","SAT.collides ➤ replaced by Collision.collides")},function(e,t,n){var i={};e.exports=i;n(1);var o=n(0);i.pathToVertices=function(e,t){"undefined"==typeof window||"SVGPathSeg"in window||o.warn("Svg.pathToVertices: SVGPathSeg not defined, a polyfill is required.");var n,r,a,s,l,c,u,d,p,f,v,y=[],m=0,g=0,x=0;t=t||15;var h=function(e,t,n){var i=n%2==1&&n>1;if(!p||e!=p.x||t!=p.y){p&&i?(f=p.x,v=p.y):(f=0,v=0);var o={x:f+e,y:v+t};!i&&p||(p=o),y.push(o),g=f+e,x=v+t}},b=function(e){var t=e.pathSegTypeAsLetter.toUpperCase();if("Z"!==t){switch(t){case"M":case"L":case"T":case"C":case"S":case"Q":g=e.x,x=e.y;break;case"H":g=e.x;break;case"V":x=e.y}h(g,x,e.pathSegType)}};for(i._svgPathToAbsolute(e),a=e.getTotalLength(),c=[],n=0;n<e.pathSegList.numberOfItems;n+=1)c.push(e.pathSegList.getItem(n));for(u=c.concat();m<a;){if((l=c[e.getPathSegAtLength(m)])!=d){for(;u.length&&u[0]!=l;)b(u.shift());d=l}switch(l.pathSegTypeAsLetter.toUpperCase()){case"C":case"T":case"S":case"Q":case"A":s=e.getPointAtLength(m),h(s.x,s.y,0)}m+=t}for(n=0,r=u.length;n<r;++n)b(u[n]);return y},i._svgPathToAbsolute=function(e){for(var t,n,i,o,r,a,s=e.pathSegList,l=0,c=0,u=s.numberOfItems,d=0;d<u;++d){var p=s.getItem(d),f=p.pathSegTypeAsLetter;if(/[MLHVCSQTA]/.test(f))"x"in p&&(l=p.x),"y"in p&&(c=p.y);else switch("x1"in p&&(i=l+p.x1),"x2"in p&&(r=l+p.x2),"y1"in p&&(o=c+p.y1),"y2"in p&&(a=c+p.y2),"x"in p&&(l+=p.x),"y"in p&&(c+=p.y),f){case"m":s.replaceItem(e.createSVGPathSegMovetoAbs(l,c),d);break;case"l":s.replaceItem(e.createSVGPathSegLinetoAbs(l,c),d);break;case"h":s.replaceItem(e.createSVGPathSegLinetoHorizontalAbs(l),d);break;case"v":s.replaceItem(e.createSVGPathSegLinetoVerticalAbs(c),d);break;case"c":s.replaceItem(e.createSVGPathSegCurvetoCubicAbs(l,c,i,o,r,a),d);break;case"s":s.replaceItem(e.createSVGPathSegCurvetoCubicSmoothAbs(l,c,r,a),d);break;case"q":s.replaceItem(e.createSVGPathSegCurvetoQuadraticAbs(l,c,i,o),d);break;case"t":s.replaceItem(e.createSVGPathSegCurvetoQuadraticSmoothAbs(l,c),d);break;case"a":s.replaceItem(e.createSVGPathSegArcAbs(l,c,p.r1,p.r2,p.angle,p.largeArcFlag,p.sweepFlag),d);break;case"z":case"Z":l=t,c=n}"M"!=f&&"m"!=f||(t=l,n=c)}}},function(e,t,n){var i={};e.exports=i;var o=n(6);n(0);i.create=o.create,i.add=o.add,i.remove=o.remove,i.clear=o.clear,i.addComposite=o.addComposite,i.addBody=o.addBody,i.addConstraint=o.addConstraint}])}));
;
'use strict';
/* ===== La Récré — moteur commun ===== */
const SEATS = [
  { c: '#ff5d73', d: '#a8283f', n: 'Rouge' },
  { c: '#4fa8ff', d: '#1f5fae', n: 'Bleu' },
  { c: '#3fd68a', d: '#178a52', n: 'Vert' },
  { c: '#ffc53d', d: '#b9860c', n: 'Jaune' },
];
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Coins : 0 bas-gauche, 1 haut-droite, 2 haut-gauche, 3 bas-droite
const BC = [[0, 1000], [1000, 0], [0, 0], [1000, 1000]];
const CORNER_ROT = [0, Math.PI, Math.PI, 0];
const OPP = [1, 0, 3, 2];
function anchor(seat, t) { const o = E.OY || 0, y = BC[seat][1] ? 1000 + o : -o; return [lerp(BC[seat][0], 500, t), lerp(y, 500, t)]; } // plateau centré : les coins s'étirent jusqu'aux bords de l'écran

const GAMES = [];
const GMAP = {};
function defGame(g) { g.min = g.min || 2; g.max = g.max || 4; g.input = g.input || 'button'; GAMES.push(g); GMAP[g.id] = g; }

/* ===== Sons ===== */
let AC = null, SOUND = true;
function au() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, slide) {
  const a = au(); if (!a || !SOUND) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
  g.gain.setValueAtTime(v || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v, hp) {
  const a = au(); if (!a || !SOUND) return;
  const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = hp || 1800; s.buffer = b; g.gain.value = v || 0.25;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}
const SFX = {
  tick: () => tone(620, 0.09, 'square', 0.07),
  go: () => { tone(880, 0.18, 'square', 0.09); tone(1320, 0.18, 'triangle', 0.06); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.12), i * 85)),
  big: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 110)),
  bad: () => tone(180, 0.28, 'sawtooth', 0.08, -90),
  hit: () => tone(260, 0.06, 'square', 0.08, -60),
  bounce: () => tone(540, 0.05, 'sine', 0.12),
  pop: () => tone(760, 0.07, 'triangle', 0.12, 300),
  flip: () => tone(1250, 0.035, 'triangle', 0.07),
  tap: () => tone(500, 0.03, 'square', 0.035),
  shot: () => noise(0.25, 0.35, 2500),
  boom: () => { noise(0.4, 0.3, 700); tone(120, 0.35, 'sine', 0.15, -60); },
  fall: () => tone(500, 0.5, 'sine', 0.12, -420),
  goal: () => { noise(0.3, 0.12, 4000); [659, 880, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'square', 0.07), i * 70)); },
};
function sayThen(t, cb) {
  let done = false; const go = () => { if (!done) { done = true; cb && cb(); } };
  E.ev.push('gsay:' + t);
  if (!SOUND || !window.speechSynthesis) { go(); return; }
  try {
    const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.1; u.pitch = 0.9;
    const v = speechSynthesis.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v;
    u.onstart = () => setTimeout(go, 60); u.onerror = go; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(go, 900);
  } catch (e) { go(); }
}
function speak(t) {
  if (!SOUND || !window.speechSynthesis) return;
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.05; u.pitch = 0.9; const v = speechSynthesis.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
function playSfx(n) { if (n.startsWith('gsay:')) { if (E.mode === 'guest') speak(n.slice(5)); return; } if (n.startsWith('say:')) return speak(n.slice(4)); const f = SFX[n]; if (f) try { f(); } catch (e) {} }

/* ===== État du moteur ===== */
const E = {
  g: null, st: null, mode: 'local', V: { rot: 0, mirror: false },
  held: [0, 0, 0, 0], presses: [], taps: [], ev: [], view: {}, raw: [], BW: 1000, BH: 1000,
  running: false, paused: false, mySeat: 0, onOver: null, lastT: 0, sendT: 0,
  cv: null, ctx: null, L: null, ptr: {},
  stick: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, m: 0 })), sb: [null, null, null, null], sendS: 0, flicks: [], drag: [null, null, null, null], tilt: null, touch: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, on: 0 })),
};
function fx(n) { E.ev.push(n); }
function pname(st, s) { const p = st.players[s]; return p.emo + ' ' + p.name; }
function alivePlayers(st) { return st.players.filter((p) => p.alive); }
function win(st, seats, label, dur, give) {
  if (give !== false) for (const s of seats) st.players[s].score++;
  st.phase = 'end'; st.pt = 0; st.banner = label || ''; st.endDur = dur || 1.9;
  st.bseat = seats.length === 1 ? seats[0] : -1;
  fx(seats.length ? 'win' : 'bad');
}

function newState(g, players) {
  const st = {
    id: g.id, players: players.map((p, i) => ({ seat: i, name: p.name, emo: p.emo, bot: p.bot || 0, score: 0, alive: 1 })),
    phase: 'count', pt: 0, time: 0, round: 0, target: g.target || 5, banner: '', endDur: 1.8, over: false, bseat: -1,
  };
  g.init && g.init(st);
  if (g.vcenter && !st.H) st.H = stretchH(g.noCorners ? 40 : undefined);
  g.round(st);
  return st;
}

function startEngine(g, st, mode, opts) {
  opts = opts || {};
  E.g = g; E.st = st; E.mode = mode; E.view = {}; E.held = [0, 0, 0, 0]; E.ptr = {};
  E.stick = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, m: 0 })); E.sb = [null, null, null, null]; E.flicks = []; E.raw = []; E.drag = [null, null, null, null]; E.touch = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, on: 0 })); E.presses = []; E.taps = []; E.ev = [];
  E.mySeat = opts.mySeat || 0; E.paused = false; E.running = true; E.onOver = opts.onOver || null;
  E.overDone = false;
  if (mode === 'local') {
    E.V = { rot: 0, mirror: st ? st.players.some((p) => (p.seat === 1 || p.seat === 2) && !p.bot) : false };
  } else {
    E.V = { rot: g.fixedView ? 0 : g.seatRot ? g.seatRot(E.mySeat) : CORNER_ROT[E.mySeat], mirror: false };
  }
  document.body.classList.add('playing');
  lockOrient(g);
  try { AU.duck = 0.75; musicPlay(musicFor(g)); auVolumes(); } catch (e) {}
  resize();
  E.lastT = performance.now();
  const id = (E.loopId = (E.loopId || 0) + 1);
  const run = (now) => { if (!E.running || E.loopId !== id) return; requestAnimationFrame(run); loop(now); };
  requestAnimationFrame(run);
}
/* Pendant une partie, l'écran ne tourne plus (jeux à inclinaison, téléphone posé à plat…) */
function lockOrient(g) {
  const so = screen.orientation; if (!so || !so.lock) return;
  const want = g.orient === 'landscape' ? 'landscape' : (so.type || '').startsWith('landscape') ? 'landscape' : 'portrait';
  const go = () => so.lock(so.type && so.type.startsWith(want) ? so.type : want).catch(() => {});
  const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!standalone && !document.fullscreenElement && document.documentElement.requestFullscreen && matchMedia('(pointer: coarse)').matches) {
    E.ownFs = true; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(go, go);
  } else go();
}
function stopEngine() { try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {} try { if (E.ownFs && document.fullscreenElement) document.exitFullscreen(); } catch (e) {} E.ownFs = false; E.running = false; document.body.classList.remove('playing'); try { AU.duck = 1; musicPlay('menu'); auVolumes(); } catch (e) {} }

function tick(dt) {
  const st = E.st, g = E.g;
  st.pt += dt; st.time += dt;
  if (st.phase === 'count') {
    const n = 3 - Math.floor(st.pt / 0.7);
    if (n !== st.lc) { st.lc = n; if (n > 0) fx('tick'); }
    if (st.pt >= 2.1) { st.phase = 'play'; st.pt = 0; fx('go'); }
    g.idle && g.idle(st, dt);
  } else if (st.phase === 'play') {
    g.update(st, dt, E.presses, E.held, E.taps, E.stick, E.flicks, E.touch, E.raw);
  } else if (st.phase === 'end') {
    g.idle && g.idle(st, dt);
    if (st.pt >= st.endDur) {
      const best = Math.max(...st.players.map((p) => p.score));
      if (st.over || best >= st.target) { st.phase = 'over'; st.pt = 0; }
      else {
        st.round++; st.players.forEach((p) => (p.alive = 1)); g.round(st);
        st.phase = g.quick ? 'play' : 'count'; st.pt = 0; st.lc = 9;
      }
    }
  }
  E.presses = []; E.taps = []; E.flicks = []; E.raw = [];
}

function ranking(st) {
  const arr = st.players.map((p) => ({ seat: p.seat, name: p.name, emo: p.emo, bot: p.bot, score: p.score }));
  arr.sort((a, b) => b.score - a.score);
  let place = 0;
  arr.forEach((r, i) => { if (i > 0 && r.score < arr[i - 1].score) place = i; r.place = place; });
  return arr;
}

function loop(now) {
  let dt = (now - E.lastT) / 1000; E.lastT = now;
  if (dt > 0.05) dt = 0.05;
  if (dt <= 0) { render(); return; }
  if (E.mode !== 'guest' && E.st && !E.paused && E.st.phase !== 'over') {
    KB.frame();
    tick(dt);
    if (E.ev.length) { E.ev.forEach(playSfx); }
    if (E.mode === 'host') {
      E.sendT += dt;
      if (E.sendT >= 1 / 30 || E.ev.length || E.st.phase === 'over') {
        E.sendT = 0; netBroadcastState(E.st, E.ev);
      }
    }
    E.ev = [];
    if (E.st.phase === 'over' && !E.overDone) {
      E.overDone = true;
      const rk = ranking(E.st);
      setTimeout(() => E.onOver && E.onOver(rk), 150);
    }
  }
  if (E.mode === 'guest') KB.frame();
  render();
}

/* ===== Rendu ===== */
/* Hauteur de plateau adaptée à l'écran en portrait (largeur 1000) */
function stretchH(reserve, maxR) {
  const W = window.innerWidth, H = window.innerHeight;
  if (!(H > W * 1.08)) return 1000;
  // par défaut : bandes haut/bas pour les pastilles des joueurs
  return Math.round(1000 * clamp((H - (reserve === undefined ? 210 : reserve)) / (W - 12), 1, maxR || 1.9) / 10) * 10;
}
function resize() {
  const cv = E.cv; if (!cv) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const rw = window.innerWidth, rh = window.innerHeight, g = E.running ? E.g : null;
  const land = g && g.orient === 'landscape';
  E.rot90 = !!(land && rh > rw * 1.05);
  const W = E.rot90 ? rh : rw, H = E.rot90 ? rw : rh;
  let [BW, BH] = (g && g.board) || [1000, 1000];
  E.SY = 1;
  if (E.st && E.st.H) BH = E.st.H; // plateau réellement plus haut (choisi par l'hôte au début de la partie)
  if (g && g.stretch && !(E.st && E.st.H) && H > W * 1.08) { E.SY = clamp((H - 210) / (W - 12), 1, 1.9); BH = Math.round(1000 * E.SY); }
  E.BW = BW; E.BH = BH;
  E.OY = g && g.vcenter && E.st && E.st.H ? (E.st.H - (g.board ? g.board[1] : 1000)) / 2 : 0; // plateau centré dans un écran plus haut
  cv.width = Math.round(rw * dpr); cv.height = Math.round(rh * dpr);
  cv.style.width = rw + 'px'; cv.style.height = rh + 'px';
  const m = Math.min(W, H), full = g && g.layout === 'full';
  let k;
  if (full || (g && g.stretch) || BH !== BW) k = Math.min((W - 12) / BW, (H - 12) / BH);
  else if (BW === BH) k = (m - 16) / BW;
  else k = Math.min((W - 16) / BW, (H - 16) / BH);
  const bw = BW * k, bh = BH * k, marg = (Math.max(W, H) - (W >= H ? bw : bh)) / 2;
  const R = clamp(Math.min(m * 0.15, Math.max(marg, 60) * 0.45), 44, 96);
  E.L = { W, H, rw, rh, dpr, k, bw, bh, S: Math.min(bw, bh), bx: (W - bw) / 2, by: (H - bh) / 2, R, land: W >= H };
}
function vpt(x, y) { return E.rot90 ? [y, E.L.rw - x] : [x, y]; }
function cornerXY(ci) {
  const { W, H, R } = E.L, p = R + 14;
  return [[p, H - p], [W - p, p], [p, p], [W - p, H - p]][ci];
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

function say(c, text, y, size, col, opts) {
  opts = opts || {};
  const V = E.V;
  const rots = V.mirror && !opts.single ? [0, Math.PI] : [-V.rot];
  if (rots.length === 2 && Math.abs(y) < size * 0.72) y = size * 0.72;
  c.save();
  c.font = `${opts.weight || 900} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const r of rots) {
    c.save(); c.translate(E.BW / 2, E.BH / 2 - (E.inDraw ? E.OY || 0 : 0)); c.rotate(r);
    if (opts.box) {
      const w = c.measureText(text).width + size * 1.1, h = size * 1.6;
      c.fillStyle = opts.box; rr(c, -w / 2, y - h / 2, w, h, h / 2); c.fill();
    }
    c.lineWidth = size * 0.16; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineJoin = 'round';
    if (!opts.noStroke) c.strokeText(text, 0, y);
    c.fillStyle = col || '#fff'; c.fillText(text, 0, y);
    c.restore();
  }
  c.restore();
}
const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Segoe UI", Roboto, system-ui, sans-serif';

function render() {
  if (E.st && E.st.H && E.BH !== E.st.H) resize();
  const c = E.ctx, L = E.L; if (!c || !L) return;
  const { W, H, dpr, k, bw, bh, bx, by } = L, BW = E.BW, BH = E.BH;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (E.rot90) { c.translate(L.rw, 0); c.rotate(Math.PI / 2); }
  const g0 = c.createLinearGradient(0, 0, W, H);
  g0.addColorStop(0, '#141833'); g0.addColorStop(1, '#0b0d1c');
  c.fillStyle = g0; c.fillRect(0, 0, W, H);
  const st = E.st, g = E.g;
  if (!st) {
    c.fillStyle = '#fff'; c.font = `800 22px ${FONT}`; c.textAlign = 'center';
    c.fillText('Connexion à la partie…', W / 2, H / 2); return;
  }
  // plateau
  c.save();
  c.translate(bx + bw / 2, by + bh / 2); c.rotate(E.V.rot); c.scale(k, k); c.translate(-BW / 2, -BH / 2);
  c.save(); rr(c, 0, 0, BW, BH, 46); c.clip();
  if (E.OY) { c.fillStyle = g.bandBg || (g.grad ? g.grad[1] : '#111'); c.fillRect(0, 0, E.BW, E.BH); }
  c.save(); if (E.OY) c.translate(0, E.OY); E.inDraw = true;
  try { g.draw(c, st, E.view); } catch (e) { console.error(e); }
  E.inDraw = false; c.restore();
  // surcouches
  if (st.phase === 'count') {
    const n = 3 - Math.floor(st.pt / 0.7);
    c.fillStyle = 'rgba(8,10,25,.35)'; c.fillRect(0, 0, BW, BH);
    if (st.round === 0) say(c, g.name, -150, 64, '#fff');
    const k = 1 + (st.pt % 0.7) * 0.5;
    say(c, n > 0 ? String(n) : 'GO', 40, 150 * k, '#ffd84a');
  } else if (st.phase === 'end' || st.phase === 'over') {
    if (st.banner) {
      const col = st.bseat >= 0 ? SEATS[st.bseat].c : '#ffffff';
      say(c, st.banner, E.V.mirror ? 90 : 0, st.banner.length > 22 ? 38 : 48, col, { box: 'rgba(10,12,30,.82)' });
    }
  }
  c.restore();
  c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.12)'; rr(c, 0, 0, BW, BH, 46); c.stroke();
  c.restore();
  if (g.layout !== 'full' && !g.noCorners) drawCorners(c, st, g);
  if (g.input === 'flick' && !g.flickSeat && !g.sling) for (let i = 0; i < 4; i++) { const d = E.drag[i]; if (!d) continue; c.save(); c.strokeStyle = SEATS[i].c; c.lineWidth = 6; c.lineCap = 'round'; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(d.sx, d.sy); c.lineTo(d.x, d.y); c.stroke(); c.setLineDash([]); c.fillStyle = SEATS[i].c; c.beginPath(); c.arc(d.x, d.y, 14, 0, TAU); c.fill(); c.restore(); }
  // bouton pause
  const pb = pauseBtn();
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10;
  c.fillStyle = 'rgba(12,14,32,.85)'; c.beginPath(); c.arc(pb[0], pb[1], 26, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  c.fillStyle = '#fff';
  if (E.mode === 'local') { c.fillRect(pb[0] - 8, pb[1] - 9, 6, 18); c.fillRect(pb[0] + 2, pb[1] - 9, 6, 18); }
  else { c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✕', pb[0], pb[1] + 1); }
  c.restore();
}
function pauseBtn() { const L = E.L; if (E.g && E.g.layout === 'full') return [L.bx + 40, L.by + 40]; return L.land ? [Math.max(30, L.bx / 2), L.H / 2] : [L.W / 2, Math.max(30, L.by / 2)]; }

function badgeXY(ci) {
  const L = E.L, [x, y] = cornerXY(ci), d = L.R * 1.6;
  const sx = x < L.W / 2 ? 1 : -1, sy = y < L.H / 2 ? 1 : -1;
  const room = L.land ? L.H / 2 - L.R * 2.4 : L.by - L.R * 2.2;
  return room > 0 || !L.land ? [x, y + sy * Math.min(d, Math.max(L.R * 1.25, L.land ? d : L.by - (L.R + 14) - L.R * 0.45))] : [x + sx * d, y];
}
function drawCorners(c, st, g) {
  const L = E.L, R = L.R;
  for (const p of st.players) {
    let ci = p.seat; if (E.V.rot) ci = OPP[ci];
    const [x, y] = cornerXY(ci);
    const mine = E.mode === 'local' ? !p.bot : p.seat === E.mySeat;
    const rot = E.mode === 'local' ? CORNER_ROT[ci] : 0;
    const col = SEATS[p.seat];
    const pressed = E.mode === 'local' ? E.held[p.seat] : (p.seat === E.mySeat && E.held[p.seat]);
    const r = mine && g.input !== 'touch' ? R : R * 0.62;
    const alpha = p.alive || st.phase !== 'play' ? 1 : 0.4;
    // pastille de score, à côté du bouton
    const [bx2, by2] = badgeXY(ci);
    c.save(); c.translate(bx2, by2); c.rotate(rot); c.globalAlpha = alpha;
    const sc = g.scoreText ? g.scoreText(st, p) : String(p.score);
    c.font = `900 ${R * 0.5}px ${FONT}`;
    const bw = Math.max(R * 1.1, c.measureText(sc).width + R * 0.6), bh = R * 0.72;
    c.fillStyle = 'rgba(12,14,32,.9)'; rr(c, -bw / 2, -bh / 2, bw, bh, bh / 2); c.fill();
    c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sc, 0, 2);
    c.restore();
    // bouton ou stick
    const stick = g.input === 'stick' && mine;
    c.save(); c.globalAlpha = alpha;
    if (stick) {
      const base = E.sb[p.seat] || [x, y], rs = R * 1.05, sv = E.stick[p.seat];
      const sx0 = sv.x, sy0 = sv.y;
      c.fillStyle = col.d + 'aa'; c.beginPath(); c.arc(base[0], base[1], rs, 0, TAU); c.fill();
      c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(base[0] + Math.cos(a) * rs * 0.62, base[1] + Math.sin(a) * rs * 0.62); c.lineTo(base[0] + Math.cos(a) * rs * 0.85, base[1] + Math.sin(a) * rs * 0.85); c.stroke(); }
      const nx = base[0] + (E.V.rot ? -sx0 : sx0) * rs * 0.6, ny = base[1] + (E.V.rot ? -sy0 : sy0) * rs * 0.6;
      c.shadowColor = col.c; c.shadowBlur = sv.m > 0 ? 26 : 10;
      const gr = c.createRadialGradient(nx - R * 0.15, ny - R * 0.2, 4, nx, ny, R * 0.55);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, col.c); gr.addColorStop(1, col.d);
      c.fillStyle = gr; c.beginPath(); c.arc(nx, ny, R * 0.55, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.save(); c.translate(nx, ny); c.rotate(rot); c.font = `${R * 0.5}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.emo, 0, 2); c.restore();
    } else {
      c.translate(x, y); c.rotate(rot);
      if (mine && g.input === 'button') { c.shadowColor = col.c; c.shadowBlur = pressed ? 34 : 14; }
      const gr = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r);
      gr.addColorStop(0, pressed ? '#fff' : col.c); gr.addColorStop(1, col.d);
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, pressed ? r * 0.94 : r, 0, TAU); c.fill();
      c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${r * 0.8}px ${FONT}`; c.fillStyle = '#fff';
      c.fillText(p.bot ? '🤖' : p.emo, 0, r * 0.04);
    }
    c.restore();
  }
}

/* ===== Entrées ===== */
function toBoard(x, y) {
  const L = E.L, k = L.k;
  let dx = (x - (L.bx + L.bw / 2)) / k, dy = (y - (L.by + L.bh / 2)) / k;
  const r = -E.V.rot, cs = Math.cos(r), sn = Math.sin(r);
  return [dx * cs - dy * sn + E.BW / 2, (dx * sn + dy * cs + E.BH / 2) / (E.SY || 1) - (E.OY || 0)];
}
function seatAt(x, y) {
  const st = E.st, L = E.L; let best = -1, bd = 1e9;
  for (const p of st.players) {
    if (p.bot) continue;
    let ci = p.seat; if (E.V.rot) ci = OPP[ci];
    const [cx, cy] = cornerXY(ci), d = dist(x, y, cx, cy);
    if (d < bd) { bd = d; best = p.seat; }
  }
  // zone généreuse : le quart d'écran du joueur
  return bd < Math.max(L.R * 2.2, Math.min(L.W, L.H) * 0.42) ? best : -1;
}
function inBoard(x, y) { const [bx, by] = toBoard(x, y); return bx >= 0 && bx <= E.BW && by >= -(E.OY || 0) && by <= E.BH / (E.SY || 1) - (E.OY || 0); }

function pDown(x, y, id) {
  au();
  if (!E.running || !E.st) return;
  const pb = pauseBtn();
  if (dist(x, y, pb[0], pb[1]) < 30) { UI.pause(); return; }
  if (E.paused) return;
  const g = E.g;
  if (g.input === 'raw') { const [bx, by] = toBoard(x, y); E.ptr[id] = 1; rawEv('d', id, bx, by); return; }
  if (E.mode === 'local') {
    if (g.input === 'tap' && inBoard(x, y)) { const [bx, by] = toBoard(x, y); E.taps.push({ seat: -1, x: bx, y: by }); return; }
    if (g.input === 'touch') {
      const [bx, by] = toBoard(x, y); let s = g.touchSeat ? g.touchSeat(E.st, bx, by) : seatAt(x, y);
      if (s < 0 || !E.st.players[s] || E.st.players[s].bot) return;
      E.ptr[id] = s; E.touch[s] = { x: bx, y: by, on: 1 }; return;
    }
    if (g.tilt && E.tilt && E.tilt.on) { tiltRecal(); playSfx('click'); return; }
    let s = g.input === 'flick' && g.flickSeat ? g.flickSeat(E.st, ...toBoard(x, y)) : seatAt(x, y);
    if (s < 0 && E.ptype === 'mouse') { const hs = KB.humans(); if (hs.length === 1) s = hs[0]; }
    if (s < 0) return;
    if (g.input === 'stick') { if (Object.values(E.ptr).includes(s)) return; E.ptr[id] = s; E.sb[s] = [x, y]; setStick(s, x, y); return; }
    if (g.input === 'flick') { E.ptr[id] = s; E.drag[s] = { sx: x, sy: y, x, y, pts: [[x, y, performance.now()]] }; return; }
    E.ptr[id] = s; E.held[s] = 1; E.presses.push(s); playSfx('tap');
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
  } else {
    const s = E.mySeat;
    if (g.input === 'tap') {
      if (!inBoard(x, y)) return;
      const [bx, by] = toBoard(x, y);
      if (E.mode === 'host') E.taps.push({ seat: s, x: bx, y: by }); else netSend({ t: 'in', k: 't', x: bx, y: by });
      return;
    }
    if (g.input === 'touch') { const [bx, by] = toBoard(x, y); E.ptr[id] = s; E.touch[s] = { x: bx, y: by, on: 1 }; sendTouch(s, 1); return; }
    if (g.tilt && E.tilt && E.tilt.on) { tiltRecal(); playSfx('click'); return; }
    if (g.input === 'stick') { E.ptr[id] = s; E.sb[s] = [x, y]; setStick(s, x, y); return; }
    if (g.input === 'flick') { E.ptr[id] = s; E.drag[s] = { sx: x, sy: y, x, y, pts: [[x, y, performance.now()]] }; return; }
    E.ptr[id] = s; E.held[s] = 1; playSfx('tap');
    if (E.mode === 'host') E.presses.push(s); else netSend({ t: 'in', k: 'd' });
  }
}
function setStick(s, x, y, force) {
  const b = E.sb[s]; if (!b) return;
  const rs = E.L.R * 1.05; let dx = x - b[0], dy = y - b[1]; const d = Math.hypot(dx, dy);
  const m = Math.min(1, d / rs); if (d > 0) { dx /= d; dy /= d; }
  const r = -E.V.rot, c0 = Math.cos(r), s0 = Math.sin(r);
  E.stick[s] = { x: (dx * c0 - dy * s0) * m, y: (dx * s0 + dy * c0) * m, m };
  if (E.mode === 'guest') { const now = performance.now(); if (force || now - E.sendS > 35) { E.sendS = now; netSend({ t: 'in', k: 's', x: E.stick[s].x, y: E.stick[s].y }); } }
}
function sendTouch(s, force) {
  if (E.mode !== 'guest') return; const now = performance.now();
  if (force || now - E.sendS > 33) { E.sendS = now; const t = E.touch[s]; netSend({ t: 'in', k: 'p', x: Math.round(t.x), y: Math.round(t.y), on: t.on }); }
}
function rawEv(ty, id, x, y, force) {
  if (E.mode === 'guest') { const now = performance.now(); if (ty === 'm' && !force && now - E.sendS < 30) return; E.sendS = now; netSend({ t: 'in', k: 'r', ty, id, x: Math.round(x), y: Math.round(y) }); return; }
  E.raw.push({ seat: E.mode === 'local' ? -1 : E.mySeat, ty, id, x, y });
}
function pMove(x, y, id) {
  if (E.g && E.g.input === 'raw') { if (E.ptr[id] !== undefined) { const [bx, by] = toBoard(x, y); rawEv('m', id, bx, by); } return; }
  const s = E.ptr[id]; if (s === undefined || !E.g) return;
  if (E.g.input === 'touch') { const [bx, by] = toBoard(x, y); E.touch[s] = { x: bx, y: by, on: 1 }; sendTouch(s); return; }
  if (E.g.input === 'stick') setStick(s, x, y);
  else if (E.g.input === 'flick' && E.drag[s]) { const d = E.drag[s]; d.x = x; d.y = y; d.pts.push([x, y, performance.now()]); if (d.pts.length > 12) d.pts.shift(); }
}
function endFlick(s) {
  const d = E.drag[s]; E.drag[s] = null; if (!d) return;
  const now = performance.now(), pts = d.pts.filter((q) => now - q[2] < 110);
  const a = pts.length >= 2 ? pts[0] : [d.sx, d.sy, now - 200];
  const dt = Math.max(0.016, (now - a[2]) / 1000), k = E.L.k;
  let vx = (d.x - a[0]) / dt / k, vy = (d.y - a[1]) / dt / k;
  const sp = Math.hypot(vx, vy) || 1, far = Math.hypot(d.x - d.sx, d.y - d.sy);
  if (E.g.sling ? far < 14 : (sp < 120 || far < 12)) return; // « fronde » : on tire en relâchant, même sans élan
  const ns = clamp(sp * 0.33, 180, 1500); vx *= ns / sp; vy *= ns / sp;
  const r = -E.V.rot, c0 = Math.cos(r), s0 = Math.sin(r), bx = vx * c0 - vy * s0, by = vx * s0 + vy * c0;
  const [px, py] = toBoard(d.x, d.y), [sx, sy] = toBoard(d.sx, d.sy); // où le doigt a commencé et lâché
  if (E.mode === 'guest') netSend({ t: 'in', k: 'f', x: bx, y: by, px, py, sx, sy }); else E.flicks.push({ seat: s, vx: bx, vy: by, px, py, sx, sy });
}
function pUp(id) {
  const s = E.ptr[id]; if (s === undefined) return; delete E.ptr[id];
  if (E.g && E.g.input === 'raw') { rawEv('u', id, 0, 0, 1); return; }
  if (E.g && E.g.input === 'flick') { endFlick(s); return; }
  if (E.g && E.g.input === 'touch') { E.touch[s].on = 0; sendTouch(s, 1); return; }
  if (E.g && E.g.input === 'stick') { E.sb[s] = null; E.stick[s] = { x: 0, y: 0, m: 0 }; if (E.mode === 'guest') netSend({ t: 'in', k: 's', x: 0, y: 0 }); return; }
  if (Object.values(E.ptr).includes(s)) return;
  E.held[s] = 0;
  if (E.mode === 'guest') netSend({ t: 'in', k: 'u' });
}
function hostInput(seat, d) {
  if (!E.st || E.mode !== 'host') return;
  if (d.k === 'd') { E.held[seat] = 1; E.presses.push(seat); }
  else if (d.k === 'u') E.held[seat] = 0;
  else if (d.k === 't') E.taps.push({ seat, x: +d.x, y: +d.y });
  else if (d.k === 'r') { const ty = String(d.ty); E.raw.push({ seat, ty, id: ty[0] === 'k' ? String(d.id) : 'n' + d.id, x: +d.x || 0, y: +d.y || 0 }); }
  else if (d.k === 'p') E.touch[seat] = { x: clamp(+d.x || 0, -500, 1500), y: clamp(+d.y || 0, -500, 1500), on: d.on ? 1 : 0 };
  else if (d.k === 'f') E.flicks.push({ seat, vx: clamp(+d.x || 0, -1500, 1500), vy: clamp(+d.y || 0, -1500, 1500), px: +d.px, py: +d.py, sx: +d.sx, sy: +d.sy });
  else if (d.k === 's') { const x = clamp(+d.x || 0, -1, 1), y = clamp(+d.y || 0, -1, 1); E.stick[seat] = { x, y, m: Math.min(1, Math.hypot(x, y)) }; }
}
function tiltStart() {
  const go = () => {
    E.tilt = { on: true, b0: null, g0: null, got: false };
    setTimeout(() => { if (E.tilt && !E.tilt.got) E.tilt.on = false; }, 1500);
    if (!E._tiltL) { E._tiltL = 1; window.addEventListener('deviceorientation', (e) => {
      const T = E.tilt; if (!T || !T.on || !E.running || e.beta === null) return;
      T.got = true; if (T.b0 === null) { T.b0 = e.beta; T.g0 = e.gamma; }
      let gx = (e.gamma - T.g0) / 22, gy = (e.beta - T.b0) / 22;
      const ang = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI / 180;
      const x = gx * Math.cos(ang) + gy * Math.sin(ang), y = -gx * Math.sin(ang) + gy * Math.cos(ang);
      const m = Math.min(1, Math.hypot(x, y)), d = Math.hypot(x, y) || 1, s = E.mode === 'local' ? 0 : E.mySeat;
      const r = -E.V.rot, sx = x / d * m, sy = y / d * m;
      E.stick[s] = { x: sx * Math.cos(r) - sy * Math.sin(r), y: sx * Math.sin(r) + sy * Math.cos(r), m };
      if (E.mode === 'guest') { const now = performance.now(); if (now - E.sendS > 35) { E.sendS = now; netSend({ t: 'in', k: 's', x: E.stick[s].x, y: E.stick[s].y }); } }
    }); }
  };
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') return DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') go(); return r === 'granted'; }).catch(() => false);
  } catch (e) {}
  if (!('DeviceOrientationEvent' in window)) return Promise.resolve(false);
  go(); return Promise.resolve(true);
}
function tiltStop() { if (E.tilt) E.tilt.on = false; }
function tiltRecal() { if (E.tilt) { E.tilt.b0 = null; E.tilt.g0 = null; } }
/* ---------- Clavier et souris (PC) ---------- */
const KB_SETS = [
  { dirs: { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] }, btn: ['Space', 'KeyE'], act: ['KeyF', 'KeyR'] },
  { dirs: { ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowRight: [1, 0] }, btn: ['Enter', 'NumpadEnter'], act: ['ShiftRight', 'ControlRight'] },
  { dirs: { KeyI: [0, -1], KeyJ: [-1, 0], KeyK: [0, 1], KeyL: [1, 0] }, btn: ['KeyH'], act: ['KeyU'] },
  { dirs: { Numpad8: [0, -1], Numpad4: [-1, 0], Numpad5: [0, 1], Numpad6: [1, 0] }, btn: ['Numpad0'], act: ['NumpadDecimal'] },
];
const KB = {
  kd: {},
  humans() { if (!E.st) return []; return E.mode === 'local' ? E.st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; },
  find(code) { for (let k = 0; k < 4; k++) { const S = KB_SETS[k]; if (S.dirs[code]) return { k, t: 'dir', v: S.dirs[code] }; if (S.btn.includes(code)) return { k, t: 'btn' }; if (S.act.includes(code)) return { k, t: 'act' }; } return null; },
  seatOf(k) { const h = KB.humans(); if (!h.length) return -1; if (E.mode !== 'local' || h.length === 1) return h[0]; return h[k] === undefined ? -1 : h[k]; },
  isGameKey(code) { return !!KB.find(code); },
  dirOf(k) { let x = 0, y = 0; for (const c in KB.kd) { const f = KB.find(c); if (f && f.k === k && f.t === 'dir') { x += f.v[0]; y += f.v[1]; } } return [x, y]; },
  seatDir(s) { let x = 0, y = 0; for (let k = 0; k < 4; k++) if (KB.seatOf(k) === s) { const [a, b] = KB.dirOf(k); x += a; y += b; } return [clamp(x, -1, 1), clamp(y, -1, 1)]; },
  down(code) {
    const f = KB.find(code); if (!f) return false; const s = KB.seatOf(f.k); if (s < 0 || !E.st || !E.st.players[s] || E.st.players[s].bot) return true;
    KB.kd[code] = 1; const g = E.g;
    if (g.input === 'raw') { const a = f.t === 'dir' ? (f.v[0] < 0 ? 'left' : f.v[0] > 0 ? 'right' : f.v[1] < 0 ? 'jump' : 'act') : f.t === 'btn' ? 'act' : 'jump'; rawEv('kd', f.k + ':' + a, 0, 0, 1); return true; }
    if (f.t === 'btn' || f.t === 'act') {
      if (g.input === 'button') { E.ptr['k' + code] = s; E.held[s] = 1; if (E.mode === 'guest') netSend({ t: 'in', k: 'd' }); else E.presses.push(s); playSfx('tap'); }
      return true;
    }
    KB.sync(s); return true;
  },
  up(code) {
    const f = KB.find(code); if (!f || !KB.kd[code]) return; delete KB.kd[code]; const s = KB.seatOf(f.k);
    if (E.g.input === 'raw') { const a = f.t === 'dir' ? (f.v[0] < 0 ? 'left' : f.v[0] > 0 ? 'right' : f.v[1] < 0 ? 'jump' : 'act') : f.t === 'btn' ? 'act' : 'jump'; rawEv('ku', f.k + ':' + a, 0, 0, 1); return; }
    if (f.t !== 'dir') { if (E.ptr['k' + code] !== undefined) pUp('k' + code); return; }
    if (s >= 0) KB.sync(s);
  },
  sync(s) { // stick depuis le clavier
    if (E.g.input !== 'stick') return;
    const [x, y] = KB.seatDir(s), d = Math.hypot(x, y) || 1, m = Math.min(1, Math.hypot(x, y));
    E.stick[s] = { x: x / d * m, y: y / d * m, m };
    if (E.mode === 'guest') netSend({ t: 'in', k: 's', x: E.stick[s].x, y: E.stick[s].y });
  },
  frame() { // toucher direct piloté au clavier
    const g = E.g; if (!g || g.input !== 'touch' || !g.ctrlPos || !E.st) return;
    for (const s of KB.humans()) {
      const [x, y] = KB.seatDir(s), p = E.st.players[s];
      if (!p || p.bot) continue;
      if (x || y) { const [px, py] = g.ctrlPos(E.st, s); E.touch[s] = { x: px + x * 220, y: py + y * 220, on: 1 }; sendTouch(s); E._kt = (E._kt || 0) | (1 << s); }
      else if (E._kt & (1 << s)) { E._kt &= ~(1 << s); if (E.hover !== s) { E.touch[s].on = 0; sendTouch(s, 1); } }
    }
  },
  reset() { for (const c in KB.kd) KB.up(c); KB.kd = {}; },
};
function pHover(x, y) {
  const g = E.g; if (!E.running || !g || g.input !== 'touch' || !E.st || E.paused) return;
  const [bx, by] = toBoard(x, y), hs = KB.humans(); if (!hs.length) return;
  let s = hs.length === 1 ? hs[0] : g.touchSeat ? g.touchSeat(E.st, bx, by) : hs[0];
  if (s < 0 || !E.st.players[s] || E.st.players[s].bot) return;
  if (E.hover !== undefined && E.hover !== s) { E.touch[E.hover].on = 0; sendTouch(E.hover, 1); }
  E.hover = s; E.touch[s] = { x: bx, y: by, on: 1 }; sendTouch(s);
}
function initInput() {
  const cv = E.cv;
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const [x, y] = vpt(e.clientX, e.clientY); E.ptype = e.pointerType; pDown(x, y, e.pointerId); }, { passive: false });
  cv.addEventListener('pointermove', (e) => { e.preventDefault(); const [x, y] = vpt(e.clientX, e.clientY); if (e.pointerType === 'mouse' && !e.buttons) pHover(x, y); else pMove(x, y, e.pointerId); }, { passive: false });
  const up = (e) => pUp(e.pointerId);
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => { if (!E.running || !E.g) return; if (e.key === 'Escape') { UI.pause(); return; } if (e.repeat) { if (KB.isGameKey(e.code)) e.preventDefault(); return; } if (KB.down(e.code)) e.preventDefault(); });
  window.addEventListener('keyup', (e) => { if (E.running && E.g) KB.up(e.code); });
  window.addEventListener('blur', () => KB.reset());
  cv.addEventListener('pointerleave', () => { if (E.hover !== undefined && E.g && E.g.input === 'touch') { E.touch[E.hover].on = 0; sendTouch(E.hover, 1); E.hover = undefined; } });
  window.addEventListener('resize', resize);
}
/* Plateaux « plein écran » : coins du plateau haut (st.H) et bandeaux des joueurs autour d'un plateau centré */
function anchorH(st, seat, t) { if (E.OY) return anchor(seat, t); const H = st.H || 1000, c = [[0, H], [1000, 0], [0, 0], [1000, H]][seat]; return [lerp(c[0], 500, t), lerp(c[1], H / 2, t)]; }
function bandPanels(c, st, info, opts) { // à appeler dans draw d'un jeu vcenter : bandeaux au-dessus et au-dessous du plateau carré
  const oy = E.OY || 0, base = (E.g.board ? E.g.board[1] : 1000); if (oy < 70) return false;
  const h = Math.min(150, oy - 16);
  for (const p of st.players) {
    const top = p.seat === 1 || p.seat === 2, left = p.seat === 0 || p.seat === 2, duo = st.players.length === 2;
    const w = duo ? 640 : 470, x = duo ? 180 : left ? 15 : 515, y = top ? -oy + (oy - h) / 2 : base + (oy - h) / 2;
    const act = opts && opts.active === p.seat, col = SEATS[p.seat];
    c.save(); c.translate(x + w / 2, y + h / 2); if (E.mode === 'local' && top) c.rotate(Math.PI);
    if (act) { c.shadowColor = col.c; c.shadowBlur = 30; }
    c.fillStyle = act ? col.c : col.d; rr(c, -w / 2, -h / 2, w, h, 28); c.fill(); c.shadowBlur = 0;
    c.lineWidth = 5; c.strokeStyle = act ? '#fff' : col.c; c.stroke();
    const e = h * 0.55; emoji(c, p.bot ? '🤖' : p.emo, -w / 2 + e * 0.9, 0, e, 0);
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const sub = info ? info(p) : '';
    c.font = `900 ${Math.min(40, h * 0.3)}px ${FONT}`; c.fillText(p.name.slice(0, 10), -w / 2 + e * 1.8, sub ? -h * 0.17 : 0);
    if (sub) { c.font = `800 ${Math.min(30, h * 0.22)}px ${FONT}`; c.globalAlpha = 0.9; c.fillText(sub, -w / 2 + e * 1.8, h * 0.2); c.globalAlpha = 1; }
    c.restore();
  }
  return true;
}

'use strict';
/* ===== Les mini-jeux ===== */
function bgGrad(c, a, b) {
  const g = c.createRadialGradient(500, 420, 80, 500, 500, 760);
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; const o = E.inDraw ? E.OY || 0 : 0; c.fillRect(0, -o, Math.max(1000, E.BW || 1000), Math.max(1000, E.BH || 1000));
}
function emoji(c, e, x, y, size, rot) {
  c.save(); c.translate(x, y); c.rotate(rot === undefined ? -E.V.rot : rot);
  c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 0, size * 0.04); c.restore();
}
function viewRot(seat) { // rotation pour qu'un élément "regarde" son joueur
  return E.mode === 'local' ? CORNER_ROT[seat] : -E.V.rot;
}
const BOTLV = ['', 'Facile', 'Moyen', 'Fort'];

/* ---------- 1. DÉGAINE ---------- */
const DG_DECOY = [['🍂', 'FEUILLE !'], ['🎉', 'FÊTE !'], ['🧚', 'FÉE !'], ['🐂', 'BŒUF !'], ['🖊️', 'FEUTRE !'], ['🔨', 'FER !'], ['🤏', 'PEU !'], ['🧶', 'FIL !'], ['🍌', 'BANANE !'], ['🐔', 'POULET !'], ['🥖', 'BAGUETTE !'], ['🎆', 'FEU d’artifice !'], ['🐸', 'GRENOUILLE !'], ['🎈', 'BALLON !'], ['🧀', 'FROMAGE !'], ['🦆', 'CANARD !'], ['🌋', 'FEUX… de joie ? Non !'], ['🚦', 'FEU rouge !'], ['🐟', 'FLEUVE !'], ['💐', 'FLEUR !']];
defGame({
  id: 'degaine', vcenter: true, name: 'Dégaine', icon: '🤠', cat: 'reflexes', music: 'western', min: 2, max: 4, target: 5,
  grad: ['#ff9a4d', '#c2412d'],
  tag: 'Tire au pistolet, pas au poulet',
  how: 'Le shérif annonce des mots (à voix haute si le son est activé). Tire UNIQUEMENT sur « FEU ! » avec le pistolet 🔫. FEUILLE, FÊTE, BŒUF, POULET… sont des pièges : tire dessus et tu es éliminé pour la manche.',
  round(st) {
    st.ev = null; st.et = 0; st.next = rnd(1.4, 2.6); st.fire = false; st.ft = 0; st.out = [0, 0, 0, 0]; st.why = ['', '', '', '']; st.shot = -1;
    const r = Math.random(); st.left = r < 0.15 ? 0 : r < 0.4 ? 1 : r < 0.7 ? 2 : r < 0.9 ? 3 : 4;
    st.players.forEach((p) => { p._rt = 99; });
  },
  update(st, dt, pr) {
    if (st.ev && !st.ev.pend) st.et += dt;
    if (!st.fire) {
      if (st.ev && st.et > 0.95) { st.ev = null; }
      st.next -= dt;
      if (st.next <= 0 && !st.ev) {
        st.et = 0;
        if (st.left > 0) {
          st.left--; const d = pick(DG_DECOY); const ev = { e: d[0], t: d[1], real: 0, pend: 1 }; st.ev = ev; st.next = rnd(1.1, 2.2); sayThen(d[1].replace(/[!…]/g, ''), () => { ev.pend = 0; st.et = 0; fx('pop'); });
          for (const p of st.players) if (p.bot) p._rt = Math.random() < [0, 0.22, 0.09, 0.03][p.bot] ? rnd(0.25, 0.55) : 99;
        } else {
          const ev = { e: '🔫', t: 'FEU !', real: 1, pend: 1 }; st.ev = ev; sayThen('Feu !', () => { if (st.ev !== ev) return; ev.pend = 0; st.fire = true; st.ft = 0; st.et = 0; fx('shot'); });
          for (const p of st.players) if (p.bot) p._rt = [0, rnd(0.5, 0.8), rnd(0.36, 0.5), rnd(0.27, 0.36)][p.bot];
        }
      }
    } else st.ft += dt;
    for (const p of st.players) if (p.bot && !st.out[p.seat] && st.ev && !st.ev.pend && st.et >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.out[s] || st.phase !== 'play') continue;
      if (!st.fire) {
        st.out[s] = 1; st.why[s] = st.ev && !st.ev.pend ? st.ev.e : '⏳'; fx('bad');
        const alive = st.players.filter((p) => !st.out[p.seat]);
        if (alive.length === 1) { win(st, [alive[0].seat], pname(st, alive[0].seat) + ' gagne !'); return; }
        if (alive.length === 0) { win(st, [], 'Tout le monde a tiré trop tôt !'); return; }
      } else {
        st.shot = s; fx('hit');
        win(st, [s], `${pname(st, s)} : ${Math.round(st.ft * 1000)} ms`);
        return;
      }
    }
  },
  draw(c, st) {
    const fire = st.fire && st.phase !== 'count';
    const sky = c.createLinearGradient(0, 0, 0, 1000);
    sky.addColorStop(0, fire ? '#ff3b30' : '#ffb366'); sky.addColorStop(0.55, fire ? '#ff7a2f' : '#ff8a4c'); sky.addColorStop(1, '#8a3b22');
    c.fillStyle = sky; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = 'rgba(90,35,20,.45)';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(120 + i * 160, 880 + (i % 2) * 40, 140, 50, 0, 0, TAU); c.fill(); }
    emoji(c, '🌵', 150, 560, 80); emoji(c, '🌵', 860, 470, 64);
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.2);
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, 74, 0, TAU); c.fill();
      c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke();
      emoji(c, st.out && st.out[p.seat] ? '💀' : st.shot === p.seat ? '💥' : '🤠', x, y, 88, viewRot(p.seat));
      if (st.out && st.out[p.seat] && st.why[p.seat]) emoji(c, st.why[p.seat], x + 60, y - 60, 52, viewRot(p.seat));
    }
    c.fillStyle = 'rgba(255,248,230,.95)'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24;
    c.beginPath(); c.arc(500, 500, 230, 0, TAU); c.fill(); c.shadowBlur = 0;
    c.lineWidth = 12; c.strokeStyle = fire ? '#d62d3a' : '#8a5a34'; c.stroke();
    if (st.phase === 'play' || st.phase === 'end') {
      if (st.ev && !st.ev.pend) {
        const k = Math.min(1, st.et / 0.12);
        emoji(c, st.ev.e, 500, 500, 230 * (0.6 + 0.4 * k), -E.V.rot);
        say(c, st.ev.t, 290, st.ev.real ? 90 : 56, st.ev.real ? '#ff3b30' : '#fff');
      } else say(c, 'Patientez…', 0, 64, 'rgba(120,70,40,' + (0.6 + 0.4 * Math.sin(st.time * 5)) + ')', { noStroke: true });
    }
  },
});

/* ---------- 2. TIR À LA CORDE ---------- */
defGame({
  id: 'corde', vcenter: true, name: 'Tir à la corde', icon: '🪢', cat: 'reflexes', min: 2, max: 4, target: 3,
  grad: ['#c9a36b', '#7a5427'],
  tag: 'Tape, tape, tape !',
  how: 'Tape le plus vite possible sur ton bouton pour tirer le nœud jusque dans ta zone.',
  round(st) { st.x = 500; st.y = 500; st.vx = 0; st.vy = 0; st.pl = [0, 0, 0, 0]; st.zr = 205; st.players.forEach((p) => (p._nt = rnd(0.2, 0.5))); },
  update(st, dt, pr) {
    for (const p of st.players) {
      if (!p.bot) continue;
      p._nt -= dt;
      if (p._nt <= 0) { pr.push(p.seat); p._nt = (1 / ([0, 5, 7, 9.2][p.bot])) * rnd(0.6, 1.4); }
    }
    for (const s of pr) {
      const [ax, ay] = anchor(s, 0.12), d = dist(ax, ay, st.x, st.y) || 1;
      st.vx += ((ax - st.x) / d) * 56; st.vy += ((ay - st.y) / d) * 56; st.pl[s] = 1;
    }
    const f = Math.exp(-2.5 * dt); st.vx *= f; st.vy *= f;
    st.x = clamp(st.x + st.vx * dt, 60, 940); st.y = clamp(st.y + st.vy * dt, 60, 940);
    for (let i = 0; i < 4; i++) st.pl[i] = Math.max(0, st.pl[i] - dt * 6);
    if (st.pt > 8) st.zr = Math.min(460, st.zr + 14 * dt);
    for (const p of st.players) {
      const [ax, ay] = anchor(p.seat, 0.12);
      if (dist(ax, ay, st.x, st.y) < st.zr) { win(st, [p.seat], pname(st, p.seat) + ' tire le plus fort !'); return; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#7bbf5a', '#3f7a2c');
    c.fillStyle = 'rgba(120,80,40,.35)'; c.beginPath(); c.arc(500, 500, 130, 0, TAU); c.fill();
    for (const p of st.players) {
      const [ax, ay] = anchor(p.seat, 0.12);
      c.fillStyle = SEATS[p.seat].c + '55'; c.beginPath(); c.arc(ax, ay, st.zr || 205, 0, TAU); c.fill();
      c.setLineDash([18, 14]); c.lineWidth = 6; c.strokeStyle = SEATS[p.seat].c; c.stroke(); c.setLineDash([]);
    }
    for (const p of st.players) {
      const [ax, ay] = anchor(p.seat, 0.12);
      c.lineCap = 'round'; c.strokeStyle = '#6b4a22'; c.lineWidth = 26; c.beginPath(); c.moveTo(ax, ay); c.lineTo(st.x, st.y); c.stroke();
      c.strokeStyle = '#e8c88a'; c.lineWidth = 16; c.stroke();
      const k = 1 + (st.pl ? st.pl[p.seat] : 0) * 0.18;
      emoji(c, p.bot ? '🤖' : p.emo, ax + (st.x - ax) * 0.06, ay + (st.y - ay) * 0.06, 100 * k, viewRot(p.seat));
    }
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(st.x, st.y, 46, 0, TAU); c.fill();
    c.lineWidth = 8; c.strokeStyle = '#a5701b'; c.stroke();
    emoji(c, '⭐', st.x, st.y, 48);
  },
});

/* ---------- 3. COULEUR PIÈGE ---------- */
const CP = [['ROUGE', '#ff4d5e'], ['BLEU', '#3d8bff'], ['VERT', '#2fd27a'], ['JAUNE', '#ffd23d'], ['VIOLET', '#b06bff'], ['ORANGE', '#ff9a3c']];
defGame({
  id: 'couleur', vcenter: true, name: 'Couleur piège', icon: '🎨', cat: 'reflexes', min: 2, max: 4, target: 7, quick: true, fixedView: true,
  grad: ['#a66bff', '#5a2bb0'],
  tag: 'Ne te fais pas piéger',
  how: 'Appuie seulement quand le mot est écrit dans SA couleur (VERT écrit en vert). Si tu appuies à tort, tu perds un point.',
  round(st) { st.lock = [0, 0, 0, 0]; this.card(st); },
  card(st) {
    st.w = ri(0, 5); st.match = Math.random() < 0.38;
    if (st.match) st.k = st.w; else { do { st.k = ri(0, 5); } while (st.k === st.w); }
    st.ct = 0; st.life = st.match ? 2.1 : rnd(1.0, 1.7); st.lock = [0, 0, 0, 0];
    for (const p of st.players) {
      if (!p.bot) continue;
      if (st.match) p._rt = Math.random() < [0, 0.75, 0.88, 0.96][p.bot] ? [0, rnd(0.8, 1.2), rnd(0.58, 0.85), rnd(0.42, 0.6)][p.bot] : 99;
      else p._rt = Math.random() < [0, 0.08, 0.04, 0.015][p.bot] ? rnd(0.3, 0.9) : 99;
    }
  },
  update(st, dt, pr) {
    st.ct += dt;
    for (const p of st.players) if (p.bot && st.ct >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.lock[s]) continue;
      if (st.match) { win(st, [s], pname(st, s) + ' a l’œil !', 1.1); return; }
      st.lock[s] = 1; st.players[s].score = Math.max(0, st.players[s].score - 1); fx('bad');
    }
    if (st.ct >= st.life) this.card(st);
  },
  draw(c, st) {
    bgGrad(c, '#2a2350', '#120f26');
    const mir = E.V.mirror;
    c.fillStyle = '#f7f4ee'; rr(c, 130, mir ? 280 : 330, 740, mir ? 440 : 340, 50); c.fill();
    if (st.phase === 'play' || st.phase === 'end') {
      const t = clamp(1 - st.ct / st.life, 0, 1);
      const by = mir ? 492 : 610;
      c.fillStyle = '#ddd5c8'; rr(c, 200, by, 600, 16, 8); c.fill();
      c.fillStyle = '#6a5acd'; rr(c, 200 + 300 * (1 - t), by, 600 * t, 16, 8); c.fill();
      const w = CP[st.w][0], col = CP[st.k][1], fs = mir ? 120 : 150;
      c.save(); c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
      c.fillText(w, 500, mir ? 610 : 470);
      if (mir) { c.translate(500, 390); c.rotate(Math.PI); c.fillText(w, 0, 0); }
      c.restore();
    }
    for (const p of st.players) if (st.lock && st.lock[p.seat]) {
      const [x, y] = anchor(p.seat, 0.16); emoji(c, '❌', x, y, 90);
    }
    say(c, 'Appuie si le mot est écrit dans SA couleur', 400, 30, 'rgba(255,255,255,.75)', { noStroke: true, weight: 700 });
  },
});

/* ---------- 4. SERPENTS ---------- */
const SN_G = 200, SN_C = 5, SN_GY = 400; // grille : 200 colonnes, jusqu'à 400 rangées (plateau haut)
function snCell(x, y) { const i = Math.floor(x / SN_C), j = Math.floor(y / SN_C); if (i < 0 || j < 0 || i >= SN_G || j >= SN_GY) return -1; return j * SN_G + i; }
function snRay(st, p, a, len) {
  for (let d = 14; d < len; d += 7) {
    const x = (p.x + Math.cos(a) * d + 1000) % 1000, HH = st.H || 1000, y = (p.y + Math.sin(a) * d + HH) % HH; // les bords communiquent
    const k = snCell(x, y);
    if (st._go[k] && !(st._go[k] === p.seat + 1 && st.t - st._gt[k] < 0.35)) return d;
  }
  return len;
}
defGame({
  id: 'serpents', name: 'Serpents', icon: '🐍', cat: 'agilite', min: 2, max: 4, target: 5, input: 'stick',
  grad: ['#38e1b0', '#0f7a6a'],
  tag: 'Le dernier en vie gagne',
  how: 'Ton serpent avance tout seul : pousse ton stick dans la direction où tu veux aller. Pas de murs : sors d’un côté et tu réapparais de l’autre. Évite les traînées. Le dernier en vie marque.',
  init(st) { st.H = stretchH(); },
  round(st) {
    st._go = new Int8Array(SN_G * SN_GY); st._gt = new Float32Array(SN_G * SN_GY); st.t = 0;
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.2);
      p.x = x; p.y = y; p.a = Math.atan2((st.H || 1000) / 2 - y, 500 - x) + rnd(-0.3, 0.3); p.alive = 1; p.gap = 0; p._gn = rnd(1.5, 3); p._lc = -1; p._h = 0;
    }
  },
  idle(st) {},
  update(st, dt, pr, held, taps, sticks) {
    st.t += dt;
    const sp = Math.min(150 + st.t * 3, 235), tr = 4.2;
    for (const p of st.players) {
      if (!p.alive) continue;
      let want = null;
      if (p.bot) {
        const look = [0, 90, 140, 190][p.bot];
        const ds = snRay(st, p, p.a, 240);
        if (ds < look || Math.random() < 0.02) {
          let best = p.a, bd = -1;
          for (const da of [-1.2, -0.6, 0, 0.6, 1.2]) { const d = snRay(st, p, p.a + da, 240) + (da === 0 ? 8 : 0) + (p.bot === 1 ? rnd(0, 60) : 0); if (d > bd) { bd = d; best = p.a + da; } }
          p._w = best;
        }
        if (p._w !== undefined) want = p._w;
      } else { const s0 = sticks[p.seat]; if (s0.m > 0.3) want = Math.atan2(s0.y, s0.x); }
      if (want !== null) { const d = angDiff(want, p.a); p.a += clamp(d, -tr * dt, tr * dt); if (p.bot && Math.abs(d) < 0.05) p._w = undefined; }
      p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt;
      // sortie d'un côté, retour par le côté opposé, même trajectoire
      if (p.x < 0) p.x += 1000; else if (p.x >= 1000) p.x -= 1000;
      const HH = st.H || 1000; if (p.y < 0) p.y += HH; else if (p.y >= HH) p.y -= HH;
      const k = snCell(p.x, p.y);
      if (k !== p._lc) {
        p._lc = k;
        const o = st._go[k];
        if (o && !(o === p.seat + 1 && st.t - st._gt[k] < 0.35)) { p.alive = 0; fx('boom'); continue; }
        if (!p.gap) {
          const i0 = k % SN_G, j0 = (k / SN_G) | 0;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
            const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= SN_G || j >= SN_GY) continue;
            const kk = j * SN_G + i; if (!st._go[kk]) { st._go[kk] = p.seat + 1; st._gt[kk] = st.t; }
          }
        }
      }
    }
    const al = st.players.filter((p) => p.alive);
    if (al.length <= 1) win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' survit !' : 'Égalité !');
  },
  draw(c, st, view) {
    bgGrad(c, '#14324a', '#081521');
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 2;
    const HH = st.H || 1000; for (let i = 50; i < Math.max(1000, HH); i += 50) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, HH); c.moveTo(0, i); c.lineTo(1000, i); c.stroke(); }
    // bords « passages » : pointillés lumineux
    c.strokeStyle = 'rgba(120,220,255,.35)'; c.lineWidth = 6; c.setLineDash([18, 16]); c.lineDashOffset = -((st.t || 0) * 40); c.strokeRect(3, 3, 994, (st.H || 1000) - 6); c.setLineDash([]); c.lineDashOffset = 0;
    if (view.snr !== st.round || !view.tr) { view.snr = st.round; view.tr = st.players.map(() => [[]]); }
    for (const p of st.players) {
      const T = view.tr[p.seat];
      if (st.phase === 'play' && p.alive) {
        if (p.gap) { if (T[T.length - 1].length) T.push([]); }
        else { const L = T[T.length - 1], n = L.length; if (n && (Math.abs(L[n - 2] - p.x) > 400 || Math.abs(L[n - 1] - p.y) > 400)) T.push([p.x, p.y]); else L.push(p.x, p.y); }
      }
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round';
      c.shadowColor = SEATS[p.seat].c; c.shadowBlur = 14;
      for (const seg of T) {
        if (seg.length < 4) continue;
        c.beginPath(); c.moveTo(seg[0], seg[1]);
        for (let i = 2; i < seg.length; i += 2) c.lineTo(seg[i], seg[i + 1]);
        c.stroke();
      }
      c.shadowBlur = 0;
      if (p.x !== undefined) {
        if (p.alive) {
          c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, 9, 0, TAU); c.fill();
          if (st.phase === 'count') {
            c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x, p.y);
            c.lineTo(p.x + Math.cos(p.a) * 70, p.y + Math.sin(p.a) * 70); c.stroke();
            emoji(c, p.bot ? '🤖' : p.emo, p.x - Math.cos(p.a) * 50, p.y - Math.sin(p.a) * 50, 56, viewRot(p.seat));
          }
        } else emoji(c, '💥', p.x, p.y, 60);
      }
    }
  },
});

/* ---------- 5. PONG À 4 ---------- */
// côté de chaque siège : 0 bas, 1 haut, 2 gauche, 3 droite
const PG_SIGN = [1, -1, 1, -1];
function pgD(s, x, y, H) { return [(H || 1000) - y, y, x, 1000 - x][s]; }
function pgU(s, x, y) { return s < 2 ? x : y; }
defGame({
  id: 'pong', name: 'Pong à 4', icon: '🏓', cat: 'agilite', min: 2, max: 4, target: 2, input: 'touch',
  ctrlPos(st, s) { const p = st.players[s]; return s < 2 ? [p.pos, s === 0 ? (st.H || 1000) - 45 : 45] : [s === 2 ? 45 : 955, p.pos]; },
  seatRot(s) { return E.st && E.st.H ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  init(st) { if (st.players.length === 2) st.H = stretchH(); },
  touchSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (!p.alive || p.bot) continue; const d = pgD(p.seat, x, y, st.H); if (d < bd) { bd = d; best = p.seat; } } return best; },
  grad: ['#4fa8ff', '#2340a8'],
  tag: 'Défends ton côté',
  how: 'Pose le doigt de ton côté de l’écran : ta raquette suit ton doigt. Laisse passer 3 balles et tu es éliminé.',
  round(st) {
    for (const p of st.players) { p.pos = 500; p.lives = 3; p.alive = 1; p._tt = 0; p._tg = 500; }
    this.serve(st);
  },
  serve(st) {
    st.bx = 500; st.by = (st.H || 1000) / 2;
    let a; do { a = rnd(0, TAU); } while (Math.abs(Math.cos(a)) < 0.35 || Math.abs(Math.sin(a)) < 0.35);
    st.sp = 380; st.vx = Math.cos(a) * st.sp; st.vy = Math.sin(a) * st.sp; st.wait = 0.7;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    const half = 95, r = 16;
    const owner = [null, null, null, null];
    for (const p of st.players) if (p.alive) owner[p.seat] = p;
    for (const p of st.players) {
      if (!p.alive) continue;
      if (p.bot) {
        p._tt -= dt;
        if (p._tt <= 0) {
          p._tt = [0, 0.32, 0.16, 0.06][p.bot];
          const vd = [st.vy, -st.vy, -st.vx, st.vx][p.seat];
          let tg = 500;
          if (vd > 0) {
            const d = pgD(p.seat, st.bx, st.by, st.H), t = d / vd;
            const vu = p.seat < 2 ? st.vx : st.vy;
            let u = pgU(p.seat, st.bx, st.by) + vu * t;
            u = ((u % 2000) + 2000) % 2000; if (u > 1000) u = 2000 - u;
            tg = u + rnd(-1, 1) * [0, 150, 105, 70][p.bot] * (st.sp / 420);
          }
          p._tg = tg;
        }
      }
      if (p.bot) p.pos = clamp(p.pos + clamp((p._tg - p.pos) / 50, -1, 1) * 720 * dt, half, 1000 - half);
      else if (touch[p.seat].on) { const tg = p.seat < 2 ? touch[p.seat].x : touch[p.seat].y; p.pos = clamp(p.pos + clamp(tg - p.pos, -2400 * dt, 2400 * dt), half, 1000 - half); }
    }
    if (st.wait > 0) { st.wait -= dt; return; }
    { const k = Math.min(1 + 0.03 * dt, 1100 / st.sp); st.vx *= k; st.vy *= k; st.sp *= k; }
    const ox = st.bx, oy = st.by;
    st.bx += st.vx * dt; st.by += st.vy * dt;
    for (let s = 0; s < 4; s++) {
      const d = pgD(s, st.bx, st.by, st.H), d0 = pgD(s, ox, oy, st.H);
      const vd = [st.vy, -st.vy, -st.vx, st.vx][s];
      if (vd <= 0) continue;
      const p = owner[s];
      if (!p) {
        if (d <= r) { if (s < 2) st.vy = -st.vy; else st.vx = -st.vx; fx('bounce'); }
        continue;
      }
      const u = pgU(s, st.bx, st.by);
      const PL = 58 + r;
      if (d <= PL && d0 >= PL - 24 && Math.abs(u - p.pos) <= half + r) {
        if (s === 0) st.by = (st.H || 1000) - PL; else if (s === 1) st.by = PL; else if (s === 2) st.bx = PL; else st.bx = 1000 - PL;
        st.sp = Math.min(st.sp * 1.05, 1100);
        const off = clamp((u - p.pos) / half, -1, 1) * 0.9;
        const out = -st.sp * Math.cos(off), along = st.sp * Math.sin(off);
        if (s === 0) { st.vy = out; st.vx = along; } else if (s === 1) { st.vy = -out; st.vx = along; }
        else if (s === 2) { st.vx = -out; st.vy = along; } else { st.vx = out; st.vy = along; }
        fx('bounce');
      } else if (d < -r) {
        p.lives--; fx('bad');
        if (p.lives <= 0) { p.alive = 0; fx('boom'); }
        const al = st.players.filter((q) => q.alive);
        if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' gagne !' : 'Égalité'); return; }
        this.serve(st); return;
      }
    }
  },
  draw(c, st) {
    const H = st.H || 1000;
    bgGrad(c, '#1b2350', '#0a0f2a');
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 4; c.setLineDash([20, 20]);
    c.beginPath(); c.arc(500, H / 2, 120, 0, TAU); c.stroke(); if (st.H) { c.beginPath(); c.moveTo(0, H / 2); c.lineTo(1000, H / 2); c.stroke(); } c.setLineDash([]);
    const owner = [null, null, null, null];
    for (const p of st.players) if (p.alive) owner[p.seat] = p;
    for (let s = 0; s < 4; s++) {
      const p = owner[s];
      c.lineCap = 'round';
      if (!p) {
        c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 14; c.beginPath();
        if (s === 0) { c.moveTo(0, H - 6); c.lineTo(1000, H - 6); } else if (s === 1) { c.moveTo(0, 6); c.lineTo(1000, 6); }
        else if (s === 2) { c.moveTo(6, 0); c.lineTo(6, H); } else { c.moveTo(994, 0); c.lineTo(994, H); }
        c.stroke(); continue;
      }
      const col = SEATS[s].c; c.strokeStyle = col; c.lineWidth = 26; c.shadowColor = col; c.shadowBlur = 20;
      c.beginPath(); const a = p.pos - 95, b = p.pos + 95;
      if (s === 0) { c.moveTo(a, H - 45); c.lineTo(b, H - 45); } else if (s === 1) { c.moveTo(a, 45); c.lineTo(b, 45); }
      else if (s === 2) { c.moveTo(45, a); c.lineTo(45, b); } else { c.moveTo(955, a); c.lineTo(955, b); }
      c.stroke(); c.shadowBlur = 0;
      for (let i = 0; i < p.lives; i++) {
        const t = 380 + i * 120;
        const [x, y] = [[t, H - 15], [1000 - t, 15], [15, t], [985, 1000 - t]][s];
        c.fillStyle = col; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
      }
    }
    if (st.bx !== undefined) {
      c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 24; c.beginPath(); c.arc(st.bx, st.by, 16, 0, TAU); c.fill(); c.shadowBlur = 0;
    }
  },
});

/* ---------- 6. TIR AU BUT ---------- */
defGame({
  id: 'penalty', vcenter: true, name: 'Tir tournant', icon: '⚽', cat: 'sports', min: 2, max: 4, target: 5,
  grad: ['#3fd68a', '#127a46'],
  tag: 'Trompe le gardien',
  how: 'Ta flèche de visée balaye toute seule. Appuie pour tirer vers le but au centre, sans toucher le gardien qui tourne. Le premier à 5 buts gagne.',
  init(st) { st.target = 5; },
  round(st) {
    st.k = rnd(0, TAU); st.kw = 1.8; st.kt = 1.5; st.balls = [];
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.14);
      st.balls[p.seat] = { x, y, sx: x, sy: y, vx: 0, vy: 0, s: 'aim', t: 0, ph: rnd(0, TAU) };
    }
    st.gf = 0;
  },
  update(st, dt, pr) {
    st.kt -= dt; if (st.kt <= 0) { st.kt = rnd(0.7, 2); st.kw = rnd(1.3, 2.9) * (Math.random() < 0.5 ? -1 : 1); }
    st.k = (st.k + st.kw * dt) % TAU; st.gf = Math.max(0, st.gf - dt);
    const KR = 165, KH = 0.5, GR = 92;
    for (const p of st.players) {
      const b = st.balls[p.seat];
      const base = Math.atan2(500 - b.sy, 500 - b.sx);
      b.a = base + Math.sin(st.time * 2.3 + b.ph) * 0.6;
      if (b.s === 'aim' && p.bot) {
        const okAim = Math.abs(b.a - base) < [0, 0.2, 0.13, 0.08][p.bot];
        const arr = (dist(b.sx, b.sy, 500, 500) - KR) / 720;
        const kAt = st.k + st.kw * arr, ballAng = Math.atan2(b.sy - 500, b.sx - 500);
        const free = Math.abs(angDiff(kAt, ballAng)) > KH + 0.25;
        if (okAim && (free || p.bot === 1) && Math.random() < [0, 0.05, 0.12, 0.3][p.bot]) pr.push(p.seat);
      }
    }
    for (const s of pr) {
      const b = st.balls[s]; if (!b || b.s !== 'aim') continue;
      b.s = 'fly'; b.vx = Math.cos(b.a) * 720; b.vy = Math.sin(b.a) * 720; fx('hit');
    }
    for (const p of st.players) {
      const b = st.balls[p.seat];
      if (b.s === 'wait') { b.t -= dt; if (b.t <= 0) { b.s = 'aim'; b.x = b.sx; b.y = b.sy; } continue; }
      if (b.s !== 'fly' && b.s !== 'out') continue;
      const d0 = dist(b.x, b.y, 500, 500);
      b.x += b.vx * dt; b.y += b.vy * dt;
      const d1 = dist(b.x, b.y, 500, 500);
      if (b.s === 'fly' && d0 > KR && d1 <= KR + 18) {
        const ang = Math.atan2(b.y - 500, b.x - 500);
        if (Math.abs(angDiff(ang, st.k)) < KH) {
          const nx = Math.cos(ang), ny = Math.sin(ang), dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; b.vx *= 0.7; b.vy *= 0.7; b.s = 'out'; b.t = 0.6; fx('hit');
        }
      }
      if (b.s === 'fly' && d1 < GR) {
        p.score++; b.s = 'wait'; b.t = 0.8; st.gf = 1; st.gs = p.seat; fx('goal');
        if (p.score >= st.target) { win(st, [p.seat], pname(st, p.seat) + ' champion !', 2.2, false); return; }
      }
      if (b.s === 'out') { b.t -= dt; if (b.t <= 0) { b.s = 'wait'; b.t = 0.3; } }
      if (b.x < -40 || b.y < -40 || b.x > 1040 || b.y > 1040) { b.s = 'wait'; b.t = 0.4; }
    }
  },
  draw(c, st) {
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#3b9a4c' : '#45a957'; c.fillRect(i * 100, 0, 100, 1000); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6;
    c.beginPath(); c.arc(500, 500, 230, 0, TAU); c.stroke();
    // but
    c.fillStyle = st.gf > 0 ? SEATS[st.gs].c : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(500, 500, 92, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(500, 500, 92, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
    for (let i = 400; i <= 600; i += 18) { c.beginPath(); c.moveTo(i, 400); c.lineTo(i, 600); c.moveTo(400, i); c.lineTo(600, i); c.stroke(); }
    c.restore(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.beginPath(); c.arc(500, 500, 92, 0, TAU); c.stroke();
    // gardien
    if (st.k !== undefined) {
      c.lineCap = 'round'; c.strokeStyle = '#ff8a1e'; c.lineWidth = 30; c.shadowColor = '#000'; c.shadowBlur = 10;
      c.beginPath(); c.arc(500, 500, 165, st.k - 0.5, st.k + 0.5); c.stroke(); c.shadowBlur = 0;
      emoji(c, '🧤', 500 + Math.cos(st.k) * 165, 500 + Math.sin(st.k) * 165, 54);
    }
    if (st.balls) for (const p of st.players) {
      const b = st.balls[p.seat]; if (!b) continue;
      if (b.s === 'aim' && b.a !== undefined) {
        c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.setLineDash([16, 14]); c.lineCap = 'round';
        c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(b.a) * 210, b.y + Math.sin(b.a) * 210); c.stroke(); c.setLineDash([]);
      }
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(b.sx, b.sy, 52, 0, TAU); c.fill();
      if (b.s !== 'wait') emoji(c, '⚽', b.x, b.y, 50);
    }
  },
});

/* ---------- 7. PUISSANCE 4 ---------- */
function p4Lay(st) { const { C, R } = st, cs = Math.min(880 / C, 700 / R), w = cs * C, h = cs * R; return { cs, w, h, x0: 500 - w / 2, y0: 240 }; }
function p4Dims(st) { const n = st.players.length; return n <= 2 ? [7, 6] : [9, 7]; }
function p4Drop(g, C, R, col) { for (let r = R - 1; r >= 0; r--) if (g[r * C + col] < 0) return r; return -1; }
function p4Win(g, C, R, r, col, s) {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [dx, dy] of dirs) {
    const line = [[col, r]];
    for (const sg of [1, -1]) {
      let x = col + dx * sg, y = r + dy * sg;
      while (x >= 0 && y >= 0 && x < C && y < R && g[y * C + x] === s) { line.push([x, y]); x += dx * sg; y += dy * sg; }
    }
    if (line.length >= 4) return line;
  }
  return null;
}
defGame({
  id: 'p4', vcenter: true, noCorners: true, name: 'Puissance 4', icon: '🔴', cat: 'strategie', min: 2, max: 4, target: 2, fixedView: true, input: 'tap',
  grad: ['#4f7dff', '#1d3aa0'],
  tag: 'Aligne 4 jetons',
  how: 'Chacun son tour, touche la colonne où tu veux lâcher ton jeton. Le premier à aligner 4 jetons gagne la manche.',
  round(st) {
    const [C, R] = p4Dims(st); st.C = C; st.R = R; st.g = new Array(C * R).fill(-1);
    st.turn = st.round % st.players.length; st.dx = 0.5; st.dd = 1; st.fall = null; st.wl = null; st._bt = -1;
  },
  botCol(st, s) {
    const { C, R, g } = st, lv = st.players[s].bot, valid = [];
    for (let c = 0; c < C; c++) if (p4Drop(g, C, R, c) >= 0) valid.push(c);
    const winsAt = (who) => valid.filter((c) => { const r = p4Drop(g, C, R, c); g[r * C + c] = who; const w = p4Win(g, C, R, r, c, who); g[r * C + c] = -1; return !!w; });
    const mine = winsAt(s); if (mine.length && Math.random() < [0, 0.6, 0.95, 1][lv]) return mine[0];
    for (const o of st.players) if (o.seat !== s) { const t = winsAt(o.seat); if (t.length && Math.random() < [0, 0.4, 0.85, 1][lv]) return t[0]; }
    let opts = valid.slice();
    if (lv === 3) {
      opts = valid.filter((c) => { const r = p4Drop(g, C, R, c); if (r <= 0) return true; g[r * C + c] = s; let bad = false;
        for (const o of st.players) if (o.seat !== s) { g[(r - 1) * C + c] = o.seat; if (p4Win(g, C, R, r - 1, c, o.seat)) bad = true; g[(r - 1) * C + c] = -1; }
        g[r * C + c] = -1; return !bad; });
      if (!opts.length) opts = valid.slice();
    }
    opts.sort((a, b) => Math.abs(a - (C - 1) / 2) - Math.abs(b - (C - 1) / 2) + rnd(-1.5, 1.5) * (lv === 1 ? 3 : 1));
    return opts[0];
  },
  update(st, dt, pr, held, taps) {
    const { C, R } = st;
    if (st.fall) {
      const f = st.fall; f.v += 30 * dt; f.y += f.v * dt;
      if (f.y >= f.r) {
        st.g[f.r * C + f.c] = f.s; st.fall = null; fx('pop');
        const wl = p4Win(st.g, C, R, f.r, f.c, f.s);
        if (wl) { st.wl = wl; win(st, [f.s], pname(st, f.s) + ' aligne 4 !', 2.4); return; }
        if (st.g.every((v) => v >= 0)) { win(st, [], 'Grille pleine : égalité', 1.8); return; }
        st.turn = (st.turn + 1) % st.players.length; st._bt = -1;
      }
      return;
    }
    const cur = st.players[st.turn];
    const drop = (col) => { const r = p4Drop(st.g, C, R, col); if (r < 0) { fx('bad'); return false; } st.fall = { c: col, r, y: -1, v: 2, s: cur.seat }; fx('flip'); return true; };
    if (cur.bot) {
      if (st._bt < 0) { st._bt = this.botCol(st, cur.seat); st._bw = rnd(0.5, 0.9); }
      st._bw -= dt; st.hov = st._bt;
      if (st._bw <= 0) drop(st._bt);
      return;
    }
    const { cs, x0, y0, h } = p4Lay(st);
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (t.y < y0 - cs * 1.4 || t.y > y0 + h + 20) continue;
      const col = Math.floor((t.x - x0) / cs); if (col < 0 || col >= C) continue;
      st.hov = col; if (drop(col)) break;
    }
  },
  draw(c, st) {
    bgGrad(c, '#1c2453', '#0b1030');
    bandPanels(c, st, (p) => '🏆 ' + p.score, { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.g) return;
    const { C, R } = st, cs = Math.min(880 / C, 700 / R), w = cs * C, h = cs * R, x0 = 500 - w / 2, y0 = 240;
    const cur = st.players[st.turn];
    const tc = st.fall ? SEATS[st.fall.s].c : SEATS[cur.seat].c;
    if (!st.fall && st.phase !== 'end') {
      for (let k = 0; k < C; k++) {
        const x = x0 + (k + 0.5) * cs, full = st.g[k] >= 0;
        c.fillStyle = full ? 'rgba(255,255,255,.05)' : (st.hov === k ? tc + '88' : 'rgba(255,255,255,.1)');
        c.beginPath(); c.arc(x, y0 - cs * 0.6, cs * 0.36, 0, TAU); c.fill();
        if (!full) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x - cs * 0.14, y0 - cs * 0.68); c.lineTo(x + cs * 0.14, y0 - cs * 0.68); c.lineTo(x, y0 - cs * 0.46); c.closePath(); c.fill(); }
      }
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -430, 40, tc, { single: true });
    }
    if (st.fall) { c.fillStyle = tc; c.beginPath(); c.arc(x0 + (st.fall.c + 0.5) * cs, y0 + (st.fall.y + 0.5) * cs, cs * 0.4, 0, TAU); c.fill(); }
    c.save();
    c.beginPath(); rr(c, x0 - 14, y0 - 10, w + 28, h + 24, 28);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { c.moveTo(x0 + (k + 0.5) * cs + cs * 0.4, y0 + (r + 0.5) * cs); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.4, 0, TAU); }
    c.fillStyle = '#2f5bff'; c.fill('evenodd'); c.restore();
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) {
      const v = st.g[r * C + k]; if (v < 0) continue;
      const x = x0 + (k + 0.5) * cs, y = y0 + (r + 0.5) * cs;
      const gr = c.createRadialGradient(x - cs * 0.12, y - cs * 0.12, 2, x, y, cs * 0.4);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, SEATS[v].c); gr.addColorStop(1, SEATS[v].d);
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, cs * 0.38, 0, TAU); c.fill();
    }
    if (st.wl) for (const [k, r] of st.wl) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.3, 0, TAU); c.stroke(); }
  },
});

/* ---------- 8. TAPE LA PILE ---------- */
const TR = ['A', 'R', 'D', 'V', '10', '9', '8', '7'], TS = ['♠', '♥', '♦', '♣'];
defGame({
  id: 'pile', vcenter: true, name: 'Tape la pile', icon: '🃏', cat: 'cartes', min: 2, max: 4, target: 7, quick: true, fixedView: true,
  grad: ['#ff6b8a', '#9e1f4a'],
  tag: 'Bataille corse éclair',
  how: 'Les cartes tombent sur la pile. Tape dès que tu vois un DOUBLÉ (deux cartes de même valeur) ou un SANDWICH (même valeur avec une carte entre les deux). Tape à tort et tu perds un point.',
  round(st) { st.pile = []; st.ft = 0.7; st.iv = 1.25; st.lock = [0, 0, 0, 0]; st.valid = false; st.since = 0; },
  update(st, dt, pr) {
    st.ft -= dt; st.since += dt;
    for (let i = 0; i < 4; i++) st.lock[i] = Math.max(0, st.lock[i] - dt);
    if (st.ft <= 0) {
      const P = st.pile, n = P.length;
      let rk = ri(0, TR.length - 1);
      if (n >= 1 && Math.random() < 0.3) rk = Math.random() < 0.5 || n < 2 ? P[n - 1].r : P[n - 2].r;
      P.push({ r: rk, s: ri(0, 3), a: rnd(-0.25, 0.25) }); if (P.length > 4) P.shift();
      const m = P.length;
      st.valid = (m >= 2 && P[m - 1].r === P[m - 2].r) || (m >= 3 && P[m - 1].r === P[m - 3].r);
      st.iv = Math.max(0.78, st.iv * 0.985); st.ft = st.iv; st.since = 0; fx('flip');
      for (const p of st.players) if (p.bot) {
        p._rt = st.valid ? (Math.random() < [0, 0.7, 0.86, 0.95][p.bot] ? [0, rnd(0.6, 0.95), rnd(0.45, 0.66), rnd(0.33, 0.46)][p.bot] : 99)
          : (Math.random() < [0, 0.06, 0.03, 0.01][p.bot] ? rnd(0.2, 0.6) : 99);
      }
    }
    for (const p of st.players) if (p.bot && st.since >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.lock[s] > 0) continue;
      if (st.valid) { win(st, [s], pname(st, s) + ' tape le premier !', 1.2); return; }
      st.lock[s] = 1; st.players[s].score = Math.max(0, st.players[s].score - 1); fx('bad');
    }
  },
  draw(c, st) {
    bgGrad(c, '#1f7a4a', '#0d3b22');
    c.strokeStyle = 'rgba(255,230,160,.25)'; c.lineWidth = 6; c.beginPath(); c.arc(500, 500, 300, 0, TAU); c.stroke();
    if (st.pile) {
      const P = st.pile, n = P.length;
      P.forEach((cd, i) => {
        const k = n - 1 - i, x = 500 - k * 120, y = 500 - k * 10, sc = k === 0 ? 1 : 0.8;
        c.save(); c.translate(x, y); c.rotate(cd.a * (k ? 1 : 0.3)); c.scale(sc, sc);
        c.globalAlpha = k > 2 ? 0 : 1 - k * 0.22;
        c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 18;
        c.fillStyle = '#fffdf7'; rr(c, -110, -155, 220, 310, 22); c.fill(); c.shadowBlur = 0;
        const red = cd.s === 1 || cd.s === 2; c.fillStyle = red ? '#d62d3a' : '#1b1b2a';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `900 110px ${FONT}`; c.fillText(TR[cd.r], 0, -20);
        c.font = `80px ${FONT}`; c.fillText(TS[cd.s], 0, 90);
        c.font = `900 40px ${FONT}`; c.fillText(TR[cd.r], -70, -115);
        c.restore();
      });
    }
    for (const p of st.players) if (st.lock && st.lock[p.seat] > 0) { const [x, y] = anchor(p.seat, 0.16); emoji(c, '✋', x, y, 90); }
    say(c, 'Tape sur un doublé ou un sandwich', 420, 30, 'rgba(255,255,255,.8)', { noStroke: true, weight: 700 });
  },
});

/* ---------- 9. MÉMORY ---------- */
const MEMO = ['🐶', '🐱', '🦊', '🐸', '🐼', '🦁', '🐙', '🦄', '🐝', '🐢', '🦋', '🐳'];
function memRect(i, H) {
  H = H || 1000;
  if (H < 1300) { const col = i % 6, row = (i / 6) | 0; return [40 + col * 155, 125 + row * 210, 145, 196]; }
  // écran en hauteur : 4 colonnes × 6 rangées, cartes plus grandes
  const cols = 4, rows = 6, cw = 220, gap = 14, ch = Math.min(300, (H - 170 - gap * (rows - 1)) / rows), top = 120 + (H - 170 - rows * ch - gap * (rows - 1)) / 2;
  return [500 - (cols * cw + gap * (cols - 1)) / 2 + (i % cols) * (cw + gap), top + ((i / cols) | 0) * (ch + gap), cw, ch];
}
defGame({
  id: 'memory', name: 'Mémory', icon: '🧠', cat: 'strategie', min: 1, max: 4, target: 99, input: 'tap', fixedView: true,
  init(st) { st.H = stretchH(); if (st.H < 1300) delete st.H; },
  grad: ['#ffb347', '#d0611b'],
  tag: 'Retrouve les paires',
  how: 'Chacun son tour, retourne 2 cartes en les touchant. Une paire trouvée rapporte un point et tu rejoues. Le plus de paires gagne.',
  round(st) {
    const d = shuffle(MEMO.concat(MEMO).slice());
    st.cards = d.map((e) => ({ e, up: 0, own: -1 })); st.turn = 0; st.sel = []; st.wait = 0; st.moves = 0;
    st.players.forEach((p) => { p._mem = {}; p._bt = 0.8; });
  },
  see(st, i) { for (const p of st.players) if (p.bot && Math.random() < [0, 0.35, 0.65, 0.93][p.bot]) p._mem[i] = st.cards[i].e; },
  flip(st, i) {
    const cd = st.cards[i]; if (!cd || cd.up || cd.own >= 0 || st.sel.length >= 2) return;
    cd.up = 1; st.sel.push(i); fx('flip'); this.see(st, i);
    if (st.sel.length === 2) { st.moves++; st.wait = st.cards[st.sel[0]].e === cd.e ? 0.6 : 1.0; }
  },
  botPick(st, p) {
    const free = st.cards.map((c, i) => i).filter((i) => !st.cards[i].up && st.cards[i].own < 0);
    const known = free.filter((i) => p._mem[i]);
    if (st.sel.length === 1) {
      const e = st.cards[st.sel[0]].e, m = known.find((i) => p._mem[i] === e);
      if (m !== undefined) return m;
    } else {
      for (const i of known) { const j = known.find((k) => k !== i && p._mem[k] === p._mem[i]); if (j !== undefined) return i; }
    }
    const unk = free.filter((i) => !p._mem[i]);
    return pick(unk.length ? unk : free);
  },
  update(st, dt, pr, held, taps) {
    if (st.wait > 0) {
      st.wait -= dt;
      if (st.wait <= 0) {
        const [a, b] = st.sel, A = st.cards[a], B = st.cards[b];
        if (A.e === B.e) {
          A.own = B.own = st.players[st.turn].seat; st.players[st.turn].score++; fx('pop');
          if (st.cards.every((cd) => cd.own >= 0)) {
            const best = Math.max(...st.players.map((p) => p.score));
            const ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
            st.over = true;
            const lab = st.players.length === 1 ? `Bravo ! ${st.moves} coups` : ws.length === 1 ? pname(st, ws[0]) + ' gagne !' : 'Égalité !';
            win(st, ws, lab, 2.4, false); fx('big'); return;
          }
        } else { A.up = B.up = 0; st.turn = (st.turn + 1) % st.players.length; }
        st.sel = []; st.players.forEach((p) => (p._bt = rnd(0.6, 1.0)));
      }
      return;
    }
    const cur = st.players[st.turn];
    if (cur.bot) { cur._bt -= dt; if (cur._bt <= 0) { this.flip(st, this.botPick(st, cur)); cur._bt = rnd(0.5, 0.8); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      for (let i = 0; i < st.cards.length; i++) { const [x, y, w, h] = memRect(i, st.H); if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) { this.flip(st, i); break; } }
    }
  },
  draw(c, st) {
    bgGrad(c, '#3a2a5a', '#160f2a');
    if (!st.cards) return;
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -((st.H || 1000) / 2 - 60), 40, SEATS[cur.seat].c, { single: true });
    st.cards.forEach((cd, i) => {
      const [x, y, w, h] = memRect(i, st.H);
      c.save();
      if (cd.own >= 0) { c.globalAlpha = 0.85; c.fillStyle = SEATS[cd.own].d; rr(c, x, y, w, h, 20); c.fill(); emoji(c, cd.e, x + w / 2, y + h / 2, 70); }
      else if (cd.up) { c.fillStyle = '#fffaf0'; rr(c, x, y, w, h, 20); c.fill(); emoji(c, cd.e, x + w / 2, y + h / 2, 92); }
      else {
        const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#7b5cff'); g.addColorStop(1, '#4b2bb8');
        c.fillStyle = g; rr(c, x, y, w, h, 20); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; rr(c, x + 12, y + 12, w - 24, h - 24, 12); c.stroke();
        emoji(c, '❔', x + w / 2, y + h / 2, 44);
      }
      c.restore();
    });
  },
});

/* ---------- 10. SUMO ---------- */
defGame({
  id: 'sumo', vcenter: true, name: 'Sumo', icon: '🥋', cat: 'sports', min: 2, max: 4, target: 3,
  grad: ['#ffd36b', '#c4731b'],
  tag: 'Pousse-les hors du cercle',
  how: 'Ton lutteur tourne sur lui-même. Appuie pour foncer dans la direction de sa flèche. Fais sortir les autres du cercle sans tomber. Le cercle rétrécit !',
  round(st) {
    st.R = 420; st.t = 0;
    for (const p of st.players) {
      const a = Math.atan2(BC[p.seat][1] - 500, BC[p.seat][0] - 500);
      p.x = 500 + Math.cos(a) * 250; p.y = 500 + Math.sin(a) * 250; p.vx = 0; p.vy = 0;
      p.a = a + Math.PI; p.cd = 0; p.alive = 1; p.fl = 0; p.sd = p.seat % 2 ? -1 : 1;
    }
  },
  update(st, dt, pr) {
    st.t += dt; if (st.t > 12) st.R = Math.max(230, st.R - 9 * dt);
    const r = 52;
    for (const p of st.players) {
      if (!p.alive) { p.fl = Math.min(1, p.fl + dt * 2); continue; }
      p.cd -= dt; p.a += p.sd * 3.1 * dt;
      if (p.bot && p.cd <= 0) {
        const dc = dist(p.x, p.y, 500, 500);
        let tgt = null, bd = 1e9;
        for (const o of st.players) if (o !== p && o.alive) { const d = dist(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; tgt = o; } }
        const ax = p.x + Math.cos(p.a) * 170, ay = p.y + Math.sin(p.a) * 170, safe = dist(ax, ay, 500, 500) < st.R - 50;
        const toC = Math.abs(angDiff(p.a, Math.atan2(500 - p.y, 500 - p.x))) < 0.5;
        const aim = tgt && Math.abs(angDiff(p.a, Math.atan2(tgt.y - p.y, tgt.x - p.x))) < [0, 0.5, 0.33, 0.22][p.bot];
        if ((aim && (safe || p.bot === 1)) || (dc > st.R - 130 && toC)) { if (Math.random() < [0, 0.25, 0.6, 0.95][p.bot]) pr.push(p.seat); }
      }
    }
    for (const s of pr) { const p = st.players[s]; if (!p.alive || p.cd > 0) continue; p.vx += Math.cos(p.a) * 640; p.vy += Math.sin(p.a) * 640; p.cd = 0.45; fx('hit'); }
    const f = Math.exp(-1.7 * dt);
    for (const p of st.players) if (p.alive) { p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; }
    const A = st.players.filter((p) => p.alive);
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const a = A[i], b = A[j], d = dist(a.x, a.y, b.x, b.y);
      if (d < 2 * r && d > 0) {
        const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = 2 * r - d;
        a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
        const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rv > 0) { const k = rv * 1.15; a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; if (rv > 120) fx('bounce'); }
      }
    }
    for (const p of A) if (dist(p.x, p.y, 500, 500) > st.R) { p.alive = 0; fx('fall'); }
    const al = st.players.filter((p) => p.alive);
    if (al.length <= 1) win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' est le yokozuna !' : 'Tout le monde dehors !');
  },
  draw(c, st) {
    bgGrad(c, '#3b2a1e', '#1a120c');
    const R = st.R || 420;
    c.fillStyle = '#e8cf9a'; c.beginPath(); c.arc(500, 500, R + 24, 0, TAU); c.fill();
    c.fillStyle = '#f3dfb2'; c.beginPath(); c.arc(500, 500, R, 0, TAU); c.fill();
    c.strokeStyle = '#a7773d'; c.lineWidth = 14; c.beginPath(); c.arc(500, 500, R, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(120,80,40,.4)'; c.lineWidth = 8; c.beginPath(); c.moveTo(440, 500); c.lineTo(470, 500); c.moveTo(530, 500); c.lineTo(560, 500); c.stroke();
    for (const p of st.players) {
      if (p.x === undefined) continue;
      const k = p.alive ? 1 : 1 - (p.fl || 0) * 0.7;
      c.save(); c.translate(p.x, p.y); c.scale(k, k); c.globalAlpha = p.alive ? 1 : 0.5;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(6, 10, 54, 0, TAU); c.fill();
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fill();
      c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
      c.rotate(p.a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(84, 0); c.lineTo(58, -18); c.lineTo(58, 18); c.closePath(); c.fill();
      c.restore();
      emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y, 54 * k);
    }
  },
});

'use strict';
/* ===== Série 2 ===== */
['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].forEach((k, i) => {
  const f = [392, 440, 523, 587, 659, 784, 880, 1047][i];
  SFX[k] = () => { tone(f, 0.22, 'triangle', 0.09); tone(f / 2, 0.22, 'sine', 0.06); };
});

/* ---------- 11. FEU ROUGE ---------- */
defGame({
  id: 'feu', vcenter: true, name: 'Feu rouge', icon: '🚦', cat: 'reflexes', min: 2, max: 4, target: 3,
  grad: ['#ff5d73', '#2f9e5b'],
  tag: '1, 2, 3… soleil !',
  how: 'Tape vite sur ton bouton pour courir vers le drapeau au centre, mais seulement quand le feu est vert. Si tu cours au rouge, tu recules !',
  round(st) {
    st.L = 'green'; st.lt = rnd(1.8, 3.5); st.since = 0;
    st.players.forEach((p) => { p.d = 0; p.sh = 0; p._nt = rnd(0.1, 0.3); });
  },
  update(st, dt, pr) {
    st.lt -= dt; st.since += dt;
    if (st.lt <= 0) {
      if (st.L === 'green') { st.L = 'orange'; st.lt = 0.55; }
      else if (st.L === 'orange') { st.L = 'red'; st.lt = rnd(1.2, 2.6); fx('bad'); }
      else { st.L = 'green'; st.lt = rnd(1.4, 3.8); fx('go'); }
      st.since = 0;
    }
    for (const p of st.players) {
      p.sh = Math.max(0, p.sh - dt);
      if (!p.bot) continue;
      p._nt -= dt;
      if (p._nt > 0) continue;
      p._nt = (1 / [0, 5, 7, 9][p.bot]) * rnd(0.7, 1.3);
      if (st.L === 'green') pr.push(p.seat);
      else if (st.L === 'orange') { if (Math.random() < [0, 0.45, 0.2, 0.05][p.bot]) pr.push(p.seat); }
      else if (Math.random() < [0, 0.05, 0.02, 0.005][p.bot]) pr.push(p.seat);
    }
    for (const s of pr) {
      const p = st.players[s];
      if (st.L === 'red' && st.since > 0.15) { p.d = Math.max(0, p.d - 0.3); p.sh = 0.5; fx('hit'); }
      else { p.d += 0.034; if (p.d >= 1) { win(st, [s], pname(st, s) + ' arrive le premier !'); return; } }
    }
  },
  draw(c, st) {
    const L = st.L || 'green';
    bgGrad(c, L === 'red' ? '#5a1d26' : L === 'orange' ? '#5a3d1d' : '#1d4a32', '#10141f');
    for (const p of st.players) {
      const [x0, y0] = anchor(p.seat, 0.1);
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 120; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(500, 500); c.stroke();
      c.strokeStyle = SEATS[p.seat].c + '66'; c.lineWidth = 6; c.setLineDash([22, 22]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(500, 500); c.stroke(); c.setLineDash([]);
    }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(500, 500, 95, 0, TAU); c.fill();
    const lc = { green: '#3fe07f', orange: '#ffb12b', red: '#ff3b47' }[L];
    c.fillStyle = lc; c.shadowColor = lc; c.shadowBlur = 50; c.beginPath(); c.arc(500, 500, 78, 0, TAU); c.fill(); c.shadowBlur = 0;
    emoji(c, L === 'red' ? '✋' : L === 'orange' ? '⚠️' : '🏁', 500, 500, 80);
    for (const p of st.players) {
      const [x0, y0] = anchor(p.seat, 0.1), t = Math.min(1, p.d || 0) * 0.82;
      const x = lerp(x0, 500, t) + (p.sh ? Math.sin(st.time * 60) * 10 : 0), y = lerp(y0, 500, t);
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, 58, 0, TAU); c.fill();
      c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
      emoji(c, p.sh ? '😵' : p.bot ? '🤖' : p.emo, x, y, 64, viewRot(p.seat));
    }
    if (st.phase === 'play') say(c, L === 'red' ? 'STOP !' : L === 'orange' ? 'Attention…' : 'Cours !', 230, 64, lc);
  },
});

/* ---------- 12. AUTOS TAMPONNEUSES ---------- */
defGame({
  id: 'autos', name: 'Autos tamponneuses', icon: '🚗', cat: 'agilite', min: 2, max: 4, target: 10, input: 'stick',
  grad: ['#ff9f43', '#d63a7a'],
  tag: 'Ramasse et tamponne',
  how: 'Pilote ta voiture avec le stick, dans toutes les directions. Ramasse les étoiles. Fonce dans une autre voiture pour lui faire perdre une étoile. Le premier à 10 gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    st.stars = [];
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.2);
      p.x = x; p.y = y; p.a = Math.atan2((st.H || 1000) / 2 - y, 500 - x); p.bx = 0; p.by = 0; p.hit = 0; p.v = 0;
    }
    for (let i = 0; i < 2; i++) this.spawn(st);
    st._cd = {};
  },
  spawn(st, x, y) {
    const H = st.H || 1000; if (x === undefined) { x = rnd(150, 850); y = rnd(150, H - 150); }
    st.stars.push({ x: clamp(x, 60, 940), y: clamp(y, 60, H - 60) });
  },
  update(st, dt, pr, held, taps, sticks) {
    const r = 42;
    for (const p of st.players) {
      let want = null, mag = 0;
      if (p.bot) {
        let tg = null, bd = 1e9;
        for (const s of st.stars) { const d = dist(p.x, p.y, s.x, s.y); if (d < bd) { bd = d; tg = s; } }
        if (p.bot >= 2) for (const o of st.players) if (o !== p && o.score > 0) { const d = dist(p.x, p.y, o.x, o.y); if (d < bd * (p.bot === 3 ? 0.8 : 0.5)) { bd = d; tg = o; } }
        if (tg) { want = Math.atan2(tg.y - p.y, tg.x - p.x) + rnd(-1, 1) * [0, 0.5, 0.25, 0.1][p.bot]; mag = [0, 0.8, 0.9, 1][p.bot]; }
      } else { const s0 = sticks[p.seat]; if (s0.m > 0.2) { want = Math.atan2(s0.y, s0.x); mag = s0.m; } }
      if (want !== null) p.a += clamp(angDiff(want, p.a), -5.5 * dt, 5.5 * dt);
      const tv = 300 * mag; p.v += clamp(tv - p.v, -700 * dt, 500 * dt);
      const sp = p.v;
      p.hit = Math.max(0, p.hit - dt);
      const f = Math.exp(-3 * dt); p.bx *= f; p.by *= f;
      p.x += (Math.cos(p.a) * sp + p.bx) * dt; p.y += (Math.sin(p.a) * sp + p.by) * dt;
      if (p.x < r) { p.x = r; p.bx = Math.abs(p.bx) + 200; } if (p.x > 1000 - r) { p.x = 1000 - r; p.bx = -Math.abs(p.bx) - 200; }
      if (p.y < r) { p.y = r; p.by = Math.abs(p.by) + 200; } if (p.y > (st.H || 1000) - r) { p.y = (st.H || 1000) - r; p.by = -Math.abs(p.by) - 200; }
      for (let i = st.stars.length - 1; i >= 0; i--) {
        const s = st.stars[i];
        if (dist(p.x, p.y, s.x, s.y) < r + 26) {
          st.stars.splice(i, 1); p.score++; fx('pop'); this.spawn(st);
          if (p.score >= st.target) { win(st, [p.seat], pname(st, p.seat) + ' gagne la course !', 2.2, false); return; }
        }
      }
    }
    for (const k in st._cd) { st._cd[k] -= dt; if (st._cd[k] <= 0) delete st._cd[k]; }
    const P = st.players;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], d = dist(a.x, a.y, b.x, b.y);
      if (d >= 2 * r || d === 0) continue;
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = 2 * r - d;
      a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
      a.bx -= nx * 380; a.by -= ny * 380; b.bx += nx * 380; b.by += ny * 380;
      const key = i + '-' + j; if (st._cd[key]) continue; st._cd[key] = 0.8; fx('boom');
      const fa = Math.cos(a.a) * nx + Math.sin(a.a) * ny, fb = -(Math.cos(b.a) * nx + Math.sin(b.a) * ny);
      const victim = fa > fb + 0.25 ? b : fb > fa + 0.25 ? a : null;
      if (victim && victim.score > 0) { victim.score--; victim.hit = 0.8; this.spawn(st, victim.x + rnd(-120, 120), victim.y + rnd(-120, 120)); }
    }
  },
  draw(c, st) {
    c.fillStyle = '#1e2140'; c.fillRect(0, 0, 1000, Math.max(1000, st.H || 1000));
    for (let i = 0; i < 10; i++) for (let j = 0; j < Math.ceil((st.H || 1000) / 100); j++) if ((i + j) % 2) { c.fillStyle = '#23274b'; c.fillRect(i * 100, j * 100, 100, 100); }
    c.strokeStyle = '#ffcf3d'; c.lineWidth = 14; c.setLineDash([40, 30]); rr(c, 8, 8, 984, (st.H || 1000) - 16, 40); c.stroke(); c.setLineDash([]);
    if (st.stars) for (const s of st.stars) emoji(c, '⭐', s.x, s.y + Math.sin(st.time * 4 + s.x) * 4, 50);
    for (const p of st.players) {
      if (p.x === undefined) continue;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -40, -30, 86, 66, 22); c.fill();
      c.fillStyle = p.hit ? '#fff' : SEATS[p.seat].c; rr(c, -46, -34, 88, 68, 22); c.fill();
      c.fillStyle = SEATS[p.seat].d; rr(c, 22, -26, 16, 52, 6); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(-56, 0, 10, 0, TAU); c.fill();
      c.restore();
      emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y, 46);
    }
  },
});

/* ---------- 13. BASKET ---------- */
function hoopAt(t) { return [500 + 230 * Math.sin(t * 0.55), 500 + 190 * Math.sin(t * 0.8 + 1.3)]; }
defGame({
  id: 'basket', name: 'Basket', icon: '🏀', cat: 'sports', min: 1, max: 4, target: 7, input: 'flick',
  grad: ['#ff8a3d', '#b4440e'],
  tag: 'Lance la balle du doigt',
  how: 'Lance ta balle d’un geste du doigt vers le panier : la direction du geste donne la direction, sa vitesse donne la distance. Le panier bouge, vise là où il sera ! Tout le monde tire en même temps. Le premier à 7 paniers gagne.',
  round(st) {
    st.balls = st.players.map((p) => { const [x, y] = anchor(p.seat, 0.13); return { sx: x, sy: y, s: 'idle', t: 0, D: 0, a: 0 }; });
    st.flash = 0; st.fs = -1;
  },
  throwB(st, p, vx, vy, D) { const b = st.balls[p.seat]; b.s = 'fly'; b.t = 0; b.a = Math.atan2(vy, vx); b.D = D; fx('swish'); },
  update(st, dt, pr, held, taps, sticks, flicks) {
    st.flash = Math.max(0, st.flash - dt);
    const T = 0.75, tol = 70;
    for (const f of flicks || []) { const p = st.players[f.seat], b = st.balls[f.seat]; if (!p || p.bot || b.s !== 'idle') continue; this.throwB(st, p, f.vx, f.vy, 120 + (Math.hypot(f.vx, f.vy) - 180) / 1320 * 1050); }
    for (const p of st.players) {
      const b = st.balls[p.seat];
      if (p.bot && b.s === 'idle') {
        p._wait = (p._wait === undefined ? rnd(0.6, 1.4) : p._wait) - dt;
        if (p._wait <= 0) { const [hx, hy] = hoopAt(st.time + T), er = [0, 110, 65, 32][p.bot]; this.throwB(st, p, hx + rnd(-er, er) - b.sx, hy + rnd(-er, er) - b.sy, dist(b.sx, b.sy, hx, hy) + rnd(-er, er)); p._wait = undefined; }
      }
      if (b.s === 'fly') {
        b.t += dt;
        if (b.t >= T) {
          const [hx, hy] = hoopAt(st.time), lx = b.sx + Math.cos(b.a) * b.D, ly = b.sy + Math.sin(b.a) * b.D;
          if (dist(lx, ly, hx, hy) < tol) {
            p.score++; st.flash = 0.8; st.fs = p.seat; fx('goal'); b.s = 'wait'; b.t = 0.5; b.ok = 1;
            if (p.score >= st.target) { win(st, [p.seat], pname(st, p.seat) + ' champion du panier !', 2.2, false); return; }
          } else { b.s = 'wait'; b.t = 0.5; b.ok = 0; fx('bounce'); }
        }
      } else if (b.s === 'wait') { b.t -= dt; if (b.t <= 0) b.s = 'idle'; }
    }
  },
  draw(c, st) {
    c.fillStyle = '#c98a4b'; c.fillRect(0, 0, 1000, 1000);
    for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)'; c.fillRect(0, i * 50, 1000, 50); }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 6; c.beginPath(); c.arc(500, 500, 140, 0, TAU); c.stroke();
    for (const p of st.players) { const [x, y] = BC[p.seat]; c.beginPath(); c.arc(x, y, 300, 0, TAU); c.stroke(); }
    const [hx, hy] = hoopAt(st.time || 0);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(hx + 8, hy + 14, 72, 60, 0, 0, TAU); c.fill();
    c.fillStyle = st.flash > 0 ? SEATS[st.fs].c : '#fff'; c.beginPath(); c.arc(hx, hy, 66, 0, TAU); c.fill();
    c.strokeStyle = '#ff5a1f'; c.lineWidth = 12; c.beginPath(); c.arc(hx, hy, 50, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,90,31,.4)'; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(hx + Math.cos(a) * 50, hy + Math.sin(a) * 50); c.lineTo(hx + Math.cos(a) * 22, hy + Math.sin(a) * 22); c.stroke(); }
    if (!st.balls) return;
    for (const p of st.players) {
      const b = st.balls[p.seat]; if (!b) continue;
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(b.sx, b.sy, 56, 0, TAU); c.fill();
      if (b.s === 'charge') {
        const ex = b.sx + Math.cos(b.a) * b.pw * 1000, ey = b.sy + Math.sin(b.a) * b.pw * 1000;
        c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 8; c.setLineDash([14, 12]);
        c.beginPath(); c.moveTo(b.sx, b.sy); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#fff'; c.strokeStyle = SEATS[p.seat].d; c.lineWidth = 6; c.beginPath(); c.arc(ex, ey, 18, 0, TAU); c.fill(); c.stroke();
      }
      if (b.s === 'fly') {
        const k = b.t / 0.75, x = b.sx + Math.cos(b.a) * b.D * k, y = b.sy + Math.sin(b.a) * b.D * k, hgt = Math.sin(k * Math.PI);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill();
        emoji(c, '🏀', x, y - hgt * 90, 56 + hgt * 34);
      } else if (b.s === 'wait') emoji(c, b.ok ? '✅' : '❌', b.sx, b.sy, 60);
      else { emoji(c, '🏀', b.sx, b.sy, 62 + Math.sin((st.time || 0) * 6) * 4); }
    }
  },
});

/* ---------- 14. JEU DES CARRÉS ---------- */
const DB_N = 5, DB_S = 160, DB_O = 100;
defGame({
  id: 'carres', vcenter: true, noCorners: true, name: 'Jeu des carrés', icon: '🔲', cat: 'strategie', min: 2, max: 4, target: 99, input: 'tap', fixedView: true,
  grad: ['#5ad1ff', '#2a6fdb'],
  tag: 'Ferme les carrés',
  how: 'Chacun son tour, touche un espace entre deux points pour tracer un trait. Si tu fermes un carré, il est à toi et tu rejoues. Le plus de carrés gagne.',
  round(st) {
    st.h = new Array((DB_N + 1) * DB_N).fill(-1); st.v = new Array(DB_N * (DB_N + 1)).fill(-1); st.b = new Array(DB_N * DB_N).fill(-1);
    st.turn = st.round % st.players.length; st._bt = 0.8; st.last = null;
  },
  sides(st, r, c) { return (st.h[r * DB_N + c] >= 0) + (st.h[(r + 1) * DB_N + c] >= 0) + (st.v[r * (DB_N + 1) + c] >= 0) + (st.v[r * (DB_N + 1) + c + 1] >= 0); },
  boxesOf(t, i) { // cases touchées par un trait
    if (t === 'h') { const r = Math.floor(i / DB_N), c = i % DB_N; return [[r - 1, c], [r, c]].filter(([a]) => a >= 0 && a < DB_N); }
    const r = Math.floor(i / (DB_N + 1)), c = i % (DB_N + 1); return [[r, c - 1], [r, c]].filter(([, b]) => b >= 0 && b < DB_N);
  },
  play(st, t, i) {
    const arr = t === 'h' ? st.h : st.v; if (arr[i] >= 0) return false;
    const s = st.players[st.turn].seat; arr[i] = s; st.last = [t, i]; fx('tap');
    let got = 0;
    for (const [r, c] of this.boxesOf(t, i)) if (st.b[r * DB_N + c] < 0 && this.sides(st, r, c) === 4) { st.b[r * DB_N + c] = s; got++; }
    if (got) { st.players[st.turn].score += got; fx('pop'); } else st.turn = (st.turn + 1) % st.players.length;
    if (st.b.every((x) => x >= 0)) {
      const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
      st.over = true; win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' gagne !' : 'Égalité !', 2.4, false); fx('big');
    }
    return true;
  },
  botMove(st, lv) {
    const moves = [];
    st.h.forEach((v, i) => v < 0 && moves.push(['h', i])); st.v.forEach((v, i) => v < 0 && moves.push(['v', i]));
    const score = (m) => { let g = 0, give = 0; for (const [r, c] of this.boxesOf(m[0], m[1])) { const s = this.sides(st, r, c); if (s === 3) g++; if (s === 2) give++; } return [g, give]; };
    const ev = moves.map((m) => [m, ...score(m)]);
    const takes = ev.filter((e) => e[1] > 0);
    if (takes.length && Math.random() < [0, 0.6, 0.95, 1][lv]) return pick(takes)[0];
    const safe = ev.filter((e) => e[2] === 0);
    if (safe.length && Math.random() < [0, 0.4, 0.85, 1][lv]) return pick(safe)[0];
    return pick(ev)[0];
  },
  update(st, dt, pr, held, taps) {
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { const m = this.botMove(st, cur.bot); this.play(st, m[0], m[1]); st._bt = rnd(0.5, 0.9); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      let best = null, bd = 70;
      for (let r = 0; r <= DB_N; r++) for (let c = 0; c < DB_N; c++) { const d = dist(t.x, t.y, DB_O + (c + 0.5) * DB_S, DB_O + r * DB_S); if (d < bd) { bd = d; best = ['h', r * DB_N + c]; } }
      for (let r = 0; r < DB_N; r++) for (let c = 0; c <= DB_N; c++) { const d = dist(t.x, t.y, DB_O + c * DB_S, DB_O + (r + 0.5) * DB_S); if (d < bd) { bd = d; best = ['v', r * (DB_N + 1) + c]; } }
      if (best && this.play(st, best[0], best[1])) { st._bt = 0.7; break; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#f6f1e6', '#e2d8c3');
    bandPanels(c, st, (p) => '▢ ' + p.score + ' carrés', { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.h) return;
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -455, 38, SEATS[cur.seat].d, { single: true, noStroke: true });
    for (let r = 0; r < DB_N; r++) for (let k = 0; k < DB_N; k++) {
      const o = st.b[r * DB_N + k]; if (o < 0) continue;
      c.fillStyle = SEATS[o].c + 'aa'; rr(c, DB_O + k * DB_S + 8, DB_O + r * DB_S + 8, DB_S - 16, DB_S - 16, 18); c.fill();
      emoji(c, st.players[o].bot ? '🤖' : st.players[o].emo, DB_O + (k + 0.5) * DB_S, DB_O + (r + 0.5) * DB_S, 70);
    }
    c.lineCap = 'round';
    const line = (x1, y1, x2, y2, o, last) => {
      if (o < 0) { c.strokeStyle = 'rgba(60,50,40,.12)'; c.lineWidth = 8; c.setLineDash([4, 18]); }
      else { c.strokeStyle = SEATS[o].d; c.lineWidth = last ? 20 : 15; c.setLineDash([]); }
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
    };
    const L = st.last || [];
    for (let r = 0; r <= DB_N; r++) for (let k = 0; k < DB_N; k++) { const i = r * DB_N + k; line(DB_O + k * DB_S + 14, DB_O + r * DB_S, DB_O + (k + 1) * DB_S - 14, DB_O + r * DB_S, st.h[i], L[0] === 'h' && L[1] === i); }
    for (let r = 0; r < DB_N; r++) for (let k = 0; k <= DB_N; k++) { const i = r * (DB_N + 1) + k; line(DB_O + k * DB_S, DB_O + r * DB_S + 14, DB_O + k * DB_S, DB_O + (r + 1) * DB_S - 14, st.v[i], L[0] === 'v' && L[1] === i); }
    c.fillStyle = '#2b2440';
    for (let r = 0; r <= DB_N; r++) for (let k = 0; k <= DB_N; k++) { c.beginPath(); c.arc(DB_O + k * DB_S, DB_O + r * DB_S, 13, 0, TAU); c.fill(); }
  },
});

/* ---------- 15. CHAISES MUSICALES ---------- */
defGame({
  id: 'chaises', vcenter: true, name: 'Chaises musicales', icon: '🪑', cat: 'modernes', min: 2, max: 4, target: 3,
  grad: ['#c86bff', '#5b2bb8'],
  tag: 'Quand la musique s’arrête…',
  how: 'Tout le monde tourne en musique. Dès qu’elle s’arrête, appuie pour foncer vers une chaise libre. Celui qui reste debout est éliminé. Appuie pendant la musique et tu es étourdi !',
  round(st) {
    st.players.forEach((p, i) => { p.alive = 1; p.th = (i / st.players.length) * TAU; p.st = 'run'; p.stun = 0; p.ch = -1; p.x = 0; p.y = 0; this.place(p); });
    this.music(st);
  },
  place(p) { p.x = 500 + Math.cos(p.th) * 340; p.y = 500 + Math.sin(p.th) * 340; },
  music(st) {
    st.mp = 'music'; st.mt = rnd(3, 6.5); st.beat = 0; st.bi = 0; st.out = -1;
    const n = st.players.filter((p) => p.alive).length - 1, off = rnd(0, TAU);
    st.chairs = Array.from({ length: n }, (_, i) => ({ x: 500 + Math.cos(off + (i / n) * TAU) * 150 * (n > 1 ? 1 : 0), y: 500 + Math.sin(off + (i / n) * TAU) * 150 * (n > 1 ? 1 : 0), o: -1 }));
    st.players.forEach((p) => { if (p.alive) { p.st = 'run'; p.ch = -1; p._rt = undefined; } });
  },
  update(st, dt, pr) {
    const live = st.players.filter((p) => p.alive);
    if (st.mp === 'music') {
      st.mt -= dt; st.beat -= dt;
      if (st.beat <= 0) { st.beat = 0.26; fx('n' + [0, 2, 4, 5, 4, 2, 3, 1, 4, 6, 7, 5][st.bi++ % 12]); }
      if (st.mt <= 0) { st.mp = 'stop'; st.since = 0; fx('shot'); }
    } else if (st.mp === 'stop') st.since += dt;
    else if (st.mp === 'show') { st.mt -= dt; if (st.mt <= 0) { if (live.length <= 1) { win(st, [live[0].seat], pname(st, live[0].seat) + ' garde sa chaise !'); return; } this.music(st); } return; }
    for (const p of live) {
      if (!p.bot) continue;
      if (st.mp === 'music') { if (Math.random() < [0, 0.0015, 0.0006, 0.0002][p.bot] * 60 * dt) pr.push(p.seat); }
      else if (p.st === 'run') { if (p._rt === undefined) p._rt = [0, rnd(0.55, 0.9), rnd(0.35, 0.55), rnd(0.22, 0.36)][p.bot]; if (st.since >= p._rt) pr.push(p.seat); }
    }
    for (const s of pr) {
      const p = st.players[s]; if (!p.alive || p.st !== 'run') continue;
      if (st.mp === 'music') { if (p.stun <= 0) { p.stun = 1.4; fx('bad'); } continue; }
      if (p.stun > 0) continue;
      p.st = 'go'; fx('hit');
    }
    for (const p of live) {
      p.stun = Math.max(0, p.stun - dt);
      if (p.st === 'run') { p.th += 1.25 * dt; this.place(p); }
      else if (p.st === 'go') {
        let tg = -1, bd = 1e9;
        st.chairs.forEach((ch, i) => { if (ch.o < 0) { const d = dist(p.x, p.y, ch.x, ch.y); if (d < bd) { bd = d; tg = i; } } });
        if (tg < 0) continue;
        const ch = st.chairs[tg], d = bd, step = 620 * dt;
        if (d <= step) { p.x = ch.x; p.y = ch.y; ch.o = p.seat; p.st = 'sit'; p.ch = tg; fx('pop'); }
        else { p.x += (ch.x - p.x) / d * step; p.y += (ch.y - p.y) / d * step; }
      }
    }
    if (st.mp === 'stop' && st.chairs.every((ch) => ch.o >= 0)) {
      const loser = live.find((p) => p.st !== 'sit');
      if (loser) { loser.alive = 0; st.out = loser.seat; fx('fall'); }
      st.mp = 'show'; st.mt = 1.6;
    }
  },
  draw(c, st) {
    bgGrad(c, '#3b1f66', '#170c2e');
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 90; c.beginPath(); c.arc(500, 500, 340, 0, TAU); c.stroke();
    if (st.mp === 'music') {
      for (let i = 0; i < 6; i++) { const a = st.time * 0.8 + i * TAU / 6; emoji(c, i % 2 ? '🎵' : '🎶', 500 + Math.cos(a) * 140, 500 + Math.sin(a) * 140 + Math.sin(st.time * 5 + i) * 10, 50); }
      emoji(c, '📻', 500, 500, 90);
    }
    if (st.mp !== 'music' && st.chairs) for (const ch of st.chairs) {
      c.fillStyle = ch.o >= 0 ? SEATS[ch.o].d : '#ffd84a'; c.shadowColor = '#ffd84a'; c.shadowBlur = ch.o >= 0 ? 0 : 30; c.beginPath(); c.arc(ch.x, ch.y, 70, 0, TAU); c.fill(); c.shadowBlur = 0;
      emoji(c, '🪑', ch.x, ch.y, 76);
    }
    for (const p of st.players) {
      if (p.x === undefined || (!p.alive && st.out !== p.seat)) continue;
      c.globalAlpha = p.alive ? 1 : 0.5;
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(p.x, p.y, 52, 0, TAU); c.fill();
      c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
      emoji(c, !p.alive ? '😭' : p.stun > 0 ? '😵‍💫' : p.bot ? '🤖' : p.emo, p.x, p.y, 58);
      c.globalAlpha = 1;
    }
    if (st.phase === 'play') {
      if (st.mp === 'stop') say(c, 'ASSIS !', 250, 70, '#ffd84a');
      else if (st.mp === 'show' && st.out >= 0) say(c, pname(st, st.out) + ' est éliminé', 0, 42, SEATS[st.out].c, { box: 'rgba(10,12,30,.8)' });
    }
  },
});

'use strict';
/* ===== Série 3 ===== */
function quadOf(seat) { return [BC[seat][0] ? 500 : 0, BC[seat][1] ? 500 : 0]; }
function humansLocal(st) { return st.players.filter((p) => !p.bot).length; }

/* ---------- 16. CHASSE AUX MOUCHES ---------- */
defGame({
  id: 'mouches', vcenter: true, name: 'Chasse aux mouches', icon: '🪰', cat: 'reflexes', min: 2, max: 4, target: 10,
  grad: ['#9be15d', '#2e8b57'],
  tag: 'Écrase, mais pas l’abeille',
  how: 'Quand une mouche se pose dans ton coin de table, appuie pour l’écraser (+1, la dorée vaut +3). Surtout pas l’abeille : −2 ! Le premier à 10 gagne.',
  round(st) { st.fl = []; st.nt = 0.8; st.lock = [0, 0, 0, 0]; st.sp = []; },
  update(st, dt, pr) {
    st.nt -= dt;
    if (st.nt <= 0 && st.fl.length < 3) {
      st.nt = rnd(0.5, 1.3);
      const r = Math.random(), k = r < 0.13 ? 'gold' : r < 0.3 ? 'bee' : 'fly';
      const s = pick(st.players).seat, [qx, qy] = quadOf(s);
      const e = ri(0, 3), sx = [-50, 1050, rnd(0, 1000), rnd(0, 1000)][e], sy = [rnd(0, 1000), rnd(0, 1000), -50, 1050][e];
      st.fl.push({ k, s, x: sx, y: sy, tx: qx + rnd(110, 390), ty: qy + rnd(110, 390), st: 'in', t: 0, lt: k === 'bee' ? rnd(1.0, 1.5) : rnd(0.65, 1.1) });
    }
    for (let i = 0; i < 4; i++) st.lock[i] = Math.max(0, st.lock[i] - dt);
    for (const f of st.fl) {
      if (f.st === 'in' || f.st === 'out') {
        const d = dist(f.x, f.y, f.tx, f.ty), sp = 620 * dt;
        if (d <= sp) { f.x = f.tx; f.y = f.ty; if (f.st === 'in') { f.st = 'land'; f.t = 0; const o = st.players[f.s]; if (o.bot) f.rx = f.k === 'bee' ? (Math.random() < [0, 0.25, 0.1, 0.03][o.bot] ? rnd(0.3, 0.6) : 99) : [0, rnd(0.45, 0.8), rnd(0.32, 0.5), rnd(0.22, 0.34)][o.bot]; } else f.dead = 1; }
        else { f.x += ((f.tx - f.x) / d) * sp + Math.sin(st.time * 30 + f.tx) * 2; f.y += ((f.ty - f.y) / d) * sp + Math.cos(st.time * 27) * 2; }
      } else if (f.st === 'land') {
        f.t += dt;
        if (st.players[f.s].bot && f.t >= f.rx) { pr.push(f.s); f.rx = 99; }
        if (f.t >= f.lt) { f.st = 'out'; f.tx = pick([-80, 1080]); f.ty = rnd(0, 1000); }
      }
    }
    for (const s of pr) {
      if (st.lock[s] > 0) continue;
      const f = st.fl.find((q) => q.st === 'land' && q.s === s && !q.dead);
      const p = st.players[s];
      if (!f) { st.lock[s] = 0.5; fx('tap'); continue; }
      f.dead = 1; st.sp.push({ x: f.x, y: f.y, t: 0.7, k: f.k });
      if (f.k === 'bee') { p.score = Math.max(0, p.score - 2); fx('bad'); }
      else { p.score += f.k === 'gold' ? 3 : 1; fx(f.k === 'gold' ? 'goal' : 'pop'); }
      if (p.score >= st.target) { win(st, [s], pname(st, s) + ' roi de la tapette !', 2.2, false); return; }
    }
    st.fl = st.fl.filter((f) => !f.dead);
    st.sp.forEach((q) => (q.t -= dt)); st.sp = st.sp.filter((q) => q.t > 0);
  },
  draw(c, st) {
    c.fillStyle = '#fff8ec'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = 'rgba(220,60,60,.08)';
    for (let i = 0; i < 1000; i += 100) { c.fillRect(i, 0, 50, 1000); c.fillRect(0, i, 1000, 50); }
    for (const p of st.players) { const [qx, qy] = quadOf(p.seat); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; rr(c, qx + 16, qy + 16, 468, 468, 30); c.stroke(); }
    if (st.sp) for (const q of st.sp) { c.globalAlpha = q.t / 0.7; emoji(c, q.k === 'bee' ? '😖' : '💥', q.x, q.y, 90); c.globalAlpha = 1; }
    if (st.fl) for (const f of st.fl) {
      const land = f.st === 'land';
      if (land) { c.strokeStyle = f.k === 'bee' ? '#ff3b47' : SEATS[f.s].c; c.lineWidth = 8; c.beginPath(); c.arc(f.x, f.y, 70 + Math.sin(st.time * 12) * 6, 0, TAU); c.stroke(); }
      if (f.k === 'gold') { c.fillStyle = 'rgba(255,200,40,.7)'; c.beginPath(); c.arc(f.x, f.y, 52, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(f.x + 8, f.y + 30, 34, 12, 0, 0, TAU); c.fill();
      emoji(c, f.k === 'bee' ? '🐝' : '🪰', f.x, f.y, land ? 96 : 70, land ? undefined : Math.sin(st.time * 20) * 0.4);
    }
  },
});

/* ---------- 17. TOTEM ---------- */
const TT_SH = ['●', '■', '▲', '★', '♥', '✚'], TT_COL = ['#e5484d', '#2f7ae5', '#22a85a', '#f2a20c'];
defGame({
  id: 'totem', vcenter: true, name: 'Totem', icon: '🗿', cat: 'cartes', min: 2, max: 4, target: 7, quick: true,
  grad: ['#b9814a', '#6b3f1d'],
  tag: 'Même forme ? Attrape !',
  how: 'Chacun a une carte devant lui. Si ta carte a la même FORME qu’une autre (même de couleur différente), appuie avant ton adversaire. Carte « TOUS » : le premier qui appuie gagne. Appuyer à tort coûte un point.',
  round(st) { st.cards = st.players.map(() => -1); st.ft = 0.9; st.ti = ri(0, st.players.length - 1); st.duel = []; st.all = false; st.lock = [0, 0, 0, 0]; st.since = 0; },
  update(st, dt, pr) {
    st.ft -= dt; st.since += dt;
    for (let i = 0; i < 4; i++) st.lock[i] = Math.max(0, st.lock[i] - dt);
    if (st.ft <= 0) {
      st.ti = (st.ti + 1) % st.players.length;
      const all = Math.random() < 0.1;
      st.cards[st.ti] = all ? 99 : ri(0, 5) * 4 + ri(0, 3);
      st.all = all; st.since = 0; st.ft = rnd(1.0, 1.5); fx('flip');
      st.duel = [];
      if (!all) {
        const sh = Math.floor(st.cards[st.ti] / 4);
        st.duel = st.players.filter((p) => st.cards[p.seat] >= 0 && st.cards[p.seat] < 99 && Math.floor(st.cards[p.seat] / 4) === sh).map((p) => p.seat);
        if (st.duel.length < 2) st.duel = [];
      }
      for (const p of st.players) if (p.bot) {
        const inv = st.all || st.duel.includes(p.seat);
        p._rt = inv ? (Math.random() < [0, 0.75, 0.88, 0.96][p.bot] ? [0, rnd(0.6, 0.95), rnd(0.45, 0.68), rnd(0.32, 0.48)][p.bot] : 99) : (Math.random() < [0, 0.06, 0.03, 0.01][p.bot] ? rnd(0.3, 0.8) : 99);
      }
    }
    for (const p of st.players) if (p.bot && st.since >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.lock[s] > 0) continue;
      if (st.all) { win(st, [s], pname(st, s) + ' attrape le totem !', 1.3); return; }
      if (st.duel.includes(s)) { win(st, [s], pname(st, s) + ' gagne le duel !', 1.3); return; }
      st.lock[s] = 1; st.players[s].score = Math.max(0, st.players[s].score - 1); fx('bad');
    }
  },
  draw(c, st) {
    bgGrad(c, '#3d6b3a', '#1c3a1c');
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(500, 515, 95, 0, TAU); c.fill();
    emoji(c, '🗿', 500, 500, 150);
    if (!st.cards) return;
    for (const p of st.players) {
      const [x, y] = anchor(p.seat, 0.3), v = st.cards[p.seat];
      c.save(); c.translate(x, y); c.rotate(viewRot(p.seat));
      const hot = st.phase === 'play' && (st.duel.includes(p.seat) || (st.all && st.cards[p.seat] === 99));
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16;
      c.fillStyle = v < 0 ? '#7a4b2a' : '#fffdf7'; rr(c, -95, -125, 190, 250, 24); c.fill(); c.shadowBlur = 0;
      c.lineWidth = 10; c.strokeStyle = SEATS[p.seat].c; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (v === 99) { c.fillStyle = '#7b5cff'; c.font = `900 70px ${FONT}`; c.fillText('⇦⇨', 0, -20); c.font = `900 40px ${FONT}`; c.fillText('TOUS', 0, 60); }
      else if (v >= 0) { c.fillStyle = TT_COL[v % 4]; c.font = `130px ${FONT}`; c.fillText(TT_SH[Math.floor(v / 4)], 0, 8); }
      else emoji(c, p.bot ? '🤖' : p.emo, 0, 0, 80, 0);
      if (st.lock && st.lock[p.seat] > 0) emoji(c, '✋', 70, -100, 60, 0);
      c.restore();
    }
  },
});

/* ---------- 18. AIR HOCKEY ---------- */
const AH_A = [-Math.PI / 2, Math.PI / 2, 0, Math.PI], AH_GR = 215, AH_ZONE = 470, AH_MR = 62, AH_PR = 46, AH_GW = 190;
defGame({
  id: 'hockey', name: 'Air hockey', icon: '🏒', cat: 'agilite', min: 2, max: 4, target: 7, input: 'touch',
  seatRot(s) { return E.st && E.st.players.length === 2 ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  // le maillet se place devant le doigt (vers le centre de la table) pour rester visible
  grip(st, s) { if (st.duo) return [0, s === 0 ? -AH_OFF : AH_OFF]; const [cx, cy] = BC[s], d = dist(cx, cy, 500, 500) || 1; return [(500 - cx) / d * AH_OFF, (500 - cy) / d * AH_OFF]; },
  ctrlPos(st, s) { const p = st.players[s], [ox, oy] = this.grip(st, s); return [p.mx - ox, p.my - oy]; },
  touchSeat(st, x, y) { if (st.duo) { const s = y > (st.H || 1000) / 2 ? 0 : 1; return st.players[s] && !st.players[s].bot ? s : -1; } let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot || !p.alive) continue; const d = dist(x, y, BC[p.seat][0], BC[p.seat][1]); if (d < bd) { bd = d; best = p.seat; } } return best; },
  grad: ['#7fd3ff', '#2a6fb8'],
  tag: 'Le vrai, à 2, 3 ou 4',
  how: 'Pose le doigt sur la table : ton maillet suit ton doigt, frappe le palet d’un geste vif. À 2 : marque dans le but d’en face, le premier à 7 gagne. À 3 ou 4 : chacun défend son coin, 3 buts encaissés et tu es éliminé.',
  init(st) { st.duo = st.players.length === 2; st.target = st.duo ? 7 : 2; if (st.duo) st.H = stretchH(); },
  round(st) {
    for (const p of st.players) {
      p.lives = 3; p.alive = 1; p.mvx = 0; p.mvy = 0;
      if (st.duo) { p.mx = 500; p.my = p.seat === 0 ? (st.H || 1000) - 140 : 140; }
      else { const a = AH_A[p.seat] + Math.PI / 4; p.mx = BC[p.seat][0] + Math.cos(a) * 320; p.my = BC[p.seat][1] + Math.sin(a) * 320; }
    }
    this.serve(st, -1);
  },
  serve(st, toward) {
    st.px = 500; st.py = (st.H || 1000) / 2; st.wait = 0.9;
    let a;
    if (st.duo && toward >= 0) a = (toward === 0 ? Math.PI / 2 : -Math.PI / 2) + rnd(-0.5, 0.5);
    else if (!st.duo && toward >= 0) a = Math.atan2(BC[toward][1] - 500, BC[toward][0] - 500) + rnd(-0.4, 0.4);
    else a = rnd(0, TAU);
    st.vx = Math.cos(a) * 320; st.vy = Math.sin(a) * 320;
  },
  clampM(st, p) {
    const m = AH_MR, H = st.H || 1000;
    p.mx = clamp(p.mx, m, 1000 - m); p.my = clamp(p.my, m, H - m);
    if (st.duo) { if (p.seat === 0) p.my = Math.max(p.my, H / 2 + m); else p.my = Math.min(p.my, H / 2 - m); return; }
    const [cx, cy] = BC[p.seat], d = dist(p.mx, p.my, cx, cy) || 1, dd = clamp(d, AH_GR + 10, AH_ZONE);
    p.mx = cx + (p.mx - cx) / d * dd; p.my = cy + (p.my - cy) / d * dd;
  },
  goalPt(st, s) { return st.duo ? [500, s === 0 ? st.H || 1000 : 0] : BC[s]; },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    for (const p of st.players) {
      if (!p.alive) continue;
      const ox = p.mx, oy = p.my;
      let vx, vy;
      if (p.bot) {
        const [gx, gy] = this.goalPt(st, p.seat), mineZone = st.duo ? (p.seat === 0 ? st.py > (st.H || 1000) / 2 - 30 : st.py < (st.H || 1000) / 2 + 30) : dist(st.px, st.py, gx, gy) < AH_ZONE + 60;
        let tx, ty;
        if (mineZone) { const d = dist(st.px, st.py, gx, gy) || 1; tx = st.px + (st.px - gx) / d * -18; ty = st.py + (st.py - gy) / d * -18; }
        else { const d = dist(st.px, st.py, gx, gy) || 1, R0 = st.duo ? 150 : AH_GR + 70; tx = gx + (st.px - gx) / d * R0; ty = gy + (st.py - gy) / d * R0; }
        p._rt = (p._rt || 0) - dt;
        if (p._rt <= 0 || p._tx === undefined) { p._rt = [0, 0.3, 0.18, 0.08][p.bot]; p._tx = tx + rnd(-1, 1) * [0, 70, 40, 15][p.bot]; p._ty = ty + rnd(-1, 1) * [0, 70, 40, 15][p.bot]; }
        tx = p._tx; ty = p._ty;
        const sp = [0, 380, 540, 720][p.bot], d = dist(tx, ty, p.mx, p.my);
        const k = Math.min(1, d / 30); vx = d ? (tx - p.mx) / d * sp * k : 0; vy = d ? (ty - p.my) / d * sp * k : 0;
      } else { const t = touch[p.seat]; if (t.on) { const [ox, oy] = this.grip(st, p.seat), gx = t.x + ox, gy = t.y + oy, d = dist(gx, gy, p.mx, p.my), mxs = 2600; const k = d > mxs * dt ? mxs * dt / d : 1; vx = (gx - p.mx) * k / dt; vy = (gy - p.my) * k / dt; } else { vx = 0; vy = 0; } }
      p.mx += vx * dt; p.my += vy * dt; this.clampM(st, p);
      p.mvx = (p.mx - ox) / dt; p.mvy = (p.my - oy) / dt;
    }
    if (st.wait > 0) { st.wait -= dt; return; }
    const f = Math.exp(-0.35 * dt); st.vx *= f; st.vy *= f;
    { const sp = Math.hypot(st.vx, st.vy) || 1, mn = st.duo ? 90 : 260; if (sp < mn) { st.vx *= mn / sp; st.vy *= mn / sp; } }
    st.px += st.vx * dt; st.py += st.vy * dt;
    const r = AH_PR;
    // buts à 2
    if (st.duo) {
      for (const s of [0, 1]) {
        const inMouth = Math.abs(st.px - 500) < AH_GW - r * 0.3;
        if (inMouth && ((s === 0 && st.py > (st.H || 1000) + r) || (s === 1 && st.py < -r))) {
          const sc = st.players[1 - s]; sc.score++; fx('goal');
          if (sc.score >= st.target) { win(st, [sc.seat], pname(st, sc.seat) + ' gagne !', 2.2, false); return; }
          st.flash = 1; st.fs = sc.seat; this.serve(st, s); return;
        }
      }
      if (st.px < r) { st.px = r; st.vx = Math.abs(st.vx); fx('bounce'); } if (st.px > 1000 - r) { st.px = 1000 - r; st.vx = -Math.abs(st.vx); fx('bounce'); }
      if (Math.abs(st.px - 500) >= AH_GW - r * 0.3) {
        if (st.py < r) { st.py = r; st.vy = Math.abs(st.vy); fx('bounce'); } if (st.py > (st.H || 1000) - r) { st.py = (st.H || 1000) - r; st.vy = -Math.abs(st.vy); fx('bounce'); }
      }
    } else {
      if (st.px < r) { st.px = r; st.vx = Math.abs(st.vx); fx('bounce'); } if (st.px > 1000 - r) { st.px = 1000 - r; st.vx = -Math.abs(st.vx); fx('bounce'); }
      if (st.py < r) { st.py = r; st.vy = Math.abs(st.vy); fx('bounce'); } if (st.py > 1000 - r) { st.py = 1000 - r; st.vy = -Math.abs(st.vy); fx('bounce'); }
      for (let s = 0; s < 4; s++) {
        const [cx, cy] = BC[s], d = dist(st.px, st.py, cx, cy), p = st.players[s];
        if (d < AH_GR - r * 0.3) {
          if (p && p.alive) {
            p.lives--; fx('bad'); if (p.lives <= 0) { p.alive = 0; fx('boom'); }
            const al = st.players.filter((q) => q.alive);
            if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' gagne !' : 'Égalité'); return; }
            this.serve(st, -1); return;
          }
          const nx = (st.px - cx) / d, ny = (st.py - cy) / d, dot = st.vx * nx + st.vy * ny;
          if (dot < 0) { st.vx -= 2 * dot * nx; st.vy -= 2 * dot * ny; } st.px = cx + nx * (AH_GR - r * 0.3); st.py = cy + ny * (AH_GR - r * 0.3); fx('bounce');
        }
      }
    }
    for (const p of st.players) {
      if (!p.alive) continue;
      const d = dist(st.px, st.py, p.mx, p.my);
      if (d < r + AH_MR && d > 0) {
        const nx = (st.px - p.mx) / d, ny = (st.py - p.my) / d;
        st.px = p.mx + nx * (r + AH_MR); st.py = p.my + ny * (r + AH_MR);
        const rvx = st.vx - p.mvx, rvy = st.vy - p.mvy, dot = rvx * nx + rvy * ny;
        if (dot < 0) { st.vx -= 1.9 * dot * nx; st.vy -= 1.9 * dot * ny; }
        const sp = Math.hypot(st.vx, st.vy); if (sp > 1300) { st.vx *= 1300 / sp; st.vy *= 1300 / sp; }
        fx('hit');
      }
    }
    { const r2 = AH_PR, mouth = st.duo && Math.abs(st.px - 500) < AH_GW - r2 * 0.3;
      if (st.px < r2) { st.px = r2; st.vx = Math.abs(st.vx); } if (st.px > 1000 - r2) { st.px = 1000 - r2; st.vx = -Math.abs(st.vx); }
      if (!mouth) { if (st.py < r2) { st.py = r2; st.vy = Math.abs(st.vy); } if (st.py > (st.H || 1000) - r2) { st.py = (st.H || 1000) - r2; st.vy = -Math.abs(st.vy); } } }
    st.flash = Math.max(0, (st.flash || 0) - dt);
  },
  draw(c, st) {
    bgGrad(c, '#f4fbff', '#cfe8f7');
    c.lineWidth = 8;
    const Y = (y) => y * (st.H || 1000) / 1000;
    if (st.duo) {
      c.strokeStyle = 'rgba(220,40,60,.45)'; c.beginPath(); c.moveTo(0, Y(500)); c.lineTo(1000, Y(500)); c.stroke();
      c.beginPath(); c.arc(500, Y(500), 110, 0, TAU); c.stroke();
      for (const s of [0, 1]) {
        const y = s === 0 ? Y(1000) : 0, col = SEATS[st.players[s].seat];
        c.fillStyle = col.c + '33'; c.beginPath(); c.arc(500, y, 200, 0, TAU); c.fill();
        c.strokeStyle = col.c; c.lineWidth = 6; c.beginPath(); c.arc(500, y, 200, 0, TAU); c.stroke();
        c.fillStyle = st.flash > 0 && st.fs !== s ? '#ffd84a' : '#1b1b2a'; c.fillRect(500 - AH_GW, s === 0 ? Y(1000) - 14 : 0, AH_GW * 2, 14);
      }
    } else {
      c.strokeStyle = 'rgba(220,40,60,.35)'; c.beginPath(); c.arc(500, 500, 120, 0, TAU); c.stroke();
      for (let s = 0; s < 4; s++) {
        const p = st.players[s], [cx, cy] = BC[s];
        if (p && p.alive) { c.strokeStyle = SEATS[s].c + '55'; c.lineWidth = 4; c.setLineDash([16, 14]); c.beginPath(); c.arc(cx, cy, AH_ZONE + AH_MR, 0, TAU); c.stroke(); c.setLineDash([]); }
        c.fillStyle = p && p.alive ? SEATS[s].c + '55' : 'rgba(120,140,160,.35)'; c.beginPath(); c.arc(cx, cy, AH_GR, 0, TAU); c.fill();
        c.lineWidth = 10; c.strokeStyle = p && p.alive ? SEATS[s].c : '#8aa'; c.stroke();
        if (p && p.alive) for (let i = 0; i < p.lives; i++) { const a = AH_A[s] + Math.PI / 4 + (i - 1) * 0.3; c.fillStyle = SEATS[s].d; c.beginPath(); c.arc(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120, 14, 0, TAU); c.fill(); }
      }
    }
    for (const p of st.players) {
      if (!p.alive || p.mx === undefined) continue;
      const my = p.my;
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(p.mx + 5, my + 8, AH_MR, 0, TAU); c.fill();
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(p.mx, my, AH_MR, 0, TAU); c.fill();
      c.fillStyle = SEATS[p.seat].d; c.beginPath(); c.arc(p.mx, my, 28, 0, TAU); c.fill();
      emoji(c, p.bot ? '🤖' : p.emo, p.mx, my, 34);
    }
    if (st.px !== undefined) { const py = st.py; c.fillStyle = '#1b1b2a'; c.shadowColor = '#0006'; c.shadowBlur = 10; c.beginPath(); c.arc(st.px, py, AH_PR, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.arc(st.px, py, AH_PR * 0.6, 0, TAU); c.stroke(); }
  },
});

const AH_OFF = 100; // décalage maillet / doigt
/* ---------- 19. MINI-KART ---------- */
const MK_A = 370, MK_B = 330, MK_W = 100, MK_PHI0 = Math.PI / 2, MK_LAPS = 3;
function mkR(phi) { const c = Math.abs(Math.cos(phi)) / MK_A, s = Math.abs(Math.sin(phi)) / MK_B; return 1 / Math.pow(c ** 4 + s ** 4, 0.25); }
function mkPos(phi, off) { const r = mkR(phi) + (off || 0); return [500 + Math.cos(phi) * r, 500 + Math.sin(phi) * r]; }
defGame({
  id: 'kart', vcenter: true, name: 'Mini-kart', icon: '🛞', cat: 'agilite', min: 2, max: 4, target: 2,
  grad: ['#ff4d5e', '#3a3a5a'],
  tag: '3 tours, à fond',
  how: 'Ton kart accélère tout seul. Maintiens ton bouton pour tourner dans les virages, lâche dans les lignes droites. Hors de la piste, tu ralentis. Le premier à faire 3 tours gagne.',
  round(st) {
    st.players.forEach((p, i) => {
      const phi = MK_PHI0 - 0.07 - Math.floor(i / 2) * 0.13, off = i % 2 ? 45 : -45;
      [p.x, p.y] = mkPos(phi, off); const [nx, ny] = mkPos(phi + 0.01, off); p.a = Math.atan2(ny - p.y, nx - p.x);
      p.v = 0; p.phi = phi; p.prog = phi - MK_PHI0; p.lap = 0; p.off = 0;
    });
  },
  update(st, dt, pr, held) {
    for (const p of st.players) {
      const phi = Math.atan2(p.y - 500, p.x - 500), R = mkR(phi), dc = dist(p.x, p.y, 500, 500);
      const on = Math.abs(dc - R) < MK_W; p.off = on ? 0 : 1;
      let h = held[p.seat];
      const [tx0, ty0] = mkPos(phi + 0.01), tang = Math.atan2(ty0 - p.y, tx0 - p.x);
      if (p.bot) {
        const [tx, ty] = mkPos(phi + 0.32, (p.seat % 2 ? 25 : -25));
        h = angDiff(Math.atan2(ty - p.y, tx - p.x), p.a) > 0.04 ? 1 : 0;
      }
      if (h) p.a += 2.7 * dt;
      else { const d = angDiff(tang, p.a); if (d < 0) p.a += Math.max(d, -0.7 * dt); }
      const vmax = (on ? 340 : 140) * (p.bot ? [1, 0.84, 0.92, 0.99][p.bot] : 1);
      p.v += (p.v < vmax ? 260 : -500) * dt; if (p.v > vmax && !on) p.v = Math.max(vmax, p.v - 600 * dt);
      p.x = clamp(p.x + Math.cos(p.a) * p.v * dt, 20, 980); p.y = clamp(p.y + Math.sin(p.a) * p.v * dt, 20, 980);
      const nphi = Math.atan2(p.y - 500, p.x - 500); p.prog += angDiff(nphi, p.phi); p.phi = nphi;
      const lap = Math.floor(p.prog / TAU);
      if (lap > p.lap) { p.lap = lap; fx(lap >= MK_LAPS ? 'goal' : 'pop'); if (lap >= MK_LAPS) { win(st, [p.seat], pname(st, p.seat) + ' passe la ligne !', 2.2); return; } }
    }
    const P = st.players;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], d = dist(a.x, a.y, b.x, b.y);
      if (d < 56 && d > 0) { const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = (56 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; a.v *= 0.9; b.v *= 0.9; }
    }
  },
  draw(c, st) {
    c.fillStyle = '#3f9a4a'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, i * 90, 1000, 45); }
    const path = (off) => { c.moveTo(...mkPos(0, off)); for (let k = 1; k <= 120; k++) c.lineTo(...mkPos(k * TAU / 120, off)); c.closePath(); };
    c.beginPath(); path(MK_W + 14); path(-MK_W - 14); c.fillStyle = '#e8e8f0'; c.fill('evenodd');
    c.beginPath(); path(MK_W); path(-MK_W); c.fillStyle = '#4b4f63'; c.fill('evenodd');
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; c.setLineDash([26, 24]); c.beginPath(); path(0); c.stroke(); c.setLineDash([]);
    // ligne d'arrivée
    for (let k = 0; k < 10; k++) for (let j = 0; j < 2; j++) {
      const [x, y] = mkPos(MK_PHI0, -MK_W + k * 20 + 10); c.fillStyle = (k + j) % 2 ? '#fff' : '#111'; c.fillRect(x - 20 + j * 20, y - 10, 20, 20);
    }
    emoji(c, '🏁', 500, 500, 120);
    for (const p of st.players) {
      if (p.x === undefined) continue;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      c.fillStyle = '#111'; c.fillRect(-26, -26, 16, 52); c.fillRect(14, -26, 14, 52);
      c.fillStyle = SEATS[p.seat].c; rr(c, -32, -20, 70, 40, 14); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(42, 0); c.lineTo(28, -12); c.lineTo(28, 12); c.closePath(); c.fill();
      c.restore();
      emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y, 40);
      if (st.phase === 'play') { c.save(); c.translate(p.x, p.y - 46); c.rotate(-E.V.rot); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#000a'; c.lineWidth = 6; const t = 'T' + Math.min(MK_LAPS, p.lap + 1) + '/' + MK_LAPS; c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); }
    }
  },
});

/* ---------- 20. CURLING ---------- */
defGame({
  id: 'curling', name: 'Curling', icon: '🥌', cat: 'sports', min: 2, max: 4, target: 5,
  grad: ['#9fd8ff', '#3a6ea8'],
  tag: 'Au plus près du centre',
  how: 'À ton tour, la flèche balaye : maintiens ton bouton pour la bloquer et charger la force, lâche pour lancer. Tu peux pousser les pierres des autres. Les pierres les plus proches du centre marquent.',
  round(st) {
    const n = st.players.length, per = n >= 4 ? 2 : 3;
    st.order = []; for (let k = 0; k < per; k++) for (let i = 0; i < n; i++) st.order.push((i + st.round) % n);
    st.ci = 0; st.stones = []; st.th = { s: 'aim', pw: 0, a: 0, ct: 0 }; st.res = null;
  },
  update(st, dt, pr, held) {
    const moving = st.stones.some((s) => Math.hypot(s.vx, s.vy) > 2);
    for (const s of st.stones) {
      const v = Math.hypot(s.vx, s.vy); if (v < 2) { s.vx = s.vy = 0; continue; }
      const nv = Math.max(0, v - 260 * dt); s.vx *= nv / v; s.vy *= nv / v; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < -30 || s.y < -30 || s.x > 1030 || s.y > 1030) s.out = 1;
    }
    const S = st.stones;
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const a = S[i], b = S[j], d = dist(a.x, a.y, b.x, b.y);
      if (d < 60 && d > 0) {
        const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = (60 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv > 0) { a.vx -= rv * nx; a.vy -= rv * ny; b.vx += rv * nx; b.vy += rv * ny; if (rv > 60) fx('hit'); }
      }
    }
    st.stones = st.stones.filter((s) => !s.out);
    if (st.ci >= st.order.length) {
      if (moving) return;
      const ds = st.stones.map((s) => ({ s: s.s, d: dist(s.x, s.y, 500, 500) })).filter((x) => x.d < 190).sort((a, b) => a.d - b.d);
      if (!ds.length) { win(st, [], 'Aucune pierre dans la maison'); return; }
      const w = ds[0].s, other = ds.find((x) => x.s !== w), lim = other ? other.d : 1e9;
      const pts = ds.filter((x) => x.s === w && x.d < lim).length;
      st.players[w].score += pts; win(st, [w], pname(st, w) + ' marque ' + pts + ' point' + (pts > 1 ? 's' : ''), 2.2, false); return;
    }
    if (moving) return;
    const seat = st.order[st.ci], p = st.players[seat], th = st.th;
    const [sx, sy] = anchor(seat, 0.09), base = Math.atan2(500 - sy, 500 - sx);
    th.sx = sx; th.sy = sy; th.seat = seat;
    let h = held[seat];
    if (p.bot) {
      if (th.s === 'aim') h = Math.abs(th.a - base) < [0, 0.12, 0.06, 0.03][p.bot] ? 1 : 0;
      else { if (p._e === undefined) p._e = rnd(-1, 1) * [0, 120, 60, 25][p.bot]; const need = Math.sqrt(2 * 260 * (dist(sx, sy, 500, 500) + p._e)); h = Math.abs(th.pw * 900 - need) < 14 ? 0 : 1; }
    }
    if (th.s === 'aim') { th.ct += dt; th.a = base + Math.sin(th.ct * 1.8) * 0.32; if (h) { th.s = 'charge'; th.pc = 0; } }
    else if (th.s === 'charge') {
      th.pc += dt; const ph = (th.pc / 1.3) % 2; th.pw = ph < 1 ? ph : 2 - ph;
      if (!h) { st.stones.push({ x: sx, y: sy, vx: Math.cos(th.a) * th.pw * 900, vy: Math.sin(th.a) * th.pw * 900, s: seat }); fx('hit'); p._e = undefined; st.ci++; st.th = { s: 'aim', pw: 0, a: 0, ct: rnd(0, 3) }; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#f3fbff', '#d3ebf7');
    [[190, '#2f6fd6'], [135, '#fff'], [85, '#e5484d'], [30, '#fff']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(500, 500, r, 0, TAU); c.fill(); });
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(500, 280); c.lineTo(500, 720); c.moveTo(280, 500); c.lineTo(720, 500); c.stroke();
    if (!st.stones) return;
    for (const s of st.stones) {
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(s.x + 4, s.y + 6, 30, 0, TAU); c.fill();
      c.fillStyle = '#8b8f9c'; c.beginPath(); c.arc(s.x, s.y, 30, 0, TAU); c.fill();
      c.fillStyle = SEATS[s.s].c; c.beginPath(); c.arc(s.x, s.y, 20, 0, TAU); c.fill();
      c.fillStyle = SEATS[s.s].d; c.fillRect(s.x - 12, s.y - 4, 24, 8);
    }
    if (st.ci < st.order.length && st.th && st.th.sx !== undefined && st.phase === 'play') {
      const th = st.th, col = SEATS[th.seat];
      c.strokeStyle = col.c; c.lineWidth = 9; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(th.sx, th.sy);
      const L = th.s === 'charge' ? 120 + th.pw * 330 : 200; c.lineTo(th.sx + Math.cos(th.a) * L, th.sy + Math.sin(th.a) * L); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#8b8f9c'; c.beginPath(); c.arc(th.sx, th.sy, 30, 0, TAU); c.fill(); c.fillStyle = col.c; c.beginPath(); c.arc(th.sx, th.sy, 20, 0, TAU); c.fill();
      const left = st.order.slice(st.ci).filter((x) => x === th.seat).length;
      say(c, (st.players[th.seat].bot ? '🤖 ' : st.players[th.seat].emo + ' ') + st.players[th.seat].name + ' lance (' + left + ' pierre' + (left > 1 ? 's' : '') + ')', 330, 34, col.d, { single: true, noStroke: true });
    }
  },
});

/* ---------- 21. SAUT À SKI ---------- */
const SK_TR = 1.7;
function drawSkier(c, x, y, rot, sz, col) {
  c.save(); c.translate(x, y); c.rotate(rot); const k = sz / 100;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#222'; c.lineWidth = 7 * k; c.beginPath(); c.moveTo(-55 * k, 0); c.lineTo(55 * k, 0); c.quadraticCurveTo(68 * k, 0, 70 * k, -10 * k); c.stroke();
  c.strokeStyle = '#2b2d42'; c.lineWidth = 12 * k; c.beginPath(); c.moveTo(-8 * k, -4 * k); c.lineTo(-2 * k, -30 * k); c.lineTo(10 * k, -48 * k); c.stroke();
  c.strokeStyle = col.c; c.lineWidth = 18 * k; c.beginPath(); c.moveTo(4 * k, -46 * k); c.lineTo(24 * k, -72 * k); c.stroke();
  c.strokeStyle = col.d; c.lineWidth = 8 * k; c.beginPath(); c.moveTo(20 * k, -66 * k); c.lineTo(40 * k, -50 * k); c.lineTo(52 * k, -40 * k); c.stroke();
  c.strokeStyle = '#999'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(48 * k, -44 * k); c.lineTo(-20 * k, -8 * k); c.stroke();
  c.fillStyle = '#f3c79b'; c.beginPath(); c.arc(32 * k, -86 * k, 12 * k, 0, TAU); c.fill();
  c.fillStyle = col.d; c.beginPath(); c.arc(30 * k, -90 * k, 13 * k, Math.PI, TAU); c.fill();
  c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(20 * k, -100 * k, 5 * k, 0, TAU); c.fill();
  c.fillStyle = '#222'; c.fillRect(32 * k, -92 * k, 14 * k, 6 * k);
  c.restore();
}
defGame({
  id: 'ski', name: 'Saut à ski', icon: '🎿', cat: 'sports', min: 2, max: 4, target: 3, fixedView: true,
  grad: ['#bfe3ff', '#4a7fc4'],
  tag: 'Le bon timing',
  how: 'Tout le monde saute en même temps. Appuie pile au bord du tremplin pour t’envoler loin, puis appuie juste avant de toucher la neige pour un télémark (+5 m). Trop tôt, et c’est la chute !',
  init(st) { st.H = stretchH(); },
  round(st) { st.t = 0; for (const p of st.players) { p.ph = 'ramp'; p.q = -1; p.m = 0; p.ft = 0; p.l2 = 0; p.res = ''; p._r1 = undefined; } },
  update(st, dt, pr) {
    st.t += dt;
    for (const p of st.players) if (p.bot) {
      if (p._r1 === undefined) { p._r1 = SK_TR + rnd(-1, 1) * [0, 0.22, 0.12, 0.05][p.bot]; p._r2 = rnd(0.08, [0, 0.5, 0.32, 0.25][p.bot]); }
      if (p.ph === 'ramp' && st.t >= p._r1) pr.push(p.seat);
      if (p.ph === 'fly' && p.FT - p.ft <= p._r2) pr.push(p.seat);
    }
    for (const s of pr) {
      const p = st.players[s];
      if (p.ph === 'ramp' && p.q < 0) { p.q = clamp(1 - Math.abs(st.t - SK_TR) / 0.32, 0, 1); fx('hit'); }
      else if (p.ph === 'fly' && !p.l2) { p.l2 = p.FT - p.ft <= 0.35 ? 1 : 2; }
    }
    let done = true;
    for (const p of st.players) {
      if (p.ph === 'ramp' && st.t >= SK_TR + (p.q >= 0 ? 0 : 0.32)) {
        if (p.q < 0) p.q = 0.12;
        p.ph = 'fly'; p.ft = 0; p.FT = 1.1 + p.q * 0.9; p.m = Math.round(62 + p.q * 66 + rnd(-2, 2));
      }
      if (p.ph === 'fly') { p.ft += dt; if (p.ft >= p.FT) { p.ph = 'done'; if (p.l2 === 1) { p.m += 5; p.res = 'Télémark !'; fx('pop'); } else if (p.l2 === 2) { p.m -= 12; p.res = 'Chute…'; fx('fall'); } else p.res = ''; } }
      if (p.ph !== 'done') done = false;
    }
    if (done) {
      const best = Math.max(...st.players.map((p) => p.m)), ws = st.players.filter((p) => p.m === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' m !' : 'Égalité à ' + best + ' m', 2.6);
    }
  },
  draw(c, st) {
    const n = st.players.length, H = (st.H || 1000) / n;
    st.players.forEach((p, i) => {
      const y0 = i * H;
      c.save(); c.beginPath(); c.rect(0, y0, 1000, H); c.clip(); c.translate(0, y0);
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd0ff'); g.addColorStop(1, '#e8f6ff'); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
      const ry = (x) => H * (0.18 + 0.42 * Math.pow(x / 300, 1.6)), hy = (x) => H * (0.68 + 0.27 * ((x - 300) / 700));
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, ry(0)); for (let x = 0; x <= 300; x += 10) c.lineTo(x, ry(x)); c.lineTo(300, hy(300)); c.lineTo(1000, hy(1000)); c.lineTo(1000, H); c.closePath(); c.fill();
      c.strokeStyle = '#9ab'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 300; x += 10) c.lineTo(x, ry(x)); c.stroke();
      c.fillStyle = SEATS[p.seat].c; c.fillRect(0, 0, 14, H);
      for (let m = 80; m <= 140; m += 20) { const x = 300 + (m - 55) * 7.5; c.fillStyle = '#c33'; c.fillRect(x - 2, hy(x) - 26, 4, 26); c.font = `800 ${Math.min(26, H * 0.12)}px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#567'; c.fillText(m + ' m', x, hy(x) + 30); }
      let x, y, rot = 0;
      if (p.ph === 'ramp' || p.ph === undefined) { const k = Math.min(1, (st.t || 0) / SK_TR) ** 2; x = 20 + k * 280; y = ry(x); rot = 0.5; }
      else { const tx = 300 + (p.m - 55) * 7.5, k = p.ph === 'done' ? 1 : p.ft / p.FT; x = 300 + (tx - 300) * k; y = lerp(ry(300), hy(tx), k) - Math.sin(k * Math.PI) * H * (0.22 + p.q * 0.2); rot = p.ph === 'done' && p.res === 'Chute…' ? 1.6 : 0.2; }
      drawSkier(c, x, y, rot, Math.min(90, H * 0.4), SEATS[p.seat]);
      c.font = `900 ${Math.min(34, H * 0.15)}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = SEATS[p.seat].d;
      c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name, 30, 12);
      if (p.ph === 'done') { c.textAlign = 'right'; c.fillStyle = '#123'; c.fillText(p.m + ' m ' + (p.res || ''), 980, 12); }
      if (p.ph === 'ramp' && p.q >= 0) { c.textAlign = 'right'; c.fillStyle = '#123'; c.fillText(p.q > 0.8 ? 'Parfait !' : p.q > 0.4 ? 'Bien' : 'Raté', 980, 12); }
      c.restore();
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y0 + H - 3, 1000, 3);
    });
  },
});

/* ---------- 22. DAMES ---------- */
const DM_O = 100, DM_S = 100;
function dmMoves(b, pi, only) {
  const caps = [], simple = [], dirF = pi === 0 ? -1 : 1;
  for (let i = 0; i < 64; i++) {
    if (only !== undefined && i !== only) continue;
    const v = b[i]; if (v < 0 || (v >> 1) !== pi) continue;
    const king = v & 1, r = i >> 3, c = i & 7;
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
      if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8) { const m = b[r1 * 8 + c1]; if (m >= 0 && (m >> 1) !== pi && b[r2 * 8 + c2] < 0) caps.push({ f: i, t: r2 * 8 + c2, x: r1 * 8 + c1 }); }
      if ((king || dr === dirF) && r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && b[r1 * 8 + c1] < 0) simple.push({ f: i, t: r1 * 8 + c1 });
    }
  }
  return caps.length ? caps : (only !== undefined ? [] : simple);
}
defGame({
  id: 'dames', vcenter: true, noCorners: true, name: 'Dames', icon: '⚫', cat: 'strategie', min: 2, max: 2, target: 1, input: 'tap',
  grad: ['#a0724a', '#4a2c16'],
  tag: 'Le grand classique',
  how: 'Touche un de tes pions puis une case en surbrillance. On avance en diagonale, on prend en sautant par-dessus (prise obligatoire, même en arrière). Arrivé au bout, ton pion devient une dame.',
  round(st) {
    st.b = new Array(64).fill(-1);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) st.b[r * 8 + c] = 2; else if (r > 4) st.b[r * 8 + c] = 0; }
    st.turn = 0; st.sel = -1; st.chain = -1; st._bt = 0.9; st.last = null;
  },
  legal(st) { return dmMoves(st.b, st.turn, st.chain >= 0 ? st.chain : undefined); },
  apply(st, m) {
    const v = st.b[m.f]; st.b[m.f] = -1; st.b[m.t] = v; st.last = [m.f, m.t];
    if (m.x !== undefined) { st.b[m.x] = -1; fx('pop'); const more = dmMoves(st.b, st.turn, m.t); if (more.length && more[0].x !== undefined) { st.chain = m.t; st.sel = m.t; return; } }
    else fx('tap');
    const r = m.t >> 3; if ((st.turn === 0 && r === 0) || (st.turn === 1 && r === 7)) st.b[m.t] = v | 1;
    st.chain = -1; st.sel = -1; st.turn = 1 - st.turn;
    const opp = dmMoves(st.b, st.turn);
    if (!opp.length) { const w = st.players[1 - st.turn].seat; win(st, [w], pname(st, w) + ' gagne la partie !', 2.6); fx('big'); }
  },
  botMove(st, lv) {
    const L = this.legal(st);
    if (L[0] && L[0].x !== undefined) return pick(L);
    const safe = L.filter((m) => { const b = st.b.slice(); b[m.t] = b[m.f]; b[m.f] = -1; return !dmMoves(b, 1 - st.turn).some((q) => q.x === m.t); });
    const pool = safe.length && Math.random() < [0, 0.5, 0.85, 1][lv] ? safe : L;
    if (lv === 3) { const adv = pool.slice().sort((a, b) => (st.turn ? (b.t >> 3) - (a.t >> 3) : (a.t >> 3) - (b.t >> 3))); return Math.random() < 0.5 ? adv[0] : pick(pool); }
    return pick(pool);
  },
  update(st, dt, pr, held, taps) {
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { const m = this.botMove(st, cur.bot); if (m) this.apply(st, m); st._bt = rnd(0.5, 0.9); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      const c = Math.floor((t.x - DM_O) / DM_S), r = Math.floor((t.y - DM_O) / DM_S); if (c < 0 || r < 0 || c > 7 || r > 7) continue;
      const i = r * 8 + c, L = this.legal(st);
      if (st.sel >= 0) { const m = L.find((q) => q.f === st.sel && q.t === i); if (m) { this.apply(st, m); return; } }
      if (st.chain < 0 && L.some((q) => q.f === i)) { st.sel = i; fx('flip'); }
    }
  },
  draw(c, st) {
    c.fillStyle = '#3a2414'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    bandPanels(c, st, (p) => p.seat === 0 ? 'Pions du bas' : 'Pions du haut', { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.b) return;
    const L = st.phase === 'play' && !st.players[st.turn].bot ? this.legal(st) : [];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const i = r * 8 + k; c.fillStyle = (r + k) % 2 ? '#8a5a34' : '#f0dcb4'; c.fillRect(DM_O + k * DM_S, DM_O + r * DM_S, DM_S, DM_S);
      if (st.last && st.last.includes(i)) { c.fillStyle = 'rgba(255,216,74,.3)'; c.fillRect(DM_O + k * DM_S, DM_O + r * DM_S, DM_S, DM_S); }
      if (L.some((q) => q.f === i) && st.sel < 0) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.strokeRect(DM_O + k * DM_S + 4, DM_O + r * DM_S + 4, DM_S - 8, DM_S - 8); }
      if (st.sel >= 0 && L.some((q) => q.f === st.sel && q.t === i)) { c.fillStyle = 'rgba(255,216,74,.7)'; c.beginPath(); c.arc(DM_O + (k + 0.5) * DM_S, DM_O + (r + 0.5) * DM_S, 18, 0, TAU); c.fill(); }
    }
    for (let i = 0; i < 64; i++) {
      const v = st.b[i]; if (v < 0) continue;
      const x = DM_O + ((i & 7) + 0.5) * DM_S, y = DM_O + ((i >> 3) + 0.5) * DM_S, seat = st.players[v >> 1].seat;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + 3, y + 6, 38, 0, TAU); c.fill();
      c.fillStyle = SEATS[seat].c; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.fill();
      c.strokeStyle = SEATS[seat].d; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.stroke();
      if (i === st.sel) { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 42, 0, TAU); c.stroke(); }
      if (v & 1) emoji(c, '👑', x, y, 40);
    }
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.chain >= 0 ? ', continue la rafle !' : ', à toi !'), 452, 34, SEATS[cur.seat].c, { single: true });
  },
});

/* ---------- 23. BATAILLE NAVALE ---------- */
const BN_O = 100, BN_S = 80;
defGame({
  id: 'navale', vcenter: true, noCorners: true, name: 'Bataille navale', icon: '🚢', cat: 'strategie', min: 1, max: 4, target: 99, input: 'tap', fixedView: true,
  grad: ['#2fb8d8', '#14507a'],
  tag: 'Trouve la flotte cachée',
  how: 'Une flotte est cachée dans l’océan. Chacun son tour, touche une case pour tirer. Touché : +1 point et tu rejoues. Coulé : +2 en bonus. Celui qui a le plus de points quand tout est coulé gagne.',
  round(st) {
    st.g = new Array(100).fill(-1); st.shot = new Array(100).fill(0); st.ships = [];
    for (const L of [5, 4, 3, 3, 2]) {
      for (let tries = 0; tries < 500; tries++) {
        const hz = Math.random() < 0.5, r = ri(0, hz ? 9 : 10 - L), c = ri(0, hz ? 10 - L : 9);
        const cells = []; for (let k = 0; k < L; k++) cells.push(hz ? r * 10 + c + k : (r + k) * 10 + c);
        if (cells.every((i) => st.g[i] < 0 && !this.near(st, i))) { const id = st.ships.length; cells.forEach((i) => (st.g[i] = id)); st.ships.push({ cells, sunk: -1, hz }); break; }
      }
    }
    st.turn = 0; st._bt = 0.9; st.shots = 0; st.msg = ''; st.mt = 0;
  },
  near(st, i) { const r = Math.floor(i / 10), c = i % 10; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr2 = r + dr, cc = c + dc; if (rr2 >= 0 && rr2 < 10 && cc >= 0 && cc < 10 && st.g[rr2 * 10 + cc] >= 0) return true; } return false; },
  fire(st, i) {
    if (st.shot[i]) return false;
    const p = st.players[st.turn]; st.shots++;
    const id = st.g[i];
    if (id < 0) { st.shot[i] = 1; fx('bounce'); st.msg = 'Dans l’eau'; st.mt = 0.8; st.turn = (st.turn + 1) % st.players.length; return true; }
    st.shot[i] = 2; p.score++; fx('boom'); st.msg = 'Touché !'; st.mt = 0.8;
    const sh = st.ships[id];
    if (sh.cells.every((k) => st.shot[k] === 2)) { sh.sunk = p.seat; p.score += 2; st.msg = 'Coulé ! +2'; fx('goal'); }
    if (st.ships.every((s) => s.sunk >= 0)) {
      const best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat);
      st.over = true; win(st, ws, st.players.length === 1 ? 'Flotte coulée en ' + st.shots + ' tirs' : ws.length === 1 ? pname(st, ws[0]) + ' amiral !' : 'Égalité !', 2.6, false); fx('big');
    }
    return true;
  },
  botShot(st, lv) {
    const free = []; for (let i = 0; i < 100; i++) if (!st.shot[i]) free.push(i);
    if (lv >= 2 || Math.random() < 0.5) {
      const tgt = [];
      for (let i = 0; i < 100; i++) if (st.shot[i] === 2 && st.ships[st.g[i]].sunk < 0) {
        const r = Math.floor(i / 10), c = i % 10;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = r + dr, b = c + dc; if (a >= 0 && a < 10 && b >= 0 && b < 10 && !st.shot[a * 10 + b]) tgt.push(a * 10 + b); }
      }
      if (tgt.length) return pick(tgt);
    }
    if (lv === 3) { const par = free.filter((i) => (Math.floor(i / 10) + (i % 10)) % 2 === 0); if (par.length) return pick(par); }
    return pick(free);
  },
  update(st, dt, pr, held, taps) {
    st.mt = Math.max(0, st.mt - dt);
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { this.fire(st, this.botShot(st, cur.bot)); st._bt = rnd(0.6, 1.0); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      const c = Math.floor((t.x - BN_O) / BN_S), r = Math.floor((t.y - BN_O) / BN_S);
      if (c < 0 || r < 0 || c > 9 || r > 9) continue;
      if (this.fire(st, r * 10 + c)) { st._bt = 0.8; break; }
    }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#1a7fb0'); g.addColorStop(1, '#0c3d63'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    bandPanels(c, st, (p) => '🎯 ' + p.score, { active: st.phase === 'play' && st.players[st.turn] ? st.players[st.turn].seat : -1 });
    if (!st.shot) return;
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
    for (let k = 0; k <= 10; k++) { c.beginPath(); c.moveTo(BN_O + k * BN_S, BN_O); c.lineTo(BN_O + k * BN_S, BN_O + 800); c.moveTo(BN_O, BN_O + k * BN_S); c.lineTo(BN_O + 800, BN_O + k * BN_S); c.stroke(); }
    c.font = `800 26px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < 10; k++) { c.fillText('ABCDEFGHIJ'[k], BN_O + (k + 0.5) * BN_S, BN_O - 24); c.fillText(String(k + 1), BN_O - 28, BN_O + (k + 0.5) * BN_S); }
    for (const sh of st.ships) if (sh.sunk >= 0 || st.phase !== 'play') {
      const a = sh.cells[0], b = sh.cells[sh.cells.length - 1];
      const x = BN_O + (a % 10) * BN_S + 8, y = BN_O + Math.floor(a / 10) * BN_S + 8, w = (b % 10 - a % 10 + 1) * BN_S - 16, h = (Math.floor(b / 10) - Math.floor(a / 10) + 1) * BN_S - 16;
      c.fillStyle = sh.sunk >= 0 ? SEATS[sh.sunk].d : 'rgba(200,210,220,.5)'; rr(c, x, y, w, h, 30); c.fill();
    }
    for (let i = 0; i < 100; i++) {
      const s = st.shot[i]; if (!s) continue;
      const x = BN_O + (i % 10 + 0.5) * BN_S, y = BN_O + (Math.floor(i / 10) + 0.5) * BN_S;
      if (s === 1) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); }
      else emoji(c, st.ships[st.g[i]].sunk >= 0 ? '💀' : '🔥', x, y, 48);
    }
    const cur = st.players[st.turn];
    if (st.phase !== 'end') say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !' + (st.mt > 0 ? '  ·  ' + st.msg : ''), 445, 34, SEATS[cur.seat].c, { single: true });
  },
});

/* ---------- 24. 8 AMÉRICAIN ---------- */
const CR = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], CS = ['♠', '♥', '♦', '♣'];
function drawCardFace(c, x, y, w, h, card, hi) {
  c.fillStyle = '#fffdf7'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; rr(c, x, y, w, h, 14); c.fill(); c.shadowBlur = 0;
  if (hi) { c.strokeStyle = '#ffd84a'; c.lineWidth = 6; rr(c, x, y, w, h, 14); c.stroke(); }
  const s = Math.floor(card / 13), red = s === 1 || s === 2; c.fillStyle = red ? '#d62d3a' : '#1b1b2a';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 ${w * 0.42}px ${FONT}`; c.fillText(CR[card % 13], x + w / 2, y + h * 0.38);
  c.font = `${w * 0.42}px ${FONT}`; c.fillText(CS[s], x + w / 2, y + h * 0.74);
}
function drawCardBack(c, x, y, w, h) { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#5b4cff'); g.addColorStop(1, '#2b1fa8'); c.fillStyle = g; rr(c, x, y, w, h, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; rr(c, x + 7, y + 7, w - 14, h - 14, 9); c.stroke(); }
function handRects(n) {
  const M = 11, rows = Math.ceil(n / M), w = 128, h = 178, out = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / M), inRow = row === rows - 1 ? n - row * M : M, k = i - row * M;
    const gap = Math.min(w + 8, 1540 / inRow), tot = (inRow - 1) * gap + w;
    out.push([800 - tot / 2 + k * gap, 806 - (rows - 1 - row) * 120, w, h]);
  }
  return out;
}
defGame({
  id: 'huit', name: '8 américain', icon: '🎴', cat: 'cartes', min: 2, max: 4, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#ff7a59', '#a62f5a'],
  tag: 'Vide ta main',
  how: 'Pose une carte de même couleur (♠♥♦♣) ou de même valeur. Le 8 change la couleur, le 2 fait piocher 2 cartes au suivant, le Valet le fait passer. Pas de carte ? Touche la pioche. Le premier sans carte gagne. Sur un même écran, on se passe la tablette.',
  round(st) {
    const deck = shuffle([...Array(52).keys()]), n = st.players.length, k = n <= 2 ? 7 : 6;
    st.hands = st.players.map(() => deck.splice(0, k));
    let top; do { top = deck.shift(); if (top % 13 === 7 || top % 13 === 1 || top % 13 === 10) deck.push(top); else break; } while (true);
    st.top = top; st.suit = Math.floor(top / 13); st.deck = deck; st.disc = [];
    st.turn = st.round % n; st.choose = false; st._bt = 1; st.msg = ''; st.mt = 0; st.rv = false;
  },
  playable(st, card) { return card % 13 === 7 || card % 13 === st.top % 13 || Math.floor(card / 13) === st.suit; },
  draw1(st, s) { if (!st.deck.length) { st.deck = shuffle(st.disc); st.disc = []; } if (st.deck.length) st.hands[s].push(st.deck.shift()); },
  next(st, skip) { const n = st.players.length; st.turn = (st.turn + 1 + (skip ? 1 : 0)) % n; st.rv = false; st._bt = rnd(0.7, 1.1); },
  play(st, idx) {
    const s = st.turn, card = st.hands[s][idx];
    st.hands[s].splice(idx, 1); st.disc.push(st.top); st.top = card; st.suit = Math.floor(card / 13); fx('flip');
    if (!st.hands[s].length) { win(st, [st.players[s].seat], pname(st, s) + ' n’a plus de cartes !', 2.4); return; }
    const r = card % 13;
    if (r === 7) { st.choose = true; if (st.players[s].bot) this.pickSuit(st, this.botSuit(st, s)); return; }
    if (r === 1) { const n = (s + 1) % st.players.length; this.draw1(st, n); this.draw1(st, n); st.msg = st.players[n].name + ' pioche 2'; st.mt = 1.6; this.next(st, true); return; }
    if (r === 10) { st.msg = st.players[(s + 1) % st.players.length].name + ' passe son tour'; st.mt = 1.6; this.next(st, true); return; }
    this.next(st);
  },
  pickSuit(st, su) { st.suit = su; st.choose = false; st.msg = 'Couleur : ' + CS[su]; st.mt = 1.6; fx('pop'); this.next(st); },
  botSuit(st, s) { const cnt = [0, 0, 0, 0]; st.hands[s].forEach((c) => cnt[Math.floor(c / 13)]++); return cnt.indexOf(Math.max(...cnt)); },
  viewSeat(st) {
    if (E.mode !== 'local') return E.mySeat;
    const hum = st.players.filter((p) => !p.bot);
    if (hum.length === 1) return hum[0].seat;
    return !st.players[st.turn].bot && st.rv ? st.turn : -1;
  },
  update(st, dt, pr, held, taps) {
    st.mt = Math.max(0, st.mt - dt);
    const cur = st.players[st.turn], s = st.turn;
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const h = st.hands[s], opts = h.map((c, i) => i).filter((i) => this.playable(st, h[i]));
      if (!opts.length) { this.draw1(st, s); st.msg = cur.name + ' pioche'; st.mt = 1.2; fx('tap'); this.next(st); return; }
      const non8 = opts.filter((i) => h[i] % 13 !== 7);
      const pickI = cur.bot >= 2 && non8.length ? non8.sort((a, b) => (h[b] % 13 === 1 || h[b] % 13 === 10) - (h[a] % 13 === 1 || h[a] % 13 === 10))[0] : pick(opts);
      this.play(st, pickI); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      if (st.choose) { for (let k = 0; k < 4; k++) { const x = 500 + k * 160; if (t.x > x && t.x < x + 140 && t.y > 400 && t.y < 540) { this.pickSuit(st, k); return; } } continue; }
      const R = handRects(st.hands[s].length);
      for (let i = R.length - 1; i >= 0; i--) { const [x, y, w, h] = R[i]; if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) { if (this.playable(st, st.hands[s][i])) this.play(st, i); else fx('bad'); return; } }
      if (t.x > 850 && t.x < 1010 && t.y > 220 && t.y < 450) { this.draw1(st, s); st.msg = cur.name + ' pioche'; st.mt = 1.2; fx('tap'); this.next(st); return; }
    }
  },
  draw(c, st) {
    cTable(c, '#1f7a4a');
    if (!st.hands) return;
    const n = st.players.length;
    st.players.forEach((p, i) => {
      const x = 800 - (n * 240) / 2 + i * 240 + 20, y = 20, act = i === st.turn;
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.3)'; rr(c, x, y, 200, 90, 24); c.fill();
      emoji(c, p.bot ? '🤖' : p.emo, x + 40, y + 45, 46, 0);
      c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
      c.fillText(p.name.slice(0, 8), x + 72, y + 30); c.font = `800 24px ${FONT}`; c.fillText('🂠 ' + st.hands[i].length, x + 72, y + 64);
    });
    drawCardFace(c, 610, 230, 160, 222, st.top);
    drawCardBack(c, 850, 230, 160, 222);
    c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Pioche', 930, 480);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(500, 341, 50, 0, TAU); c.fill();
    c.font = `60px ${FONT}`; c.fillStyle = st.suit === 1 || st.suit === 2 ? '#ff5d6a' : '#fff'; c.fillText(CS[st.suit], 500, 345);
    const vs = this.viewSeat(st), cur = st.players[st.turn];
    if (st.choose && !cur.bot && vs === st.turn) {
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 280, 1600, 300);
      for (let k = 0; k < 4; k++) { const x = 500 + k * 160; c.fillStyle = '#fffdf7'; rr(c, x, 400, 140, 140, 24); c.fill(); c.font = `90px ${FONT}`; c.fillStyle = k === 1 || k === 2 ? '#d62d3a' : '#1b1b2a'; c.fillText(CS[k], x + 70, 474); }
      c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Choisis la couleur', 800, 340);
    }
    if (vs >= 0) {
      const h = st.hands[vs], R = handRects(h.length), my = vs === st.turn && st.phase === 'play';
      R.forEach(([x, y, w, hh], i) => drawCardFace(c, x, y, w, hh, h[i], my && !st.choose && this.playable(st, h[i])));
    } else if (st.phase === 'play' && !cur.bot) {
      say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, 290, 40, SEATS[cur.seat].c, { single: true });
      say(c, 'puis touche l’écran pour voir ton jeu', 350, 30, '#fff', { single: true, noStroke: true });
      for (let i = 0; i < Math.min(8, st.hands[st.turn].length); i++) drawCardBack(c, 480 + i * 80, 640, 128, 178);
    }
    if (st.mt > 0 && st.msg) say(c, st.msg, 30, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

/* ---------- 25. BOMBERMAN ---------- */
const BM_N = 11, BM_C = 1000 / 11, BM_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const BM_START = [[1, 9], [9, 1], [1, 1], [9, 9]];
defGame({
  id: 'bomber', vcenter: true, name: 'Bomberman', icon: '💣', cat: 'modernes', min: 2, max: 4, target: 3,
  grad: ['#ff7b54', '#7a1f3d'],
  tag: 'Pose et fuis !',
  how: 'Ton bonhomme avance tout seul dans le labyrinthe. Appuie pour poser une bombe : il fait aussitôt demi-tour pour fuir. Les bombes cassent les briques et éliminent les joueurs. Le dernier debout gagne.',
  round(st) {
    const m = new Array(BM_N * BM_N).fill(0);
    for (let y = 0; y < BM_N; y++) for (let x = 0; x < BM_N; x++) {
      if (x === 0 || y === 0 || x === BM_N - 1 || y === BM_N - 1 || (x % 2 === 0 && y % 2 === 0)) m[y * BM_N + x] = 1;
      else if (Math.random() < 0.55) m[y * BM_N + x] = 2;
    }
    for (const [sx, sy] of BM_START) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const x = sx + dx, y = sy + dy; if (x > 0 && y > 0 && x < BM_N - 1 && y < BM_N - 1 && m[y * BM_N + x] === 2) m[y * BM_N + x] = 0; }
    st.m = m; st.bombs = []; st.fl = []; st.t = 0;
    for (const p of st.players) { const [x, y] = BM_START[p.seat]; p.cx = p.tx = x; p.cy = p.ty = y; p.k = 0; p.dir = x === 1 ? 0 : 2; p.alive = 1; }
  },
  free(st, x, y) { return x >= 0 && y >= 0 && x < BM_N && y < BM_N && st.m[y * BM_N + x] === 0 && !st.bombs.some((b) => b.x === x && b.y === y); },
  chooseDir(st, p) {
    for (const d of [p.dir, (p.dir + 1) % 4, (p.dir + 3) % 4, (p.dir + 2) % 4]) { const [dx, dy] = BM_DIR[d]; if (this.free(st, p.cx + dx, p.cy + dy)) { p.dir = d; p.tx = p.cx + dx; p.ty = p.cy + dy; p.k = 0; return; } }
    p.tx = p.cx; p.ty = p.cy;
  },
  pos(p) { return [lerp(p.cx, p.tx, p.k), lerp(p.cy, p.ty, p.k)]; },
  boom(st, b) {
    b.dead = 1; fx('boom');
    const cells = [[b.x, b.y]];
    for (const [dx, dy] of BM_DIR) for (let k = 1; k <= b.r; k++) {
      const x = b.x + dx * k, y = b.y + dy * k, v = st.m[y * BM_N + x];
      if (v === 1) break; cells.push([x, y]); if (v === 2) { st.m[y * BM_N + x] = 0; break; }
    }
    for (const [x, y] of cells) { st.fl.push({ x, y, t: 0.55 }); const o = st.bombs.find((q) => !q.dead && q.x === x && q.y === y); if (o) o.t = Math.min(o.t, 0.05); }
  },
  update(st, dt, pr) {
    st.t += dt;
    for (const p of st.players) if (p.bot && p.alive) {
      const [dx, dy] = BM_DIR[p.dir], ax = p.tx + dx, ay = p.ty + dy, mine = st.bombs.filter((b) => b.o === p.seat).length;
      const soft = st.m[ay * BM_N + ax] === 2 || st.m[p.ty * BM_N + p.tx] === 2;
      const enemy = st.players.some((o) => o !== p && o.alive && ((o.cx === p.tx && Math.abs(o.cy - p.ty) <= 2) || (o.cy === p.ty && Math.abs(o.cx - p.tx) <= 2)));
      if (mine < 1 && p.k > 0.5 && (soft || enemy) && Math.random() < [0, 0.02, 0.05, 0.09][p.bot]) pr.push(p.seat);
    }
    for (const s of pr) {
      const p = st.players[s]; if (!p.alive) continue;
      if (st.bombs.filter((b) => b.o === s && !b.dead).length >= 2) continue;
      const near = p.k < 0.5 ? [p.cx, p.cy] : [p.tx, p.ty];
      if (st.bombs.some((b) => b.x === near[0] && b.y === near[1])) continue;
      st.bombs.push({ x: near[0], y: near[1], t: 2.3, o: s, r: 2 }); fx('pop');
      if (p.k >= 0.5 && (p.tx !== p.cx || p.ty !== p.cy)) { [p.cx, p.tx] = [p.tx, p.cx]; [p.cy, p.ty] = [p.ty, p.cy]; p.k = 1 - p.k; p.dir = (p.dir + 2) % 4; }
      else if (p.tx === p.cx && p.ty === p.cy) this.chooseDir(st, p);
    }
    for (const p of st.players) {
      if (!p.alive) continue;
      if (p.tx === p.cx && p.ty === p.cy) { this.chooseDir(st, p); continue; }
      p.k += 3.3 * dt;
      if (p.k >= 1) { p.cx = p.tx; p.cy = p.ty; p.k = 0; const [dx, dy] = BM_DIR[p.dir]; if (this.free(st, p.cx + dx, p.cy + dy)) { p.tx = p.cx + dx; p.ty = p.cy + dy; } else this.chooseDir(st, p); }
    }
    for (const b of st.bombs) { b.t -= dt; if (b.t <= 0 && !b.dead) this.boom(st, b); }
    st.bombs = st.bombs.filter((b) => !b.dead);
    st.fl.forEach((f) => (f.t -= dt)); st.fl = st.fl.filter((f) => f.t > 0);
    for (const p of st.players) {
      if (!p.alive) continue;
      const [x, y] = this.pos(p), gx = Math.round(x), gy = Math.round(y);
      if (st.fl.some((f) => f.x === gx && f.y === gy)) { p.alive = 0; fx('fall'); }
    }
    const al = st.players.filter((p) => p.alive);
    if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' dernier debout !' : 'Tout le monde a sauté !'); return; }
    if (st.t > 100) win(st, [], 'Temps écoulé : égalité');
  },
  draw(c, st) {
    if (!st.m) return;
    for (let y = 0; y < BM_N; y++) for (let x = 0; x < BM_N; x++) {
      const v = st.m[y * BM_N + x], X = x * BM_C, Y = y * BM_C;
      if (v === 1) { c.fillStyle = '#5b6178'; c.fillRect(X, Y, BM_C, BM_C); c.fillStyle = '#7b819a'; c.fillRect(X + 4, Y + 4, BM_C - 8, BM_C - 14); }
      else { c.fillStyle = (x + y) % 2 ? '#3fa35a' : '#46ad61'; c.fillRect(X, Y, BM_C, BM_C); }
      if (v === 2) { c.fillStyle = '#b8643a'; rr(c, X + 4, Y + 4, BM_C - 8, BM_C - 8, 10); c.fill(); c.strokeStyle = '#8a4420'; c.lineWidth = 4; c.beginPath(); c.moveTo(X + 6, Y + BM_C / 2); c.lineTo(X + BM_C - 6, Y + BM_C / 2); c.moveTo(X + BM_C / 2, Y + 6); c.lineTo(X + BM_C / 2, Y + BM_C / 2); c.stroke(); }
    }
    for (const b of st.bombs) {
      if (b.t < 0.9) { c.fillStyle = 'rgba(255,60,60,' + (0.15 + 0.15 * Math.sin(st.time * 20)) + ')'; for (const [dx, dy] of BM_DIR) for (let k = 0; k <= b.r; k++) { const x = b.x + dx * k, y = b.y + dy * k, v = st.m[y * BM_N + x]; if (v === 1) break; c.fillRect(x * BM_C, y * BM_C, BM_C, BM_C); if (v === 2) break; } }
      emoji(c, '💣', (b.x + 0.5) * BM_C, (b.y + 0.5) * BM_C, 64 * (1 + 0.08 * Math.sin(st.time * 12)));
    }
    for (const f of st.fl) { c.fillStyle = 'rgba(255,170,40,.85)'; c.fillRect(f.x * BM_C + 4, f.y * BM_C + 4, BM_C - 8, BM_C - 8); emoji(c, '🔥', (f.x + 0.5) * BM_C, (f.y + 0.5) * BM_C, 58); }
    for (const p of st.players) {
      if (p.cx === undefined) continue;
      const [x, y] = this.pos(p), X = (x + 0.5) * BM_C, Y = (y + 0.5) * BM_C;
      if (!p.alive) { emoji(c, '👻', X, Y, 56); continue; }
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(X, Y, 36, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
      emoji(c, p.bot ? '🤖' : p.emo, X, Y, 46);
      const [dx, dy] = BM_DIR[p.dir]; c.fillStyle = '#fff'; c.beginPath(); c.arc(X + dx * 40, Y + dy * 40, 8, 0, TAU); c.fill();
    }
  },
});

/* ---------- 26. BRIS DE BRIQUES (version Récré) ---------- */
defGame({
  id: 'briques', name: 'Briques à 4', icon: '🟫', cat: 'modernes', min: 2, max: 4, target: 99, input: 'touch',
  ctrlPos(st, s) { const p = st.players[s]; return s < 2 ? [p.pos, s === 0 ? (st.H || 1000) - 45 : 45] : [s === 2 ? 45 : 955, p.pos]; },
  seatRot(s) { return E.st && E.st.H ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  init(st) { if (st.players.length === 2) st.H = stretchH(); },
  touchSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const d = pgD(p.seat, x, y, st.H); if (d < bd) { bd = d; best = p.seat; } } return best; },
  grad: ['#8a2b3a', '#c9a24a'],
  tag: 'Casse plus que les autres',
  how: 'Chacun défend son côté avec sa raquette, qui suit son doigt, et a sa propre balle. Chaque brique cassée par ta balle rapporte 1 point. Laisser passer une balle coûte 2 points.',
  round(st) {
    st.br = []; const oy = ((st.H || 1000) - 1000) / 2;
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) if (!((r === 3 || r === 4) && (k === 3 || k === 4))) st.br.push({ x: 300 + k * 50, y: 300 + oy + r * 50, hp: (r === 0 || r === 7 || k === 0 || k === 7) ? 2 : 1 });
    for (const p of st.players) { p.pos = 500; p.alive = 1; p._tt = 0; p._tg = 500; }
    st.balls = st.players.map((p) => this.newBall(p.seat, st.H)); st.t = 0;
  },
  newBall(s, H) {
    H = H || 1000;
    const pos = [[500, H - 100], [500, 100], [100, 500], [900, 500]][s], base = Math.atan2(H / 2 - pos[1], 500 - pos[0]) + rnd(-0.5, 0.5);
    return { x: pos[0], y: pos[1], vx: Math.cos(base) * 420, vy: Math.sin(base) * 420, o: s, w: 0.7 };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    st.t += dt;
    const half = 95, r = 14, owner = [null, null, null, null];
    for (const p of st.players) owner[p.seat] = p;
    for (const p of st.players) {
      if (p.bot) {
        p._tt -= dt;
        if (p._tt <= 0) {
          p._tt = [0, 0.3, 0.15, 0.06][p.bot]; let best = null, bt = 1e9;
          for (const b of st.balls) { const vd = [b.vy, -b.vy, -b.vx, b.vx][p.seat]; if (vd <= 0) continue; const t = pgD(p.seat, b.x, b.y, st.H) / vd; if (t < bt) { bt = t; best = b; } }
          p._tg = best ? pgU(p.seat, best.x, best.y) + (p.seat < 2 ? best.vx : best.vy) * bt * 0.8 + rnd(-1, 1) * [0, 110, 60, 25][p.bot] : 500;
        }
      }
      if (p.bot) p.pos = clamp(p.pos + clamp((p._tg - p.pos) / 50, -1, 1) * 720 * dt, half, 1000 - half);
      else if (touch[p.seat].on) { const tg = p.seat < 2 ? touch[p.seat].x : touch[p.seat].y; p.pos = clamp(p.pos + clamp(tg - p.pos, -2400 * dt, 2400 * dt), half, 1000 - half); }
    }
    for (const b of st.balls) {
      if (b.w > 0) { b.w -= dt; continue; }
      const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      for (const q of st.br) {
        if (q.hp <= 0) continue;
        if (b.x + r > q.x && b.x - r < q.x + 46 && b.y + r > q.y && b.y - r < q.y + 46) {
          const fromX = ox + r <= q.x || ox - r >= q.x + 46;
          if (fromX) b.vx = -b.vx; else b.vy = -b.vy;
          b.x = ox; b.y = oy; q.hp--; fx(q.hp ? 'hit' : 'pop');
          if (!q.hp) { st.players[b.o].score++; }
          break;
        }
      }
      for (let s = 0; s < 4; s++) {
        const d = pgD(s, b.x, b.y, st.H), d0 = pgD(s, ox, oy, st.H), vd = [b.vy, -b.vy, -b.vx, b.vx][s]; if (vd <= 0) continue;
        const p = owner[s];
        if (!p) { if (d <= r) { if (s < 2) b.vy = -b.vy; else b.vx = -b.vx; fx('bounce'); } continue; }
        const u = pgU(s, b.x, b.y);
        const PL = 58 + r;
        if (d <= PL && d0 >= PL - 24 && Math.abs(u - p.pos) <= half + r) {
          if (s === 0) b.y = (st.H || 1000) - PL; else if (s === 1) b.y = PL; else if (s === 2) b.x = PL; else b.x = 1000 - PL;
          const sp = Math.min(Math.hypot(b.vx, b.vy) * 1.03, 760), off = clamp((u - p.pos) / half, -1, 1) * 0.9, out = -sp * Math.cos(off), along = sp * Math.sin(off);
          if (s === 0) { b.vy = out; b.vx = along; } else if (s === 1) { b.vy = -out; b.vx = along; } else if (s === 2) { b.vx = -out; b.vy = along; } else { b.vx = out; b.vy = along; }
          b.o = s; fx('bounce');
        } else if (d < -r) { p.score = Math.max(0, p.score - 2); fx('bad'); Object.assign(b, this.newBall(b.o, st.H)); }
      }
    }
    if (st.br.every((q) => q.hp <= 0) || st.t > 80) {
      const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
      st.over = true; win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' casse tout !' : 'Égalité !', 2.4, false); fx('big');
    }
  },
  draw(c, st) {
    bgGrad(c, '#3a1620', '#140810');
    if (!st.br) return;
    const H = st.H || 1000;
    for (const q of st.br) if (q.hp > 0) {
      const g = c.createLinearGradient(q.x, q.y, q.x, q.y + 46); g.addColorStop(0, q.hp > 1 ? '#e8e8f0' : '#e0b24a'); g.addColorStop(1, q.hp > 1 ? '#8a8fa3' : '#a8432f');
      c.fillStyle = g; rr(c, q.x + 2, q.y + 2, 44, 44, 8); c.fill();
    }
    const owner = [null, null, null, null]; for (const p of st.players) owner[p.seat] = p;
    for (let s = 0; s < 4; s++) {
      const p = owner[s]; c.lineCap = 'round';
      if (!p) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 14; c.beginPath(); if (s === 0) { c.moveTo(0, H - 6); c.lineTo(1000, H - 6); } else if (s === 1) { c.moveTo(0, 6); c.lineTo(1000, 6); } else if (s === 2) { c.moveTo(6, 0); c.lineTo(6, H); } else { c.moveTo(994, 0); c.lineTo(994, H); } c.stroke(); continue; }
      const col = SEATS[s].c, a = p.pos - 95, b = p.pos + 95; c.strokeStyle = col; c.lineWidth = 26; c.beginPath();
      if (s === 0) { c.moveTo(a, H - 45); c.lineTo(b, H - 45); } else if (s === 1) { c.moveTo(a, 45); c.lineTo(b, 45); } else if (s === 2) { c.moveTo(45, a); c.lineTo(45, b); } else { c.moveTo(955, a); c.lineTo(955, b); }
      c.stroke();
    }
    for (const b of st.balls) { c.fillStyle = SEATS[b.o].c; c.shadowColor = SEATS[b.o].c; c.shadowBlur = 18; c.beginPath(); c.arc(b.x, b.y, 14, 0, TAU); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x - 4, b.y - 4, 5, 0, TAU); c.fill(); }
    const left = Math.max(0, Math.ceil(80 - (st.t || 0)));
    say(c, '⏱ ' + left + ' s', 0, 40, 'rgba(255,255,255,.85)', { single: true });
  },
});

'use strict';
/* ===== Face à face (inspiré des jeux de salon à deux) ===== */
SFX.ring = () => { for (let i = 0; i < 6; i++) setTimeout(() => tone(i % 2 ? 1150 : 950, 0.05, 'square', 0.07), i * 55); };
SFX.alarm = () => { for (let i = 0; i < 4; i++) setTimeout(() => tone(2000, 0.06, 'square', 0.05), i * 120); };
SFX.bell = () => { tone(660, 0.4, 'sine', 0.12); setTimeout(() => tone(523, 0.5, 'sine', 0.12), 300); };
SFX.moo = () => tone(160, 0.7, 'sawtooth', 0.06, -40);
SFX.squirt = () => noise(0.08, 0.12, 5000);
SFX.chomp = () => noise(0.05, 0.18, 900);
SFX.clang = () => { tone(1400, 0.3, 'triangle', 0.08); tone(2100, 0.25, 'sine', 0.05); };
SFX.swish = () => noise(0.18, 0.2, 3500);
SFX.click = () => tone(2400, 0.02, 'square', 0.05);
SFX.fizz = () => noise(0.12, 0.08, 6000);
SFX.knock = () => tone(110, 0.12, 'square', 0.12);

const DIRS = { haut: [0, -1, '⬆️', 'HAUT'], bas: [0, 1, '⬇️', 'BAS'], gauche: [-1, 0, '⬅️', 'GAUCHE'], droite: [1, 0, '➡️', 'DROITE'] };
function playerStick(st, p, sticks) { // stick dans le repère du joueur (haut = vers le centre pour lui)
  const s = sticks[p.seat], r = CORNER_ROT[p.seat];
  return { x: s.x * Math.cos(r) + s.y * Math.sin(r), y: -s.x * Math.sin(r) + s.y * Math.cos(r), m: s.m };
}
function stickDir(v) { if (v.m < 0.6) return null; return Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'droite' : 'gauche') : (v.y > 0 ? 'bas' : 'haut'); }
function centerDisc(c, col, r) { c.fillStyle = col; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 22; c.beginPath(); c.arc(500, 500, r || 220, 0, TAU); c.fill(); c.shadowBlur = 0; }
function seatToken(c, st, p, t, sz, emo) {
  const [x, y] = anchorH(st, p.seat, t);
  c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, sz, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  emoji(c, emo || (p.bot ? '🤖' : p.emo), x, y, sz * 1.15, viewRot(p.seat));
  return [x, y];
}
function seatText(c, p, t, txt, size, col) {
  const [x, y] = anchorH(E.st || {}, p.seat, t);
  c.save(); c.translate(x, y); c.rotate(viewRot(p.seat)); c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.18; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(txt, 0, 0); c.fillStyle = col || '#fff'; c.fillText(txt, 0, 0); c.restore();
}

/* ---------- TÉLÉPHONE ---------- */
const TEL_DECOY = [['⏰', 'DRIIIIN ?', 'alarm', 'Réveil !'], ['🔔', 'DING DONG', 'bell', 'Sonnette !'], ['🐓', 'COCORICO', 'n6', 'Cocorico !'], ['🦆', 'COIN COIN', 'pop', 'Coin coin !'], ['🚒', 'PIN PON', 'n4', 'Pin pon !'], ['📻', 'TUT TUT', 'tick', 'Radio !'], ['🍳', 'TIC TIC', 'click', 'Minuteur !']];
defGame({
  id: 'tel', vcenter: true, name: 'Téléphone', icon: '☎️', cat: 'duel', min: 2, max: 4, target: 5,
  grad: ['#ff6b6b', '#8e2b4f'],
  tag: 'Décroche le premier',
  how: 'Plein de choses sonnent dans la maison ! Appuie seulement quand c’est le TÉLÉPHONE ☎️ qui sonne. Si tu décroches pour le réveil, la sonnette ou le coq, tu es éliminé pour la manche.',
  round(st) { st.ev = null; st.et = 0; st.next = rnd(1.4, 2.6); st.real = false; st.rt = 0; st.out = [0, 0, 0, 0]; st.why = ['', '', '', '']; st.got = -1; st.left = ri(0, 4); st.players.forEach((p) => (p._rt = 99)); },
  update(st, dt, pr) {
    if (st.ev) st.et += dt;
    if (!st.real) {
      if (st.ev && st.et > 1.0) st.ev = null;
      st.next -= dt;
      if (st.next <= 0 && !st.ev) {
        st.et = 0;
        if (st.left > 0) { st.left--; const d = pick(TEL_DECOY); st.ev = { e: d[0], t: d[1] }; st.next = rnd(1.1, 2.2); fx(d[2]); for (const p of st.players) if (p.bot) p._rt = Math.random() < [0, 0.2, 0.08, 0.03][p.bot] ? rnd(0.25, 0.6) : 99; }
        else { st.ev = { e: '☎️', t: 'DRING DRING !' }; st.real = true; st.rt = 0; fx('ring'); for (const p of st.players) if (p.bot) p._rt = [0, rnd(0.5, 0.8), rnd(0.37, 0.5), rnd(0.28, 0.37)][p.bot]; }
      }
    } else { st.rt += dt; if (Math.floor(st.rt / 0.6) !== Math.floor((st.rt - dt) / 0.6)) fx('ring'); }
    for (const p of st.players) if (p.bot && !st.out[p.seat] && st.ev && st.et >= p._rt) { pr.push(p.seat); p._rt = 99; }
    for (const s of pr) {
      if (st.out[s] || st.phase !== 'play') continue;
      if (!st.real) {
        st.out[s] = 1; st.why[s] = st.ev ? st.ev.e : '⏳'; fx('bad');
        const al = st.players.filter((p) => !st.out[p.seat]);
        if (al.length === 1) { win(st, [al[0].seat], pname(st, al[0].seat) + ' gagne !'); return; }
        if (!al.length) { win(st, [], 'Tout le monde a décroché trop tôt !'); return; }
      } else { st.got = s; win(st, [s], `${pname(st, s)} décroche en ${Math.round(st.rt * 1000)} ms`); fx('say:Allô ?'); return; }
    }
  },
  draw(c, st) {
    bgGrad(c, '#ffe9d6', '#e7b98f');
    c.fillStyle = 'rgba(120,70,30,.12)'; for (let i = 0; i < 1000; i += 80) c.fillRect(0, i, 1000, 40);
    for (const p of st.players) {
      seatToken(c, st, p, 0.2, 70, st.out && st.out[p.seat] ? '😵' : st.got === p.seat ? '🗣️' : null);
      if (st.out && st.out[p.seat]) emoji(c, st.why[p.seat], anchor(p.seat, 0.2)[0] + 60, anchor(p.seat, 0.2)[1] - 60, 50, viewRot(p.seat));
    }
    centerDisc(c, st.real ? '#ff4d5e' : '#fff8ef');
    if ((st.phase === 'play' || st.phase === 'end') && st.ev) {
      const wob = Math.sin(st.time * 60) * 0.12;
      emoji(c, st.ev.e, 500, 490, 210, -E.V.rot + wob);
      say(c, st.ev.t, 285, st.real ? 76 : 56, st.real ? '#ff3b30' : '#6b3f1d');
    } else if (st.phase === 'play') say(c, 'Chut…', 0, 64, 'rgba(110,70,40,.7)', { noStroke: true });
  },
});

/* ---------- TRAITE DE VACHE (jeu de rythme) ---------- */
// Une musique de ferme ; les notes arrivent vers chaque seau : appuie pile au moment où elles touchent le pis.
const TR_BPM = 100, TR_BEAT = 60 / TR_BPM, TR_LEAD = 1.7, TR_IN = 8; // 8 temps de décompte
const TR_PAT = [
  [[0, 1, 2, 3], [0, 2], [0, 1, 2, 3], [0, 1, 2]],
  [[0, 1, 2, 3], [0, 1.5, 2, 3], [0, 1, 2, 2.5, 3], [0, 2, 2.5, 3]],
  [[0, 0.5, 1, 2, 3], [0, 1, 1.5, 2, 3, 3.5], [0, 0.5, 1.5, 2, 3], [0, 1, 2, 2.5, 3, 3.5]],
];
const TR_JUDGE = [[0.05, 3, 'Parfait !', '#ffd84a'], [0.1, 2, 'Bien', '#7CFFB2'], [0.16, 1, 'Ok', '#cfe9ff']];
const TR_SONG = { key: 55, ch: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] }; // sol majeur, I-IV-V-I
const TR_AU = { round: -1, step: -1 };
function trPlay(st) { // musique calée sur l'horloge du jeu (chaque appareil la joue)
  const a = AU.ctx; if (!a || !SOUND || st.phase === 'count') return;
  if (TR_AU.round !== st.round || st.mt < TR_AU.t0) { TR_AU.round = st.round; TR_AU.step = Math.floor(st.mt / (TR_BEAT / 2)) - 1; }
  TR_AU.t0 = st.mt;
  const E8 = TR_BEAT / 2, k = TR_SONG.key, bus = AU.mus, end = st.end + TR_BEAT * 2;
  while ((TR_AU.step + 1) * E8 < st.mt + 0.12) {
    const s = ++TR_AU.step, tt = s * E8; if (tt > end) break;
    const t = a.currentTime + Math.max(0, tt - st.mt), beat = s / 2, bar = Math.floor(beat / 4), ch = TR_SONG.ch[bar % 4];
    try {
      if (beat < TR_IN) { if (s % 2 === 0) INS.block(a, t, beat % 4 === 0 ? 0.6 : 0.4, bus, beat % 4 === 0 ? 1200 : 900); continue; }
      if (s % 4 === 0) INS.kick(a, t, 0.55, bus);
      if (s % 4 === 2) { INS.snare(a, t, 0.3, bus); INS.clap(a, t, 0.25, bus); }
      INS.shaker(a, t, s % 2 ? 0.5 : 0.8, bus);
      if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 4 === 2 ? 7 : 0)), t, E8 * 1.6, 0.24, bus);
      if (s % 2 === 1) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.012, 0.5, 0.18, bus));
      if (st.notes && st.notes.some((q) => Math.abs(q - tt) < 0.01)) INS.marimba(a, mtof(k + 12 + ch[Math.floor(beat * 2) % ch.length] + (beat % 1 ? 7 : 12)), t, 0.4, 0.16, bus);
    } catch (e) {}
  }
}
defGame({
  id: 'traite', vcenter: true, name: 'Traite de vache', icon: '🐄', cat: 'duel', min: 2, max: 4, target: 3, music: 'none',
  grad: ['#9be15d', '#4d8b31'],
  tag: 'Trais en rythme',
  how: 'Un air de ferme démarre. Des gouttes de lait descendent vers le seau de chacun : appuie pile quand une goutte touche le pis, au rythme de la musique. Parfait = 3 points, Bien = 2, Ok = 1. Appuyer à côté fait gicler par terre ! Le seau le plus plein à la fin du morceau gagne la manche.',
  round(st) {
    const lv = Math.min(2, st.round), notes = [];
    for (let bar = 0; bar < 8; bar++) { const pat = pick(TR_PAT[Math.min(2, lv + (bar >= 4 ? 1 : 0))]); for (const b of pat) notes.push((TR_IN + bar * 4 + b) * TR_BEAT); }
    st.notes = notes; st.end = notes[notes.length - 1] + 0.6; st.mt = 0;
    st.players.forEach((p) => { p.milk = 0; p.done = notes.map(() => 0); p.fb = null; p.combo = 0; p.sq = 0; p.spill = 0; p._next = 0; });
  },
  update(st, dt, pr) {
    st.mt += dt;
    for (const p of st.players) {
      p.sq = Math.max(0, p.sq - dt); p.spill = Math.max(0, p.spill - dt);
      if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
      if (p.bot) { // le robot appuie près de chaque note, plus ou moins précis
        while (p._next < st.notes.length && st.mt > st.notes[p._next] + 0.2) p._next++;
        const i = p._next; if (i < st.notes.length && st.mt >= st.notes[i] + p._err) { pr.push(p.seat); p._next++; }
        if (p._err === undefined || p._ni !== p._next) { p._ni = p._next; const sd = [0, 0.09, 0.055, 0.03][p.bot]; p._err = Math.random() < [0, 0.12, 0.06, 0.02][p.bot] ? 99 : rnd(-sd, sd); }
      }
      // notes manquées
      st.notes.forEach((q, i) => { if (!p.done[i] && st.mt > q + 0.18) { p.done[i] = -1; p.combo = 0; p.fb = { txt: 'Raté', col: '#ff8a8a', t: 0.5 }; } });
    }
    for (const s of pr) {
      const p = st.players[s]; if (!p || st.phase !== 'play') continue;
      let best = -1, be = 9;
      st.notes.forEach((q, i) => { const e = Math.abs(st.mt - q); if (!p.done[i] && e < be) { be = e; best = i; } });
      const J = TR_JUDGE.find((j) => be <= j[0]);
      if (best >= 0 && J) {
        p.done[best] = J[1]; p.combo++; const bonus = p.combo >= 8 ? 1 : 0;
        p.milk += J[1] + bonus; p.sq = 0.28; p.fb = { txt: J[2] + (bonus ? ' ×' + p.combo : ''), col: J[3], t: 0.55 }; fx('squirt');
      } else { p.spill = 0.35; p.combo = 0; p.fb = { txt: 'À côté !', col: '#ff8a8a', t: 0.45 }; p.milk = Math.max(0, p.milk - 1); }
    }
    if (st.mt > st.end + 0.4) {
      const best = Math.max(...st.players.map((p) => p.milk)), ws = st.players.filter((p) => p.milk === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points de lait !' : 'Égalité !', 2.4); fx('moo');
    }
  },
  draw(c, st) {
    trPlay(st);
    bgGrad(c, '#bfe58f', '#6aa84f');
    c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 1000; i += 120) c.fillRect(0, i, 1000, 10);
    const mt = st.mt || 0, beatK = 1 - ((mt / TR_BEAT) % 1);
    // centre : grange qui bat la mesure
    c.save(); c.translate(500, 500); const pul = 0.7 * (1 + (mt > TR_IN * TR_BEAT - 0.1 ? 0.08 * beatK * beatK : 0)); c.scale(pul, pul);
    c.fillStyle = '#b8402e'; rr(c, -90, -60, 180, 140, 14); c.fill(); c.fillStyle = '#8e2b1f'; c.beginPath(); c.moveTo(-110, -55); c.lineTo(0, -130); c.lineTo(110, -55); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(-40, 0, 80, 80); c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 80); c.moveTo(40, 0); c.lineTo(-40, 80); c.stroke(); c.restore();
    if (st.phase === 'play' && mt < TR_IN * TR_BEAT) say(c, String(Math.max(1, 8 - Math.floor(mt / TR_BEAT)) > 4 ? '…' : 8 - Math.floor(mt / TR_BEAT)), 230, 70, '#fff', { box: 'rgba(0,0,0,.35)' });
    for (const p of st.players) {
      if (!p.done) continue;
      const [x, y] = anchor(p.seat, 0.45), rot = viewRot(p.seat), col = SEATS[p.seat];
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.8, 0.8);
      // piste des gouttes (elles viennent du centre vers le pis)
      const top = -250, hit = -40;
      c.fillStyle = 'rgba(255,255,255,.18)'; rr(c, -34, top, 68, hit - top + 30, 30); c.fill();
      c.strokeStyle = col.c; c.lineWidth = 6; c.beginPath(); c.arc(0, hit, 34, 0, TAU); c.stroke();
      st.notes.forEach((q, i) => {
        const k = (q - mt) / TR_LEAD; if (k > 1 || k < -0.15 || p.done[i] > 0) return;
        const yy = hit + (top - hit) * k, miss = p.done[i] < 0;
        c.globalAlpha = miss ? 0.35 : 1; c.fillStyle = miss ? '#9aa' : '#fffdf4'; c.beginPath(); c.moveTo(0, yy - 26); c.quadraticCurveTo(22, yy, 0, yy + 18); c.quadraticCurveTo(-22, yy, 0, yy - 26); c.fill();
        c.strokeStyle = col.c; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
      });
      // vache, pis et seau
      emoji(c, '🐄', 0, 40, 120, 0);
      if (p.sq > 0) { c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 70); c.lineTo(0, 70 + (0.28 - p.sq) * 300); c.stroke(); }
      if (p.spill > 0) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-50 + i * 25, 200 - p.spill * 60 - (i % 2) * 15, 7, 0, TAU); c.fill(); } }
      const lvl = clamp(p.milk / (st.notes.length * 2.6), 0, 1);
      c.fillStyle = '#8a95a8'; c.beginPath(); c.moveTo(-60, 120); c.lineTo(60, 120); c.lineTo(48, 220); c.lineTo(-48, 220); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.moveTo(-56, 124); c.lineTo(56, 124); c.lineTo(45, 216); c.lineTo(-45, 216); c.closePath(); c.clip(); c.fillStyle = '#fffdf6'; c.fillRect(-70, 216 - lvl * 92, 140, lvl * 92 + 4); c.restore();
      c.strokeStyle = col.c; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, 120); c.lineTo(60, 120); c.lineTo(48, 220); c.lineTo(-48, 220); c.closePath(); c.stroke();
      c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#0006'; c.fillStyle = '#fff';
      c.strokeText(p.milk + ' pts', 0, 256); c.fillText(p.milk + ' pts', 0, 256);
      if (p.fb) { c.globalAlpha = Math.min(1, p.fb.t * 3); c.font = `900 38px ${FONT}`; c.fillStyle = p.fb.col; c.strokeText(p.fb.txt, 95, -60); c.fillText(p.fb.txt, 95, -60); c.globalAlpha = 1; }
      c.restore();
    }
  },
});

/* ---------- SAMOURAÏ ---------- */
defGame({
  id: 'samourai', vcenter: true, name: 'Samouraï', icon: '⚔️', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#5b6cff', '#1b1f4a'],
  tag: 'Attrape la lame',
  how: 'Le maître lève son sabre… et frappe ! Appuie au moment exact où la lame s’abat pour l’attraper entre tes mains 👏. Trop tôt (il fait parfois semblant) ou trop tard : touché ! Le dernier samouraï debout gagne.',
  round(st) { st.out = [0, 0, 0, 0]; st.ok = [0, 0, 0, 0]; st.a = 'wait'; st.at = rnd(1.4, 2.4); st.win0 = 0.42; st.sw = 0; st.dir = pick([-1, 1]); st.n = 0; st.players.forEach((p) => (p._rt = 99)); },
  update(st, dt, pr) {
    st.at -= dt;
    if (st.a === 'wait' && st.at <= 0) {
      if (st.n > 0 && Math.random() < 0.35) { st.a = 'feint'; st.at = 0.8; fx('swish'); for (const p of st.players) if (p.bot && !st.out[p.seat]) p._rt = Math.random() < [0, 0.3, 0.12, 0.04][p.bot] ? rnd(0.1, 0.4) : 99; }
      else { st.a = 'raise'; st.at = rnd(0.5, 1.3); }
      st.ok = [0, 0, 0, 0];
    } else if (st.a === 'feint' && st.at <= 0) { st.a = 'wait'; st.at = rnd(0.6, 1.4); st.n++; }
    else if (st.a === 'raise' && st.at <= 0) {
      st.a = 'strike'; st.at = st.win0; fx('swish'); fx('say:Ha !');
      for (const p of st.players) if (p.bot && !st.out[p.seat]) p._rt = Math.random() < [0, 0.6, 0.8, 0.92][p.bot] ? rnd(0.12, [0, 0.42, 0.36, 0.3][p.bot]) : 99;
    } else if (st.a === 'strike' && st.at <= 0) {
      for (const p of st.players) if (!st.out[p.seat] && !st.ok[p.seat]) { st.out[p.seat] = 1; fx('hit'); }
      st.a = 'wait'; st.at = rnd(1.0, 2.2); st.n++; st.win0 = Math.max(0.26, st.win0 - 0.03); st.dir = pick([-1, 1]);
      st.players.forEach((p) => (p._rt = 99));
      const al = st.players.filter((p) => !st.out[p.seat]);
      if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ', maître du sabre !' : 'Tout le monde est touché !'); return; }
    }
    if (st.a !== 'wait') for (const p of st.players) if (p.bot && !st.out[p.seat]) { p._rt -= dt; if (p._rt <= 0) { pr.push(p.seat); p._rt = 99; } }
    for (const s of pr) {
      if (st.out[s] || st.ok[s]) continue;
      if (st.a === 'strike') { st.ok[s] = 1; fx('clang'); }
      else { st.out[s] = 1; fx('bad'); const al = st.players.filter((p) => !st.out[p.seat]); if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' garde son calme !' : 'Tout le monde est touché !'); return; } }
    }
  },
  draw(c, st) {
    bgGrad(c, '#2a2f6b', '#0c0e26');
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 3; for (let i = 0; i < 1000; i += 125) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1000); c.stroke(); }
    centerDisc(c, '#f6efe2', 230);
    emoji(c, '🥷', 500, 540, 170);
    let ang = -0.2;
    if (st.a === 'raise') ang = -1.9 + Math.sin(st.time * 8) * 0.05;
    else if (st.a === 'feint') ang = -1.9 + Math.sin(clamp(1 - st.at / 0.8, 0, 1) * Math.PI) * 0.9;
    else if (st.a === 'strike') ang = -1.9 + (1 - st.at / st.win0) * 2.2;
    c.save(); c.translate(500, 470); c.rotate(ang * (st.dir || 1));
    c.strokeStyle = '#e8ecf5'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -200); c.stroke();
    c.strokeStyle = '#7a4b2a'; c.lineWidth = 20; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, 60); c.stroke(); c.restore();
    if (st.a === 'strike') say(c, 'MAINTENANT !', 300, 56, '#ffd84a');
    if (st.out) for (const p of st.players) seatToken(c, st, p, 0.18, 70, st.out[p.seat] ? '😵' : st.ok[p.seat] ? '👏' : null);
  },
});

/* ---------- DRAPEAUX ---------- */
defGame({
  id: 'drapeaux', vcenter: true, name: 'Drapeaux', icon: '🚩', cat: 'duel', min: 2, max: 4, target: 3, input: 'stick',
  grad: ['#ff5d73', '#3a63d6'],
  tag: 'Haut, bas… pas bas !',
  how: 'L’arbitre crie une direction : pousse vite ton stick dans ce sens (HAUT = vers le centre de l’écran pour toi). Attention aux « PAS… » : là, il ne faut surtout pas bouger dans ce sens ! 3 erreurs et tu es éliminé.',
  round(st) { st.players.forEach((p) => { p.lives = 3; p.alive = 1; p.res = ''; p.rt = 0; }); st.cmd = null; st.ct = 1.4; st.win0 = 1.4; st.k = 0; },
  update(st, dt, pr, held, taps, sticks) {
    st.ct -= dt;
    if (!st.cmd) {
      if (st.ct <= 0) {
        const d = pick(Object.keys(DIRS)), neg = Math.random() < 0.25;
        const cmd = { d, neg, pend: 1 }; st.cmd = cmd; st.ct = st.win0; st.k++;
        sayThen((neg ? 'Pas ' : '') + DIRS[d][3].toLowerCase() + ' !', () => { cmd.pend = 0; fx('tick'); });
        for (const p of st.players) { p.res = ''; p.mv = null; if (p.bot) { p._rt = rnd(0.35, [0, 0.95, 0.75, 0.55][p.bot]); p._err = Math.random() < [0, 0.22, 0.1, 0.04][p.bot]; } }
      }
      return;
    }
    if (st.cmd.pend) { st.ct = st.win0; return; }
    for (const p of st.players) {
      if (!p.alive || p.mv) continue;
      let d = null;
      if (p.bot) { p._rt -= dt; if (p._rt <= 0) { d = st.cmd.neg ? (p._err ? st.cmd.d : 'none') : (p._err ? pick(Object.keys(DIRS).filter((x) => x !== st.cmd.d)) : st.cmd.d); } }
      else d = stickDir(playerStick(st, p, sticks));
      if (d) p.mv = d;
    }
    if (st.ct <= 0) {
      for (const p of st.players) {
        if (!p.alive) continue;
        const ok = st.cmd.neg ? p.mv !== st.cmd.d : p.mv === st.cmd.d;
        p.res = ok ? '✅' : '❌';
        if (!ok) { p.lives--; fx('bad'); if (p.lives <= 0) { p.alive = 0; fx('fall'); } }
      }
      fx('tick'); st.cmd = null; st.ct = 0.9; st.win0 = Math.max(0.85, st.win0 - 0.04);
      const al = st.players.filter((p) => p.alive);
      if (al.length <= 1) win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' ne s’est pas trompé !' : 'Égalité !');
    }
  },
  draw(c, st) {
    bgGrad(c, '#f7f4ee', '#dcd3c3');
    centerDisc(c, '#fff', 210);
    if (st.cmd && !st.cmd.pend) {
      const D = DIRS[st.cmd.d];
      for (const p of st.players) if (p.alive) {
        const [x, y] = anchor(p.seat, 0.36), r = CORNER_ROT[p.seat] - E.V.rot;
        c.save(); c.translate(x, y); c.rotate(r);
        c.font = `90px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(D[2], 0, 0);
        if (st.cmd.neg) { c.strokeStyle = '#e5484d'; c.lineWidth = 14; c.beginPath(); c.moveTo(-48, -48); c.lineTo(48, 48); c.stroke(); }
        c.restore();
      }
      say(c, (st.cmd.neg ? 'PAS ' : '') + D[3] + ' !', 0, 74, st.cmd.neg ? '#e5484d' : '#2f6fd6');
      const t = clamp(st.ct / st.win0, 0, 1); c.strokeStyle = '#ffb12b'; c.lineWidth = 14; c.beginPath(); c.arc(500, 500, 225, -Math.PI / 2, -Math.PI / 2 + t * TAU); c.stroke();
    } else if (st.phase === 'play') emoji(c, '🧑‍⚖️', 500, 500, 150);
    for (const p of st.players) {
      seatToken(c, st, p, 0.12, 56, p.alive ? null : '😵');
      const [x, y] = anchor(p.seat, 0.12);
      for (let i = 0; i < (p.lives || 0); i++) { c.fillStyle = '#e5484d'; c.beginPath(); c.arc(x - 30 + i * 30, y + (BC[p.seat][1] ? -76 : 76), 11, 0, TAU); c.fill(); }
      if (p.res) emoji(c, p.res, x + (BC[p.seat][0] ? -80 : 80), y, 56);
    }
  },
});

/* ---------- BOXE ---------- */
const BX = [['haut', 'DIRECT', '👊⬆️'], ['gauche', 'CROCHET GAUCHE', '🤛⬅️'], ['droite', 'CROCHET DROIT', '🤜➡️'], ['bas', 'ESQUIVE', '🙇⬇️']];
defGame({
  id: 'boxe', vcenter: true, name: 'Boxe', icon: '🥊', cat: 'duel', min: 2, max: 4, target: 7, input: 'stick',
  grad: ['#ff4d4d', '#7a1010'],
  tag: 'Frappe au signal',
  how: 'Le coach annonce un coup : DIRECT (pousse vers le centre), CROCHET GAUCHE ou DROIT (sur le côté), ESQUIVE (vers toi). Le premier à faire le bon geste marque. Un mauvais geste et tu es sonné un moment !',
  round(st) { st.cmd = null; st.ct = rnd(0.8, 1.6); st.players.forEach((p) => { p.stun = 0; p.mv = null; p.hit = 0; }); },
  update(st, dt, pr, held, taps, sticks) {
    st.ct -= dt;
    for (const p of st.players) { p.stun = Math.max(0, p.stun - dt); p.hit = Math.max(0, p.hit - dt); const v = p.bot ? null : stickDir(playerStick(st, p, sticks)); if (!p.bot && !v) p.mv = null; }
    if (!st.cmd) {
      if (st.ct <= 0) {
        const cmd = pick(BX).slice(); cmd.pend = 1; st.cmd = cmd; st.ct = 2.2; sayThen(cmd[1].toLowerCase(), () => { cmd.pend = 0; fx('tick'); });
        for (const p of st.players) if (p.bot) { p._rt = rnd(0.45, [0, 1.1, 0.8, 0.6][p.bot]); p._e = Math.random() < [0, 0.2, 0.1, 0.04][p.bot]; }
      }
      return;
    }
    if (st.cmd.pend) { st.ct = 2.2; return; }
    for (const p of st.players) {
      if (p.stun > 0) continue;
      let d = null;
      if (p.bot) { p._rt -= dt; if (p._rt <= 0) { d = p._e ? pick(BX.filter((b) => b[0] !== st.cmd[0]))[0] : st.cmd[0]; p._rt = 99; } }
      else { const v = stickDir(playerStick(st, p, sticks)); if (v && v !== p.mv) d = v; p.mv = v; }
      if (!d) continue;
      if (d === st.cmd[0]) { p.score++; p.hit = 0.6; fx('knock'); st.cmd = null; st.ct = rnd(0.9, 1.8); st.last = p.seat; if (p.score >= st.target) win(st, [p.seat], pname(st, p.seat) + ' champion !', 2.2, false); return; }
      p.stun = 1.0; fx('bad');
    }
    if (st.cmd && st.ct <= 0) { st.cmd = null; st.ct = rnd(0.8, 1.4); }
  },
  draw(c, st) {
    bgGrad(c, '#3a1414', '#120505');
    c.strokeStyle = '#d9d9d9'; c.lineWidth = 8; for (const k of [60, 90, 120]) { c.strokeRect(k, k, 1000 - 2 * k, 1000 - 2 * k); }
    centerDisc(c, '#fff4e6', 200);
    if (st.cmd && !st.cmd.pend) { emoji(c, st.cmd[2], 500, 470, 120); say(c, st.cmd[1] + ' !', 150, 52, '#c81e1e'); }
    else emoji(c, '🥊', 500, 500, 140);
    for (const p of st.players) {
      seatToken(c, st, p, 0.2, 66, p.stun > 0 ? '😵‍💫' : p.hit > 0 ? '💥' : null);
    }
  },
});

/* ---------- COMPTE LES BILLES ---------- */
defGame({
  id: 'compte', vcenter: true, name: 'Compte les billes', icon: '🔢', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#4fd1c5', '#2c5282'],
  tag: 'Combien dans la boîte ?',
  how: 'Des billes tombent dans la boîte : compte-les bien ! Ensuite, appuie sur ton bouton autant de fois qu’il y avait de billes. Le plus proche du bon nombre marque.',
  round(st) {
    st.N = ri(7, 18 + st.round * 2); st.drops = []; let t = 0.3;
    for (let i = 0; i < st.N; i++) { t += rnd(0.12, 0.45); st.drops.push({ t, x: rnd(360, 640), c: ri(0, 5) }); }
    st.dur = t + 0.8; st.ph = 'drop'; st.t = 0; st.players.forEach((p) => { p.g = 0; p._g = undefined; });
  },
  update(st, dt, pr) {
    st.t += dt;
    if (st.ph === 'drop') { for (const d of st.drops) if (!d.p && st.t >= d.t) { d.p = 1; fx('click'); } if (st.t >= st.dur) { st.ph = 'guess'; st.t = 0; fx('go'); fx('say:Combien ?'); } return; }
    if (st.ph === 'guess') {
      for (const p of st.players) if (p.bot) { if (p._g === undefined) { p._g = Math.max(1, Math.round(st.N + rnd(-1, 1) * [0, 4, 2.5, 1.2][p.bot])); p._nt = 0.3; } p._nt -= dt; if (p._nt <= 0 && p.g < p._g) { pr.push(p.seat); p._nt = rnd(0.12, 0.22); } }
      for (const s of pr) { st.players[s].g++; fx('tap'); }
      if (st.t >= 7) {
        st.ph = 'show';
        const best = Math.min(...st.players.map((p) => Math.abs(p.g - st.N))), ws = st.players.filter((p) => Math.abs(p.g - st.N) === best).map((p) => p.seat);
        win(st, ws, 'Il y avait ' + st.N + ' billes !', 2.8);
      }
    }
  },
  draw(c, st) {
    bgGrad(c, '#1d3b57', '#0b1a2b');
    const COL = ['#ff5d73', '#4fa8ff', '#3fd68a', '#ffc53d', '#b06bff', '#ff9a3c'];
    if (st.drops) for (const d of st.drops) {
      if (st.ph !== 'drop' || st.t < d.t) continue;
      const k = (st.t - d.t) / 0.35; if (k > 1) continue;
      const y = 140 + k * 360; c.fillStyle = COL[d.c]; c.beginPath(); c.arc(d.x, y, 26, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(d.x - 8, y - 8, 8, 0, TAU); c.fill();
    }
    c.fillStyle = '#a0704a'; rr(c, 300, 500, 400, 220, 18); c.fill(); c.fillStyle = '#7a4f2e'; c.fillRect(300, 500, 400, 30);
    c.strokeStyle = '#5a3a1e'; c.lineWidth = 6; rr(c, 300, 500, 400, 220, 18); c.stroke();
    if (st.ph === 'show' || st.phase === 'end') { say(c, String(st.N), 110, 110, '#ffd84a'); }
    if (st.ph === 'guess' && st.phase === 'play') { say(c, 'Combien ? ' + Math.max(0, Math.ceil(7 - st.t)) + ' s', -330, 52, '#fff'); }
    if (st.ph === 'drop' && st.phase === 'play') say(c, 'Compte bien…', -360, 46, '#fff');
    for (const p of st.players) {
      seatToken(c, st, p, 0.1, 54);
      if (st.ph !== 'drop') seatText(c, p, 0.22, String(p.g), 80, SEATS[p.seat].c);
    }
  },
});

/* ---------- BASEBALL (vrais joueurs) ---------- */
// Chacun son tour à la batte. Le lanceur prend son élan et lance ; appuie pour frapper pile quand la balle arrive au marbre.
const BB_PLATE = [500, 790], BB_MOUND = [500, 395], BB_SKIN = ['#f1c39c', '#c78b5f', '#e9b78d', '#8e5b3c'];
function bbLimb(c, ax, ay, bx, by, l1, l2, bend, w, col) {
  let dx = bx - ax, dy = by - ay, D = Math.hypot(dx, dy) || 1; const L = l1 + l2 - 0.5;
  if (D > L) { bx = ax + dx / D * L; by = ay + dy / D * L; dx = bx - ax; dy = by - ay; D = L; }
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const kx = ax + dx / D * a - dy / D * h * bend, ky = ay + dy / D * a + dx / D * h * bend;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.lineTo(bx, by); c.stroke();
  return [bx, by];
}
// personnage : pose = positions (relatives aux pieds) des mains, des pieds, du bassin, des épaules
function bbPerson(c, x, y, s, P, look) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const { hip, sh, hB, hF, fB, fF, jersey, pants, cap, skin } = P;
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 4, 46, 11, 0, 0, TAU); c.fill();
  bbLimb(c, sh[0] - 8, sh[1] + 6, hB[0], hB[1], 34, 34, P.eB || 1, 12, skin);
  bbLimb(c, hip[0] - 7, hip[1], fB[0], fB[1], 46, 46, P.kB || -1, 17, pants);
  c.fillStyle = '#222'; c.beginPath(); c.ellipse(fB[0] + 4, fB[1] - 3, 13, 6, 0, 0, TAU); c.fill();
  bbLimb(c, hip[0] + 7, hip[1], fF[0], fF[1], 46, 46, P.kF || -1, 18, pants);
  c.fillStyle = '#222'; c.beginPath(); c.ellipse(fF[0] + 4, fF[1] - 3, 13, 6, 0, 0, TAU); c.fill();
  c.fillStyle = jersey; c.beginPath(); c.moveTo(sh[0] - 20, sh[1] - 2); c.lineTo(sh[0] + 20, sh[1] - 2); c.lineTo(hip[0] + 18, hip[1] + 4); c.lineTo(hip[0] - 18, hip[1] + 4); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; c.stroke();
  const hx = sh[0] + (look || 0) * 4, hy = sh[1] - 28;
  c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 19, 0, TAU); c.fill();
  c.fillStyle = cap; c.beginPath(); c.arc(hx, hy - 4, 19, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(hx + (look || 0) * 16, hy - 5, 15, 5, 0, 0, TAU); c.fill();
  if (look) { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(hx + look * 9, hy + 2, 2.5, 0, TAU); c.fill(); }
  bbLimb(c, sh[0] + 8, sh[1] + 6, hF[0], hF[1], 34, 34, P.eF || 1, 13, skin);
  c.restore();
}
defGame({
  id: 'baseball', vcenter: true, name: 'Baseball', icon: '⚾', cat: 'duel', min: 2, max: 4, target: 2,
  grad: ['#5fbf5f', '#1f5f2f'],
  tag: 'Chacun son tour à la batte',
  how: 'Chacun son tour à la batte : 3 lancers par joueur et par manche. Le lanceur prend son élan, puis la balle arrive, rapide, lente ou piégeuse. Un cercle se resserre sur la zone de frappe : appuie quand il touche le rond jaune (il devient vert). Simple = 1 point, double = 2, triple = 3, coup de circuit = 4 ! Le meilleur total gagne la manche.',
  round(st) {
    st.order = st.players.map((p) => p.seat); st.ti = 0; st.k = 0; st.per = 3;
    st.players.forEach((p) => { p.pts = 0; p.last = ''; });
    this.pitch(st);
  },
  bat(st) { return st.players[st.order[st.ti]]; },
  pitch(st) {
    const ty = pick(['rapide', 'lente', 'piège']); st.ty = ty;
    st.T = ty === 'rapide' ? rnd(0.78, 0.88) : ty === 'lente' ? rnd(1.2, 1.4) : rnd(1.0, 1.15);
    st.wind = rnd(1.1, 1.6); st.bt = -st.wind; st.sw = -1; st.res = null; st.hit = null; st.done = 0;
    const b = this.bat(st); if (b.bot) b._at = Math.random() < [0, 0.15, 0.07, 0.03][b.bot] ? 99 : st.T + rnd(-1, 1) * [0, 0.2, 0.12, 0.06][b.bot];
  },
  prog(st, t) { const k = clamp(t / st.T, 0, 1.4); return st.ty === 'piège' ? (k < 0.5 ? k * 1.4 : 0.7 + (k - 0.5) * 0.6) : k; },
  update(st, dt, pr) {
    st.bt += dt;
    const b = this.bat(st);
    if (st.hit) { st.hit.t += dt; }
    if (st.done) { st.done -= dt; if (st.done <= 0) this.after(st); return; }
    if (b.bot && st.sw < 0 && st.bt >= b._at) pr.push(b.seat);
    for (const s of pr) {
      if (s !== b.seat || st.sw >= 0) continue;
      st.sw = st.bt; fx('swish');
      if (st.bt < st.T * 0.35) { st.sw = -1; continue; } // appui pendant l'élan ou tout au début : ignoré, on peut réessayer
      const e = st.bt - st.T, ae = Math.abs(e);
      const pts = ae < 0.06 ? 4 : ae < 0.1 ? 3 : ae < 0.15 ? 2 : ae < 0.24 ? 1 : 0;
      if (pts) {
        b.pts += pts; b.last = ['', 'Simple', 'Double', 'Triple', 'CIRCUIT !'][pts]; st.res = b.last;
        // trajectoire : en avance = tirée à gauche, en retard = à droite ; plus c'est juste, plus c'est loin
        st.hit = { t: 0, a: clamp(-e * 9, -0.9, 0.9), d: [0, 330, 470, 600, 820][pts], h: [0, 120, 200, 260, 380][pts], pts };
        fx(pts >= 4 ? 'goal' : 'hit'); if (pts >= 4) { fx('cheer'); try { navigator.vibrate && navigator.vibrate(60); } catch (x) {} }
        st.done = pts >= 4 ? 2.6 : 2;
      } else { b.last = 'Raté'; st.res = 'Strike !'; st.done = 1.5; }
      return;
    }
    if (st.sw < 0 && st.bt > st.T + 0.4) { b.last = 'Strike'; st.res = 'Strike !'; st.done = 1.3; fx('knock'); }
  },
  after(st) {
    st.k++;
    if (st.k >= st.per) { st.k = 0; st.ti++; }
    if (st.ti >= st.order.length) {
      const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat);
      win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return;
    }
    this.pitch(st);
  },
  draw(c, st) {
    c.fillStyle = '#2f7d3a'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    if (!st.order) return;
    const b = this.bat(st), rot = viewRot(b.seat);
    c.save(); c.translate(500, 500); c.rotate(rot); c.translate(-500, -500);
    // terrain en perspective : herbe rayée, losange, monticule, gradins
    c.fillStyle = '#1d3b5a'; c.fillRect(-300, -300, 1600, 330);
    for (let i = 0; i < 40; i++) { c.fillStyle = ['#e85a5a', '#ffd84a', '#5ab0ff', '#ffffff'][i % 4]; c.beginPath(); c.arc(-200 + i * 36, 10 - (i % 3) * 14, 9, 0, TAU); c.fill(); }
    c.fillStyle = '#25632f'; c.fillRect(-300, 30, 1600, 30);
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#3a9447' : '#348a40'; c.beginPath(); c.moveTo(-300, 60 + i * 80); c.lineTo(1300, 60 + i * 80); c.lineTo(1300, 140 + i * 80); c.lineTo(-300, 140 + i * 80); c.fill(); }
    c.fillStyle = '#c99a5b'; c.beginPath(); c.moveTo(500, 860); c.lineTo(860, 560); c.lineTo(500, 330); c.lineTo(140, 560); c.closePath(); c.fill();
    c.fillStyle = '#3f9a4b'; c.beginPath(); c.moveTo(500, 770); c.lineTo(740, 565); c.lineTo(500, 405); c.lineTo(260, 565); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(500, 860); c.lineTo(1100, 360); c.moveTo(500, 860); c.lineTo(-100, 360); c.stroke();
    for (const [bx, by] of [[860, 560], [500, 330], [140, 560]]) { c.fillStyle = '#fff'; c.fillRect(bx - 14, by - 8, 28, 16); }
    c.fillStyle = '#b8874c'; c.beginPath(); c.ellipse(BB_MOUND[0], BB_MOUND[1] + 30, 70, 22, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(470, 800); c.lineTo(530, 800); c.lineTo(530, 812); c.lineTo(500, 826); c.lineTo(470, 812); c.closePath(); c.fill();
    // lanceur (de face, au loin) : élan, jambe levée, bras armé puis lancer
    const ph = st.bt + st.wind, W = st.wind, skin2 = '#d9a57d';
    let P;
    if (ph < W * 0.55) { const k = ph / (W * 0.55); P = { hip: [0, -92], sh: [0, -160], hB: [-14, -150], hF: [14, -150], fB: [-18, 0], fF: [22, -k * 55], kF: 1, jersey: '#e8e8e8', pants: '#e8e8e8', cap: '#1d3b8a', skin: skin2 }; }
    else if (ph < W) { const k = (ph - W * 0.55) / (W * 0.45); P = { hip: [0, -88], sh: [0, -156], hB: [-30, -150 + k * 20], hF: [40 + k * 20, -170 - k * 40], fB: [-18, 0], fF: [22 - k * 10, -55 + k * 55], kF: 1, jersey: '#e8e8e8', pants: '#e8e8e8', cap: '#1d3b8a', skin: skin2, eF: -1 }; }
    else { const k = clamp((ph - W) / 0.3, 0, 1); P = { hip: [0, -84], sh: [-6 * k, -150 + 14 * k], hB: [-40, -130], hF: [-20 - 20 * k, -120 + 70 * k], fB: [-26, 0], fF: [26, 0], jersey: '#e8e8e8', pants: '#e8e8e8', cap: '#1d3b8a', skin: skin2 }; }
    bbPerson(c, BB_MOUND[0], BB_MOUND[1] + 30, 0.62, P, 0);
    // balle
    if (st.bt >= 0 && !st.hit && st.bt < st.T + 0.4) {
      const k = this.prog(st, st.bt), y = BB_MOUND[1] - 40 + k * (BB_PLATE[1] - 30 - (BB_MOUND[1] - 40)), r = 10 + k * 16;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(500, BB_MOUND[1] + 30 + k * 420, r, r * 0.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(500 + Math.sin(k * 9) * (st.ty === 'piège' ? 10 : 0), y, r, 0, TAU); c.fill(); c.strokeStyle = '#d33'; c.lineWidth = 2; c.beginPath(); c.arc(500, y, r * 0.7, -0.6, 0.6); c.stroke();
    }
    // repère : un cercle se resserre sur la zone de frappe ; il devient vert quand c'est le moment
    if (st.bt >= 0 && !st.hit && st.sw < 0 && st.bt < st.T + 0.3) {
      const rem = st.T - st.bt, zx = 500, zy = BB_PLATE[1] - 30, rr2 = 32 + Math.max(0, rem) * 200, good = Math.abs(rem) < 0.1;
      c.strokeStyle = good ? '#3fe07f' : 'rgba(255,255,255,.85)'; c.lineWidth = good ? 10 : 6; c.beginPath(); c.arc(zx, zy, rr2, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,216,74,.9)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.arc(zx, zy, 32, 0, TAU); c.stroke(); c.setLineDash([]);
    }
    // balle frappée : s'envole vers le champ
    if (st.hit) {
      const h = st.hit, k = clamp(h.t / 1.2, 0, 1), sx = 500 + Math.sin(h.a) * h.d * k, sy = BB_PLATE[1] - 40 - Math.cos(h.a) * h.d * k, z = Math.sin(k * Math.PI) * h.h, r = 20 - 12 * k;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sx, sy, r, r * 0.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(sx, sy - z, r, 0, TAU); c.fill();
      if (h.pts >= 4 && h.t > 1) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr2 = (h.t - 1) * 260; c.fillStyle = ['#ffd84a', '#ff5a5a', '#5ab0ff', '#fff'][i % 4]; c.beginPath(); c.arc(500 + Math.cos(a) * rr2, 160 + Math.sin(a) * rr2 * 0.6, 9, 0, TAU); c.fill(); }
    }
    // receveur accroupi
    bbPerson(c, 610, 960, 0.85, { hip: [-6, -48], sh: [-14, -110], hB: [-40, -70], hF: [-50, -100], fB: [-30, 0], fF: [26, 0], kB: 1, kF: -1, jersey: '#444c5a', pants: '#2b313b', cap: '#20242c', skin: '#c78b5f' }, -1);
    c.fillStyle = '#7a4a24'; c.beginPath(); c.arc(610 - 50 * 0.85, 960 - 100 * 0.85, 15, 0, TAU); c.fill();
    // batteur (de profil, face au marbre) : garde, élan, frappe, accompagnement
    const col = SEATS[b.seat], sk = BB_SKIN[b.seat];
    let sw = st.sw >= 0 ? clamp((st.bt - st.sw) / 0.22, 0, 1) : 0;
    const wig = st.sw < 0 ? Math.sin((st.time || 0) * 4) * 4 : 0;
    const hands = sw < 1 ? [-46 + sw * 120, -140 + Math.sin(sw * Math.PI) * 50] : [60 - Math.min(1, (st.bt - st.sw - 0.22) / 0.2) * 70, -150];
    const ang = -2.2 + sw * 3.1 + (sw >= 1 ? 0.9 : 0) + wig * 0.01;
    const BX = 405, BY = 820;
    bbPerson(c, BX, BY, 1.05, { hip: [sw * 6, -92], sh: [-6 + sw * 16, -158], hB: [hands[0] - 6, hands[1] + 4], hF: hands, fB: [-34, 0], fF: [34, 0], kB: -1, kF: -1, jersey: col.c, pants: '#f2f2f2', cap: col.d, skin: sk, eB: 1, eF: 1 }, 1);
    // batte
    const hx = BX + hands[0] * 1.05, hy = BY + hands[1] * 1.05;
    c.strokeStyle = '#c8955a'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(ang) * 120, hy + Math.sin(ang) * 120); c.stroke();
    c.lineWidth = 16; c.beginPath(); c.moveTo(hx + Math.cos(ang) * 70, hy + Math.sin(ang) * 70); c.lineTo(hx + Math.cos(ang) * 118, hy + Math.sin(ang) * 118); c.stroke();
    emoji(c, b.bot ? '🤖' : b.emo, BX - 80, BY - 230, 46, 0);
    c.restore();
    // textes (tournés vers le batteur)
    if (st.phase === 'play') {
      c.save(); c.translate(500, 500); c.rotate(rot);
      c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.55)'; c.fillStyle = '#fff';
      const t1 = (b.bot ? '🤖 ' : b.emo + ' ') + b.name + ' à la batte · lancer ' + (st.k + 1) + '/' + st.per;
      c.strokeText(t1, 0, -440); c.fillText(t1, 0, -440);
      const t2 = st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.pts).join('   ');
      c.font = `800 30px ${FONT}`; c.strokeText(t2, 0, -395); c.fillText(t2, 0, -395);
      if (st.res) { c.font = `900 ${st.res === 'CIRCUIT !' ? 84 : 64}px ${FONT}`; c.fillStyle = st.res === 'Strike !' || st.res === 'Trop tôt !' ? '#ff6b6b' : '#ffd84a'; c.strokeText(st.res, 0, -150); c.fillText(st.res, 0, -150); }
      else if (st.bt < 0 && st.bt > -0.6) { c.font = `800 30px ${FONT}`; c.fillStyle = '#ffd84a'; c.strokeText(st.ty === 'rapide' ? 'Ça va vite…' : st.ty === 'lente' ? 'Balle lente…' : 'Attention, piège !', 0, -150); c.fillText(st.ty === 'rapide' ? 'Ça va vite…' : st.ty === 'lente' ? 'Balle lente…' : 'Attention, piège !', 0, -150); }
      c.restore();
    }
  },
});

/* ---------- COFFRE-FORT ---------- */
defGame({
  id: 'coffre', vcenter: true, name: 'Coffre-fort', icon: '🔐', cat: 'duel', min: 2, max: 4, target: 2, input: 'stick',
  grad: ['#9aa5b1', '#3b4450'],
  tag: 'Trouve la combinaison',
  how: 'Fais tourner la molette de ton coffre avec ton stick (fais le tour lentement). Quand le voyant passe au VERT, ne bouge plus : le cran se débloque. Trouve les 3 crans avant les autres !',
  round(st) { st.players.forEach((p) => { p.code = [rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)]; p.k = 0; p.d = rnd(0, TAU); p.hold = 0; p._sp = rnd(0.6, 1.0) * (Math.random() < 0.5 ? 1 : -1); }); },
  update(st, dt, pr, held, taps, sticks) {
    for (const p of st.players) {
      if (p.bot) { const e = Math.abs(angDiff(p.code[p.k], p.d)); if (e > 0.05) p.d += p._sp * [0, 0.8, 1.1, 1.4][p.bot] * dt * (e < 0.3 ? 0.35 : 1); }
      else { const s = sticks[p.seat]; if (s.m > 0.5) p.d = Math.atan2(s.y, s.x); }
      const e = Math.abs(angDiff(p.code[p.k], p.d));
      if (e < 0.07) { p.hold += dt; if (Math.floor(p.hold * 10) !== Math.floor((p.hold - dt) * 10)) fx('click'); if (p.hold >= 0.7) { p.k++; p.hold = 0; fx('clang'); if (p.k >= 3) { win(st, [p.seat], pname(st, p.seat) + ' ouvre son coffre !', 2.2); fx('say:Clac !'); return; } } }
      else p.hold = 0;
    }
  },
  draw(c, st) {
    bgGrad(c, '#4a535e', '#1b1f24');
    for (const p of st.players) {
      if (!p.code) continue;
      const [x, y] = anchor(p.seat, 0.33), e = Math.abs(angDiff(p.code[Math.min(2, p.k)], p.d));
      c.fillStyle = '#7d8793'; rr(c, x - 155, y - 155, 310, 310, 30); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.stroke();
      c.fillStyle = '#2b3138'; c.beginPath(); c.arc(x, y, 120, 0, TAU); c.fill();
      c.strokeStyle = '#cfd6de'; c.lineWidth = 4; for (let i = 0; i < 40; i++) { const a = i * TAU / 40; c.beginPath(); c.moveTo(x + Math.cos(a) * 105, y + Math.sin(a) * 105); c.lineTo(x + Math.cos(a) * (i % 5 ? 113 : 120), y + Math.sin(a) * (i % 5 ? 113 : 120)); c.stroke(); }
      c.fillStyle = '#e8edf2'; c.beginPath(); c.arc(x, y, 70, 0, TAU); c.fill();
      c.strokeStyle = '#d62d3a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(p.d) * 95, y + Math.sin(p.d) * 95); c.stroke();
      const lc = e < 0.07 ? '#3fe07f' : e < 0.3 ? '#ffb12b' : '#ff3b47';
      c.fillStyle = lc; c.shadowColor = lc; c.shadowBlur = 25; c.beginPath(); c.arc(x + (BC[p.seat][0] ? -135 : 135), y + (BC[p.seat][1] ? -135 : 135), 22, 0, TAU); c.fill(); c.shadowBlur = 0;
      for (let i = 0; i < 3; i++) { c.fillStyle = i < p.k ? '#3fe07f' : '#2b3138'; c.beginPath(); c.arc(x - 40 + i * 40, y + (BC[p.seat][1] ? 150 : -150), 14, 0, TAU); c.fill(); }
      emoji(c, p.bot ? '🤖' : p.emo, x, y, 60, viewRot(p.seat));
    }
  },
});

/* ---------- BOMBE DE SODA ---------- */
defGame({
  id: 'soda', vcenter: true, name: 'Bombe de soda', icon: '🥤', cat: 'duel', min: 2, max: 4, target: 3,
  grad: ['#ff6b9a', '#6b2bd6'],
  tag: 'Secoue… mais pas trop',
  how: 'Chacun son tour, secoue la bouteille en appuyant au moins 3 fois sur ton bouton, puis arrête-toi pour la passer au suivant. Plus elle tremble, plus elle est prête à exploser. Celui qui la fait exploser perd : les autres marquent !',
  round(st) { st.P = 0; st.X = rnd(0.5, 1.0); st.turn = st.round % st.players.length; st.n = 0; st.idle = 0; st.boom = 0; st._bt = rnd(0.3, 0.6); st.players.forEach((p) => (p._want = undefined)); },
  update(st, dt, pr) {
    const cur = st.players[st.turn];
    st.idle += dt;
    if (cur.bot) {
      if (cur._want === undefined) { const guess = st.P + rnd(-0.1, 0.1); cur._want = 3 + (guess < 0.35 ? ri(1, 4) : guess < 0.55 ? ri(0, 2) : Math.random() < [0, 0.5, 0.25, 0.1][cur.bot] ? 1 : 0); }
      st._bt -= dt; if (st._bt <= 0 && st.n < cur._want) { pr.push(cur.seat); st._bt = rnd(0.25, 0.45); }
    }
    if (st.n < 3 && st.idle > 5) pr.push(cur.seat);
    for (const s of pr) {
      if (s !== cur.seat) continue;
      st.P += rnd(0.025, 0.08); st.n++; st.idle = 0; fx('fizz');
      if (st.P >= st.X) { st.boom = 1; fx('boom'); const others = st.players.filter((p) => p.seat !== s).map((p) => p.seat); win(st, others, '💥 ' + pname(st, s) + ' a tout fait exploser !', 2.4); return; }
    }
    if (st.n >= 3 && st.idle > 1.3) { cur._want = undefined; st.turn = (st.turn + 1) % st.players.length; st.n = 0; st.idle = 0; st._bt = rnd(0.4, 0.8); fx('pop'); }
  },
  draw(c, st) {
    bgGrad(c, '#3d1d6b', '#150a2b');
    const P = st.P || 0, w = Math.sin(st.time * (20 + P * 40)) * P * 22 * (st.idle < 0.3 ? 1.6 : 1);
    c.save(); c.translate(500 + w, 520); c.rotate(w * 0.004);
    if (st.boom) { emoji(c, '💥', 0, 0, 320); c.restore(); }
    else {
      const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#2f9e5b'); g.addColorStop(0.5, '#6ee7a0'); g.addColorStop(1, '#2f9e5b');
      c.fillStyle = g; rr(c, -90, -150, 180, 330, 50); c.fill(); c.fillRect(-40, -230, 80, 100);
      c.fillStyle = '#e5484d'; rr(c, -48, -262, 96, 40, 10); c.fill();
      c.fillStyle = '#fff'; rr(c, -90, -40, 180, 80, 4); c.fill(); c.fillStyle = '#e5484d'; c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SODA', 0, 2);
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < Math.floor(P * 30); i++) { const bx = Math.sin(i * 12.9 + st.time * 3) * 70, by = 160 - ((i * 37 + st.time * 120) % 300); c.beginPath(); c.arc(bx, by, 6, 0, TAU); c.fill(); }
      c.restore();
    }
    if (st.players && st.phase === 'play') {
      const cur = st.players[st.turn];
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.n < 3 ? ' : secoue encore ' + (3 - st.n) + ' fois' : ' : encore ? ou attends'), -420, 36, SEATS[cur.seat].c, { single: true });
    }
    if (st.players) for (const p of st.players) seatToken(c, st, p, 0.12, 60, st.phase === 'play' && p.seat === st.turn ? '🫨' : null);
  },
});

'use strict';
const LAB_LEVELS = [{"n": "Premiers pas", "g": ["####################", "#S.................#", "#..................#", "#################..#", "#..O...........O...#", "#..................#", "#..#################", "#..................#", "#.....O.......O....#", "#################..#", "#..................#", "#..O.....C.........#", "#..#################", "#..................#", "#.........O........#", "#################..#", "#..................#", "#....O......O......#", "#.................F#", "####################"]}, {"n": "Zigzag", "g": ["####################", "#S.....#...........#", "#......#..O....O...#", "#..O...#.....O.....#", "#......#..#######..#", "#......#..#.....#..#", "#..O......#..F..#.O#", "#.........#.....#..#", "######....###.###..#", "#....#.........O...#", "#..O.#..O..........#", "#....#.....#########", "#..........#.......#", "#...O..C...#..O....#", "#######....#.......#", "#..........#....O..#", "#..O.....O.....#...#", "#..........O...#...#", "#....O.........#...#", "####################"]}, {"n": "Spirale", "g": ["####################", "#S.................#", "#..................#", "#..##############..#", "#..#............#..#", "#..#..........O.#..#", "#..#..########..#..#", "#..#..#......#..#..#", "#..#..#..F...#..#..#", "#..#..#......#..#..#", "#..#..####...#..#O.#", "#..#.........#..#..#", "#..#O....C...#..#..#", "#..###########..#..#", "#...............#..#", "#.....O.........#..#", "#################..#", "#........O.........#", "#..O...........O...#", "####################"]}, {"n": "Champ de trous", "g": ["####################", "#S.......O.........#", "#...O......O...O...#", "#.O....O.......O...#", "#.....O...O.O......#", "#..O.........O..O..#", "#.......O..........#", "#...O.....O....O...#", "#.O....O.....O.....#", "#.........C........#", "#....O.......O..O..#", "#..O.....O.........#", "#.......O....O...O.#", "#...O.......O......#", "#.O.....O.......O..#", "#.....O....O.......#", "#..O........O....O.#", "#......O.......O...#", "#..O.......O.....F.#", "####################"]}, {"n": "Couloirs", "g": ["####################", "#S.#...#...........#", "#..#.#.#.#########.#", "#..#.#.#.#.......#.#", "#..#.#.#.#.#####.#.#", "#....#...#.#...#.#.#", "######.###.#.#.#.#.#", "#......#...#.#.#.#.#", "#.######.###.#.#.#.#", "#.#......#...#...#.#", "#.#.######.#######.#", "#.#......C.#.......#", "#.########.#.#######", "#..........#.......#", "#########.########.#", "#.......#..........#", "#.#####.##########.#", "#.#...#.#.......O..#", "#...#...#.F........#", "####################"]}, {"n": "Grand final", "g": ["####################", "#S...O.....#.......#", "#..........#..O....#", "#####..O...#....O..#", "#.......####...#...#", "#..O...........#.O.#", "#......O...#...#...#", "#.##########...#...#", "#.#.......O#.O.#...#", "#.#..O.....#...#...#", "#.#...C....#...#.O.#", "#.#.....O..#.....#.#", "#.###..#####...O.#.#", "#......#.....#####.#", "#..O...#...O.......#", "#......#.O.....O...#", "#..#####.....#######", "#....O.....O.......#", "#.O.....O.......O.F#", "####################"]}];

'use strict';
/* ===== Jeux de billes ===== */
const MB_COL = ['#ff5d73', '#4fa8ff', '#3fd68a', '#ffc53d'];
function drawMarble(c, x, y, r, col, alpha) {
  c.save(); c.globalAlpha = alpha === undefined ? 1 : alpha;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + r * 0.25, y + r * 0.35, r, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, shade(col));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y, r * 0.62, -2.6, -1.2); c.stroke();
  c.restore();
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.round(v * 0.45)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

/* ---------- MIXEUR DE BILLES ---------- */
const q0 = (v) => 120 - v * 13;
const MX_DEC = 420, MX_R = 26, MX_PUSH = 150; // zone où l'on peut tenir sa bille
const MX_MODES = [
  { k: 'cible', n: 'Plateau Cible', d: 'Chacun a 5 billes. Vise les zones à points (5, 3, 1) autour du trou, sans tomber dedans. Tu peux dégommer les billes des autres !' },
  { k: 'espace', n: 'Plateau Galaxie', d: 'Billes illimitées pendant 40 s ! Une bille qui s’arrête sur une planète marque ses points. Gare aux trous noirs.' },
  { k: 'monstre', n: 'Plateau Monstre', d: 'Billes illimitées pendant 40 s ! Nourris le monstre : chaque bille avalée quand il ouvre la bouche rapporte 1 point.' },
];
defGame({
  id: 'mixeur', name: 'Mixeur de billes', icon: '🔮', cat: 'billes', min: 1, max: 4, target: 2, input: 'flick',
  grad: ['#7b5cff', '#ff6b9a'],
  tag: 'Pichenette sur 3 plateaux',
  how: 'Chacun lance ses billes depuis son coin : pose le doigt sur ta bille, pousse-la et lâche-la d’un geste vif vers la table. Plus le geste est rapide, plus la bille va loin. 3 plateaux qui changent à chaque manche : Cible, Galaxie et Monstre.',
  // plein écran en portrait : la table occupe tout l'écran, chaque bille part juste au-dessus de la pastille de son joueur
  noCorners: true, // pas de pastilles : on pousse directement sa bille
  init(st) { st.target = st.players.length === 1 ? 3 : 2; const H = stretchH(24, 2.2); if (H > 1000) st.H = H; },
  // le joueur qui touche : celui dont la bille de départ est la plus proche du doigt
  flickSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const [lx, ly] = this.launchPt(p.seat, st), d = dist(x, y, lx, ly); if (d < bd) { bd = d; best = p.seat; } } return bd < 420 ? best : -1; },
  // position de la bille tenue au doigt (limitée à sa zone de départ)
  held(st, s, x, y) { const [lx, ly] = this.launchPt(s, st), d = dist(x, y, lx, ly), k = d > MX_PUSH ? MX_PUSH / d : 1; return [clamp(lx + (x - lx) * k, MX_R, 1000 - MX_R), clamp(ly + (y - ly) * k, MX_R, (st.H || 1000) - MX_R)]; },
  cy(st) { return (st.H || 1000) / 2; },
  round(st) {
    const m = MX_MODES[st.round % 3]; st.mode = m.k; st.mname = m.n; st.mdesc = m.d;
    st.ms = []; st.t = 40; st.fx = []; st.mo = { a: 0, open: 0, ot: 0 };
    st.players.forEach((p) => { p.left = m.k === 'cible' ? 5 : 999; p.cd = 0; p.pts = 0; p._bt = rnd(0.8, 1.6); });
    if (m.k === 'espace') {
      st.pads = []; const vals = [5, 3, 3, 2, 2, 1, 1];
      const H = st.H || 1000;
      for (const v of vals) { let x, y, ok; let tries = 0; do { x = rnd(220, 780); y = H > 1000 ? rnd(520, H - 520) : rnd(220, 780); ok = st.pads.every((q) => dist(x, y, q.x, q.y) > q.r + 110) && dist(x, y, 500, H / 2) > 40 && st.players.every((pl) => { const [lx, ly] = this.launchPt(pl.seat, st); return dist(x, y, lx, ly) > q0(v) + 120; }); tries++; } while (!ok && tries < 200); st.pads.push({ x, y, r: q0(v), v }); }
      st.bh = [{ x: rnd(330, 670), y: H / 2 + rnd(-170, 170), r: 34 }];
    }
  },
  launchPt(seat, st) {
    st = st || E.st; const H = st && st.H;
    if (!H) return anchor(seat, 0.115);
    const right = seat === 1 || seat === 3, bottom = seat === 0 || seat === 3, m = 230; // dans le coin du joueur
    return [right ? 845 : 155, bottom ? H - m : m];
  },
  launch(st, s, vx, vy, px, py) {
    const p = st.players[s]; if (p.left <= 0 || p.cd > 0) return;
    let [lx, ly] = this.launchPt(s, st); const ix = 500 - lx, iy = this.cy(st) - ly;
    if (isFinite(px) && isFinite(py)) [lx, ly] = this.held(st, s, px, py);
    if (vx * ix + vy * iy <= 0) return;
    st.ms.push({ x: lx, y: ly, vx, vy, o: s, age: 0, rest: 0 }); p.left--; p.cd = st.mode === 'cible' ? 0.6 : 0.45; fx('hit');
  },
  zone(x, y, st) { const d = dist(x, y, 500, this.cy(st || E.st)); return d < 58 ? -1 : d < 135 ? 5 : d < 225 ? 3 : d < 330 ? 1 : 0; },
  botAim(st, p) {
    const [lx, ly] = this.launchPt(p.seat, st), cy = this.cy(st);
    let tx, ty;
    if (st.mode === 'cible') { const foe = p.bot === 3 && st.ms.find((m) => m.o !== p.seat && this.zone(m.x, m.y, st) >= 3); if (foe) { tx = foe.x; ty = foe.y; } else { const a = rnd(0, TAU), r = rnd(70, 120); tx = 500 + Math.cos(a) * r; ty = cy + Math.sin(a) * r; } }
    else if (st.mode === 'espace') { const pd = pick(st.pads.filter((q) => q.v >= 2)); tx = pd.x; ty = pd.y; }
    else { const k = (dist(lx, ly, 500, cy) - 160) / 700; const a = st.mo.a + 0.9 * k; tx = 500 + Math.cos(a) * 160; ty = cy + Math.sin(a) * 160; }
    const err = [0, 0.16, 0.09, 0.04][p.bot], d = dist(lx, ly, tx, ty) * (1 + rnd(-err, err)), ang = Math.atan2(ty - ly, tx - lx) + rnd(-err, err) * 0.6;
    const v = Math.sqrt(2 * MX_DEC * d) * (st.mode === 'monstre' ? 1.15 : 1);
    return [Math.cos(ang) * v, Math.sin(ang) * v];
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (st.mode !== 'cible') st.t -= dt;
    for (const p of st.players) {
      p.cd = Math.max(0, p.cd - dt);
      if (p.bot && p.left > 0 && p.cd <= 0) { p._bt -= dt; if (p._bt <= 0) { const [vx, vy] = this.botAim(st, p); this.launch(st, p.seat, vx, vy); p._bt = st.mode === 'cible' ? rnd(1.2, 2.4) : rnd(0.7, 1.4); } }
    }
    for (const f of flicks) this.launch(st, f.seat, f.vx, f.vy, f.px, f.py);
    // monstre
    const mo = st.mo; mo.a += dt * 0.9; mo.ot += dt; if (mo.ot > (mo.open ? 1.6 : 1.1)) { mo.open = 1 - mo.open; mo.ot = 0; }
    const cy = this.cy(st), H = st.H || 1000, mx = 500 + Math.cos(mo.a) * 160, my = cy + Math.sin(mo.a) * 160;
    for (let sub = 0; sub < 2; sub++) {
      const h = dt / 2;
      for (const m of st.ms) {
        if (m.dead) continue;
        const v = Math.hypot(m.vx, m.vy);
        if (v > 0) { const nv = Math.max(0, v - MX_DEC * h); m.vx *= nv / v; m.vy *= nv / v; }
        m.x += m.vx * h; m.y += m.vy * h;
        if (m.x < MX_R) { m.x = MX_R; m.vx = Math.abs(m.vx) * 0.75; } if (m.x > 1000 - MX_R) { m.x = 1000 - MX_R; m.vx = -Math.abs(m.vx) * 0.75; }
        if (m.y < MX_R) { m.y = MX_R; m.vy = Math.abs(m.vy) * 0.75; } if (m.y > H - MX_R) { m.y = H - MX_R; m.vy = -Math.abs(m.vy) * 0.75; }
        if (st.mode === 'cible' && dist(m.x, m.y, 500, cy) < 40) { m.dead = 1; st.fx.push({ x: 500, y: cy, e: '🕳️', t: 0.6 }); fx('fall'); }
        if (st.mode === 'espace') for (const b of st.bh) if (dist(m.x, m.y, b.x, b.y) < b.r) { m.dead = 1; st.fx.push({ x: b.x, y: b.y, e: '🌀', t: 0.6 }); fx('fall'); }
        if (st.mode === 'monstre') {
          const d = dist(m.x, m.y, mx, my);
          if (d < 70 + MX_R) {
            if (mo.open && d < 70) { m.dead = 1; st.players[m.o].pts++; st.fx.push({ x: mx, y: my - 80, e: '+1', t: 0.7, c: MB_COL[m.o] }); fx('chomp'); }
            else if (!mo.open) { const nx = (m.x - mx) / d, ny = (m.y - my) / d, dot = m.vx * nx + m.vy * ny; if (dot < 0) { m.vx -= 2 * dot * nx; m.vy -= 2 * dot * ny; } m.x = mx + nx * (70 + MX_R); m.y = my + ny * (70 + MX_R); fx('bounce'); }
          }
        }
      }
      const A = st.ms.filter((m) => !m.dead);
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
        const a = A[i], b = A[j], d = dist(a.x, a.y, b.x, b.y);
        if (d < 2 * MX_R && d > 0) {
          const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, ov = (2 * MX_R - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv > 0) { a.vx -= rv * nx * 0.95; a.vy -= rv * ny * 0.95; b.vx += rv * nx * 0.95; b.vy += rv * ny * 0.95; if (rv > 80) fx('marble'); }
        }
      }
    }
    for (const m of st.ms) {
      if (m.dead) continue;
      m.age += dt;
      if (Math.hypot(m.vx, m.vy) < 4) {
        m.vx = m.vy = 0; m.rest += dt;
        if (st.mode === 'espace' && m.rest > 0.25) { const pd = st.pads.find((q) => dist(m.x, m.y, q.x, q.y) < q.r); if (pd) { st.players[m.o].pts += pd.v; st.fx.push({ x: m.x, y: m.y - 50, e: '+' + pd.v, t: 0.8, c: MB_COL[m.o] }); fx('pop'); m.dead = 1; } else if (m.rest > 1.5) m.dead = 1; }
        if (st.mode === 'monstre' && m.rest > 1.2) m.dead = 1;
      } else m.rest = 0;
    }
    st.ms = st.ms.filter((m) => !m.dead);
    st.fx.forEach((f) => (f.t -= dt)); st.fx = st.fx.filter((f) => f.t > 0);
    if (st.mode === 'cible') { for (const p of st.players) p.pts = st.ms.filter((m) => m.o === p.seat).reduce((s, m) => s + Math.max(0, this.zone(m.x, m.y, st)), 0); }
    const done = st.mode === 'cible' ? st.players.every((p) => p.left <= 0) && st.ms.every((m) => m.vx === 0 && m.vy === 0) : st.t <= 0;
    if (done) {
      const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat);
      win(st, ws, st.players.length === 1 ? st.mname + ' : ' + best + ' points' : ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité à ' + best + ' !', 2.6);
    }
  },
  draw(c, st) {
    const cy = this.cy(st), H = st.H || 1000;
    if (st.mode === 'cible') {
      bgGrad(c, '#f3e6d0', '#d8bf95');
      [[330, '#c9a36b'], [225, '#e6c58f'], [135, '#d98c5f'], [58, '#2b1b10']].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(500, cy, r, 0, TAU); c.fill(); });
      c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(80,40,10,.5)';
      for (const [r, v] of [[96, 5], [180, 3], [278, 1]]) for (const a of [-Math.PI / 2, Math.PI / 2, 0, Math.PI]) c.fillText(v, 500 + Math.cos(a) * r, cy + Math.sin(a) * r);
    } else if (st.mode === 'espace') {
      bgGrad(c, '#1b1446', '#05030f');
      for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(i * 7 + st.time * 2)) + ')'; c.fillRect((i * 173) % 1000, (i * 97) % H, 3, 3); }
      if (st.pads) for (const q of st.pads) { const g = c.createRadialGradient(q.x - q.r * 0.3, q.y - q.r * 0.3, 4, q.x, q.y, q.r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, ['#7bdff2', '#b2f7ef', '#f7d6e0', '#f2b5d4', '#ffd166'][q.v - 1]); g.addColorStop(1, '#3a2b7a'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.font = `900 ${q.r * 0.7}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b1446'; c.fillText(q.v, q.x, q.y); }
      if (st.bh) for (const b of st.bh) { c.fillStyle = '#000'; c.shadowColor = '#b06bff'; c.shadowBlur = 30; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.shadowBlur = 0; }
    } else {
      bgGrad(c, '#b9f0a0', '#5fa84a');
      c.fillStyle = 'rgba(255,60,60,.2)'; for (let i = 0; i < 1000; i += 100) for (let j = 0; j < H; j += 100) if ((i + j) % 200 === 0) c.fillRect(i, j, 100, 100);
      const mo = st.mo || { a: 0, open: 0 }, mx = 500 + Math.cos(mo.a) * 160, my = cy + Math.sin(mo.a) * 160;
      c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 6; c.beginPath(); c.arc(500, cy, 160, 0, TAU); c.stroke();
      c.fillStyle = '#7b5cff'; c.beginPath(); c.arc(mx, my, 70, 0, TAU); c.fill();
      if (mo.open) { c.fillStyle = '#3a0f2a'; c.beginPath(); c.ellipse(mx, my + 10, 46, 36, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(mx + k * 16 - 6, my - 22); c.lineTo(mx + k * 16 + 6, my - 22); c.lineTo(mx + k * 16, my - 8); c.fill(); } }
      else { c.strokeStyle = '#3a0f2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(mx - 34, my + 18); c.quadraticCurveTo(mx, my + 34, mx + 34, my + 18); c.stroke(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(mx - 24, my - 38, 16, 0, TAU); c.arc(mx + 24, my - 38, 16, 0, TAU); c.fill();
      c.fillStyle = '#000'; c.beginPath(); c.arc(mx - 24, my - 36, 7, 0, TAU); c.arc(mx + 24, my - 36, 7, 0, TAU); c.fill();
      if (mo.open) say(c, 'Miam ?', 0, 34, 'rgba(60,20,60,.7)', { noStroke: true, single: true });
    }
    if (!st.ms) return;
    for (const p of st.players) {
      const [lx, ly] = this.launchPt(p.seat, st);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(lx, ly, 48, 0, TAU); c.fill(); c.strokeStyle = MB_COL[p.seat]; c.lineWidth = 6; c.stroke();
      if (p.left > 0 && p.cd <= 0) {
        const d = E.drag && E.drag[p.seat];
        if (d && (E.mode === 'local' || p.seat === E.mySeat)) { const [hx, hy] = this.held(st, p.seat, ...toBoard(d.x, d.y)); c.strokeStyle = MB_COL[p.seat]; c.lineWidth = 4; c.setLineDash([8, 8]); c.beginPath(); c.arc(lx, ly, MX_PUSH, 0, TAU); c.stroke(); c.setLineDash([]); drawMarble(c, hx, hy, MX_R * 1.12, MB_COL[p.seat]); }
        else { drawMarble(c, lx, ly, MX_R, MB_COL[p.seat]); }
      }
      const [tx, ty] = st.H ? [lx + (lx < 500 ? 1 : -1) * 60, ly + (ly > cy ? 100 : -100)] : anchor(p.seat, 0.19); // vers le bord, hors du chemin de la bille
      c.save(); c.translate(tx, ty); c.rotate(viewRot(p.seat)); c.font = `900 32px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.5)'; c.fillStyle = '#fff';
      const t = (p.bot ? '🤖' : p.emo) + ' ' + p.pts + ' pts' + (st.mode === 'cible' ? ' · ' + '●'.repeat(Math.max(0, p.left)) : ''); c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore();
    }
    for (const m of st.ms) drawMarble(c, m.x, m.y, MX_R, MB_COL[m.o]);
    for (const f of st.fx) { c.globalAlpha = Math.min(1, f.t * 2); if (f.c) { c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.fillStyle = f.c; c.strokeStyle = '#000a'; c.lineWidth = 6; c.strokeText(f.e, f.x, f.y - (0.8 - f.t) * 60); c.fillText(f.e, f.x, f.y - (0.8 - f.t) * 60); } else emoji(c, f.e, f.x, f.y, 70); c.globalAlpha = 1; }
    if (st.phase === 'count') { say(c, st.mname, 140, 48, '#ffd84a'); }
    if (st.phase === 'play' && st.mode !== 'cible') say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)), -(H / 2 - 60), 36, '#fff', { single: true });
  },
});

/* ---------- LABYRINTHE ---------- */
const LB_C = 50, LB_R = 15;
function labCell(L, x, y) { const c = Math.floor(x / LB_C), r = Math.floor(y / LB_C); if (r < 0 || c < 0 || r > 19 || c > 19) return '#'; return L.g[r][c]; }
function labPath(L, sx, sy) {
  const sc = Math.floor(sx / LB_C), sr = Math.floor(sy / LB_C), prev = {}, q = [[sr, sc]]; prev[sr * 20 + sc] = -1; let end = null;
  while (q.length) { const [r, c] = q.shift(); if (L.g[r][c] === 'F') { end = r * 20 + c; break; } for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc, k = nr * 20 + nc; if (nr < 0 || nc < 0 || nr > 19 || nc > 19 || prev[k] !== undefined || '#O'.includes(L.g[nr][nc])) continue; prev[k] = r * 20 + c; q.push([nr, nc]); } }
  const path = []; while (end !== null && end !== -1) { path.unshift(end); end = prev[end]; } return path;
}
defGame({
  id: 'labyrinthe', vcenter: true, name: 'Labyrinthe', icon: '🌀', cat: 'billes', min: 1, max: 1, onlineMax: 4, humans: [1, 1], target: 6, input: 'stick', tilt: true, fixedView: true,
  grad: ['#c89b63', '#6b4423'],
  tag: '6 plateaux en bois',
  onlineOnly: 'Ici en solo. Pour faire la course à plusieurs, chacun sur son appareil : menu En ligne.',
  how: 'Penche ton téléphone ou ta tablette : le gyroscope fait rouler la bille (touche l’écran pour remettre l’horizon à zéro ; sinon, choisis le stick) pour faire rouler la bille jusqu’au drapeau 🏁 sans tomber dans les trous. Les fanions 🚩 sont des points de reprise. 6 plateaux de plus en plus durs !',
  init(st) { st.target = st.players.length === 1 ? LAB_LEVELS.length : 3; },
  round(st) {
    const L = LAB_LEVELS[st.round % LAB_LEVELS.length]; st.lv = st.round % LAB_LEVELS.length; st.lname = L.n; st.t = 0;
    let sx = 75, sy = 75; L.g.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'S') { sx = c * LB_C + 25; sy = r * LB_C + 25; } }));
    st.players.forEach((p) => { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.cx = sx; p.cy = sy; p.fall = 0; p.falls = 0; p.done = 0; p._pt = 0; p._path = null; });
  },
  update(st, dt, pr, held, taps, sticks) {
    const L = LAB_LEVELS[st.lv]; st.t += dt;
    for (const p of st.players) {
      if (p.done) continue;
      if (p.fall > 0) { p.fall -= dt; if (p.fall <= 0) { p.x = p.cx; p.y = p.cy; p.vx = p.vy = 0; } continue; }
      let ax, ay;
      if (p.bot) {
        p._pt -= dt; if (p._pt <= 0 || !p._path) { p._path = labPath(L, p.x, p.y); p._pt = 0.4; }
        const nx = p._path[Math.min(1, p._path.length - 1)];
        if (nx === undefined) { ax = ay = 0; } else { const tx = (nx % 20) * LB_C + 25, ty = Math.floor(nx / 20) * LB_C + 25, d = dist(tx, ty, p.x, p.y) || 1, sp = [0, 0.45, 0.6, 0.8][p.bot]; ax = ((tx - p.x) / d) * sp - p.vx * 0.004; ay = ((ty - p.y) / d) * sp - p.vy * 0.004; }
      } else { const s = sticks[p.seat]; ax = s.x; ay = s.y; }
      p.vx += ax * 1100 * dt; p.vy += ay * 1100 * dt;
      const f = Math.exp(-1.4 * dt); p.vx *= f; p.vy *= f;
      const sp = Math.hypot(p.vx, p.vy); if (sp > 650) { p.vx *= 650 / sp; p.vy *= 650 / sp; }
      for (let k = 0; k < 3; k++) {
        p.x += p.vx * dt / 3; p.y += p.vy * dt / 3;
        const c0 = Math.floor(p.x / LB_C), r0 = Math.floor(p.y / LB_C);
        for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) {
          if (r < 0 || c < 0 || r > 19 || c > 19 || L.g[r][c] !== '#') continue;
          const qx = clamp(p.x, c * LB_C, c * LB_C + LB_C), qy = clamp(p.y, r * LB_C, r * LB_C + LB_C), d = dist(p.x, p.y, qx, qy);
          if (d < LB_R && d > 0) {
            const nx = (p.x - qx) / d, ny = (p.y - qy) / d; p.x = qx + nx * LB_R; p.y = qy + ny * LB_R;
            const dot = p.vx * nx + p.vy * ny; if (dot < 0) { p.vx -= 1.45 * dot * nx; p.vy -= 1.45 * dot * ny; if (dot < -160) fx('knock'); }
          }
        }
      }
      const ch = labCell(L, p.x, p.y), hx = Math.floor(p.x / LB_C) * LB_C + 25, hy = Math.floor(p.y / LB_C) * LB_C + 25;
      if (ch === 'O' && dist(p.x, p.y, hx, hy) < 18) { p.fall = 0.8; p.falls++; p.hx = hx; p.hy = hy; fx('fall'); }
      else if (ch === 'C' && (p.cx !== hx || p.cy !== hy)) { p.cx = hx; p.cy = hy; fx('pop'); }
      else if (ch === 'F' && dist(p.x, p.y, hx, hy) < 26) {
        p.done = 1; fx('goal');
        const tm = st.t.toFixed(1);
        if (st.players.length === 1) {
          let rec = ''; try { DB.lab = DB.lab || {}; const b = DB.lab[st.lv]; if (!b || st.t < b) { DB.lab[st.lv] = +tm; saveDB(); rec = b ? ' · record !' : ''; } else rec = ' · record ' + b + ' s'; } catch (e) {}
          win(st, [p.seat], st.lname + ' : ' + tm + ' s' + rec, 2.6);
        } else win(st, [p.seat], pname(st, p.seat) + ' arrive en ' + tm + ' s !', 2.6);
        return;
      }
    }
    // les billes se cognent : on peut pousser celle de l'adversaire
    const act = st.players.filter((p) => !p.done && !(p.fall > 0));
    for (let a = 0; a < act.length; a++) for (let b = a + 1; b < act.length; b++) {
      const P = act[a], Q = act[b], dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy), m = LB_R * 2;
      if (d >= m || d === 0) continue;
      const nx = dx / d, ny = dy / d, ov = (m - d) / 2;
      P.x -= nx * ov; P.y -= ny * ov; Q.x += nx * ov; Q.y += ny * ov;
      const rv = (Q.vx - P.vx) * nx + (Q.vy - P.vy) * ny;
      if (rv < 0) { const j2 = -(1 + 0.85) * rv / 2; P.vx -= j2 * nx; P.vy -= j2 * ny; Q.vx += j2 * nx; Q.vy += j2 * ny; if (rv < -120) fx('marble'); }
    }
  },
  draw(c, st) {
    const L = LAB_LEVELS[st.lv || 0];
    const g = c.createLinearGradient(0, 0, 1000, 1000); g.addColorStop(0, '#e2b47a'); g.addColorStop(1, '#c48d52'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.strokeStyle = 'rgba(120,70,30,.12)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(0, i * 26 + Math.sin(i) * 8); c.bezierCurveTo(300, i * 26 + 14, 700, i * 26 - 10, 1000, i * 26 + 6); c.stroke(); }
    for (let r = 0; r < 20; r++) for (let k = 0; k < 20; k++) {
      const ch = L.g[r][k], x = k * LB_C, y = r * LB_C;
      if (ch === 'O') { c.fillStyle = '#4a2c12'; c.beginPath(); c.arc(x + 25, y + 25, 23, 0, TAU); c.fill(); c.fillStyle = '#0d0703'; c.beginPath(); c.arc(x + 25, y + 26, 19, 0, TAU); c.fill(); }
      else if (ch === 'F') { c.fillStyle = '#3fd68a'; c.beginPath(); c.arc(x + 25, y + 25, 24, 0, TAU); c.fill(); emoji(c, '🏁', x + 25, y + 25, 38); }
      else if (ch === 'C') emoji(c, '🚩', x + 25, y + 25, 30);
      else if (ch === 'S') { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.arc(x + 25, y + 25, 20, 0, TAU); c.stroke(); }
    }
    for (let r = 0; r < 20; r++) for (let k = 0; k < 20; k++) if (L.g[r][k] === '#') { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(k * LB_C + 6, r * LB_C + 8, LB_C, LB_C); }
    for (let r = 0; r < 20; r++) for (let k = 0; k < 20; k++) if (L.g[r][k] === '#') {
      const x = k * LB_C, y = r * LB_C; c.fillStyle = '#7a4a22'; c.fillRect(x, y, LB_C, LB_C);
      c.fillStyle = '#9a6332'; c.fillRect(x, y, LB_C, 6); c.fillRect(x, y, 6, LB_C);
    }
    const me = E.mode === 'local' ? 0 : E.mySeat;
    for (const p of st.players.slice().sort((a, b) => (a.seat === me) - (b.seat === me))) {
      if (p.x === undefined || p.done) continue;
      const a = p.seat === me ? 1 : 0.55;
      if (p.fall > 0) { const k = p.fall / 0.8; drawMarble(c, p.hx, p.hy, LB_R * k, MB_COL[p.seat], a * k); }
      else drawMarble(c, p.x, p.y, LB_R, MB_COL[p.seat], a);
    }
    if (st.phase === 'count') say(c, (st.lv + 1) + '. ' + st.lname, 150, 56, '#fff', { box: 'rgba(60,30,10,.7)' });
    if (st.phase === 'play') { const p = st.players.find((q) => q.seat === me) || st.players[0]; say(c, '⏱ ' + (st.t || 0).toFixed(1) + ' s   ·   chutes : ' + (p.falls || 0), -478, 26, '#fff', { single: true }); }
  },
});

'use strict';
/* ===== Sports de raquette : ping-pong, tennis, volley (vue de dessus, balle en 3D) ===== */
const TEAM = (s) => (s === 0 || s === 3 ? 0 : 1); // 0 = en bas, 1 = en haut
const RK = {
  pingpong: { court: [240, 120, 760, 880], courtD: [240, 120, 760, 880], netH: 34, g: 1900, br: 13, rr: 62, reach: 150, spd: [620, 1350], depth: [70, 380], bounce: 0.82, target: 11, lead: 2 },
  tennis: { court: [200, 70, 800, 930], courtD: [140, 70, 860, 930], netH: 40, g: 560, br: 15, rr: 70, reach: 200, spd: [420, 940], rallyMax: 1.2, smashK: 1.35, depth: [130, 430], bounce: 0.7, target: 3, lead: 1 },
  volley: { court: [110, 80, 890, 920], courtD: [110, 80, 890, 920], netH: 150, g: 950, br: 26, rr: 78, reach: 230, spd: [480, 980], depth: [120, 400], bounce: 0.4, target: 15, lead: 2 },
};
function rkPredict(st, team, C, kind) { // où intercepter la balle
  const b = Object.assign({}, st.ball); let bc = st.bc, bs = st.bs;
  for (let i = 0; i < 150; i++) {
    const dt = 1 / 60; b.vx += (b.s || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= C.g * (b.gf || 1) * dt;
    if (b.z <= 0 && b.vz < 0) { b.z = 0; b.vz = -b.vz * C.bounce; if (b.ef === 'top') { b.vy *= 1.12; b.vz *= 0.8; } else if (b.ef === 'back') { b.vy *= 0.62; b.vz *= 0.7; } bc++; bs = b.y > 500 ? 0 : 1; if (kind === 'volley') return null; }
    const mySide = team === 0 ? b.y > 520 : b.y < 480;
    const ok = kind === 'pingpong' ? bc >= 1 && bs === team && b.z < 110 && b.vz < 120 : kind === 'tennis' ? mySide && b.z < 170 && (bc >= 1 || Math.abs(b.y - 500) > 150) : mySide && b.z < 170 && b.vz < 0;
    if (mySide && ok) return [b.x, b.y, i / 60];
  }
  return null;
}
const RK_OFF = 110; // décalage raquette / doigt
const RK_FX = { top: ['Lifté', '#ff8a3d'], back: ['Coupé', '#5fd4ff'], side: ['Effet !', '#c58bff'], smash: ['SMASH !', '#fff36b'] };
function makeRacket(cfg) {
  const C = RK[cfg.kind], kind = cfg.kind;
  defGame(Object.assign({
    cat: 'sports', min: 2, max: 4, target: 999, input: 'touch', music: 'sport', stretch: true,
    seatRot(s) { return TEAM(s) === 0 ? 0 : Math.PI; },
    // la raquette se place un peu devant le doigt (vers le filet) pour rester visible
    ctrlPos(st, s) { const p = st.players[s]; return [p.rx, p.ry - (TEAM(s) === 0 ? -RK_OFF : RK_OFF)]; },
    touchSeat(st, x, y) {
      const team = y > 500 ? 0 : 1, cands = st.players.filter((p) => !p.bot && TEAM(p.seat) === team);
      if (!cands.length) return -1; if (cands.length === 1) return cands[0].seat;
      return cands.sort((a, b) => Math.abs(a.rx - x) - Math.abs(b.rx - x))[0].seat;
    },
    init(st) { st.pts = [0, 0]; st.games = [0, 0]; st.srv = 0; st.duo = st.players.length > 2; },
    round(st) {
      for (const p of st.players) {
        const t = TEAM(p.seat), n = st.players.filter((q) => TEAM(q.seat) === t).length, left = p.seat === 0 || p.seat === 2;
        p.rx = n > 1 ? (left ? 330 : 670) : 500; p.ry = t === 0 ? 940 : 60; p.vx = 0; p.vy = 0; p.cd = 0; p._sw = 0;
      }
      this.serve(st);
    },
    serve(st) {
      const team = st.srv, ps = st.players.filter((p) => TEAM(p.seat) === team);
      const sv = ps[(st.pts[0] + st.pts[1]) % ps.length];
      st.server = sv.seat; st.state = 'serve'; st.st = 0; st.bc = 0; st.bs = team; st.last = sv.seat; st.touch = 0; st.rally = 1; st.lastTeam = team; st.crossed = false;
      st.ball = { x: sv.rx, y: sv.ry + (team === 0 ? -40 : 40), z: 70, vx: 0, vy: 0, vz: 0, s: 0, gf: 1, ef: '' }; st.efx = null;
    },
    point(st, team, why) {
      st.pts[team]++; st.state = 'dead'; st.dt = 1.3; st.why = why; st.pteam = team; st.srv = team; fx(team === 0 ? 'cheer' : 'cheer');
      const a = st.pts[team], o = st.pts[1 - team];
      if (kind === 'tennis') {
        if (a >= 4 && a - o >= 2) { st.games[team]++; st.pts = [0, 0]; st.why = 'Jeu !'; if (st.games[team] >= C.target) return this.finish(st, team); }
      } else if (a >= C.target && a - o >= C.lead) return this.finish(st, team);
      st.players.forEach((p) => (p.score = kind === 'tennis' ? st.games[TEAM(p.seat)] : st.pts[TEAM(p.seat)]));
    },
    finish(st, team) {
      st.players.forEach((p) => (p.score = TEAM(p.seat) === team ? 1 : 0));
      const ws = st.players.filter((p) => TEAM(p.seat) === team);
      st.over = true; win(st, ws.map((p) => p.seat), ws.map((p) => p.emo + ' ' + p.name).join(' & ') + (ws.length > 1 ? ' gagnent !' : ' gagne !'), 2.8, false); fx('big');
    },
    scoreText(st, p) {
      if (!st.pts) return '0';
      if (kind === 'tennis') { const T = ['0', '15', '30', '40'], a = st.pts[TEAM(p.seat)], o = st.pts[1 - TEAM(p.seat)]; const pt = a >= 3 && o >= 3 ? (a === o ? '40' : a > o ? 'AV' : '40') : T[Math.min(3, a)]; return st.games[TEAM(p.seat)] + ' · ' + pt; }
      return String(st.pts[TEAM(p.seat)]);
    },
    hit(st, p, rvx, rvy, power, ef0) {
      const b = st.ball, team = TEAM(p.seat), dir = team === 0 ? -1 : 1;
      const fwd = Math.max(0, rvy * dir), back = Math.max(0, -rvy * dir);
      let P = power !== undefined ? power : clamp(0.3 + fwd / 1700, 0.15, 1.3);
      // nature du coup, d'après le geste (ou choisie par le robot)
      let ef = ef0 || '';
      if (!ef && kind !== 'volley') {
        if (fwd > 1900 && b.z > 38) ef = 'smash';
        else if (back > 260) ef = 'back';
        else if (Math.abs(rvx) > 900 && Math.abs(rvx) > fwd * 0.8) ef = 'side';
        else if (fwd > 1000) ef = 'top';
      }
      if (ef === 'back') P = Math.min(P, 0.55) * 0.9 + 0.15;
      if (kind === 'volley') {
        st.touch = st.lastTeam === team && !st.crossed ? st.touch + 1 : 1; st.crossed = false;
        if (st.touch > 3) { this.point(st, 1 - team, '4 touches !'); return; }
      }
      if (kind === 'volley' && st.touch < 3 && P < 0.5) {
        // passe : la balle monte au-dessus de son camp
        st.lastTeam = team; st.last = p.seat; const T = 1.1; b.vz = C.g * T / 2 - b.z / T; b.vx = (500 - b.x) * 0.25 + rvx * 0.1; b.vy = ((team === 0 ? 640 : 360) - b.y) / T; b.s = 0; fx('pop'); p.cd = 0.3; st.bc = 0; return;
      }
      st.rally = Math.min(C.rallyMax || 1.5, st.rally + (C.rallyMax ? 0.02 : 0.04));
      const gf = ef === 'top' ? 1.45 : ef === 'back' ? 0.72 : 1;
      let depth = lerp(C.depth[0], C.depth[1], clamp(P, 0, 1)) + Math.max(0, P - 1) * 600;
      if (ef === 'smash') depth = rnd(C.depth[1] * 0.55, C.depth[1] * 0.92);
      if (ef === 'top') depth = Math.min(depth + 30, C.depth[1] - 20);
      const yt = 500 + dir * depth;
      const xt = clamp(b.x + rvx * 0.22 + (b.x - p.rx) * 1.6, C.court[0] - 140, C.court[2] + 140);
      const spd = ef === 'smash' ? C.spd[1] * (C.smashK || 1.55) : lerp(C.spd[0], C.spd[1], clamp(P, 0, 1.2)) * (ef === 'back' ? 0.85 : 1);
      const vy = dir * spd * (ef === 'smash' ? Math.max(1, st.rally) : st.rally), T = Math.abs(yt - b.y) / Math.abs(vy);
      b.vy = vy; b.s = clamp(rvx, -1500, 1500) * (ef === 'side' ? 0.9 : 0.55); b.vx = (xt - b.x) / T - b.s * T / 2; b.vz = C.g * gf * T / 2 - b.z / T;
      b.gf = gf; b.ef = ef;
      if (ef) { st.efx = { t: 1.1, ef, x: b.x, y: b.y }; }
      if (ef === 'smash') { st.shk = 0.35; fx('shot'); fx('cheer'); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
      st.last = p.seat; st.lastTeam = team; st.bc = 0; st.bs = -1; if (kind !== 'volley') st.touch = 0; p.cd = 0.25;
      st.fl = { x: b.x, y: b.y, t: ef === 'smash' ? 0.4 : 0.25, p: P, ef }; fx(kind === 'volley' ? 'knock' : 'pp'); if (P > 0.95 || ef === 'smash') fx('swish');
    },
    update(st, dt, pr, held, taps, sticks, flicks, touch) {
      const b = st.ball;
      if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
      if (st.efx) { st.efx.t -= dt; if (st.efx.t <= 0) st.efx = null; }
      if (st.shk > 0) st.shk -= dt;
      if (st.ball) st.ball.rot = (st.ball.rot || 0) + dt * (st.ball.ef === 'back' ? -14 : st.ball.ef ? 16 : 6);
      // raquettes
      for (const p of st.players) {
        const team = TEAM(p.seat), ox = p.rx, oy = p.ry; p.cd = Math.max(0, p.cd - dt);
        let tx = p.rx, ty = p.ry, mx = 3600;
        if (p.bot) {
          p._pt = (p._pt || 0) - dt;
          if (p._pt <= 0) { p._pt = [0, 0.25, 0.15, 0.08][p.bot]; const mates = st.players.filter((q) => TEAM(q.seat) === team); const near = mates.length < 2 || mates.every((q) => q === p || Math.abs(q.rx - b.x) >= Math.abs(p.rx - b.x)); const pr2 = st.state === 'play' && near ? rkPredict(st, team, C, kind) : null; p._t = pr2 ? [pr2[0] + rnd(-1, 1) * [0, 40, 20, 8][p.bot], pr2[1] + (team === 0 ? 30 : -30)] : [mates.length > 1 ? (p.seat === 0 || p.seat === 2 ? 330 : 670) : 500, team === 0 ? 900 : 100]; }
          [tx, ty] = p._t; mx = [0, 650, 900, 1200][p.bot];
          const dd = dist(b.x, b.y, p.rx, p.ry);
          if (st.state === 'play' && dd < 110 && b.z < C.reach) { ty += team === 0 ? -60 : 60; }
        } else if (touch[p.seat].on) { tx = touch[p.seat].x; ty = touch[p.seat].y + (team === 0 ? -RK_OFF : RK_OFF); }
        const d = dist(tx, ty, p.rx, p.ry), k = d > mx * dt ? mx * dt / d : 1;
        p.rx += (tx - p.rx) * k; p.ry += (ty - p.ry) * k;
        p.rx = clamp(p.rx, -60, 1060); p.ry = team === 0 ? clamp(p.ry, kind === 'volley' ? 520 : 470, 1060) : clamp(p.ry, -60, kind === 'volley' ? 480 : 530);
        const vx = (p.rx - ox) / dt, vy = (p.ry - oy) / dt; p.vx = lerp(p.vx, vx, 0.5); p.vy = lerp(p.vy, vy, 0.5);
      }
      if (st.state === 'dead') { st.dt -= dt; if (st.dt <= 0 && !st.over && st.phase === 'play') this.serve(st); return; }
      if (st.state === 'serve') {
        const sv = st.players[st.server], team = TEAM(sv.seat), dir = team === 0 ? -1 : 1;
        st.st += dt; b.x = sv.rx; b.y = sv.ry + dir * 45; b.z = 70 + Math.abs(Math.sin(st.st * 3)) * 40;
        const fwd = sv.vy * dir;
        if ((sv.bot && st.st > rnd(0.8, 1.4)) || (!sv.bot && fwd > 350) || st.st > 5) {
          st.state = 'play';
          if (kind === 'pingpong') { const T = 0.32, yt = sv.ry + dir * 200; b.vy = (yt - b.y) / T; b.vx = rnd(-30, 30); b.vz = C.g * T / 2 - b.z / T; b.s = 0; st.bc = 0; st.serving = true; st.last = sv.seat; st.lastTeam = team; fx('pp'); }
          else this.hit(st, sv, sv.bot ? rnd(-200, 200) : sv.vx, sv.bot ? 0 : sv.vy, sv.bot ? rnd(0.55, 0.8) : clamp(0.35 + fwd / 1700, 0.3, 1.1));
        }
        return;
      }
      // vol de la balle
      const nsub = 3, h = dt / nsub;
      for (let k = 0; k < nsub; k++) {
        const py = b.y;
        b.vx += b.s * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.vz -= C.g * (b.gf || 1) * h;
        if ((py - 500) * (b.y - 500) < 0) {
          if (b.z < C.netH && b.z > -1) { b.vy = -b.vy * 0.15; b.vx *= 0.3; b.y = py; fx('knock'); st.net = true; } // filet
          else { st.crossed = true; st.touch = 0; }
        }
        if (b.z <= 0 && b.vz < 0) {
          b.z = 0; const side = b.y > 500 ? 0 : 1, [x0, y0, x1, y1] = st.duo ? C.courtD : C.court, inC = b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1;
          const ht = st.lastTeam;
          if (kind === 'volley') { if (inC) { this.point(st, 1 - side, 'Au sol !'); } else this.point(st, 1 - ht, 'Dehors !'); fx('hit'); return; }
          if (kind === 'pingpong' && st.serving) { // service : un rebond chez soi puis chez l'autre
            if (!inC) { this.point(st, 1 - ht, 'Faute de service'); return; }
            if (side === ht && st.bc === 0) { st.bc = 1; st.bs = side; b.vz = -b.vz * C.bounce; b.vy = (ht === 0 ? -1 : 1) * 820; fx('pp'); continue; }
            st.serving = false; st.bc = 0;
          }
          if (!inC) { if (st.bc === 0) this.point(st, 1 - ht, st.net ? 'Filet !' : 'Dehors !'); else this.point(st, ht, 'Point !'); fx('bounce'); return; }
          if (side === ht) { this.point(st, 1 - ht, st.net ? 'Filet !' : 'Faute !'); return; }
          if (st.bc >= 1) { this.point(st, ht, 'Double rebond !'); return; }
          st.bc = 1; st.bs = side; b.vz = -b.vz * C.bounce; b.vx += b.s * (b.ef === 'side' ? 0.45 : 0.25); fx(kind === 'pingpong' ? 'pp' : 'bounce');
          if (b.ef === 'top') { b.vy *= 1.12; b.vz *= 0.8; } else if (b.ef === 'back') { b.vy *= 0.62; b.vz *= 0.7; } else if (b.ef === 'smash') { b.vz *= 1.1; }
          if (kind === 'tennis' && Math.abs(b.vz) < 80) b.vz = 130;
        }
        if (b.x < -200 || b.x > 1200 || b.y < -250 || b.y > 1250) { this.point(st, st.bc ? st.lastTeam : 1 - st.lastTeam, st.bc ? 'Point !' : 'Dehors !'); return; }
      }
      st.net = false;
      // frappe
      for (const p of st.players) {
        if (p.cd > 0) continue;
        const team = TEAM(p.seat), towards = team === 0 ? b.vy > -50 : b.vy < 50;
        const allowed = kind === 'pingpong' ? st.bc >= 1 && st.bs === team && !st.serving : kind === 'tennis' ? st.lastTeam !== team : true;
        if (!allowed || b.z > C.reach || (!towards && kind !== 'volley')) continue;
        if (kind === 'volley' && (b.vz > 0 && b.z > 60)) continue;
        const d = Math.hypot(b.x - p.rx, (b.y - p.ry) * (E.SY || 1)); // distance telle qu'elle est affichée
        if (d < C.rr + C.br + (p.bot ? 25 : 10)) {
          if (p.bot) { const lv = p.bot, team2 = team; let pw = rnd([0, 0.35, 0.5, 0.65][lv], [0, 0.85, 0.95, 1.03][lv]); if (kind === 'volley') { const nt = st.lastTeam === team2 && !st.crossed ? st.touch + 1 : 1; pw = nt <= 2 && Math.random() < (nt === 1 ? 0.8 : 0.6) ? 0.3 : rnd(0.6, [0, 0.9, 1, 1.05][lv]); } let bef = ''; if (kind !== 'volley') { const r = Math.random(); if (b.z > 60 && lv >= 2 && r < [0, 0, 0.35, 0.6][lv]) bef = 'smash'; else if (r < [0, 0.1, 0.25, 0.4][lv]) bef = ['top', 'back', 'side'][Math.floor(Math.random() * 3)]; }
          this.hit(st, p, (bef === 'side' ? Math.sign(rnd(-1, 1)) * 950 : rnd(-600, 600)) * (lv / 3), (team2 === 0 ? -1 : 1) * 900, pw, bef); }
          else this.hit(st, p, p.vx, p.vy);
          break;
        }
      }
    },
    draw(c, st) {
      const SY = E.SY || 1, Y = (y) => y * SY;
      c.save();
      if (st.shk > 0) c.translate(rnd(-1, 1) * st.shk * 40, rnd(-1, 1) * st.shk * 40);
      cfg.drawCourt(c, st, C, Y);
      if (!st.ball) { c.restore(); return; }
      const b = st.ball, sh = Math.max(0.3, 1 - b.z / 600);
      c.fillStyle = 'rgba(0,0,0,' + (0.35 * sh) + ')'; c.beginPath(); c.ellipse(b.x + b.z * 0.25, Y(b.y) + b.z * 0.12, C.br * 1.1, C.br * 0.75, 0, 0, TAU); c.fill();
      for (const p of st.players) {
        if (p.rx === undefined) continue;
        cfg.drawRacket(c, Object.assign({}, p, { ry: Y(p.ry) }), TEAM(p.seat), C);
      }
      const by = Y(b.y) - b.z * 0.55, br = C.br * (1 + b.z / 500);
      // traînée colorée selon l'effet
      if (b.ef && st.state === 'play') {
        const col = RK_FX[b.ef][1]; c.strokeStyle = col; c.globalAlpha = 0.45; c.lineCap = 'round'; c.lineWidth = br * (b.ef === 'smash' ? 1.6 : 1.1);
        c.beginPath(); c.moveTo(b.x, by); c.lineTo(b.x - b.vx * 0.05, by - b.vy * SY * 0.05 + b.vz * 0.03); c.stroke(); c.globalAlpha = 1;
      }
      cfg.drawBall(c, b.x, by, br, b);
      if (b.ef && b.ef !== 'smash') { // rotation visible de la balle
        c.save(); c.translate(b.x, by); c.rotate(b.rot || 0); c.strokeStyle = RK_FX[b.ef][1]; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, br * 0.62, 0, 2.2); c.stroke(); c.restore();
      }
      if (st.fl) { const smash = st.fl.ef === 'smash'; c.strokeStyle = smash ? 'rgba(255,240,120,' + st.fl.t * 2.5 + ')' : 'rgba(255,255,255,' + st.fl.t * 3 + ')'; c.lineWidth = smash ? 12 : 6; c.beginPath(); c.arc(st.fl.x, Y(st.fl.y) - b.z * 0.5, (smash ? 60 : 40) + ((smash ? 0.4 : 0.25) - st.fl.t) * (smash ? 420 : 200), 0, TAU); c.stroke(); }
      if (st.efx && st.phase === 'play') {
        const [txt, col] = RK_FX[st.efx.ef], a = Math.min(1, st.efx.t * 2), big = st.efx.ef === 'smash';
        c.save(); c.globalAlpha = a; c.font = `900 ${big ? 64 : 40}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.translate(clamp(st.efx.x, 160, 840), Y(st.efx.y) - 70 - (1.1 - st.efx.t) * 60);
        if (E.V && E.V.rot) c.rotate(-E.V.rot);
        c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
      }
      c.restore();
      if (st.state === 'dead' && st.why && st.phase === 'play') say(c, st.why, 0, 50, '#ffd84a', { box: 'rgba(0,0,0,.55)' });
      if (st.state === 'serve' && st.phase === 'play') { const sv = st.players[st.server]; if (!sv.bot) say(c, 'Service : glisse le doigt vers le filet', TEAM(sv.seat) === 0 ? 320 : -320, 30, '#fff', { single: true, box: 'rgba(0,0,0,.4)' }); }
      if (st.pts) { const t = kind === 'tennis' ? st.games[0] + '-' + st.games[1] + '  (' + this.scoreText(st, st.players[0]) + ')' : st.pts[0] + ' - ' + st.pts[1]; c.save(); c.translate(36, Y(500)); c.rotate(-Math.PI / 2); c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText(t, 0, 0); c.restore(); }
    },
  }, cfg));
}

/* ---------- PING-PONG ---------- */
makeRacket({
  id: 'pingpong', kind: 'pingpong', name: 'Ping-pong', icon: '🏓', grad: ['#2e86de', '#0b3d75'],
  tag: 'Raquette au doigt, effets et smashs',
  how: 'Ta raquette suit ton doigt, juste devant lui. Glisse vers le filet au moment de frapper : geste rapide = balle liftée qui plonge ; très rapide sur une balle haute = SMASH. Recule la raquette en frappant pour un coupé qui freine au rebond, glisse de côté pour un effet latéral. À 2 contre 2, chacun son côté de table. 11 points, 2 d’écart.',
  drawCourt(c, st, C, Y) {
    const H = Y(1000);
    c.fillStyle = '#1d2333'; c.fillRect(-60, -60, 1120, H + 120);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < H; i += 60) c.fillRect(-60, i, 1120, 30);
    const [x0, a0, x1, a1] = C.court, y0 = Y(a0), y1 = Y(a1), ym = Y(500);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 + 14, y0 + 18, x1 - x0, y1 - y0);
    c.fillStyle = '#1a6fb5'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.lineWidth = 3; c.beginPath(); c.moveTo(500, y0); c.lineTo(500, y1); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 - 30, ym + 3, x1 - x0 + 60, 10);
    c.fillStyle = '#eee'; c.fillRect(x0 - 30, ym - 8, x1 - x0 + 60, 12); c.fillStyle = '#333'; c.fillRect(x0 - 40, ym - 14, 14, 24); c.fillRect(x1 + 26, ym - 14, 14, 24);
  },
  drawRacket(c, p, team) {
    const a = team === 0 ? Math.PI / 2 : -Math.PI / 2, x = p.rx, y = p.ry;
    c.save(); c.translate(x, y); c.rotate(a + clamp(p.vx / 3000, -0.5, 0.5));
    c.fillStyle = '#8a5a2b'; rr(c, -9, 40, 18, 52, 6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(6, 8, 60, 0, TAU); c.fill();
    c.fillStyle = team === 0 ? '#d62d3a' : '#1b1b1b'; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill();
    c.lineWidth = 8; c.strokeStyle = SEATS[p.seat].c; c.stroke(); c.restore();
    emoji(c, p.bot ? '🤖' : p.emo, x, y, 40);
  },
  drawBall(c, x, y, r) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffb84d'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); },
});

/* ---------- TENNIS ---------- */
makeRacket({
  id: 'tennis', kind: 'tennis', name: 'Tennis', icon: '🎾', grad: ['#d9773a', '#2f8f4a'],
  tag: 'Simple ou double',
  how: 'Ta raquette suit ton doigt : vas-y à la rencontre de la balle et glisse vers le filet pour frapper. Volée autorisée, un seul rebond. Geste rapide = coup puissant, geste de côté = balle liftée qui tourne. Jeux en 15-30-40, le premier à 3 jeux gagne.',
  drawCourt(c, st, C, Y) {
    c.fillStyle = '#c96b3c'; c.fillRect(-60, -60, 1120, Y(1000) + 120);
    const [x0, a0, x1, a1] = C.courtD, [s0, , s1] = C.court, y0 = Y(a0), y1 = Y(a1), ym = Y(500);
    c.fillStyle = '#d97d48'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.beginPath(); c.moveTo(s0, y0); c.lineTo(s0, y1); c.moveTo(s1, y0); c.lineTo(s1, y1); c.moveTo(s0, Y(285)); c.lineTo(s1, Y(285)); c.moveTo(s0, Y(715)); c.lineTo(s1, Y(715)); c.moveTo(500, Y(285)); c.lineTo(500, Y(715)); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 40, ym + 4, x1 - x0 + 80, 12);
    c.fillStyle = '#f4f4f4'; c.fillRect(x0 - 40, ym - 6, x1 - x0 + 80, 10);
    c.strokeStyle = 'rgba(30,30,30,.5)'; c.lineWidth = 2; for (let x = x0 - 40; x < x1 + 40; x += 12) { c.beginPath(); c.moveTo(x, ym - 6); c.lineTo(x, ym + 4); c.stroke(); }
  },
  drawRacket(c, p, team) {
    const a = team === 0 ? Math.PI / 2 : -Math.PI / 2, x = p.rx, y = p.ry;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 8, y + 12, 52, 64, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(a + clamp(p.vx / 3000, -0.5, 0.5));
    c.fillStyle = '#333'; rr(c, -8, 58, 16, 60, 6); c.fill();
    c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 48, 62, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let k = -40; k <= 40; k += 12) { c.beginPath(); c.moveTo(k, -55); c.lineTo(k, 55); c.moveTo(-44, k); c.lineTo(44, k); c.stroke(); }
    c.restore(); emoji(c, p.bot ? '🤖' : p.emo, x, y, 34);
  },
  drawBall(c, x, y, r) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fbffb0'); g.addColorStop(1, '#c6e01a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x - r * 0.9, y, r * 0.8, -0.8, 0.8); c.stroke(); },
});


'use strict';
/* ===== BEACH-VOLLEY 2 contre 2, vu de côté (paysage) ===== */
const BV = { W: 1600, H: 900, G: 690, NET: 420, NX: 800, BR: 24, GB: 1150, GP: 2100, SPD: 440, JUMP: 860, L: 50, R: 1550 };
const bvTeam = (s) => (s === 0 || s === 2 ? 0 : 1); // 0 = gauche, 1 = droite
const bvDir = (t) => (t === 0 ? 1 : -1); // vers le filet
function bvLaunch(b, xt, apexY) { // trajectoire qui passe par l'apex puis retombe vers xt
  const up = Math.max(60, b.y - apexY), vy = -Math.sqrt(2 * BV.GB * up), tUp = -vy / BV.GB;
  const down = Math.max(20, BV.G - 150 - apexY), tDown = Math.sqrt(2 * down / BV.GB);
  b.vy = vy; b.vx = (xt - b.x) / (tUp + tDown);
}
function bvNetOk(b) { // la trajectoire passe-t-elle au-dessus du filet ?
  const q = Object.assign({}, b), side = Math.sign(q.x - BV.NX);
  for (let i = 0; i < 200; i++) { const dt = 1 / 120; q.vy += BV.GB * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (Math.sign(q.x - BV.NX) !== side) return q.y + BV.BR < BV.NET - 4; if (q.y > BV.G) return true; }
  return true;
}
function bvLob(b, xt, apex) { for (let k = 0; k < 8; k++) { bvLaunch(b, xt, apex); if (bvNetOk(b)) return; apex -= 45; xt += Math.sign(xt - BV.NX) * 40; } }
function bvPredict(st, hY) { // x où la balle repasse à la hauteur hY en descendant
  const b = Object.assign({}, st.ball); for (let i = 0; i < 240; i++) { const dt = 1 / 60; b.vy += BV.GB * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vy > 0 && b.y >= hY) return [b.x, i / 60]; } return [b.x, 4];
}
defGame({
  id: 'beach', name: 'Beach-volley', icon: '🏐', cat: 'sports', min: 4, max: 4, onlineMax: 4, target: 999, input: 'raw', layout: 'full', orient: 'landscape', board: [1600, 900], fixedView: true, music: 'sport',
  grad: ['#ffcf6b', '#1f9ad6'],
  tag: '2 contre 2 sur le sable',
  how: 'Vue de côté, en paysage. Stick à gauche pour te déplacer ; à droite, ⬆ pour sauter et 🏐 pour frapper. Pour contrer un smash, saute au filet au bon moment. Le coup s’adapte tout seul : réception, passe, puis smash si tu sautes près du filet. 3 touches par équipe, 15 points avec 2 d’écart. Les robots complètent les équipes.',
  init(st) { st.pts = [0, 0]; st.srvT = 0; st.srvIdx = [0, 0]; st._pt = {}; },
  round(st) {
    for (const p of st.players) { const t = bvTeam(p.seat), front = p.seat >= 2; p.x = BV.NX - bvDir(t) * (front ? 190 : 520); p.y = BV.G; p.vx = 0; p.vy = 0; p.mv = 0; p.act = 0; p.jr = 0; p.hcd = 0; p.arm = 0; }
    this.serve(st);
  },
  humansHere(st) { return E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat]; },
  clusters(seats) { // par joueur : stick à gauche de sa zone, boutons à droite
    const n = seats.length || 1, w = 1600 / n;
    return seats.map((s, i) => { const x0 = i * w; return { seat: s, x: x0, w, stick: { x: x0 + 140, y: 790, r: 84 }, jump: { x: x0 + w - 255, y: 822, r: 58 }, act: { x: x0 + w - 108, y: 752, r: 66 } }; });
  },
  serve(st) {
    const t = st.srvT, mates = st.players.filter((p) => bvTeam(p.seat) === t), sv = mates[st.srvIdx[t] % mates.length];
    st.server = sv.seat; st.state = 'serve'; st.sv = 0; st.touch = 0; st.lastT = t; st.lastP = -1; st.why = ''; st.smash = false; st.blocked = false; st.players.forEach((q) => (q._dig = undefined));
    sv.x = t === 0 ? 110 : 1490; sv.y = BV.G; sv.vx = 0;
    st.ball = { x: sv.x + bvDir(t) * 30, y: BV.G - 230, vx: 0, vy: 0 };
  },
  point(st, team, why) {
    st.pts[team]++; st.state = 'dead'; st.dt = 1.6; st.why = why; fx('whistle'); fx('cheer');
    st.players.forEach((p) => (p.score = st.pts[bvTeam(p.seat)]));
    if (st.srvT !== team) { st.srvT = team; st.srvIdx[team]++; }
    const a = st.pts[team], o = st.pts[1 - team];
    if (a >= 15 && a - o >= 2) {
      st.players.forEach((p) => (p.score = bvTeam(p.seat) === team ? 1 : 0));
      const ws = st.players.filter((p) => bvTeam(p.seat) === team);
      st.over = true; win(st, ws.map((p) => p.seat), ws.map((p) => p.emo + ' ' + p.name).join(' & ') + ' gagnent ' + a + ' à ' + o + ' !', 3, false); fx('big');
    }
  },
  kind(st, p) { // quel coup va partir
    const t = bvTeam(p.seat);
    if (st.state === 'serve') return st.server === p.seat ? 'Service' : '';
    const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
    const nearNet = Math.abs(p.x - BV.NX) < 330;
    if (p.y < BV.G - 40 && nearNet && st.ball.y < BV.NET + 60) return 'Smash';
    if (nt === 1) return 'Réception'; if (nt === 2) return 'Passe'; return 'Attaque';
  },
  hit(st, p) {
    const b = st.ball, t = bvTeam(p.seat), d = bvDir(t), k = this.kind(st, p);
    const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
    if (nt > 3) { this.point(st, 1 - t, '4 touches !'); return; }
    if (nt > 1 && st.lastP === p.seat) { this.point(st, 1 - t, 'Deux touches de suite !'); return; }
    st.touch = nt; st.lastT = t; st.lastP = p.seat; st.crossed = false; st.blocked = false; if (nt === 1) st.players.forEach((q) => (q._bk = undefined)); p.hcd = 0.35; p.arm = 0.3; st.hitT = st.time; st.smash = false;
    const lv = p.bot || 3, err = [0, 90, 50, 20][lv];
    let smashed = false;
    if (k === 'Smash') {
      for (let tries = 0; tries < 6 && !smashed; tries++) {
        const xt = BV.NX + d * rnd(200, 560) * (1 + tries * 0.15), T = rnd(0.38, 0.5) * (1 + tries * 0.1);
        b.vx = (xt - b.x) / T; b.vy = (BV.G - BV.BR - b.y) / T - 0.5 * BV.GB * T; if (b.vy < 120) b.vy = 120;
        smashed = bvNetOk(b);
      }
      if (smashed) { fx('shot'); fx('cheer'); st.fl = { x: b.x, y: b.y, t: 0.3 }; st.smash = true; }
    }
    p.hk = smashed ? 'Smash' : k === 'Smash' ? 'Attaque' : k;
    if (smashed) {} else if (k === 'Réception') { bvLaunch(b, BV.NX - d * rnd(160, 260) + rnd(-err, err), rnd(200, 260)); fx('knock'); }
    else if (k === 'Passe') { bvLaunch(b, BV.NX - d * rnd(80, 140) + rnd(-err, err) * 0.5, rnd(170, 230)); fx('pop'); }
    else {
      const opp = st.players.filter((q) => bvTeam(q.seat) !== t); let best = BV.NX + d * 400, bd = -1;
      for (let k2 = 0; k2 < 8; k2++) { const xt = BV.NX + d * rnd(220, 680), g = Math.min(...opp.map((q) => Math.abs(q.x - xt))); if (g > bd) { bd = g; best = xt; } }
      bvLob(b, p.bot && p.bot < 3 ? BV.NX + d * rnd(260, 620) : best, rnd(150, 230)); fx('knock');
    }
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    // commandes
    const here = this.humansHere(st);
    for (const ev of raw) {
      const seats = ev.seat >= 0 ? [ev.seat] : here, key = ev.seat + ':' + ev.id;
      if (ev.ty === 'kd' || ev.ty === 'ku') {
        const [kset, a] = String(ev.id).split(':'), hs = here.filter((x) => st.players[x] && !st.players[x].bot);
        const s = ev.seat >= 0 ? ev.seat : hs.length === 1 ? hs[0] : hs[+kset]; const p = st.players[s]; if (!p || p.bot) continue; const dn = ev.ty === 'kd';
        if (a === 'left') p.kl = dn; else if (a === 'right') p.kr = dn; else if (dn && a === 'jump') p.jr = 1; else if (dn && a === 'act') { p.act = 0.24; p.press = 0.15; }
        p.mv = (p.kr ? 1 : 0) - (p.kl ? 1 : 0); continue;
      }
      if (ev.ty === 'd') {
        for (const C of this.clusters(seats)) {
          const p = st.players[C.seat]; if (!p || p.bot) continue;
          if (ev.x < C.x || ev.x > C.x + C.w || ev.y < 420) continue;
          if (ev.x < C.x + C.w * 0.45) { st._pt[key] = { s: C.seat, x0: C.stick.x }; p.mv = clamp((ev.x - C.stick.x) / 60, -1, 1); break; }
          const dj = dist(ev.x, ev.y, C.jump.x, C.jump.y), da = dist(ev.x, ev.y, C.act.x, C.act.y);
          if (dj < da) { p.jr = 1; p.jp = 0.15; } else { p.act = 0.24; p.press = 0.15; }
          break;
        }
      } else if (ev.ty === 'm') { const q = st._pt[key]; if (q) st.players[q.s].mv = clamp((ev.x - q.x0) / 60, -1, 1); }
      else if (ev.ty === 'u') { const q = st._pt[key]; if (q) { st.players[q.s].mv = 0; delete st._pt[key]; } }
    }
    const b = st.ball;
    // robots
    for (const p of st.players) {
      if (!p.bot) continue;
      const t = bvTeam(p.seat), d = bvDir(t), lv = p.bot;
      p._rt = (p._rt || 0) - dt;
      if (st.state === 'serve') { p.mv = 0; if (st.server === p.seat) { st._sw = (st._sw || 0) + dt; if (st.sv > rnd(1.0, 1.6)) p.act = 0.2; } continue; }
      if (st.state !== 'play') { p.mv = 0; continue; }
      const mine = (b.x - BV.NX) * d < 0 || (b.vx * d < 0 && Math.abs(b.x - BV.NX) < 500);
      const waking = st.lastT !== t && st.time - (st.hitT || 0) < [0, 0.42, 0.3, 0.2][lv];
      let tx = BV.NX - d * (p.seat >= 2 ? 200 : 480);
      // contre : l'avant monte au filet quand l'adversaire prépare l'attaque, et saute avec l'attaquant
      const front = st.players.filter((q) => bvTeam(q.seat) === t).sort((a2, c2) => Math.abs(a2.x - BV.NX) - Math.abs(c2.x - BV.NX))[0] === p;
      if (front && st.lastT !== t && !st.crossed && st.touch >= 2 && !st.blocked) {
        if (p._bk === undefined) p._bk = Math.random() < [0, 0.12, 0.22, 0.32][lv];
        if (p._bk) {
          const att = st.players.find((q) => bvTeam(q.seat) !== t && q.y < BV.G - 40 && Math.abs(q.x - BV.NX) < 330);
          if (att && p.y >= BV.G - 1 && Math.abs(p.x - BV.NX) < 150 && Math.random() < 0.25) p.jr = 1;
          p.mv = Math.abs(BV.NX - d * 75 - p.x) < 14 ? 0 : clamp((BV.NX - d * 75 - p.x) / 40, -1, 1); continue;
        }
      } else p._bk = undefined;
      if (mine) {
        const [px] = bvPredict(st, BV.G - 150), mates = st.players.filter((q) => bvTeam(q.seat) === t);
        // qui y va : décidé une fois par trajectoire, pas recalculé à chaque image
        const gk = t + ':' + (st.hitT || 0) + ':' + (st.blocked ? 1 : 0);
        if (!st._gw) st._gw = {};
        if (st._gw[t] === undefined || st._gwk !== undefined && st._gwk[t] !== gk) { st._gwk = st._gwk || {}; st._gwk[t] = gk; st._gw[t] = mates.slice().sort((a, c) => Math.abs(a.x - px) - Math.abs(c.x - px))[0].seat; }
        const goer = st.players[st._gw[t]];
        const nt = st.lastT === t && !st.crossed ? st.touch + 1 : 1;
        const mateLast = st.lastT === t && !st.crossed && st.touch > 0;
        const me = mateLast ? st.lastP !== p.seat : goer === p;
        if (p._off === undefined || p._oh !== st.hitT) { p._oh = st.hitT; p._off = rnd(-1, 1) * [0, 30, 15, 5][lv]; }
        if (me && !waking) tx = px - d * 22 + p._off; else if (me) tx = p.x;
        if (st.smash && p._dig === undefined) p._dig = Math.random() < [0, 0.3, 0.45, 0.6][lv];
        // smash : sauter près du filet quand la passe arrive
        if (me && nt === 3 && Math.abs(p.x - BV.NX) < 330 && p.y >= BV.G - 1 && b.vy > -250 && Math.abs(b.x - p.x) < 140 && b.y < BV.NET + 10 && Math.random() < [0, 0.4, 0.75, 0.95][lv]) p.jr = 1;
        const hx = p.x + d * 20, hy = p.y - 150, dd = dist(b.x, b.y, hx, hy);
        if (me && dd < 120 && (b.vy > -100 || p.y < BV.G - 40) && p._rt <= 0 && (!st.smash || p._dig)) { p.act = 0.2; p._rt = [0, 0.5, 0.3, 0.2][lv]; }
      }
      if (!st.smash) p._dig = undefined;

      // cible lissée + hystérésis : pas de piétinement ni d'allers-retours
      p._tx = p._tx === undefined ? tx : p._tx + (tx - p._tx) * Math.min(1, dt * 8);
      const gap = p._tx - p.x, going = Math.abs(p.mv || 0) > 0;
      if (Math.abs(gap) < (going ? 8 : 26) || (going && Math.sign(gap) !== Math.sign(p.mv) && Math.abs(gap) < 40)) p.mv = 0;
      else p.mv = clamp(gap / 40, -1, 1) * [0, 0.75, 0.9, 1][lv];
    }
    // joueurs
    for (const p of st.players) {
      const t = bvTeam(p.seat);
      p.hcd = Math.max(0, p.hcd - dt); p.arm = Math.max(0, p.arm - dt); p.act = Math.max(0, p.act - dt); p.press = Math.max(0, (p.press || 0) - dt);
      if (st.state === 'serve' && st.server === p.seat) { p.vx = 0; }
      else p.vx = Math.abs(p.mv) < 0.15 ? 0 : p.mv * BV.SPD;
      if (p.jr && p.y >= BV.G - 1 && st.state !== 'serve') { p.vy = -BV.JUMP; fx('swish'); }
      p.jr = 0;
      const ox = p.x; p.vy += BV.GP * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y >= BV.G) { p.y = BV.G; p.vy = 0; }
      p.x = t === 0 ? clamp(p.x, BV.L, BV.NX - 36) : clamp(p.x, BV.NX + 36, BV.R);
      const v = dt > 0 ? (p.x - ox) / dt : 0; p.rv = (p.rv || 0) * 0.75 + v * 0.25; if (p.y >= BV.G - 1) p.stp = ((p.stp || 0) + Math.abs(p.x - ox)) % 1000; p.jp = Math.max(0, (p.jp || 0) - dt);
    }
    // états
    if (st.state === 'dead') { st.dt -= dt; if (st.dt <= 0 && !st.over && st.phase === 'play') { this.round(st); } return; }
    if (st.state === 'serve') {
      st.sv += dt; const sv = st.players[st.server], t = bvTeam(sv.seat), d = bvDir(t);
      b.x = sv.x + d * 30; b.y = BV.G - 230 - Math.abs(Math.sin(st.sv * 3)) * 30;
      if (sv.act > 0 || st.sv > 6) { sv.act = 0; st.state = 'play'; st.touch = 0; st.lastT = t; st.lastP = sv.seat; st.crossed = false; bvLob(b, BV.NX + d * rnd(330, 600), rnd(120, 190)); fx('knock'); sv.arm = 0.3; sv.hk = 'Service'; }
      return;
    }
    // balle
    if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
    if (st.blk > 0) st.blk -= dt;
    // contre : un défenseur en l'air au filet, mains à hauteur de la balle
    if (Math.abs(b.x - BV.NX) < 70 && !st.blocked && (st.smash || st.touch >= 3) && !st.crossed) {
      for (const p of st.players) {
        const t = bvTeam(p.seat), d = bvDir(t);
        if (t === st.lastT || p.y > BV.G - 30 || Math.abs(p.x - BV.NX) > 130) continue;
        if (b.vx * d > 0) continue;
        const handTop = p.y - 245, handLow = p.y - 200;
        if (b.y > handTop - BV.BR && b.y < handLow + BV.BR) {
          b.x = BV.NX + d * (BV.BR + 10); b.vx = d * rnd(140, 260); b.vy = rnd(520, 680);
          st.lastT = t; st.lastP = p.seat; st.touch = 0; st.crossed = true; st.smash = false; st.blocked = true; st.blk = 1.1; p.arm = 0.3; p.hk = 'Contre';
          st.players.forEach((q) => { if (bvTeam(q.seat) !== t) q.hcd = 0.38; });
          fx('shot'); fx('cheer'); st.fl = { x: b.x, y: b.y, t: 0.3 }; break;
        }
      }
    }
    const ox = b.x;
    b.vy += BV.GB * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if ((ox - BV.NX) * (b.x - BV.NX) <= 0 && ox !== b.x) {
      if (b.y + BV.BR > BV.NET) { b.x = ox; b.vx = -b.vx * 0.35; fx('knock'); st.netHit = true; }
      else { st.crossed = true; st.touch = 0; }
    }
    if (b.y + BV.BR >= BV.G) {
      const side = b.x < BV.NX ? 0 : 1, inC = b.x >= BV.L - 10 && b.x <= BV.R + 10;
      if (inC) this.point(st, 1 - side, st.blocked && side !== st.lastT ? 'Contre gagnant !' : side === st.lastT && !st.crossed && st.touch ? 'Au sol !' : 'Point !');
      else this.point(st, 1 - st.lastT, 'Dehors !');
      b.y = BV.G - BV.BR; fx('hit'); return;
    }
    // frappes
    for (const p of st.players) {
      if (p.act <= 0 || p.hcd > 0) continue;
      const d = bvDir(bvTeam(p.seat)), hx = p.x + d * 20, hy = p.y - 150 - (p.y < BV.G - 30 ? 20 : 0);
      if (dist(b.x, b.y, hx, hy) < 112 && (b.x - BV.NX) * d <= 30) { p.act = 0; this.hit(st, p); break; }
    }
  },
  draw(c, st) {
    // décor
    const sky = c.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, '#6fc3ff'); sky.addColorStop(1, '#d9f3ff'); c.fillStyle = sky; c.fillRect(0, 0, 1600, 520);
    c.fillStyle = 'rgba(255,240,170,.9)'; c.beginPath(); c.arc(1380, 110, 60, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, r] of [[240, 120, 40], [290, 110, 52], [350, 125, 36], [980, 80, 34], [1030, 72, 44]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    const sea = c.createLinearGradient(0, 470, 0, 560); sea.addColorStop(0, '#1f8fd1'); sea.addColorStop(1, '#5fc6e6'); c.fillStyle = sea; c.fillRect(0, 470, 1600, 90);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = (i * 230 + (st.time || 0) * 20) % 1700 - 50; c.beginPath(); c.moveTo(x, 520); c.quadraticCurveTo(x + 30, 510, x + 60, 520); c.stroke(); }
    const sand = c.createLinearGradient(0, 560, 0, 900); sand.addColorStop(0, '#f7dfa6'); sand.addColorStop(1, '#e4b86d'); c.fillStyle = sand; c.fillRect(0, 556, 1600, 344);
    c.strokeStyle = 'rgba(31,122,196,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(BV.L, BV.G + 6); c.lineTo(BV.R, BV.G + 6); c.stroke();
    // filet : poteau, maille, bandes blanches
    const nh = 130, nw = 22;
    c.fillStyle = '#6b5640'; c.fillRect(BV.NX - 5, BV.NET - 24, 10, BV.G - BV.NET + 30);
    c.fillStyle = 'rgba(20,20,30,.18)'; c.fillRect(BV.NX - nw / 2, BV.NET, nw, nh);
    c.strokeStyle = 'rgba(25,25,35,.75)'; c.lineWidth = 1.6; c.beginPath();
    for (let yy = BV.NET; yy <= BV.NET + nh; yy += 10) { c.moveTo(BV.NX - nw / 2, yy); c.lineTo(BV.NX + nw / 2, yy); }
    for (let xx = -nw / 2; xx <= nw / 2; xx += 7.3) { c.moveTo(BV.NX + xx, BV.NET); c.lineTo(BV.NX + xx, BV.NET + nh); }
    c.stroke();
    c.fillStyle = '#fff'; c.fillRect(BV.NX - nw / 2 - 2, BV.NET - 7, nw + 4, 10); c.fillRect(BV.NX - nw / 2 - 2, BV.NET + nh - 3, nw + 4, 6);
    c.fillStyle = '#e8413c'; c.fillRect(BV.NX - 3, BV.NET - 62, 6, 55); // antenne
    c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) c.fillRect(BV.NX - 3, BV.NET - 62 + i * 18, 6, 9);
    if (!st.ball) return;
    const b = st.ball;
    // ombre de la balle
    const sh = clamp(1 - (BV.G - b.y) / 700, 0.25, 1); c.fillStyle = 'rgba(0,0,0,' + 0.25 * sh + ')'; c.beginPath(); c.ellipse(b.x, BV.G + 8, 28 * sh, 8 * sh, 0, 0, TAU); c.fill();
    // joueurs
    for (const p of st.players) this.drawPlayer(c, st, p);
    // balle
    c.save(); c.translate(b.x, b.y); c.rotate((st.time || 0) * (b.vx / 120)); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, BV.BR, 0, TAU); c.fill();
    c.strokeStyle = '#1f7ac4'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, BV.BR * 0.72, 0.2, 2.3); c.stroke(); c.strokeStyle = '#ffc53d'; c.beginPath(); c.arc(0, 0, BV.BR * 0.72, 2.6, 4.6); c.stroke(); c.restore();
    if (st.fl) { c.strokeStyle = 'rgba(255,255,255,' + st.fl.t * 3 + ')'; c.lineWidth = 6; c.beginPath(); c.arc(st.fl.x, st.fl.y, 40 + (0.3 - st.fl.t) * 260, 0, TAU); c.stroke(); }
    // score
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 560, 14, 480, 74, 37); c.fill();
    c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(st.pts[0] + '  –  ' + st.pts[1], 800, 52);
    const teamEmo = (t) => st.players.filter((p) => bvTeam(p.seat) === t).map((p) => (p.bot ? '🤖' : p.emo)).join('');
    c.font = `34px ${FONT}`; c.fillText(teamEmo(0), 640, 52); c.fillText(teamEmo(1), 960, 52);
    if (st.state === 'play' && st.touch) { for (let i = 0; i < 3; i++) { c.fillStyle = i < st.touch ? '#ffd84a' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc((st.lastT === 0 ? 400 : 1200) + (i - 1) * 30, 60, 10, 0, TAU); c.fill(); } }
    if (st.blk > 0 && st.state === 'play') say(c, 'CONTRE !', -170, 64, '#fff', { box: 'rgba(0,0,0,.45)' });
    if (st.state === 'dead' && st.why && st.phase === 'play') say(c, st.why, -170, 54, '#ffd84a', { box: 'rgba(0,0,0,.5)' });
    // commandes
    this.drawControls(c, st);
  },
  drawPlayer(c, st, p) {
    const t = bvTeam(p.seat), d = bvDir(t), x = p.x, y = p.y, col = SEATS[p.seat], T = st.time || 0;
    const skin = ['#f1c39c', '#c78b5f', '#e9b78d', '#8e5b3c'][p.seat], skinB = ['#d9a57d', '#a9714a', '#cf9a72', '#734630'][p.seat];
    const hair = ['#3b2616', '#141414', '#e3b24c', '#5b2d12'][p.seat];
    const air = y < BV.G - 5, spd = Math.abs(p.rv || 0), moving = !air && spd > 60, ph = (p.stp || 0) / 26 + p.seat, amp = clamp(spd / 300, 0.35, 1);
    const serving = st.state === 'serve' && st.server === p.seat;
    const ready = !air && !moving && st.state === 'play';
    const k = p.arm > 0 ? p.hk || 'Réception' : '', u = 1 - p.arm / 0.3; // u : avancement du geste 0 → 1
    // ombre (rétrécit en l'air)
    const sh = clamp(1 - (BV.G - y) / 400, 0.4, 1); c.fillStyle = 'rgba(80,50,10,' + 0.28 * sh + ')'; c.beginPath(); c.ellipse(x, BV.G + 8, 42 * sh, 11 * sh, 0, 0, TAU); c.fill();
    // squelette
    const hipY = y - 92 + (ready ? 14 : 0) + (moving ? Math.abs(Math.sin(ph)) * -5 : 0), hipX = x - d * (ready ? 4 : 0);
    const lean = ready ? 12 : moving ? 8 : 0, shX = hipX + d * lean, shY = hipY - 70 + (ready ? 4 : 0);
    const headX = shX + d * 4, headY = shY - 30;
    let fB, fF; // pieds arrière / avant
    if (air) { fB = [hipX - d * 22, hipY + 70]; fF = [hipX + d * 14, hipY + 78]; }
    else if (moving) { const sw = Math.sin(ph) * 30 * amp; fB = [x - sw, y - Math.max(0, -Math.cos(ph)) * 14 * amp]; fF = [x + sw, y - Math.max(0, Math.cos(ph)) * 14 * amp]; }
    else { fB = [x - d * 20, y]; fF = [x + d * 22, y]; }
    // mains selon le geste
    let hB, hF;
    const fwd = (r, ang) => [shX + Math.cos(ang) * r * d, shY + Math.sin(ang) * r];
    if (serving) { hF = [st.ball.x - d * 4, st.ball.y + 26]; hB = fwd(60, -2.4); }
    else if (k === 'Smash' || k === 'Attaque' || k === 'Service') { const ang = -2.2 + u * 2.7; hF = fwd(74, ang); hB = fwd(60, -0.6); }
    else if (k === 'Contre') { hF = [shX + d * 26, shY - 74]; hB = [shX + d * 14, shY - 76]; }
    else if (k === 'Passe') { hF = [headX + d * 22, headY - 52 + u * 6]; hB = [headX + d * 8, headY - 54 + u * 6]; }
    else if (k === 'Réception') { hF = fwd(70, 0.55 - u * 0.5); hB = fwd(68, 0.6 - u * 0.5); }
    else if (air && Math.abs(x - BV.NX) < 150) { hF = [shX + d * 22, shY - 74]; hB = [shX + d * 10, shY - 76]; }
    else if (air) { hF = fwd(70, -1.6); hB = fwd(70, -1.9); }
    else if (moving) { const sw = Math.sin(ph) * amp; hF = fwd(58, 1.2 - sw * 0.9); hB = fwd(58, 1.2 + sw * 0.9); }
    else if (ready) { hF = fwd(62, 0.95); hB = fwd(60, 1.0); }
    else { hF = fwd(62, 1.35); hB = fwd(62, 1.5); }
    // membre à deux segments
    const limb = (ax, ay, bx, by, l1, l2, bend, w, colr) => {
      let dx = bx - ax, dy = by - ay, D = Math.hypot(dx, dy) || 1; const L = l1 + l2 - 0.5;
      if (D > L) { bx = ax + dx / D * L; by = ay + dy / D * L; dx = bx - ax; dy = by - ay; D = L; }
      const aa = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
      const kx = ax + dx / D * aa - dy / D * h * bend, ky = ay + dy / D * aa + dx / D * h * bend;
      c.strokeStyle = colr; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.lineTo(bx, by); c.stroke();
      return [bx, by];
    };
    const foot = (fx_, fy, colr) => { c.fillStyle = colr; c.beginPath(); c.ellipse(fx_ + d * 7, fy - 4, 13, 6, 0, 0, TAU); c.fill(); };
    const hand = (hx, hy, colr) => { c.fillStyle = colr; c.beginPath(); c.arc(hx, hy, 7.5, 0, TAU); c.fill(); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    // côté arrière (plus sombre)
    let e = limb(shX - d * 6, shY + 6, hB[0], hB[1], 36, 36, d, 12, skinB); hand(e[0], e[1], skinB);
    e = limb(hipX - d * 6, hipY, fB[0], fB[1], 48, 48, -d, 17, skinB); foot(e[0], e[1], skinB);
    // short
    c.fillStyle = col.d; c.beginPath(); c.moveTo(hipX - 20, hipY - 14); c.lineTo(hipX + 20, hipY - 14); c.lineTo(hipX + 23, hipY + 22); c.lineTo(hipX - 23, hipY + 22); c.closePath(); c.fill();
    // jambe avant
    e = limb(hipX + d * 6, hipY, fF[0], fF[1], 48, 48, -d, 18, skin); foot(e[0], e[1], skin);
    // débardeur
    c.fillStyle = col.c; c.beginPath();
    c.moveTo(shX - 19, shY - 2); c.quadraticCurveTo(shX, shY + 8, shX + 19, shY - 2);
    c.lineTo(hipX + 19, hipY - 10); c.quadraticCurveTo(hipX, hipY - 4, hipX - 19, hipY - 10); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.seat + 1, (shX + hipX) / 2 - d * 7, (shY + hipY) / 2 - 2);
    // cou et tête
    c.strokeStyle = skin; c.lineWidth = 12; c.beginPath(); c.moveTo(shX, shY); c.lineTo(headX, headY + 14); c.stroke();
    c.fillStyle = skin; c.beginPath(); c.arc(headX, headY, 22, 0, TAU); c.fill();
    c.beginPath(); c.arc(headX + d * 18, headY + 3, 6, 0, TAU); c.fill(); // nez/profil
    c.fillStyle = hair; c.beginPath(); c.arc(headX - d * 3, headY - 4, 22, d > 0 ? Math.PI * 0.95 : -Math.PI * 0.05, d > 0 ? Math.PI * 2.05 : Math.PI * 1.05, d < 0); c.fill();
    c.beginPath(); c.arc(headX - d * 16, headY + 4, 10, 0, TAU); c.fill(); // nuque / chignon
    // casquette visière aux couleurs du joueur
    c.fillStyle = col.c; c.beginPath(); c.ellipse(headX + d * 18, headY - 14, 18, 5, d * 0.12, 0, TAU); c.fill();
    c.fillRect(headX - 20, headY - 19, 40, 7);
    // œil, lunettes pour certains
    if (p.seat % 2) { c.fillStyle = '#1a1a1a'; rr(c, headX + d * 6 - 8, headY - 4, 17, 8, 4); c.fill(); c.strokeStyle = '#1a1a1a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(headX + d * 2, headY - 1); c.lineTo(headX - d * 14, headY - 3); c.stroke(); }
    else { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(headX + d * 11, headY - 1, 3, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(90,40,20,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(headX + d * 10, headY + 11); c.lineTo(headX + d * 16, headY + 10); c.stroke();
    // bras avant
    e = limb(shX + d * 6, shY + 6, hF[0], hF[1], 37, 37, d, 13, skin); hand(e[0], e[1], skin);
    // repère : avatar dans une bulle au-dessus de la tête
    const by = headY - 62;
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(headX, by, 21, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(headX - 7, by + 18); c.lineTo(headX + 7, by + 18); c.lineTo(headX, by + 28); c.closePath(); c.fill();
    emoji(c, p.bot ? '🤖' : p.emo, headX, by + 1, 28, 0);
  },
  drawControls(c, st) {
    const here = this.humansHere(st).filter((s) => st.players[s] && !st.players[s].bot);
    if (!here.length) return;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const C of this.clusters(here)) {
      const p = st.players[C.seat], col = SEATS[C.seat], S = C.stick;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.arc(S.x, S.y, S.r, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = col.c; c.stroke();
      c.font = `900 30px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('◀', S.x - S.r + 24, S.y); c.fillText('▶', S.x + S.r - 24, S.y);
      const kx = S.x + (p.mv || 0) * (S.r - 30); c.fillStyle = col.c; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.beginPath(); c.arc(kx, S.y, 42, 0, TAU); c.fill(); c.shadowBlur = 0;
      emoji(c, p.emo, kx, S.y, 40, 0);
      const k = this.kind(st, p), blockable = p.y >= BV.G - 1 && Math.abs(p.x - BV.NX) < 150 && st.state === 'play' && st.lastT !== bvTeam(p.seat);
      for (const [B, lab, ic, on] of [[C.jump, blockable ? 'Contre' : 'Saut', blockable ? '✋' : '⬆️', p.y < BV.G - 5 || p.jp > 0], [C.act, k || 'Frappe', '🏐', p.press > 0]]) {
        c.globalAlpha = 0.9; c.fillStyle = on ? '#fff' : col.c; c.shadowColor = col.c; c.shadowBlur = 14; c.beginPath(); c.arc(B.x, B.y, B.r, 0, TAU); c.fill(); c.shadowBlur = 0; c.globalAlpha = 1;
        c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
        emoji(c, ic, B.x, B.y - 11, B.r * 0.58, 0);
        c.font = `900 ${lab.length > 7 ? 18 : 21}px ${FONT}`; c.fillStyle = '#1a1206'; c.fillText(lab, B.x, B.y + B.r * 0.5);
      }
    }
  },
});

'use strict';
/* ===== Jeux de cartes : outils communs ===== */
const SUITS = ['♠', '♥', '♦', '♣'];
const isRed = (s) => s === 1 || s === 2;
const PORD = [0, 2, 1, 3]; // tour de table (sens horaire en partant de bas-gauche)
function cOrder(st) { return PORD.filter((s) => st.players[s]); }
function cNext(st, s) { const o = cOrder(st); return o[(o.indexOf(s) + 1) % o.length]; }
function cViewSeat(st) {
  if (E.mode !== 'local') return E.mySeat;
  const hum = st.players.filter((p) => !p.bot);
  if (hum.length === 1) return hum[0].seat;
  if (!hum.length) return -1;
  const cur = st.players[st.turn];
  return cur && !cur.bot && st.rv ? st.turn : -1;
}
function cNeedReveal(st) { return E.mode === 'local' && humansLocal(st) > 1; }
function cRel(st, v, s) { const o = cOrder(st), n = o.length; const base = v >= 0 ? v : o.find((x) => !st.players[x].bot) ?? o[0]; const k = (o.indexOf(s) - o.indexOf(base) + n) % n; return n === 4 ? k : n === 3 ? [0, 1, 3][k] : [0, 2][k]; }
const TRICK_POS = [[800, 545], [520, 420], [800, 290], [1080, 420]];
const CARDS_LAND = { orient: 'landscape', board: [1600, 1000], layout: 'full' };
function drawCardGen(c, x, y, w, h, lab, suit, red, o) {
  o = o || {};
  c.save(); if (o.dim) c.globalAlpha = 0.45;
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8;
  const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, o.gold ? '#fff4d1' : '#fffefa'); g.addColorStop(1, o.gold ? '#f3d98a' : '#f1ece0');
  c.fillStyle = g; rr(c, x, y, w, h, w * 0.12); c.fill(); c.shadowBlur = 0;
  if (o.hi) { c.strokeStyle = '#ffd84a'; c.lineWidth = 6; rr(c, x, y, w, h, w * 0.12); c.stroke(); }
  if (o.sel) { c.strokeStyle = '#3fd68a'; c.lineWidth = 8; rr(c, x, y, w, h, w * 0.12); c.stroke(); }
  c.fillStyle = red ? '#d62d3a' : o.gold ? '#8a5a00' : '#1b1b2a'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 ${w * (lab.length > 2 ? 0.3 : 0.4)}px ${FONT}`; c.fillText(lab, x + w / 2, y + h * 0.36);
  c.font = `${w * 0.42}px ${FONT}`; c.fillText(suit, x + w / 2, y + h * 0.72);
  c.font = `900 ${w * 0.2}px ${FONT}`; c.fillText(lab, x + w * 0.18, y + h * 0.12);
  c.restore();
}
function drawBackGen(c, x, y, w, h) { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#5b4cff'); g.addColorStop(1, '#2b1fa8'); c.fillStyle = g; rr(c, x, y, w, h, w * 0.12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; rr(c, x + 6, y + 6, w - 12, h - 12, w * 0.08); c.stroke(); }
function cHandRects(n, maxRow) {
  maxRow = maxRow || 13; const rows = Math.ceil(n / maxRow), out = [], w = 128, h = 178;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / maxRow), inRow = row === rows - 1 ? n - row * maxRow : maxRow, k = i - row * maxRow;
    const gap = Math.min(w + 8, 1540 / inRow), tot = (inRow - 1) * gap + w;
    out.push([800 - tot / 2 + k * gap, 806 - (rows - 1 - row) * 120, w, h]);
  }
  return out;
}
function hitRect(rs, t) { for (let i = rs.length - 1; i >= 0; i--) { const [x, y, w, h] = rs[i]; if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) return i; } return -1; }
function cBtn(c, b) {
  c.save(); c.fillStyle = b.on === false ? 'rgba(255,255,255,.12)' : b.col || '#ffd84a'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.shadowBlur = 0;
  c.fillStyle = b.on === false ? 'rgba(255,255,255,.4)' : b.tc || '#2a1d00'; c.font = `900 ${b.fs || 32}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 2); c.restore();
}
function cBtnHit(bs, t) { return bs.find((b) => b.on !== false && t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h); }
function cTable(c, col) { const g = c.createRadialGradient(800, 470, 100, 800, 500, 1000); g.addColorStop(0, col || '#227a4c'); g.addColorStop(1, '#0c3a22'); c.fillStyle = g; c.fillRect(0, 0, 1600, 1000); }
function cChips(c, st, info) { // bandeau des joueurs
  const o = cOrder(st), n = o.length, w = Math.min(300, 1460 / n);
  o.forEach((s, i) => {
    const p = st.players[s], x = 800 - (n * w) / 2 + i * w + 4, act = st.turn === s && st.phase === 'play';
    c.fillStyle = act ? SEATS[s].c : 'rgba(0,0,0,.35)'; rr(c, x, 10, w - 8, 92, 22); c.fill();
    if (info && info.team) { c.fillStyle = info.team(s) ? '#ffd84a' : '#7ad1ff'; c.fillRect(x + 12, 16, w - 32, 6); }
    emoji(c, p.bot ? '🤖' : p.emo, x + 34, 58, 40, 0);
    c.font = `900 24px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(p.name.slice(0, 9), x + 62, 42);
    c.font = `800 21px ${FONT}`; c.fillStyle = act ? '#fff' : '#cfe'; c.fillText(info && info.line ? info.line(s) : '', x + 62, 74);
  });
}
function cPassScreen(c, st) {
  const cur = st.players[st.turn];
  c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, 380, 610, 840, 240, 40); c.fill();
  say(c, 'Passe l’appareil à ' + cur.emo + ' ' + cur.name, 200, 40, SEATS[cur.seat].c, { single: true });
  say(c, 'puis touche l’écran pour voir ton jeu', 260, 30, '#fff', { single: true, noStroke: true });
}
function cShuffle(n) { return shuffle([...Array(n).keys()]); }

/* ---------- moteur de plis commun ---------- */
function tkStart(st, lead) { st.trick = []; st.turn = lead; st.tt = 0; st.rv = false; }
function tkPlay(st, g, seat, idx) {
  const card = st.hands[seat].splice(idx, 1)[0];
  st.trick.push({ s: seat, c: card }); fx('flip');
  if (st.trick.length === cOrder(st).length) { st.tw = g.trickWinner(st); st.tt = 1.1; }
  else { st.turn = cNext(st, seat); st.rv = false; st._bt = rnd(0.6, 1.0); }
}
function tkUpdate(st, g, dt, taps) {
  if (st.tt > 0) { st.tt -= dt; if (st.tt <= 0) { const w = st.tw, tr = st.trick; g.collect(st, w, tr); fx('deal'); if (st.deal === 'done') return; if (st.hands.every((h) => !h || !h.length)) { g.endDeal(st); return; } tkStart(st, w); st._bt = rnd(0.6, 1.0); } return; }
  const cur = st.players[st.turn];
  if (cur.bot) { st._bt = (st._bt === undefined ? 0.8 : st._bt) - dt; if (st._bt <= 0) { const L = g.legal(st, st.turn); const i = g.botPlay(st, st.turn, L); tkPlay(st, g, st.turn, i); } return; }
  for (const t of taps) {
    if (t.seat >= 0 && t.seat !== cur.seat) continue;
    if (cNeedReveal(st) && !st.rv) { st.rv = true; fx('flip'); return; }
    const R = cHandRects(st.hands[st.turn].length, g.maxRow), i = hitRect(R, t);
    if (i < 0) continue;
    const L = g.legal(st, st.turn);
    if (L.includes(i)) { tkPlay(st, g, st.turn, i); return; } else fx('bad');
  }
}
function tkDraw(c, st, g, opts) {
  const vs = cViewSeat(st);
  if (st.trick) st.trick.forEach((tc) => { const [x, y] = TRICK_POS[cRel(st, vs, tc.s)]; g.drawC(c, x - 64, y - 89, 128, 178, tc.c, { hi: st.tt > 0 && tc.s === st.tw }); });
  if (vs >= 0 && st.hands && st.hands[vs]) {
    const h = st.hands[vs], R = cHandRects(h.length, g.maxRow), my = st.turn === vs && st.phase === 'play' && st.tt <= 0 && (!opts || !opts.noLegal);
    const L = my && g.legal ? g.legal(st, vs) : null;
    R.forEach(([x, y, w, hh], i) => g.drawC(c, x, y, w, hh, h[i], { dim: L && !L.includes(i), sel: opts && opts.sel && opts.sel.includes(i) }));
  } else if (st.phase === 'play' && st.players[st.turn] && !st.players[st.turn].bot) cPassScreen(c, st);
}

/* =================== BELOTE =================== */
// cartes 52 : s = couleur, r = 0 As … 12 Roi ; jeu de 32 : 7,8,9,10,V,D,R,A
const B_RANKS = [6, 7, 8, 9, 10, 11, 12, 0], B_LAB = { 0: 'A', 6: '7', 7: '8', 8: '9', 9: '10', 10: 'V', 11: 'D', 12: 'R' };
const B_TR = { 10: [8, 20], 8: [7, 14], 0: [6, 11], 9: [5, 10], 12: [4, 4], 11: [3, 3], 7: [2, 0], 6: [1, 0] };
const B_NO = { 0: [8, 11], 9: [7, 10], 12: [6, 4], 11: [5, 3], 10: [4, 2], 8: [3, 0], 7: [2, 0], 6: [1, 0] };
const bStr = (st, cd) => (cd.s === st.atout ? 100 + B_TR[cd.r][0] : B_NO[cd.r][0]);
const bVal = (st, cd) => (cd.s === st.atout ? B_TR[cd.r][1] : B_NO[cd.r][1]);
const bTeam = (s) => (s === 0 || s === 1 ? 0 : 1);
defGame({
  id: 'belote', quick: true, name: 'Belote', icon: '🂡', cat: 'cartes', min: 4, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#2e7d4f', '#0f3d26'],
  tag: 'À 4, en équipes',
  how: 'Belote classique à 4 : les joueurs face à face sont partenaires. On prend à l’atout retourné ou on choisit une autre couleur au 2e tour. Il faut fournir, couper et monter à l’atout. Belote-rebelote +20, dix de der +10. La première équipe à 501 gagne. Les robots complètent la table.',
  init(st) { st.tot = [0, 0]; st.dealer = 0; st.nd = 0; },
  round(st) { st.dealer = cNext(st, st.dealer); this.deal(st); },
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (const r of B_RANKS) deck.push({ s, r }); shuffle(deck);
    st.deck = deck; st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 5);
    st.up = deck.shift(); st.bid = 1; st.turn = cNext(st, st.dealer); st.nbid = 0; st.atout = -1; st.taker = -1; st.stage = 'bid'; st.rv = false; st._bt = 1;
    st.won = [[], []]; st.trick = []; st.tt = 0; st.msg = ''; st.belote = -1; st.last = -1;
    this.sortHands(st);
  },
  sortHands(st) { for (const h of st.hands) if (h) h.sort((a, b) => a.s - b.s || bStr(st, b) - bStr(st, a)); },
  take(st, seat, suit) {
    st.atout = suit; st.taker = seat; fx('pop'); fx('say:' + st.players[seat].name + ' prend à ' + ['pique', 'cœur', 'carreau', 'trèfle'][suit]);
    st.hands[seat].push(st.up); st.up = null;
    for (const s of cOrder(st)) while (st.hands[s].length < 8) st.hands[s].push(st.deck.shift());
    for (const s of cOrder(st)) { const h = st.hands[s]; if (h.some((c) => c.s === suit && c.r === 12) && h.some((c) => c.s === suit && c.r === 11)) st.belote = s; }
    this.sortHands(st); st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1;
  },
  botBid(st, s) {
    const h = st.hands[s], lv = st.players[s].bot, sc = (suit, extra) => { let v = 0; for (const c of h.concat(extra ? [extra] : [])) { if (c.s === suit) v += c.r === 10 ? 3 : c.r === 8 ? 2.2 : c.r === 0 ? 1.4 : 0.8; else if (c.r === 0) v += 1; } return v; };
    const th = [0, 6.2, 5.6, 5.2][lv] + rnd(-0.4, 0.4);
    if (st.bid === 1) return sc(st.up.s, st.up) >= th ? st.up.s : -1;
    let best = -1, bv = 0; for (let su = 0; su < 4; su++) { if (su === st.up.s) continue; const v = sc(su, st.up); if (v > bv) { bv = v; best = su; } }
    return bv >= th + 0.5 ? best : -1;
  },
  bidButtons(st) {
    if (st.bid === 1) return [{ x: 500, y: 470, w: 280, h: 90, label: 'Prendre ' + SUITS[st.up.s], act: st.up.s, col: '#ffd84a' }, { x: 820, y: 470, w: 280, h: 90, label: 'Passer', act: -1, col: '#cfd6e0' }];
    const bs = [0, 1, 2, 3].filter((x) => x !== st.up.s).map((su, i) => ({ x: 450 + i * 180, y: 470, w: 160, h: 90, label: SUITS[su], act: su, fs: 48, tc: isRed(su) ? '#c81e1e' : '#111', col: '#fffdf7' }));
    bs.push({ x: 990, y: 470, w: 160, h: 90, label: 'Passer', act: -1, col: '#cfd6e0', fs: 28 }); return bs;
  },
  bidAct(st, s, a) {
    if (a >= 0) return this.take(st, s, a);
    fx('tap'); st.msg = st.players[s].name + ' passe'; st.nbid++;
    if (st.nbid >= 4) { if (st.bid === 1) { st.bid = 2; st.nbid = 0; } else { st.msg = 'Personne ne prend : on redistribue'; this.deal(st); return; } }
    st.turn = cNext(st, st.turn); st.rv = false; st._bt = rnd(0.8, 1.2);
  },
  legal(st, s) {
    const h = st.hands[s], all = h.map((c, i) => i); if (!st.trick.length) return all;
    const led = st.trick[0].c.s, A = st.atout, win = this.curWin(st), partnerWins = bTeam(win.s) === bTeam(s);
    const hi = Math.max(-1, ...st.trick.filter((t) => t.c.s === A).map((t) => bStr(st, t.c)));
    const of = (f) => all.filter((i) => f(h[i]));
    if (led === A) { const tr = of((c) => c.s === A); if (!tr.length) return all; const up = tr.filter((i) => bStr(st, h[i]) > hi); return up.length ? up : tr; }
    const fol = of((c) => c.s === led); if (fol.length) return fol;
    if (partnerWins) return all;
    const tr = of((c) => c.s === A); if (!tr.length) return all;
    const up = tr.filter((i) => bStr(st, h[i]) > hi); return up.length ? up : tr;
  },
  curWin(st) { const led = st.trick[0].c.s; let best = st.trick[0]; for (const t of st.trick) { const a = t.c.s === st.atout ? 100 + bStr(st, t.c) : t.c.s === led ? bStr(st, t.c) : -1, b = best.c.s === st.atout ? 100 + bStr(st, best.c) : best.c.s === led ? bStr(st, best.c) : -1; if (a > b) best = t; } return best; },
  trickWinner(st) { return this.curWin(st).s; },
  collect(st, w, tr) { st.won[bTeam(w)].push(...tr.map((t) => t.c)); st.last = w; },
  botPlay(st, s, L) {
    const h = st.hands[s], lv = st.players[s].bot;
    if (!st.trick.length) {
      const myTeamTook = bTeam(s) === bTeam(st.taker), trumps = L.filter((i) => h[i].s === st.atout);
      if (myTeamTook && trumps.length && lv >= 2) { const j = trumps.sort((a, b) => bStr(st, h[b]) - bStr(st, h[a]))[0]; if (h[j].r === 10 || h[j].r === 8) return j; }
      const aces = L.filter((i) => h[i].r === 0 && h[i].s !== st.atout); if (aces.length) return aces[0];
      return L.sort((a, b) => bVal(st, h[a]) - bVal(st, h[b]))[0];
    }
    const win = this.curWin(st), partner = bTeam(win.s) === bTeam(s);
    const beats = (i) => { const t = st.trick.concat([{ s, c: h[i] }]); const ss = st.trick; st.trick = t; const w = this.curWin(st).s === s; st.trick = ss; return w; };
    if (partner && st.trick.length >= 2) return L.slice().sort((a, b) => ((h[a].s === st.atout) - (h[b].s === st.atout)) || (bVal(st, h[b]) - bVal(st, h[a])))[0];
    const wins = L.filter(beats);
    if (wins.length && (lv > 1 || Math.random() < 0.6)) return wins.sort((a, b) => bStr(st, h[a]) - bStr(st, h[b]))[0];
    return L.sort((a, b) => bVal(st, h[a]) - bVal(st, h[b]) || bStr(st, h[a]) - bStr(st, h[b]))[0];
  },
  endDeal(st) {
    const pts = st.won.map((w) => w.reduce((a, c) => a + bVal(st, c), 0)); pts[bTeam(st.last)] += 10;
    const T = bTeam(st.taker), D = 1 - T, bel = st.belote >= 0 ? bTeam(st.belote) : -1;
    let add = [0, 0], txt;
    if (!st.won[D].length) { add[T] = 252; txt = 'Capot !'; }
    else if (!st.won[T].length) { add[D] = 252; txt = 'Capot de la défense !'; }
    else if (pts[T] + (bel === T ? 20 : 0) > pts[D] + (bel === D ? 20 : 0)) { add = pts.slice(); txt = 'Contrat réussi (' + pts[T] + ')'; }
    else { add[D] = 162; txt = 'Dedans ! (' + pts[T] + ')'; }
    if (bel >= 0) add[bel] += 20;
    st.tot[0] += add[0]; st.tot[1] += add[1]; st.nd++;
    st.players.forEach((p) => (p.score = st.tot[bTeam(p.seat)]));
    const w = st.tot[0] >= 501 || st.tot[1] >= 501 ? (st.tot[0] >= st.tot[1] ? 0 : 1) : -1;
    if (w >= 0) { st.over = true; win(st, cOrder(st).filter((s) => bTeam(s) === w), 'Équipe ' + (w ? 'jaune' : 'bleue') + ' : ' + st.tot[w] + ' points !', 3, false); fx('big'); return; }
    win(st, [], txt + ' · ' + st.tot[0] + ' à ' + st.tot[1], 2.8, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    if (st.stage === 'bid') {
      const cur = st.players[st.turn];
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bidAct(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.bidButtons(st), t); if (b) { this.bidAct(st, st.turn, b.act); return; } }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, B_LAB[cd.r], SUITS[cd.s], isRed(cd.s), Object.assign({ gold: this._st && cd.s === this._st.atout }, o)); },
  draw(c, st) {
    cTable(c); if (!st.hands) return; this._st = st;
    cChips(c, st, { team: (s) => bTeam(s) === 1, line: (s) => (st.taker === s ? '★ preneur · ' : '') + (st.dealer === s ? 'donne' : '') });
    say(c, 'Bleus ' + st.tot[0] + ' · Jaunes ' + st.tot[1] + (st.atout >= 0 ? '   ·   Atout ' + SUITS[st.atout] : ''), -360, 30, '#fff', { single: true, noStroke: true });
    if (st.stage === 'bid') {
      if (st.up) this.drawC(c, 736, 200, 128, 178, st.up, { hi: 1 });
      const vs = cViewSeat(st);
      if (vs >= 0) { cHandRects(st.hands[vs].length).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i])); if (vs === st.turn && st.phase === 'play') this.bidButtons(st).forEach((b) => cBtn(c, b)); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      say(c, st.msg || (st.bid === 1 ? 'Premier tour : prendre ?' : 'Deuxième tour : choisir l’atout'), -110, 32, '#ffd84a', { single: true });
      return;
    }
    tkDraw(c, st, this);
  },
});

/* =================== TAROT =================== */
// couleurs 0-3 rangs 1-14 (V=11 C=12 D=13 R=14) ; atouts s=4 r=1..21 ; excuse s=4 r=0
const T_LAB = (cd) => cd.s === 4 ? (cd.r ? String(cd.r) : '★') : ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'C', 'D', 'R'][cd.r];
const tOud = (cd) => cd.s === 4 && (cd.r === 0 || cd.r === 1 || cd.r === 21);
const tVal = (cd) => (tOud(cd) ? 4.5 : cd.s < 4 && cd.r >= 11 ? cd.r - 9.5 : 0.5);
const T_BIDS = ['Passe', 'Petite', 'Garde', 'Garde sans', 'Garde contre'], T_MULT = [0, 1, 2, 4, 6];
defGame({
  id: 'tarot', quick: true, name: 'Tarot', icon: '🃏', cat: 'cartes', min: 4, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', maxRow: 12, ...CARDS_LAND,
  grad: ['#7a4cc2', '#2b1650'],
  tag: 'À 4, preneur contre défense',
  how: 'Tarot à 4 : enchères Petite, Garde, Garde sans, Garde contre. Le preneur joue seul contre les trois autres. Il faut fournir, sinon couper, et toujours monter à l’atout. L’Excuse se joue à tout moment. Objectif selon les bouts : 56, 51, 41 ou 36 points. 5 donnes, le meilleur total gagne.',
  init(st) { st.tot = [0, 0, 0, 0]; st.dealer = 0; st.nd = 0; },
  round(st) { st.dealer = cNext(st, st.dealer); this.deal(st); },
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 14; r++) deck.push({ s, r }); for (let r = 0; r <= 21; r++) deck.push({ s: 4, r }); shuffle(deck);
    st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 18); st.chien = deck;
    st.best = 0; st.taker = -1; st.turn = cNext(st, st.dealer); st.nbid = 0; st.stage = 'bid'; st.rv = false; st._bt = 1;
    st.wonT = []; st.wonD = []; st.trick = []; st.tt = 0; st.msg = ''; st.sel = []; this.sortHands(st);
  },
  sortHands(st) { for (const h of st.hands) if (h) h.sort((a, b) => (a.s === 4 ? 9 : a.s) - (b.s === 4 ? 9 : b.s) || a.r - b.r); },
  bidButtons(st) { return [0, 1, 2, 3, 4].map((k, i) => ({ x: 320 + i * 196, y: 470, w: 176, h: 80, label: T_BIDS[k], act: k, on: k === 0 || k > st.best, fs: 25, col: k ? '#ffd84a' : '#cfd6e0' })); },
  botBid(st, s) {
    const h = st.hands[s], lv = st.players[s].bot;
    let v = 0; for (const c of h) { if (tOud(c)) v += 4; else if (c.s === 4) v += c.r >= 15 ? 1.6 : 1; else if (c.r === 14) v += 2.2; else if (c.r === 13) v += 1; }
    v += rnd(-2, 2) * (4 - lv) / 3;
    const want = v < 13 ? 0 : v < 17.5 ? 1 : v < 22 ? 2 : v < 27 ? 3 : 4;
    return want > st.best ? want : 0;
  },
  bidAct(st, s, k) {
    if (k > st.best) { st.best = k; st.taker = s; st.msg = st.players[s].name + ' : ' + T_BIDS[k]; fx('pop'); fx('say:' + T_BIDS[k]); }
    else { st.msg = st.players[s].name + ' passe'; fx('tap'); }
    st.nbid++;
    if (st.nbid >= 4) {
      if (st.taker < 0) { st.msg = 'Tout le monde passe : on redistribue'; this.deal(st); return; }
      const T = st.taker;
      if (st.best <= 2) { st.hands[T].push(...st.chien); st.chien = []; this.sortHands(st); st.stage = 'ecart'; st.turn = T; st.rv = false; st._bt = 1.2; st.sel = []; return; }
      if (st.best === 3) st.wonT.push(...st.chien); else st.wonD.push(...st.chien); st.chien = [];
      st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1; return;
    }
    st.turn = cNext(st, st.turn); st.rv = false; st._bt = rnd(0.8, 1.3);
  },
  canDiscard(cd) { return !(cd.s === 4) && cd.r !== 14; },
  finishEcart(st, idx) {
    const h = st.hands[st.taker]; idx.sort((a, b) => b - a).forEach((i) => st.wonT.push(h.splice(i, 1)[0]));
    st.stage = 'play'; st.sel = []; fx('deal'); tkStart(st, cNext(st, st.dealer)); st._bt = 1;
  },
  botEcart(st) { const h = st.hands[st.taker]; const ids = h.map((c, i) => i).filter((i) => this.canDiscard(h[i])).sort((a, b) => tVal(h[a]) - tVal(h[b]) || h.filter((x) => x.s === h[a].s).length - h.filter((x) => x.s === h[b].s).length); return ids.slice(0, 6); },
  ledSuit(st) { const t = st.trick.find((x) => !(x.c.s === 4 && x.c.r === 0)); return t ? t.c.s : -1; },
  legal(st, s) {
    const h = st.hands[s], all = h.map((c, i) => i), L = this.ledSuit(st); if (L < 0) return all;
    const exc = all.filter((i) => h[i].s === 4 && h[i].r === 0), hiT = Math.max(0, ...st.trick.filter((t) => t.c.s === 4 && t.c.r > 0).map((t) => t.c.r));
    const trumps = all.filter((i) => h[i].s === 4 && h[i].r > 0), up = trumps.filter((i) => h[i].r > hiT);
    if (L < 4) { const fol = all.filter((i) => h[i].s === L); if (fol.length) return fol.concat(exc); }
    if (trumps.length) return (up.length ? up : trumps).concat(exc);
    return all;
  },
  trickWinner(st) {
    const L = this.ledSuit(st); let best = null, bv = -1;
    for (const t of st.trick) { const c = t.c; const v = c.s === 4 && c.r > 0 ? 100 + c.r : c.s === L ? c.r : -1; if (v > bv) { bv = v; best = t; } }
    return best ? best.s : st.trick[0].s;
  },
  collect(st, w, tr) {
    const takerSide = (s) => s === st.taker;
    for (const t of tr) { const exc = t.c.s === 4 && t.c.r === 0, toT = exc ? takerSide(t.s) : takerSide(w); (toT ? st.wonT : st.wonD).push(t.c); }
  },
  botPlay(st, s, L) {
    const h = st.hands[s], lv = st.players[s].bot, iAmT = s === st.taker;
    if (!st.trick.length) {
      const kings = L.filter((i) => h[i].s < 4 && h[i].r === 14); if (kings.length && lv >= 2) return kings[0];
      if (iAmT) { const t = L.filter((i) => h[i].s === 4 && h[i].r > 0).sort((a, b) => h[b].r - h[a].r); if (t.length > 5 && lv >= 2) return t[0]; }
      return L.filter((i) => !(h[i].s === 4 && h[i].r < 2)).sort((a, b) => tVal(h[a]) - tVal(h[b]) || h[a].r - h[b].r)[0] ?? L[0];
    }
    const cur = this.trickWinner(st), allyWins = (cur === st.taker) === iAmT;
    const beats = (i) => { const ss = st.trick; st.trick = ss.concat([{ s, c: h[i] }]); const w = this.trickWinner(st) === s; st.trick = ss; return w; };
    const petit = L.find((i) => h[i].s === 4 && h[i].r === 1);
    if (petit !== undefined && L.length > 1) { const others = L.filter((i) => i !== petit); if (!beats(petit) || st.trick.length < 3) return others.sort((a, b) => tVal(h[a]) - tVal(h[b]))[0]; }
    if (allyWins && st.trick.length >= 2) return L.slice().sort((a, b) => ((h[a].s === 4) - (h[b].s === 4)) || (tVal(h[b]) - tVal(h[a])))[0];
    const w = L.filter(beats);
    if (w.length) return w.sort((a, b) => (h[a].s === 4 ? h[a].r : 0) - (h[b].s === 4 ? h[b].r : 0) || h[a].r - h[b].r)[0];
    return L.slice().sort((a, b) => tVal(h[a]) - tVal(h[b]) || h[a].r - h[b].r)[0];
  },
  endDeal(st) {
    const pts = st.wonT.reduce((a, c) => a + tVal(c), 0), bouts = st.wonT.filter(tOud).length, need = [56, 51, 41, 36][bouts];
    const diff = pts - need, ok = diff >= 0, sc = Math.round((25 + Math.abs(diff)) * T_MULT[st.best]) * (ok ? 1 : -1);
    for (const s of cOrder(st)) st.tot[s] += s === st.taker ? 3 * sc : -sc;
    st.players.forEach((p) => (p.score = st.tot[p.seat])); st.nd++;
    const txt = (ok ? 'Fait de ' : 'Chuté de ') + Math.abs(Math.round(diff)) + ' (' + bouts + ' bout' + (bouts > 1 ? 's' : '') + ', ' + Math.round(pts) + ' pts)';
    if (st.nd >= 5) { const best = Math.max(...cOrder(st).map((s) => st.tot[s])), ws = cOrder(st).filter((s) => st.tot[s] === best); st.over = true; win(st, ws, ws.map((s) => pname(st, s)).join(' & ') + ' gagne' + (ws.length > 1 ? 'nt' : '') + ' (' + best + ')', 3, false); fx('big'); return; }
    win(st, [], txt, 3, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    const cur = st.players[st.turn];
    if (st.stage === 'bid') {
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bidAct(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.bidButtons(st), t); if (b) { this.bidAct(st, st.turn, b.act); return; } }
      return;
    }
    if (st.stage === 'ecart') {
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.finishEcart(st, this.botEcart(st)); return; }
      for (const t of taps) {
        if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
        if (st.sel.length === 6 && t.x > 630 && t.x < 970 && t.y > 440 && t.y < 520) { this.finishEcart(st, st.sel.slice()); return; }
        const h = st.hands[st.taker], i = hitRect(cHandRects(h.length, this.maxRow), t); if (i < 0) continue;
        if (st.sel.includes(i)) st.sel = st.sel.filter((x) => x !== i); else if (st.sel.length < 6 && this.canDiscard(h[i])) st.sel.push(i); else fx('bad');
        fx('tap'); return;
      }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, T_LAB(cd), cd.s === 4 ? (cd.r ? '✦' : '🎭') : SUITS[cd.s], cd.s < 4 && isRed(cd.s), Object.assign({ gold: cd.s === 4 }, o)); },
  draw(c, st) {
    cTable(c, '#5a2b8a'); if (!st.hands) return;
    cChips(c, st, { line: (s) => (st.taker === s ? '★ ' + T_BIDS[st.best] : '') + ' · ' + st.tot[s] });
    say(c, 'Donne ' + Math.min(5, st.nd + 1) + '/5' + (st.taker >= 0 && st.stage !== 'bid' ? '   ·   ' + st.players[st.taker].name + ' : ' + T_BIDS[st.best] : ''), -360, 30, '#fff', { single: true, noStroke: true });
    const vs = cViewSeat(st);
    if (st.stage === 'bid') {
      for (let i = 0; i < 6; i++) drawBackGen(c, 560 + i * 82, 240, 84, 118);
      if (vs >= 0) { cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i])); if (vs === st.turn && st.phase === 'play') this.bidButtons(st).forEach((b) => cBtn(c, b)); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      say(c, st.msg || 'Enchères', -120, 32, '#ffd84a', { single: true });
      return;
    }
    if (st.stage === 'ecart') {
      if (vs === st.taker) {
        tkDraw(c, st, this, { sel: st.sel, noLegal: true });
        say(c, 'Écarte 6 cartes (ni roi ni atout) : ' + st.sel.length + '/6', -140, 32, '#ffd84a', { single: true });
        if (st.sel.length === 6) cBtn(c, { x: 630, y: 440, w: 340, h: 80, label: 'Écarter', fs: 34 });
      } else say(c, st.players[st.taker].name + ' fait son écart…', -60, 34, '#fff', { single: true });
      if (vs !== st.taker && st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      return;
    }
    tkDraw(c, st, this);
  },
});

/* =================== BARBU =================== */
const BB = [
  { k: 'plis', n: 'Pas de plis', d: '−2 par pli' }, { k: 'coeurs', n: 'Pas de cœurs', d: '−2 par cœur, l’as −6' }, { k: 'dames', n: 'Pas de dames', d: '−6 par dame' },
  { k: 'barbu', n: 'Pas le Barbu', d: 'Roi de cœur : −20' }, { k: 'derniers', n: '2 derniers plis', d: 'avant-dernier −10, dernier −20' }, { k: 'salade', n: 'Salade', d: 'tout à la fois' }, { k: 'reussite', n: 'Réussite', d: 'poser en suite depuis les valets : +40, +20, +10' },
];
const bbStr = (cd) => (cd.r === 0 ? 14 : cd.r + 1);
const BB_LAB = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
defGame({
  id: 'barbu', quick: true, name: 'Barbu', icon: '🤴', cat: 'cartes', min: 4, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', maxRow: 13, ...CARDS_LAND,
  grad: ['#c0392b', '#4a0f0a'],
  tag: '7 contrats, évite les points',
  how: 'Chaque donne, le donneur choisit un contrat parmi ceux qui restent : pas de plis, pas de cœurs, pas de dames, pas le Barbu (roi de cœur), pas les 2 derniers plis, la Salade (tout à la fois) ou la Réussite. Il faut fournir à la couleur demandée. Après les 7 contrats, le plus haut total gagne.',
  init(st) { st.tot = [0, 0, 0, 0]; st.left = BB.map((b) => b.k); st.dealer = cOrder(st)[3]; },
  round(st) { st.dealer = cNext(st, st.dealer); this.deal(st); },
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) deck.push({ s, r }); shuffle(deck);
    st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 13).sort((a, b) => a.s - b.s || bbStr(a) - bbStr(b));
    st.stage = 'choose'; st.turn = st.dealer; st.rv = false; st._bt = 1.2; st.k = null; st.pen = [0, 0, 0, 0]; st.ntr = 0; st.trick = []; st.tt = 0; st.rows = [[], [], [], []]; st.fin = [];
  },
  chooseButtons(st) { return BB.filter((b) => st.left.includes(b.k)).map((b, i) => ({ x: i % 2 ? 810 : 450, y: 200 + Math.floor(i / 2) * 92, w: 340, h: 78, label: b.n, act: b.k, fs: 27 })); },
  choose(st, k) {
    st.k = k; st.left = st.left.filter((x) => x !== k); fx('pop'); fx('say:' + BB.find((b) => b.k === k).n);
    if (k === 'reussite') { st.stage = 'reussite'; st.turn = cNext(st, st.dealer); st.rv = false; st._bt = 1; return; }
    st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1;
  },
  botChoose(st, s) { const h = st.hands[s], hi = h.filter((c) => bbStr(c) >= 11).length, hearts = h.filter((c) => c.s === 1).length; const pref = hi <= 2 ? 'plis' : hearts <= 2 ? 'coeurs' : !h.some((c) => c.r === 11) ? 'dames' : !h.some((c) => c.s === 1 && c.r === 12) ? 'barbu' : 'reussite'; return st.left.includes(pref) ? pref : pick(st.left); },
  legal(st, s) { const h = st.hands[s], all = h.map((c, i) => i); if (!st.trick.length) return all; const led = st.trick[0].c.s, f = all.filter((i) => h[i].s === led); return f.length ? f : all; },
  trickWinner(st) { const led = st.trick[0].c.s; let b = st.trick[0]; for (const t of st.trick) if (t.c.s === led && bbStr(t.c) > bbStr(b.c)) b = t; return b.s; },
  penOf(st, tr, last2) {
    const k = st.k, sal = k === 'salade'; let p = 0;
    if (k === 'plis' || sal) p -= 2;
    if (k === 'coeurs' || sal) for (const t of tr) if (t.c.s === 1) p -= t.c.r === 0 ? 6 : 2;
    if (k === 'dames' || sal) for (const t of tr) if (t.c.r === 11) p -= 6;
    if (k === 'barbu' || sal) for (const t of tr) if (t.c.s === 1 && t.c.r === 12) p -= 20;
    if ((k === 'derniers' || sal) && last2) p -= last2 === 2 ? 20 : 10;
    return p;
  },
  collect(st, w, tr) {
    st.ntr++; const last2 = st.ntr === 13 ? 2 : st.ntr === 12 ? 1 : 0;
    st.pen[w] += this.penOf(st, tr, last2);
    const gone = (f) => st.hands.every((h) => !h || !h.some(f));
    const early = (st.k === 'dames' && gone((c) => c.r === 11)) || (st.k === 'barbu' && gone((c) => c.s === 1 && c.r === 12)) || (st.k === 'coeurs' && gone((c) => c.s === 1));
    if (early) { st.hands.forEach((h) => h && (h.length = 0)); }
  },
  botPlay(st, s, L) {
    const h = st.hands[s], danger = (c) => (c.s === 1 && c.r === 12 ? 50 : c.r === 11 && (st.k === 'dames' || st.k === 'salade') ? 30 : c.s === 1 && (st.k === 'coeurs' || st.k === 'salade') ? 10 + bbStr(c) : 0) + bbStr(c);
    if (!st.trick.length) return L.slice().sort((a, b) => bbStr(h[a]) - bbStr(h[b]))[0];
    const led = st.trick[0].c.s, follow = h[L[0]].s === led;
    if (!follow) return L.slice().sort((a, b) => danger(h[b]) - danger(h[a]))[0];
    const top = Math.max(...st.trick.filter((t) => t.c.s === led).map((t) => bbStr(t.c)));
    const under = L.filter((i) => bbStr(h[i]) < top);
    if (under.length) return under.sort((a, b) => bbStr(h[b]) - bbStr(h[a]))[0];
    return L.slice().sort((a, b) => (st.trick.length === 3 ? bbStr(h[b]) - bbStr(h[a]) : bbStr(h[a]) - bbStr(h[b])))[0];
  },
  rLegal(st, s) {
    const h = st.hands[s];
    return h.map((c, i) => i).filter((i) => { const c = h[i], row = st.rows[c.s]; if (c.r === 10) return !row.length; if (!row.length) return false; const lo = Math.min(...row), hi = Math.max(...row); const v = c.r === 0 ? 13 : c.r; return v === hi + 1 || v === lo - 1; });
  },
  rPlay(st, s, i) {
    if (i >= 0) { const c = st.hands[s].splice(i, 1)[0]; st.rows[c.s].push(c.r === 0 ? 13 : c.r); fx('flip'); if (!st.hands[s].length) { st.fin.push(s); fx('pop'); } } else fx('tap');
    const o = cOrder(st).filter((x) => st.hands[x].length);
    if (st.fin.length >= 3 || !o.length) { const gains = [40, 20, 10, 0]; st.fin.forEach((x, k) => (st.pen[x] += gains[k])); return this.endDeal(st); }
    let n = cNext(st, s); while (!st.hands[n].length) n = cNext(st, n); st.turn = n; st.rv = false; st._bt = rnd(0.6, 1.0);
  },
  endDeal(st) {
    for (const s of cOrder(st)) st.tot[s] += st.pen[s];
    st.players.forEach((p) => (p.score = st.tot[p.seat]));
    const name = BB.find((b) => b.k === st.k).n, worst = cOrder(st).sort((a, b) => st.pen[a] - st.pen[b])[0];
    if (!st.left.length) { const best = Math.max(...cOrder(st).map((s) => st.tot[s])), ws = cOrder(st).filter((s) => st.tot[s] === best); st.over = true; win(st, ws, ws.map((s) => pname(st, s)).join(' & ') + ' gagne' + (ws.length > 1 ? 'nt' : '') + ' (' + best + ')', 3, false); fx('big'); return; }
    win(st, [], name + ' : ' + (st.k === 'reussite' ? pname(st, st.fin[0]) + ' finit 1er' : pname(st, worst) + ' prend ' + st.pen[worst]), 2.8, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    const cur = st.players[st.turn];
    if (st.stage === 'choose') {
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.choose(st, this.botChoose(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.chooseButtons(st), t); if (b) { this.choose(st, b.act); return; } }
      return;
    }
    if (st.stage === 'reussite') {
      const L = this.rLegal(st, st.turn);
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.rPlay(st, st.turn, L.length ? L.sort((a, b) => Math.abs(st.hands[st.turn][a].r - 6) - Math.abs(st.hands[st.turn][b].r - 6))[0] : -1); return; }
      if (!L.length && (!cNeedReveal(st) || st.rv)) { st._bt -= dt; if (st._bt <= 0) this.rPlay(st, st.turn, -1); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const i = hitRect(cHandRects(st.hands[st.turn].length, this.maxRow), t); if (i >= 0 && L.includes(i)) { this.rPlay(st, st.turn, i); return; } if (i >= 0) fx('bad'); }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, BB_LAB[cd.r], SUITS[cd.s], isRed(cd.s), Object.assign({ gold: cd.s === 1 && cd.r === 12 }, o)); },
  draw(c, st) {
    cTable(c, '#7a2a20'); if (!st.hands) return;
    cChips(c, st, { line: (s) => st.tot[s] + (st.pen[s] ? ' (' + st.pen[s] + ')' : '') + (st.dealer === s ? ' · donne' : '') });
    const K = st.k && BB.find((b) => b.k === st.k);
    say(c, K ? K.n + ' · ' + K.d : 'Contrats restants : ' + st.left.length + '/7', -360, 28, '#fff', { single: true, noStroke: true });
    const vs = cViewSeat(st);
    if (st.stage === 'choose') {
      if (vs >= 0) cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i]));
      if (vs === st.turn && st.phase === 'play') { say(c, 'Choisis le contrat', -300, 34, '#ffd84a', { single: true }); this.chooseButtons(st).forEach((b) => cBtn(c, b)); }
      else if (vs < 0 && st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      else say(c, st.players[st.turn].name + ' choisit le contrat…', -60, 34, '#fff', { single: true });
      return;
    }
    if (st.stage === 'reussite') {
      for (let s = 0; s < 4; s++) { const row = st.rows[s].slice().sort((a, b) => a - b); row.forEach((v, k) => drawCardGen(c, 800 - row.length * 28 + k * 56 - 30, 150 + s * 100, 60, 84, BB_LAB[v === 13 ? 0 : v], SUITS[s], isRed(s))); }
      if (vs >= 0) { const L = vs === st.turn ? this.rLegal(st, vs) : null; cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i], { dim: L && !L.includes(i) })); if (L && !L.length && st.phase === 'play') say(c, 'Aucune carte possible : tu passes', 80, 30, '#ffd84a', { single: true }); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      return;
    }
    tkDraw(c, st, this);
  },
});

/* =================== RÉUSSITE (Klondike) =================== */
const KL = { cw: 150, ch: 208, x0: 198, gx: 172, ty: 272 };
function klNew(seed) {
  const d = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) d.push({ s, r }); shuffle(d);
  const tab = []; for (let i = 0; i < 7; i++) { tab.push(d.splice(0, i + 1).map((c, k) => ({ c, up: k === i }))); }
  return { tab, stock: d, waste: [], moves: 0 };
}
const klCol = (c) => (isRed(c.s) ? 1 : 0);
function klCanTab(pb, c, col) { const t = pb.tab[col]; if (!t.length) return c.r === 12; const top = t[t.length - 1]; return top.up && klCol(top.c) !== klCol(c) && top.c.r === c.r + 1; }
function klOff(pb, col) { const t = pb.tab[col], n = t.length, down = t.filter((x) => !x.up).length, sp = Math.min(54, (1000 - KL.ty - KL.ch - 16) / Math.max(1, n - 1)); return { n, down, sp, dsp: Math.min(20, sp) }; }
function klCardY(pb, col, k) { const t = pb.tab[col], o = klOff(pb, col); let y = KL.ty; for (let i = 0; i < k; i++) y += t[i].up ? o.sp : o.dsp; return y; }
function klDrawBoard(c, pb, found, fx0, opts) {
  drawBackGenOrEmpty(c, KL.x0, 40, pb.stock.length);
  if (pb.waste.length) { const w = pb.waste[pb.waste.length - 1]; drawCardGen(c, KL.x0 + KL.gx, 40, KL.cw, KL.ch, BB_LAB[w.r], SUITS[w.s], isRed(w.s)); }
  else { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; rr(c, KL.x0 + KL.gx, 40, KL.cw, KL.ch, 14); c.stroke(); }
  for (let col = 0; col < 7; col++) {
    const x = KL.x0 + col * KL.gx, t = pb.tab[col];
    if (!t.length) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; rr(c, x, KL.ty, KL.cw, KL.ch, 14); c.stroke(); }
    t.forEach((e, k) => { const y = klCardY(pb, col, k); if (e.up) drawCardGen(c, x, y, KL.cw, KL.ch, BB_LAB[e.c.r], SUITS[e.c.s], isRed(e.c.s), { hi: opts && opts.hint && opts.hint[0] === col && opts.hint[1] === k }); else drawBackGen(c, x, y, KL.cw, KL.ch); });
  }
}
function drawBackGenOrEmpty(c, x, y, n) { if (n) { drawBackGen(c, x, y, KL.cw, KL.ch); c.font = `900 30px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(n, x + KL.cw / 2, y + KL.ch / 2 + 10); } else { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; rr(c, x, y, KL.cw, KL.ch, 14); c.stroke(); emoji(c, '↻', x + KL.cw / 2, y + KL.ch / 2, 60, 0); } }
// tap automatique : renvoie true si un coup a été joué
function klTap(pb, t, found) {
  // pioche
  if (t.x >= KL.x0 && t.x <= KL.x0 + KL.cw && t.y >= 40 && t.y <= 40 + KL.ch) { if (pb.stock.length) pb.waste.push(pb.stock.pop()); else { pb.stock = pb.waste.reverse(); pb.waste = []; } pb.moves++; fx('flip'); return true; }
  // défausse
  if (t.x >= KL.x0 + KL.gx && t.x <= KL.x0 + KL.gx + KL.cw && t.y >= 40 && t.y <= 40 + KL.ch && pb.waste.length) {
    const c = pb.waste[pb.waste.length - 1];
    if (found.put(c)) { pb.waste.pop(); pb.moves++; fx('pop'); return true; }
    for (let col = 0; col < 7; col++) if (klCanTab(pb, c, col)) { pb.waste.pop(); pb.tab[col].push({ c, up: true }); pb.moves++; fx('flip'); return true; }
    fx('bad'); return false;
  }
  // colonnes
  for (let col = 0; col < 7; col++) {
    const x = KL.x0 + col * KL.gx; if (t.x < x || t.x > x + KL.cw) continue;
    const T = pb.tab[col]; for (let k = T.length - 1; k >= 0; k--) {
      const y = klCardY(pb, col, k); if (t.y < y || t.y > y + KL.ch) continue;
      const e = T[k];
      if (!e.up) { if (k === T.length - 1) { e.up = true; fx('flip'); return true; } return false; }
      if (k === T.length - 1 && found.put(e.c)) { T.pop(); klFlip(pb, col); pb.moves++; fx('pop'); return true; }
      for (let d = 1; d <= 7; d++) { const to = (col + d) % 7; if (to === col) continue; if (klCanTab(pb, e.c, to)) { const mv = T.splice(k); pb.tab[to].push(...mv); klFlip(pb, col); pb.moves++; fx('flip'); return true; } }
      fx('bad'); return false;
    }
  }
  return false;
}
function klFlip(pb, col) { const T = pb.tab[col]; if (T.length && !T[T.length - 1].up) T[T.length - 1].up = true; }
function klBotMove(pb, found) { // un coup « raisonnable » pour un robot
  if (pb.waste.length && found.put(pb.waste[pb.waste.length - 1], true)) { found.put(pb.waste.pop()); return 'f'; }
  for (let col = 0; col < 7; col++) { const T = pb.tab[col]; if (T.length && T[T.length - 1].up && found.put(T[T.length - 1].c, true)) { found.put(T.pop().c); klFlip(pb, col); return 'f'; } }
  for (let col = 0; col < 7; col++) { const T = pb.tab[col], k = T.findIndex((e) => e.up); if (k <= 0) continue; for (let to = 0; to < 7; to++) if (to !== col && klCanTab(pb, T[k].c, to)) { pb.tab[to].push(...T.splice(k)); klFlip(pb, col); return 't'; } }
  if (pb.waste.length) { const c = pb.waste[pb.waste.length - 1]; for (let to = 0; to < 7; to++) if (klCanTab(pb, c, to) && (c.r !== 12 || pb.tab.some((T) => T.length && !T[0].up))) { pb.waste.pop(); pb.tab[to].push({ c, up: true }); return 't'; } }
  if (pb.stock.length || pb.waste.length) { if (pb.stock.length) pb.waste.push(pb.stock.pop()); else { pb.stock = pb.waste.reverse(); pb.waste = []; } return 'd'; }
  return null;
}
defGame({
  id: 'reussite', name: 'Réussite', icon: '🂮', cat: 'cartes', min: 1, max: 1, humans: [1, 1], target: 999, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#1f8a5c', '#0b3b27'],
  tag: 'Le solitaire classique',
  how: 'Range toutes les cartes par couleur de l’As au Roi en haut à droite. Dans les colonnes, on descend en alternant rouge et noir ; seul un Roi va sur une colonne vide. Touche une carte : elle part toute seule à la meilleure place. Touche la pioche pour tirer une carte.',
  round(st) { st.pb = klNew(); st.F = [[], [], [], []]; st.t = 0; st.stuck = 0; },
  found(st) { return { put: (c, test) => { const f = st.F[c.s]; const ok = f.length === c.r; if (ok && !test) f.push(c); return ok; } }; },
  update(st, dt, pr, held, taps) {
    st.t += dt;
    for (const t of taps) {
      if (t.x > 560 && t.y < 210 && t.y > 40 && st.pb.stock.length + st.pb.waste.length === 0 && st.pb.tab.every((T) => T.every((e) => e.up))) { this.auto = true; }
      klTap(st.pb, t, this.found(st));
    }
    if (st.pb.stock.length + st.pb.waste.length === 0 && st.pb.tab.every((T) => T.every((e) => e.up))) { st.aut = (st.aut || 0) + dt; if (st.aut > 0.12) { st.aut = 0; klBotMove(st.pb, this.found(st)); } }
    if (st.F.every((f) => f.length === 13)) { st.over = true; st.players[0].score = 1; win(st, [0], 'Gagné en ' + Math.round(st.t) + ' s et ' + st.pb.moves + ' coups !', 3, false); fx('big'); }
  },
  draw(c, st) {
    cTable(c, '#1f7a4c'); if (!st.pb) return;
    for (let s = 0; s < 4; s++) { const x = KL.x0 + (3 + s) * KL.gx, f = st.F[s]; if (f.length) { const k = f[f.length - 1]; drawCardGen(c, x, 40, KL.cw, KL.ch, BB_LAB[k.r], SUITS[k.s], isRed(k.s)); } else { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; rr(c, x, 40, KL.cw, KL.ch, 14); c.stroke(); c.font = `60px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.3)'; c.fillText(SUITS[s], x + KL.cw / 2, 40 + KL.ch / 2 + 20); } }
    klDrawBoard(c, st.pb);
    say(c, '⏱ ' + Math.round(st.t || 0) + ' s · ' + st.pb.moves + ' coups', 470, 26, 'rgba(255,255,255,.8)', { single: true, noStroke: true });
  },
});

/* ---------- RÉUSSITE COURSE : fondations communes ---------- */
defGame({
  id: 'reussite-course', name: 'Réussite Course', icon: '🏁', cat: 'cartes', min: 2, max: 4, onlineMax: 4, humans: [1, 1], target: 999, input: 'tap', fixedView: true, music: 'quirky', ...CARDS_LAND,
  grad: ['#e8a33d', '#1f6e4a'],
  tag: 'Chacun son jeu, piles communes',
  how: 'Chacun a sa propre réussite, mais les piles du haut sont COMMUNES : un As commence une nouvelle pile, et n’importe qui peut y poser la carte suivante. Chaque carte posée en haut rapporte 1 point. Sois plus rapide que les autres pour leur piquer les places ! 4 minutes. Ici contre des robots, ou chacun sur son téléphone en ligne.',
  round(st) { st.boards = st.players.map(() => klNew()); st.F = []; st.t = 240; st.players.forEach((p) => { p.score = 0; p._bt = rnd(1, 2); }); },
  found(st, s) { return { put: (c, test) => { const f = st.F.find((f) => f.s === c.s && f.r === c.r - 1); if (c.r === 0) { if (!test) { st.F.push({ s: c.s, r: 0, o: s }); st.players[s].score++; } return true; } if (!f) return false; if (!test) { f.r = c.r; f.o = s; st.players[s].score++; } return true; } }; },
  update(st, dt, pr, held, taps) {
    st.t -= dt;
    for (const p of st.players) if (p.bot) { p._bt -= dt; if (p._bt <= 0) { const m = klBotMove(st.boards[p.seat], this.found(st, p.seat)); p._bt = m === 'f' ? [0, 1.6, 1.1, 0.7][p.bot] : m === 'd' ? [0, 0.9, 0.6, 0.4][p.bot] : [0, 1.3, 0.9, 0.6][p.bot]; } }
    const me = E.mode === 'local' ? st.players.find((p) => !p.bot) : null;
    for (const t of taps) { const s = t.seat >= 0 ? t.seat : me ? me.seat : -1; if (s < 0) continue; klTap(st.boards[s], { x: t.x, y: t.y + 0 }, this.found(st, s)); }
    if (st.t <= 0 || st.F.length === 4 * st.players.length && st.F.every((f) => f.r === 12)) {
      const best = Math.max(...st.players.map((p) => p.score)), ws = st.players.filter((p) => p.score === best).map((p) => p.seat);
      st.over = true; win(st, ws, ws.map((s) => pname(st, s)).join(' & ') + ' : ' + best + ' cartes posées !', 3, false); fx('big');
    }
  },
  draw(c, st) {
    cTable(c, '#1f6e4a'); if (!st.boards) return;
    const vs = E.mode === 'local' ? (st.players.find((p) => !p.bot) || st.players[0]).seat : E.mySeat;
    c.save(); c.translate(0, 0);
    // fondations communes (petites) sur la droite du haut
    const F = st.F.slice(-16);
    F.forEach((f, i) => { const x = 560 + (i % 8) * 122, y = 14 + Math.floor(i / 8) * 124; drawCardGen(c, x, y, 86, 116, BB_LAB[f.r], SUITS[f.s], isRed(f.s)); c.fillStyle = SEATS[f.o].c; c.beginPath(); c.arc(x + 78, y + 8, 11, 0, TAU); c.fill(); });
    c.restore();
    c.save(); c.translate(0, 0); c.scale(1, 1);
    const pb = st.boards[vs];
    // pioche et défausse du joueur, plateau décalé
    c.save(); c.translate(0, 0); klDrawBoardCourse(c, pb); c.restore();
    c.restore();
    say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)) + ' s   ·   ' + st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.score).join('   '), 475, 26, '#fff', { single: true, noStroke: true });
  },
});
function klDrawBoardCourse(c, pb) {
  // même disposition que le solitaire : pioche à gauche, défausse, colonnes en dessous
  drawBackGenOrEmpty(c, KL.x0, 40, pb.stock.length);
  if (pb.waste.length) { const w = pb.waste[pb.waste.length - 1]; drawCardGen(c, KL.x0 + KL.gx, 40, KL.cw, KL.ch, BB_LAB[w.r], SUITS[w.s], isRed(w.s)); }
  for (let col = 0; col < 7; col++) { const x = KL.x0 + col * KL.gx, t = pb.tab[col]; if (!t.length) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; rr(c, x, KL.ty, KL.cw, KL.ch, 14); c.stroke(); } t.forEach((e, k) => { const y = klCardY(pb, col, k); if (e.up) drawCardGen(c, x, y, KL.cw, KL.ch, BB_LAB[e.c.r], SUITS[e.c.s], isRed(e.c.s)); else drawBackGen(c, x, y, KL.cw, KL.ch); }); }
}

'use strict';
/* ===== MAHJONG (solitaire et chacun son tour) ===== */
// types : 0-8 ronds, 9-17 bambous, 18-26 caractères, 27-30 vents, 31-33 dragons, 34 fleurs (toutes s'associent), 35 saisons
const MJ_W = 118, MJ_H = 146, MJ_DX = -12, MJ_DY = -16;
const MJ_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'], MJ_WIND = ['東', '南', '西', '北'], MJ_FL = ['🌸', '🌺', '🌼', '🌻'], MJ_SE = ['🌱', '☀️', '🍂', '❄️'];
const MJ_PTS = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1.2], [0, -1.2], [1, -1.2], [-1, 0.4], [1, 0.4], [-1, 1.4], [1, 1.4]], 8: [[-1, -1.3], [1, -1.3], [-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45], [-1, 1.3], [1, 1.3]], 9: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] };
function mjLayout() {
  const T = [];
  const add = (cols, rows, z, ox, oy) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) T.push({ x: ox + c * 2, y: oy + r * 2, z }); };
  add(10, 6, 0, 0, 0); add(8, 4, 1, 2, 2); add(6, 2, 2, 4, 4); add(2, 1, 3, 8, 5);
  return T;
}
const mjCovers = (a, b) => a.z === b.z + 1 && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
function mjFree(tiles, t) {
  if (t.gone) return false;
  let L = false, R = false;
  for (const o of tiles) { if (o.gone || o === t) continue; if (mjCovers(o, t)) return false; if (o.z === t.z && Math.abs(o.y - t.y) < 2) { if (o.x === t.x - 2) L = true; if (o.x === t.x + 2) R = true; } }
  return !(L && R);
}
const mjMatch = (a, b) => a.k === b.k || (a.k >= 34 && b.k >= 34 && Math.floor(a.k / 34) === Math.floor(b.k / 34) && a.k === b.k) || (a.k === 34 && b.k === 34) || (a.k === 35 && b.k === 35);
function mjDeal() { // distribution toujours résoluble : on retire des paires libres au hasard en attribuant les types
  for (let tries = 0; tries < 60; tries++) {
    const tiles = mjLayout().map((p, i) => Object.assign({ i, k: -1, v: 0, gone: false }, p));
    const kinds = []; let n = tiles.length / 2; let k = 0;
    while (kinds.length < n) { kinds.push(k % 36); k++; }
    shuffle(kinds);
    let ok = true;
    for (const kd of kinds) {
      const free = tiles.filter((t) => mjFree(tiles, t));
      if (free.length < 2) { ok = false; break; }
      shuffle(free); const a = free[0]; a.gone = true; const free2 = tiles.filter((t) => mjFree(tiles, t)); if (!free2.length) { ok = false; break; } const b = pick(free2); b.gone = true;
      const va = kd >= 34 ? ri(0, 3) : 0, vb = kd >= 34 ? ri(0, 3) : 0;
      a.k = kd; b.k = kd; a.v = va; b.v = vb;
    }
    if (ok) { tiles.forEach((t) => (t.gone = false)); return tiles; }
  }
  return mjLayout().map((p, i) => Object.assign({ i, k: i % 36, v: 0, gone: false }, p));
}
function mjPos(t) { return [740 - (10 * MJ_W) / 2 + (t.x / 2) * MJ_W + t.z * MJ_DX, 100 + (t.y / 2) * MJ_H + t.z * MJ_DY]; }
function mjPairs(tiles) { const f = tiles.filter((t) => mjFree(tiles, t)); for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (f[i].k === f[j].k) return [f[i], f[j]]; return null; }
function mjFace(c, t, x, y, w, h) {
  const k = t.k, cx = x + w / 2, cy = y + h / 2;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (k < 9) { const n = k + 1, s = n > 6 ? 0.22 : 0.26; for (const [dx, dy] of MJ_PTS[n]) { const px = cx + dx * w * 0.27, py = cy + dy * h * 0.27; c.fillStyle = ['#1f6fb5', '#d62d3a', '#1f8a4c'][(dx + dy + 3) % 3 | 0]; c.beginPath(); c.arc(px, py, w * s * 0.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, w * s * 0.2, 0, TAU); c.fill(); } }
  else if (k < 18) { const n = k - 8; for (const [dx, dy] of MJ_PTS[n]) { const px = cx + dx * w * 0.27, py = cy + dy * h * 0.27; c.fillStyle = n === 1 ? '#d62d3a' : '#1f8a4c'; rr(c, px - w * 0.06, py - h * 0.12, w * 0.12, h * 0.24, w * 0.05); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(px - w * 0.06, py - 1, w * 0.12, 3); } }
  else if (k < 27) { c.fillStyle = '#1b1b2a'; c.font = `900 ${w * 0.42}px ${FONT}`; c.fillText(MJ_CN[k - 18], cx, cy - h * 0.16); c.fillStyle = '#c81e1e'; c.font = `900 ${w * 0.4}px ${FONT}`; c.fillText('萬', cx, cy + h * 0.2); }
  else if (k < 31) { c.fillStyle = '#1b1b2a'; c.font = `900 ${w * 0.62}px ${FONT}`; c.fillText(MJ_WIND[k - 27], cx, cy); }
  else if (k === 31) { c.fillStyle = '#c81e1e'; c.font = `900 ${w * 0.66}px ${FONT}`; c.fillText('中', cx, cy); }
  else if (k === 32) { c.fillStyle = '#1f8a4c'; c.font = `900 ${w * 0.66}px ${FONT}`; c.fillText('發', cx, cy); }
  else if (k === 33) { c.strokeStyle = '#1f6fb5'; c.lineWidth = w * 0.07; rr(c, x + w * 0.2, y + h * 0.18, w * 0.6, h * 0.64, 6); c.stroke(); }
  else { c.font = `${w * 0.6}px ${FONT}`; c.fillText((k === 34 ? MJ_FL : MJ_SE)[t.v], cx, cy); }
}
function mjDraw(c, st, sel, hint) {
  const tiles = st.tiles.slice().filter((t) => !t.gone).sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x);
  for (const t of tiles) {
    const [x, y] = mjPos(t), free = mjFree(st.tiles, t), isSel = sel && sel.includes(t.i), isH = hint && hint.includes(t.i);
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, x + 6, y + 8, MJ_W - 4, MJ_H - 4, 12); c.fill();
    c.fillStyle = '#b8a070'; rr(c, x + 4, y + 6, MJ_W - 4, MJ_H - 4, 12); c.fill(); c.fillStyle = '#d8c49a'; rr(c, x + 2, y + 3, MJ_W - 4, MJ_H - 4, 12); c.fill();
    const g = c.createLinearGradient(x, y, x, y + MJ_H); g.addColorStop(0, isSel ? '#fff3a8' : '#fffdf5'); g.addColorStop(1, isSel ? '#ffd84a' : free ? '#efe6d2' : '#d9cfba');
    c.fillStyle = g; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.fill();
    c.save(); if (!free) c.globalAlpha = 0.65; mjFace(c, t, x, y, MJ_W - 4, MJ_H - 4); c.restore();
    if (!free) { c.fillStyle = 'rgba(40,30,10,.22)'; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.fill(); }
    else { c.strokeStyle = 'rgba(120,80,20,.35)'; c.lineWidth = 2; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.stroke(); }
    if (isH) { c.strokeStyle = '#3fd68a'; c.lineWidth = 6; rr(c, x, y, MJ_W - 4, MJ_H - 4, 12); c.stroke(); }
  }
}
function mjTapTile(st, t) {
  const tiles = st.tiles.filter((q) => !q.gone).sort((a, b) => b.z - a.z);
  for (const q of tiles) { const [x, y] = mjPos(q); if (t.x >= x && t.x <= x + MJ_W - 4 && t.y >= y && t.y <= y + MJ_H - 4) return q; }
  return null;
}
function mjShuffle(st) { const rest = st.tiles.filter((t) => !t.gone), ks = shuffle(rest.map((t) => [t.k, t.v])); rest.forEach((t, i) => { t.k = ks[i][0]; t.v = ks[i][1]; }); fx('deal'); }
defGame({
  id: 'mahjong', name: 'Mahjong', icon: '🀄', cat: 'strategie', min: 1, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#c0392b', '#1b5e3a'],
  tag: 'Solitaire ou chacun son tour',
  how: 'Retire les tuiles par paires identiques (toutes les fleurs vont ensemble, toutes les saisons aussi). Une tuile n’est libre que si rien n’est posé dessus et qu’un de ses côtés gauche ou droit est dégagé. Seul : vide le plateau. À plusieurs : chacun son tour, une paire trouvée rapporte 1 point et on rejoue ; une erreur ou 15 secondes sans rien trouver, et la main passe.',
  round(st) { st.tiles = mjDeal(); st.sel = []; st.hint = null; st.t = 0; st.turn = 0; st.tt = 15; st.msg = ''; st.nh = 0; st.players.forEach((p) => (p._bt = rnd(1.5, 3))); },
  next(st) { st.turn = (st.turn + 1) % st.players.length; st.tt = 15; st.sel = []; st.hint = null; st.players[st.turn]._bt = rnd([0, 3, 2.2, 1.5][st.players[st.turn].bot] || 2, ([0, 5, 3.5, 2.4][st.players[st.turn].bot] || 3)); },
  take(st, a, b) {
    a.gone = b.gone = true; st.sel = []; st.hint = null; fx('tile'); fx('pop');
    const p = st.players[st.turn]; p.score++; st.tt = 15; st.last = [a.i, b.i];
    if (st.tiles.every((t) => t.gone)) {
      const solo = st.players.length === 1, best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat);
      st.over = true; win(st, ws, solo ? 'Plateau vidé en ' + Math.round(st.t) + ' s !' : ws.map((s) => pname(st, s)).join(' & ') + ' : ' + best + ' paires !', 3, false); fx('big'); return;
    }
    if (!mjPairs(st.tiles)) { // bloqué : plus aucune paire libre, la partie s'arrête
      const solo = st.players.length === 1, left = st.tiles.filter((t) => !t.gone).length;
      const best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat);
      st.over = true; st.stuck = true; fx('bad');
      win(st, solo ? [] : ws, solo ? 'Bloqué ! Plus aucune paire libre · ' + left + ' tuiles restantes' : 'Plus aucune paire libre : ' + ws.map((q) => pname(st, q)).join(' & ') + ' gagne' + (ws.length > 1 ? 'nt' : '') + ' avec ' + best + ' paire' + (best > 1 ? 's' : ''), 3.5, false);
    }
  },
  update(st, dt, pr, held, taps) {
    st.t += dt; st.mt = Math.max(0, (st.mt || 0) - dt);
    const solo = st.players.length === 1, cur = st.players[st.turn];
    if (!solo) { st.tt -= dt; if (st.tt <= 0) { st.msg = cur.name + ' passe la main'; st.mt = 1.2; fx('bad'); this.next(st); return; } }
    if (cur.bot) {
      cur._bt -= dt; if (cur._bt > 0) return;
      const pr2 = mjPairs(st.tiles);
      if (!pr2 || Math.random() < [0, 0.18, 0.08, 0.02][cur.bot]) { st.msg = cur.name + ' ne trouve pas'; st.mt = 1.2; this.next(st); return; }
      this.take(st, pr2[0], pr2[1]); cur._bt = rnd([0, 2.5, 1.8, 1.1][cur.bot], [0, 4.5, 3, 2][cur.bot]); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (t.x > 1380 && t.y > 440 && t.y < 560) { if (solo) { st.hint = (mjPairs(st.tiles) || []).map((q) => q.i); st.nh++; fx('tap'); } else { mjShuffle(st); } continue; }
      const q = mjTapTile(st, t); if (!q) continue;
      if (!mjFree(st.tiles, q)) { fx('bad'); continue; }
      if (st.sel.includes(q.i)) { st.sel = []; fx('tap'); continue; }
      if (!st.sel.length) { st.sel = [q.i]; fx('tile'); continue; }
      const a = st.tiles[st.sel[0]];
      if (a.k === q.k) this.take(st, a, q);
      else { fx('bad'); st.sel = []; if (!solo) { st.msg = 'Raté ! ' + cur.name + ' passe la main'; st.mt = 1.2; this.next(st); return; } else st.sel = [q.i]; }
    }
  },
  draw(c, st) {
    const g = c.createRadialGradient(800, 480, 80, 800, 500, 1000); g.addColorStop(0, '#2b6e4f'); g.addColorStop(1, '#10301f'); c.fillStyle = g; c.fillRect(0, 0, 1600, 1000);
    if (!st.tiles) return;
    mjDraw(c, st, st.sel, st.hint);
    const solo = st.players.length === 1, cur = st.players[st.turn], left = st.tiles.filter((t) => !t.gone).length;
    if (solo) say(c, '⏱ ' + Math.round(st.t) + ' s · ' + left + ' tuiles' + (st.nh ? ' · ' + st.nh + ' indice' + (st.nh > 1 ? 's' : '') : ''), -470, 32, '#fff', { single: true, noStroke: true });
    else say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !  ⏱ ' + Math.max(0, Math.ceil(st.tt)) + '   ·   ' + st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.score).join('  '), -470, 32, SEATS[cur.seat].c, { single: true });
    cBtn(c, { x: 1380, y: 450, w: 200, h: 100, label: solo ? '💡 Indice' : '🔀 Mélanger', fs: 26 });
    if (st.mt > 0 && st.msg) say(c, st.msg, 0, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

'use strict';
/* ===== ÉCHECS (règles complètes, robot à 3 niveaux) =====
   Plateau : 64 cases, index = rangée * 8 + colonne, rangée 0 en haut (côté noirs).
   Pièces : majuscules = blancs (joueur 1, en bas), minuscules = noirs. */
const CH_O = 100, CH_S = 100;
const CH_V = { p: 100, n: 320, b: 335, r: 500, q: 920, k: 0 };
const CH_GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const CH_N = [-17, -15, -10, -6, 6, 10, 15, 17], CH_K = [-9, -8, -7, -1, 1, 7, 8, 9];
const chW = (p) => !!p && p === p.toUpperCase();
const chOn = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

function chStart() {
  const back = 'rnbqkbnr'.split('');
  const b = new Array(64).fill('');
  for (let c = 0; c < 8; c++) { b[c] = back[c]; b[8 + c] = 'p'; b[48 + c] = 'P'; b[56 + c] = back[c].toUpperCase(); }
  return { b, w: true, cs: 'KQkq', ep: -1, half: 0 };
}
// la case sq est-elle attaquée par le camp byW ?
function chAttacked(b, sq, byW) {
  const r = sq >> 3, c = sq & 7;
  const pr = byW ? r + 1 : r - 1;
  for (const dc of [-1, 1]) if (chOn(pr, c + dc) && b[pr * 8 + c + dc] === (byW ? 'P' : 'p')) return true;
  for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) if (chOn(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === (byW ? 'N' : 'n')) return true;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && chOn(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === (byW ? 'K' : 'k')) return true;
  const ray = (dirs, set) => {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (chOn(rr, cc)) { const p = b[rr * 8 + cc]; if (p) { if (chW(p) === byW && set.includes(p.toLowerCase())) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  };
  return ray([[-1, 0], [1, 0], [0, -1], [0, 1]], 'rq') || ray([[-1, -1], [-1, 1], [1, -1], [1, 1]], 'bq');
}
function chKing(b, w) { return b.indexOf(w ? 'K' : 'k'); }
function chInCheck(pos) { const k = chKing(pos.b, pos.w); return k >= 0 && chAttacked(pos.b, k, !pos.w); }
function chPseudo(pos) {
  const b = pos.b, w = pos.w, out = [];
  const add = (f, t, x) => out.push(Object.assign({ f, t }, x || {}));
  for (let f = 0; f < 64; f++) {
    const p = b[f]; if (!p || chW(p) !== w) continue;
    const t = p.toLowerCase(), r = f >> 3, c = f & 7;
    if (t === 'p') {
      const d = w ? -1 : 1, start = w ? 6 : 1, last = w ? 0 : 7;
      const push = (to, x) => { if ((to >> 3) === last) for (const pr of ['q', 'r', 'b', 'n']) add(f, to, Object.assign({ pr }, x)); else add(f, to, x); };
      if (chOn(r + d, c) && !b[(r + d) * 8 + c]) {
        push((r + d) * 8 + c);
        if (r === start && !b[(r + 2 * d) * 8 + c]) add(f, (r + 2 * d) * 8 + c, { dbl: 1 });
      }
      for (const dc of [-1, 1]) {
        if (!chOn(r + d, c + dc)) continue; const to = (r + d) * 8 + c + dc, q = b[to];
        if (q && chW(q) !== w) push(to);
        else if (to === pos.ep) add(f, to, { ep: 1 });
      }
    } else if (t === 'n' || t === 'k') {
      const steps = t === 'n' ? [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]] : [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
      for (const [dr, dc] of steps) { if (!chOn(r + dr, c + dc)) continue; const to = (r + dr) * 8 + c + dc, q = b[to]; if (!q || chW(q) !== w) add(f, to); }
      if (t === 'k') { // roque
        const home = w ? 60 : 4, K = w ? 'K' : 'k', Q = w ? 'Q' : 'q';
        if (f === home && !chAttacked(b, home, !w)) {
          if (pos.cs.includes(K) && !b[home + 1] && !b[home + 2] && b[home + 3] === (w ? 'R' : 'r') && !chAttacked(b, home + 1, !w) && !chAttacked(b, home + 2, !w)) add(f, home + 2, { cs: K });
          if (pos.cs.includes(Q) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (w ? 'R' : 'r') && !chAttacked(b, home - 1, !w) && !chAttacked(b, home - 2, !w)) add(f, home - 2, { cs: Q });
        }
      }
    } else {
      const dirs = t === 'r' ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : t === 'b' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (chOn(rr, cc)) { const to = rr * 8 + cc, q = b[to]; if (q) { if (chW(q) !== w) add(f, to); break; } add(f, to); rr += dr; cc += dc; }
      }
    }
  }
  return out;
}
function chMake(pos, m) {
  const b = pos.b.slice(), w = pos.w, p = b[m.f], cap = b[m.t];
  b[m.t] = m.pr ? (w ? m.pr.toUpperCase() : m.pr) : p; b[m.f] = '';
  let capV = cap ? cap.toLowerCase() : '';
  if (m.ep) { b[m.t + (w ? 8 : -8)] = ''; capV = 'p'; }
  if (m.cs === 'K') { b[63] = ''; b[61] = 'R'; } else if (m.cs === 'Q') { b[56] = ''; b[59] = 'R'; }
  else if (m.cs === 'k') { b[7] = ''; b[5] = 'r'; } else if (m.cs === 'q') { b[0] = ''; b[3] = 'r'; }
  let cs = pos.cs;
  const drop = (s) => { cs = cs.replace(s, ''); };
  if (p === 'K') { drop('K'); drop('Q'); } if (p === 'k') { drop('k'); drop('q'); }
  for (const sq of [m.f, m.t]) { if (sq === 63) drop('K'); if (sq === 56) drop('Q'); if (sq === 7) drop('k'); if (sq === 0) drop('q'); }
  return { b, w: !w, cs, ep: m.dbl ? (m.f + m.t) / 2 : -1, half: p.toLowerCase() === 'p' || capV ? 0 : pos.half + 1, cap: capV };
}
function chLegal(pos) {
  return chPseudo(pos).filter((m) => { const n = chMake(pos, m), k = chKing(n.b, pos.w); return !chAttacked(n.b, k, !pos.w); });
}
function chKey(pos) { return pos.b.map((p) => p || '.').join('') + (pos.w ? 'w' : 'b') + pos.cs + pos.ep; }
function chInsufficient(b) {
  const rest = b.filter((p) => p && p.toLowerCase() !== 'k');
  return !rest.length || (rest.length === 1 && 'nb'.includes(rest[0].toLowerCase()));
}
// évaluation (positive = avantage aux blancs)
function chEval(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const t = p.toLowerCase(), w = chW(p), r = i >> 3, c = i & 7;
    let v = CH_V[t];
    const center = 7 - Math.abs(3.5 - r) - Math.abs(3.5 - c);
    if (t === 'n' || t === 'b') v += center * 5;
    else if (t === 'p') v += (w ? 6 - r : r - 1) * 9 + (c >= 2 && c <= 5 ? 6 : 0);
    else if (t === 'q') v += center * 2;
    else if (t === 'k') v += (w ? (r === 7 ? 12 : -10) : (r === 0 ? 12 : -10)) + (c === 4 || c === 3 ? -8 : 6);
    s += w ? v : -v;
  }
  return s;
}
function chSearch(pos, depth, alpha, beta, ply, budget) {
  budget.n++;
  const L = chLegal(pos);
  if (!L.length) return chInCheck(pos) ? -100000 + ply : 0;
  if (depth <= 0 || budget.n > budget.max) return (pos.w ? 1 : -1) * chEval(pos.b);
  L.sort((a, b) => (CH_V[(pos.b[b.t] || '').toLowerCase()] || 0) - (CH_V[(pos.b[a.t] || '').toLowerCase()] || 0) + (b.pr ? 800 : 0) - (a.pr ? 800 : 0));
  let best = -Infinity;
  for (const m of L) {
    const v = -chSearch(chMake(pos, m), depth - 1, -beta, -alpha, ply + 1, budget);
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
function chBotMove(pos, lv) {
  const L = chLegal(pos); if (!L.length) return null;
  const depth = [0, 1, 2, 3][lv], noise = [0, 140, 40, 8][lv], budget = { n: 0, max: [0, 4000, 30000, 120000][lv] };
  let best = null, bv = -Infinity;
  for (const m of L) {
    const v = -chSearch(chMake(pos, m), depth - 1, -Infinity, Infinity, 1, budget) + rnd(-noise, noise) + (m.pr && m.pr !== 'q' ? -300 : 0);
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}
const chName = (t) => ({ q: 'Dame', r: 'Tour', b: 'Fou', n: 'Cavalier' }[t]);

defGame({
  id: 'echecs', name: 'Échecs', icon: '♟️', cat: 'strategie', min: 2, max: 2, target: 1, input: 'tap', vcenter: true, noCorners: true,
  init(st) { st.H = stretchH(40, 1.8); },
  grad: ['#5b6b7a', '#1c2430'],
  tag: 'Le roi des jeux',
  how: 'Les blancs commencent. Touche une de tes pièces : ses coups possibles s’allument, touche la case d’arrivée. Toutes les règles y sont : roque, prise en passant, promotion (tu choisis la pièce), échec et mat, pat et nulles. Le robot réfléchit plus ou moins selon son niveau.',
  round(st) {
    const p = chStart(); st.b = p.b; st.w = true; st.cs = p.cs; st.ep = -1; st.half = 0;
    st.sel = -1; st.last = null; st.promo = null; st._bt = 1; st.caps = [[], []]; st._rep = {}; st.check = false; st.msg = '';
  },
  pos(st) { return { b: st.b, w: st.w, cs: st.cs, ep: st.ep, half: st.half }; },
  mover(st) { return st.players[st.w ? 0 : 1]; },
  apply(st, m) {
    const before = this.pos(st), n = chMake(before, m), side = st.w ? 0 : 1;
    if (n.cap) st.caps[side].push(n.cap);
    st.b = n.b; st.w = n.w; st.cs = n.cs; st.ep = n.ep; st.half = n.half; st.last = [m.f, m.t]; st.sel = -1; st.promo = null;
    const k = chKey(n); st._rep[k] = (st._rep[k] || 0) + 1;
    const L = chLegal(n); st.check = chInCheck(n);
    fx(n.cap ? 'pop' : m.cs ? 'flip' : 'tap');
    st.msg = m.cs ? 'Roque !' : m.ep ? 'Prise en passant !' : m.pr ? 'Promotion : ' + chName(m.pr) : '';
    if (!L.length) {
      if (st.check) { const wnr = st.players[side]; win(st, [wnr.seat], 'Échec et mat ! ' + pname(st, wnr.seat) + ' gagne', 3); fx('big'); }
      else { win(st, [], 'Pat : partie nulle', 3); }
      return;
    }
    if (st.half >= 100) return win(st, [], 'Nulle : 50 coups sans prise ni pion', 3);
    if (st._rep[k] >= 3) return win(st, [], 'Nulle par répétition', 3);
    if (chInsufficient(st.b)) return win(st, [], 'Nulle : plus assez de pièces pour mater', 3);
    if (st.check) { st.msg = 'Échec !'; fx('bad'); }
  },
  update(st, dt, pr, held, taps) {
    if (!st.b || st.phase !== 'play') return;
    const cur = this.mover(st);
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) { const m = chBotMove(this.pos(st), cur.bot); if (m) this.apply(st, m); st._bt = rnd(0.5, 0.9); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (st.promo) { // choix de la pièce de promotion
        const i = CH_PROMO.findIndex((q, j) => Math.abs(t.x - (500 + (j - 1.5) * 170)) < 80 && Math.abs(t.y - 500) < 80);
        if (i >= 0) { const m = chLegal(this.pos(st)).find((q) => q.f === st.promo.f && q.t === st.promo.t && q.pr === CH_PROMO[i]); if (m) this.apply(st, m); }
        else st.promo = null;
        return;
      }
      const c = Math.floor((t.x - CH_O) / CH_S), r = Math.floor((t.y - CH_O) / CH_S); if (c < 0 || r < 0 || c > 7 || r > 7) continue;
      const i = r * 8 + c, L = chLegal(this.pos(st));
      if (st.sel >= 0) {
        const ms = L.filter((q) => q.f === st.sel && q.t === i);
        if (ms.length > 1) { st.promo = { f: st.sel, t: i }; fx('flip'); return; }
        if (ms.length === 1) { this.apply(st, ms[0]); return; }
      }
      if (L.some((q) => q.f === i)) { st.sel = i; fx('flip'); } else st.sel = -1;
    }
  },
  draw(c, st) {
    c.fillStyle = '#1c2430'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    if (!st.b) return;
    bandPanels(c, st, (p) => p.seat === 0 ? '♔ Blancs' : '♚ Noirs', { active: st.phase === 'play' ? this.mover(st).seat : -1 });
    const pos = this.pos(st), cur = this.mover(st), mine = st.phase === 'play' && !cur.bot;
    const L = mine ? chLegal(pos) : [], king = st.check ? chKing(st.b, st.w) : -1;
    c.fillStyle = '#0d1219'; rr(c, CH_O - 14, CH_O - 14, 8 * CH_S + 28, 8 * CH_S + 28, 14); c.fill();
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const i = r * 8 + k, x = CH_O + k * CH_S, y = CH_O + r * CH_S;
      c.fillStyle = (r + k) % 2 ? '#7d94a8' : '#e9eef2'; c.fillRect(x, y, CH_S, CH_S);
      if (st.last && st.last.includes(i)) { c.fillStyle = 'rgba(255,216,74,.38)'; c.fillRect(x, y, CH_S, CH_S); }
      if (i === king) { const g = c.createRadialGradient(x + 50, y + 50, 8, x + 50, y + 50, 62); g.addColorStop(0, 'rgba(255,40,40,.9)'); g.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = g; c.fillRect(x, y, CH_S, CH_S); }
      if (i === st.sel) { c.fillStyle = 'rgba(80,200,255,.45)'; c.fillRect(x, y, CH_S, CH_S); }
      if (st.sel >= 0 && L.some((q) => q.f === st.sel && q.t === i)) {
        c.fillStyle = 'rgba(20,30,40,.35)';
        if (st.b[i] || L.some((q) => q.f === st.sel && q.t === i && q.ep)) { c.lineWidth = 8; c.strokeStyle = 'rgba(20,30,40,.4)'; c.beginPath(); c.arc(x + 50, y + 50, 44, 0, TAU); c.stroke(); }
        else { c.beginPath(); c.arc(x + 50, y + 50, 16, 0, TAU); c.fill(); }
      }
    }
    // coordonnées
    c.font = `700 18px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.45)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < 8; k++) { c.fillText('abcdefgh'[k], CH_O + k * CH_S + 50, CH_O + 8 * CH_S + 28); c.fillText(String(8 - k), CH_O - 28, CH_O + k * CH_S + 50); }
    // pièces
    for (let i = 0; i < 64; i++) { const p = st.b[i]; if (p) chPiece(c, p, CH_O + (i & 7) * CH_S + 50, CH_O + (i >> 3) * CH_S + 52, 84); }
    // pièces prises
    for (const side of [0, 1]) {
      const list = st.caps[side].slice().sort((a, b) => CH_V[b] - CH_V[a]), y = side === 0 ? 958 : 42;
      list.forEach((t, j) => chPiece(c, side === 0 ? t : t.toUpperCase(), 130 + j * 34, y, 34));
    }
    // promotion
    if (st.promo && mine) {
      c.fillStyle = 'rgba(8,12,20,.75)'; c.fillRect(0, 0, 1000, 1000);
      CH_PROMO.forEach((t, j) => { const x = 500 + (j - 1.5) * 170; c.fillStyle = '#e9eef2'; rr(c, x - 75, 425, 150, 150, 22); c.fill(); chPiece(c, st.w ? t.toUpperCase() : t, x, 502, 110); });
      say(c, 'Choisis ta pièce', -150, 42, '#fff', { single: true });
    }
    if (st.phase === 'play') {
      if (st.msg) say(c, st.msg, 0, 56, st.msg === 'Échec !' ? '#ff5a5a' : '#ffd84a', { box: 'rgba(0,0,0,.5)', single: true });
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.w ? ' (blancs)' : ' (noirs)') + (cur.bot ? ' réfléchit…' : ', à toi !'), st.w ? 470 : -470, 30, SEATS[cur.seat].c, { single: true });
    }
  },
});
const CH_PROMO = ['q', 'r', 'b', 'n'];
function chPiece(c, p, x, y, size) {
  const w = chW(p);
  c.save(); c.font = `${size}px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const g = CH_GLYPH[p.toLowerCase()] + '︎';
  c.lineJoin = 'round'; c.lineWidth = size * 0.09; c.strokeStyle = w ? '#1b1f27' : '#f2f2f2'; c.strokeText(g, x, y);
  c.fillStyle = w ? '#fbfbf7' : '#1b1f27'; c.fillText(g, x, y);
  c.restore();
}

'use strict';
/* ===== Jeux de plateau : Petits chevaux, Jeu de l'oie, Serpents et échelles, Brandubh ===== */
const PL_ORDER = [2, 1, 3, 0]; // sens des aiguilles d'une montre : haut-gauche, haut-droite, bas-droite, bas-gauche
function plOrder(st) { return PL_ORDER.filter((s) => st.players[s]); }
function plCur(st) { return st.players[st.turn]; }
function plNext(st) { const o = plOrder(st); st.turn = o[(o.indexOf(st.turn) + 1) % o.length]; }
// dé dessiné
function drawDie(c, x, y, s, v, spin) {
  c.save(); c.translate(x, y); if (spin) c.rotate(spin);
  c.fillStyle = '#fffdf7'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16; rr(c, -s / 2, -s / 2, s, s, s * 0.18); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#1b1b2a';
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v] || [];
  for (const [a, b] of P) { c.beginPath(); c.arc(a * s * 0.26, b * s * 0.26, s * 0.09, 0, TAU); c.fill(); }
  c.restore();
}
// pion
function drawPawn(c, x, y, r, col, emo) {
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 3, y + r * 0.7, r * 0.9, r * 0.35, 0, 0, TAU); c.fill();
  c.fillStyle = col.d; c.beginPath(); c.arc(x, y + 3, r, 0, TAU); c.fill();
  c.fillStyle = col.c; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.16; c.stroke();
  if (emo) emoji(c, emo, x, y + 1, r * 1.15, 0);
}
// gestion commune du dé (lancer au toucher, robots, animation)
function plDiceUpdate(st, dt, taps, onRolled) {
  const cur = plCur(st);
  if (st.roll > 0) { st.roll -= dt; if (st.roll <= 0) { st.die = ri(1, 6); fx('tap'); onRolled(); } return true; }
  if (st.wait > 0) { st.wait -= dt; return true; }
  if (st.need === 'roll') {
    let go = false;
    if (cur.bot) { st._bt -= dt; if (st._bt <= 0) go = true; }
    else for (const t of taps) if (t.seat < 0 || t.seat === cur.seat) go = true;
    if (go) { st.roll = 0.6; st.need = ''; fx('flip'); }
    return true;
  }
  return false;
}
function plDiceDraw(c, st, x, y, s) {
  const cur = plCur(st); if (!cur) return;
  const spin = st.roll > 0 ? st.roll * 20 : 0, v = st.roll > 0 ? 1 + (Math.floor(st.roll * 30) % 6) : st.die || 1;
  c.fillStyle = SEATS[cur.seat].c; c.globalAlpha = 0.9; c.beginPath(); c.arc(x, y, s * 0.85, 0, TAU); c.fill(); c.globalAlpha = 1;
  drawDie(c, x, y, s, v, spin);
  if (st.need === 'roll' && !cur.bot && st.phase === 'play') { const k = 1 + Math.sin((st.time || 0) * 6) * 0.06; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, s * 0.85 * k, 0, TAU); c.stroke(); }
}

/* ---------- PETITS CHEVAUX ---------- */
const PC_G = 15, PC_PATH = (() => { // plateau classique 15×15 : 52 cases de parcours + 5 marches d'escalier
  const p = [];
  for (let x = 1; x <= 5; x++) p.push([x, 6]);
  for (let y = 5; y >= 0; y--) p.push([6, y]);
  p.push([7, 0]);
  for (let y = 0; y <= 5; y++) p.push([8, y]);
  for (let x = 9; x <= 14; x++) p.push([x, 6]);
  p.push([14, 7]);
  for (let x = 14; x >= 9; x--) p.push([x, 8]);
  for (let y = 9; y <= 14; y++) p.push([8, y]);
  p.push([7, 14]);
  for (let y = 14; y >= 9; y--) p.push([6, y]);
  for (let x = 5; x >= 0; x--) p.push([x, 8]);
  p.push([0, 7]); p.push([0, 6]);
  return p;
})();
const PC_START = { 2: 0, 1: 13, 3: 26, 0: 39 }, PC_LAST = 50, PC_END = 56;
const PC_HOME = { 2: (i) => [1 + i, 7], 1: (i) => [7, 1 + i], 3: (i) => [13 - i, 7], 0: (i) => [7, 13 - i] };
const PC_YARD = { 2: [3, 3], 1: [12, 3], 3: [12, 12], 0: [3, 12] };
const PC_N = 2, PC_CELL = 1000 / PC_G;
defGame({
  id: 'chevaux', name: 'Petits chevaux', icon: '🐴', cat: 'plateau', min: 2, max: 4, target: 1, input: 'tap', fixedView: true, vcenter: true, noCorners: true,
  grad: ['#ffb347', '#d6573a'],
  tag: 'Course de chevaux au dé',
  how: 'Chacun son tour, touche l’écran pour lancer le dé. Il faut un 1 ou un 6 pour sortir un cheval de l’écurie, et un 6 fait rejouer. Touche ensuite le cheval à avancer. Tomber sur un adversaire le renvoie à l’écurie ! Fais le tour du plateau puis monte l’escalier de ta couleur, au point près. Le premier à rentrer ses 2 chevaux gagne.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) {
    st.turn = plOrder(st)[0]; st.need = 'roll'; st.roll = 0; st.wait = 0; st.die = 0; st._bt = 0.8; st.msg = '';
    st.players.forEach((p) => { p.h = Array(PC_N).fill(-1); }); // -1 écurie, 0..PC_LAST parcours, puis escalier, PC_END arrivé
  },
  cell(seat, k) { if (k <= PC_LAST) return PC_PATH[(PC_START[seat] + k) % PC_PATH.length]; if (k < PC_END) return PC_HOME[seat](k - PC_LAST - 1); return [7, 7]; },
  moves(st, p) {
    const d = st.die, out = [];
    p.h.forEach((k, i) => { if (k < 0) { if (d === 6 || d === 1) out.push(i); } else if (k < PC_END && k + d <= PC_END) out.push(i); });
    return out;
  },
  move(st, p, i) {
    const d = st.die; let k = p.h[i];
    k = k < 0 ? 0 : k + d; p.h[i] = k; fx('pop');
    if (k <= PC_LAST) { // prise
      const [x, y] = this.cell(p.seat, k);
      for (const q of st.players) if (q !== p) q.h.forEach((kk, j) => { if (kk >= 0 && kk <= PC_LAST) { const [a, b] = this.cell(q.seat, kk); if (a === x && b === y) { q.h[j] = -1; st.msg = pname(st, p.seat) + ' renvoie un cheval de ' + q.name + ' !'; st.mt = 1.8; fx('boom'); } } });
    }
    if (k === PC_END) { st.msg = 'Un cheval de ' + p.name + ' est arrivé !'; st.mt = 1.6; fx('goal'); }
    if (p.h.every((v) => v === PC_END)) { win(st, [p.seat], pname(st, p.seat) + ' gagne la course !', 3); return; }
    this.endTurn(st);
  },
  endTurn(st) { if (st.die !== 6) plNext(st); else { st.msg = (st.msg || '') + (st.msg ? ' · ' : '') + '6 : on rejoue !'; st.mt = 1.4; } st.need = 'roll'; st._bt = rnd(0.35, 0.6); st.wait = 0.25; },
  update(st, dt, pr, held, taps) {
    if (!st.players[0].h) return;
    st.mt = Math.max(0, (st.mt || 0) - dt);
    const cur = plCur(st);
    if (plDiceUpdate(st, dt, taps, () => {
      const m = this.moves(st, cur);
      if (!m.length) { st.msg = 'Pas de coup possible'; st.mt = 1.2; st.wait = 0.9; if (st.die !== 6) plNext(st); st.need = 'roll'; st._bt = rnd(0.6, 1); return; }
      st.need = 'pick'; st._bt = rnd(0.4, 0.8);
      if (m.length === 1 && cur.h.filter((v) => v < 0).length !== PC_N) st._auto = 0.35; else st._auto = 0;
    })) return;
    if (st.need !== 'pick') return;
    const m = this.moves(st, cur);
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      // robot : prendre > rentrer > sortir > avancer le plus avancé
      let best = m[0], bv = -1e9;
      for (const i of m) {
        const k = cur.h[i] < 0 ? 0 : cur.h[i] + st.die; let v = k;
        if (k <= PC_LAST) { const [x, y] = this.cell(cur.seat, k); if (st.players.some((q) => q !== cur && q.h.some((kk) => kk >= 0 && kk <= PC_LAST && this.cell(q.seat, kk)[0] === x && this.cell(q.seat, kk)[1] === y))) v += 200 * (cur.bot / 3); }
        if (k === PC_END) v += 150; if (cur.h[i] < 0) v += 80;
        v += rnd(-20, 20) * (4 - cur.bot);
        if (v > bv) { bv = v; best = i; }
      }
      this.move(st, cur, best); return;
    }
    if (st._auto > 0) { st._auto -= dt; if (st._auto <= 0) this.move(st, cur, m[0]); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      for (const i of m) { const [x, y] = this.pawnXY(st, cur, i); if (dist(t.x, t.y, x, y) < PC_CELL * 0.8) { this.move(st, cur, i); return; } }
    }
  },
  pawnXY(st, p, i) {
    const k = p.h[i];
    if (k < 0) { const [yx, yy] = PC_YARD[p.seat]; return [(yx + (i ? 1.1 : -1.1)) * PC_CELL, yy * PC_CELL]; }
    const [x, y] = this.cell(p.seat, k), off = k === PC_END ? (PL_ORDER.indexOf(p.seat) - 1.5) * 16 : i * 10;
    return [x * PC_CELL + PC_CELL / 2 + off, y * PC_CELL + PC_CELL / 2 - off * 0.5];
  },
  draw(c, st) {
    const C = PC_CELL, S = (s) => SEATS[s].c, on = (s) => !!st.players[s], oy = E.OY || 0;
    c.fillStyle = '#163a24'; c.fillRect(0, -oy, 1000, 1000 + 2 * oy);
    c.fillStyle = '#2b6b3f'; rr(c, 4, 4, 992, 992, 30); c.fill();
    // écuries
    for (const s of [2, 1, 3, 0]) { const [yx, yy] = PC_YARD[s]; c.fillStyle = on(s) ? S(s) : '#56705c'; rr(c, (yx - 3) * C + 10, (yy - 3) * C + 10, 6 * C - 20, 6 * C - 20, 40); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, (yx - 2.2) * C, (yy - 1.1) * C, 4.4 * C, 2.2 * C, 34); c.fill(); }
    // parcours : cases blanches bien bordées
    PC_PATH.forEach(([x, y], i) => {
      let col = '#ffffff', st0 = -1; for (const s of [2, 1, 3, 0]) if (PC_START[s] === i) st0 = s;
      if (st0 >= 0 && on(st0)) col = S(st0);
      c.fillStyle = col; rr(c, x * C + 3, y * C + 3, C - 6, C - 6, 10); c.fill();
      c.lineWidth = 3.5; c.strokeStyle = '#0d2616'; c.stroke();
      if (st0 >= 0) emoji(c, '🚩', x * C + C / 2, y * C + C / 2, C * 0.45, 0);
    });
    // escaliers numérotés
    for (const s of [2, 1, 3, 0]) for (let i = 0; i < 5; i++) {
      const [x, y] = PC_HOME[s](i); c.fillStyle = on(s) ? S(s) : '#8aa392'; rr(c, x * C + 3, y * C + 3, C - 6, C - 6, 10); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0d2616'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.font = `900 ${C * 0.42}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, x * C + C / 2, y * C + C / 2 + 2);
    }
    // centre
    for (const [s, a] of [[2, Math.PI], [1, -Math.PI / 2], [3, 0], [0, Math.PI / 2]]) { c.fillStyle = on(s) ? S(s) : '#8aa392'; c.beginPath(); c.moveTo(7.5 * C, 7.5 * C); c.arc(7.5 * C, 7.5 * C, 1.5 * C * 1.42, a - Math.PI / 4, a + Math.PI / 4); c.closePath(); c.save(); rr(c, 6 * C + 4, 6 * C + 4, 3 * C - 8, 3 * C - 8, 18); c.clip(); c.fill(); c.restore(); }
    if (!st.players[0] || !st.players[0].h) return;
    const cur = plCur(st), m = st.need === 'pick' && !cur.bot ? this.moves(st, cur) : [];
    bandPanels(c, st, (p) => '🐴 ' + p.h.filter((v) => v === PC_END).length + ' / ' + PC_N + ' arrivés', { active: st.phase === 'play' ? cur.seat : -1 });
    for (const p of st.players) p.h.forEach((k, i) => {
      const [x, y] = this.pawnXY(st, p, i), glow = p === cur && m.includes(i);
      if (glow) { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, C * 0.5 + Math.sin(st.time * 8) * 5, 0, TAU); c.stroke(); }
      drawPawn(c, x, y, C * 0.36, SEATS[p.seat], '🐴');
    });
    plDiceDraw(c, st, 7.5 * C, 7.5 * C, 96);
    if (st.mt > 0 && st.msg) say(c, st.msg, 0, 34, '#fff', { single: true, box: 'rgba(0,0,0,.7)' });
    else if (st.phase === 'play' && !cur.bot) say(c, cur.emo + ' ' + cur.name + (st.need === 'roll' ? ' : touche l’écran (dé)' : st.need === 'pick' ? ' : touche un cheval' : ''), 150, 30, '#fff', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

/* ---------- PARCOURS EN SERPENTIN (oie, serpents et échelles) ---------- */
function snakeXY(i, cols, rows, x0, y0, w, h) { // case i (0..cols*rows-1) en partant d'en bas à gauche
  const r = Math.floor(i / cols), k = i % cols, col = r % 2 ? cols - 1 - k : k;
  return [x0 + (col + 0.5) * w / cols, y0 + h - (r + 0.5) * h / rows];
}
function raceLay(st, N) { // grille en serpentin qui remplit l'écran (bandeau de 150 en haut)
  const H = st.H || 1000, w = 960, h = H - 235; let best = null;
  for (let c = 5; c <= 10; c++) { const r = Math.ceil(N / c), cw = Math.min(w / c, h / r); if (!best || cw > best.cw + 0.5) best = { cols: c, rows: r, cw }; }
  const W = best.cols * best.cw, Hh = best.rows * best.cw; return Object.assign(best, { x0: 500 - W / 2, y0: 70 + (h - Hh) / 2, W, Hh });
}
function raceHud(c, st, dice) { // bandeau du bas
  const Y = (st.H || 1000) - 150; // joueurs à gauche et à droite, dé(s) au centre
  const n = st.players.length, cur = plCur(st);
  st.players.forEach((p, i) => {
    const left = i % 2 === 0, k = (i / 2) | 0, x = left ? 20 + k * 165 : 980 - 160 - k * 165, act = p === cur && st.phase === 'play';
    c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, Y, 160, 106, 24); c.fill(); if (act) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
    emoji(c, p.bot ? '🤖' : p.emo, x + 42, Y + 53, 46, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.pos, x + 115, Y + 55);
  });
  void n; dice();
}
function raceTokens(c, st, xy, R) {
  const at = {}; st.players.forEach((p) => { (at[p.pos] = at[p.pos] || []).push(p); });
  for (const k in at) at[k].forEach((p, j) => { const [x, y] = xy(+k), n = at[k].length, o = n > 1 ? (j - (n - 1) / 2) * R * 0.9 : 0; drawPawn(c, x + o, y - (n > 1 ? R * 0.2 : 0), R, SEATS[p.seat], p.bot ? '🤖' : p.emo); });
}
// avance pas à pas (animation) puis appelle done()
function raceStep(st, dt, done) {
  const p = st.mover; if (!p) return false;
  st.stepT -= dt; if (st.stepT > 0) return true;
  if (st.steps > 0) { p.pos += st.dir; if (p.pos >= st.last) { p.pos = st.last; st.dir = -1; } st.steps--; st.stepT = 0.16; fx('tick'); return true; }
  st.mover = null; done(p); return true;
}

/* ---------- JEU DE L'OIE ---------- */
const OIE_GEESE = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
const OIE_SPEC = { 6: ['🌉', 'Le pont !'], 19: ['🏨', 'L’hôtel'], 31: ['🕳️', 'Le puits'], 42: ['🌀', 'Le labyrinthe'], 52: ['⛓️', 'La prison'], 58: ['💀', 'La mort'], 63: ['🏆', 'Arrivée'] };
defGame({
  id: 'oie', name: 'Jeu de l’oie', icon: '🪿', cat: 'plateau', min: 2, max: 4, target: 1, input: 'tap', fixedView: true, noCorners: true,
  init(st) { st.H = stretchH(40, 2.1); },
  grad: ['#ffe08a', '#c98a2b'],
  tag: 'Le grand classique au dé',
  how: 'Chacun son tour, touche le dé (2 dés). Sur une oie 🪿, tu avances encore d’autant. Le pont mène à la case 12, l’hôtel fait passer 1 tour, le puits et la prison retiennent jusqu’à ce qu’un autre joueur y arrive, le labyrinthe ramène à la 30 et la mort… au départ ! Il faut tomber pile sur la case 63, sinon on recule de l’excédent.',
  round(st) { st.turn = plOrder(st)[0]; st.need = 'roll'; st.roll = 0; st.wait = 0; st.die = 0; st.die2 = 0; st._bt = 0.8; st.msg = ''; st.mover = null; st.last = 63; st.players.forEach((p) => { p.pos = 0; p.skip = 0; p.stuck = 0; }); },
  xy(i) { const L = raceLay(E.st || {}, 64); return snakeXY(i, L.cols, L.rows, L.x0, L.y0, L.W, L.Hh); },
  land(st, p) {
    const k = p.pos, tot = st.die + st.die2;
    const say2 = (t) => { st.msg = t; st.mt = 1.8; };
    if (OIE_GEESE.includes(k) && st.lastDir > 0) { say2('Une oie ! Encore ' + tot); fx('pop'); this.go(st, p, tot); return; }
    if (k === 6) { say2('Le pont : direction la case 12'); p.pos = 12; fx('pop'); }
    else if (k === 19) { say2('L’hôtel : passe 1 tour'); p.skip = 1; }
    else if (k === 31 || k === 52) { for (const q of st.players) if (q !== p && q.pos === k && q.stuck) { q.stuck = 0; } p.stuck = 1; say2(k === 31 ? 'Le puits : attends qu’on vienne te délivrer' : 'La prison : attends qu’on vienne te délivrer'); fx('bad'); }
    else if (k === 42) { say2('Le labyrinthe : retour à la case 30'); p.pos = 30; fx('bad'); }
    else if (k === 58) { say2('La mort : retour au départ !'); p.pos = 0; fx('boom'); }
    else if (k === 63) { win(st, [p.seat], pname(st, p.seat) + ' arrive le premier !', 3); fx('goal'); return; }
    this.endTurn(st);
  },
  go(st, p, n) { st.mover = p; st.steps = n; st.dir = 1; st.stepT = 0.2; st.lastDir = 1; },
  endTurn(st) {
    const o = plOrder(st);
    for (let k = 0; k < 8; k++) { plNext(st); const q = plCur(st); if (q.stuck) continue; if (q.skip) { q.skip = 0; continue; } break; }
    if (st.players.every((q) => q.stuck)) st.players.forEach((q) => (q.stuck = 0));
    st.need = 'roll'; st._bt = rnd(0.6, 1); st.wait = 0.3; void o;
  },
  update(st, dt, pr, held, taps) {
    if (st.players[0].pos === undefined) return;
    st.mt = Math.max(0, (st.mt || 0) - dt);
    if (raceStep(st, dt, (p) => { st.lastDir = st.dir; this.land(st, p); })) return;
    plDiceUpdate(st, dt, taps, () => { st.die2 = ri(1, 6); const p = plCur(st), tot = st.die + st.die2; this.go(st, p, tot); });
  },
  draw(c, st) {
    bgGrad(c, '#fff2c9', '#f0c97a');
    const L = raceLay(st, 64), z = L.cw * 0.47;
    for (let i = 0; i <= 63; i++) {
      const [x, y] = this.xy(i), sp = OIE_SPEC[i], goose = OIE_GEESE.includes(i);
      c.fillStyle = i === 0 ? '#8fd18f' : sp ? '#ffb05a' : goose ? '#fff7d6' : i % 2 ? '#fde7b0' : '#fbd98c';
      rr(c, x - z, y - z, z * 2, z * 2, 12); c.fill(); c.strokeStyle = 'rgba(120,70,10,.45)'; c.lineWidth = 3; c.stroke();
      c.font = `800 ${z * (i === 0 ? 0.36 : 0.44)}px ${FONT}`; c.fillStyle = 'rgba(90,50,10,.7)'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(i === 0 ? 'Départ' : i, x - z * 0.88, y - z * 0.88);
      if (sp) emoji(c, sp[0], x + z * 0.12, y + z * 0.18, z * 0.9, 0); else if (goose) emoji(c, '🪿', x + z * 0.12, y + z * 0.18, z * 0.9, 0);
    }
    if (st.players[0].pos === undefined) return;
    raceTokens(c, st, (k) => this.xy(k), z * 0.52);
    const cur = plCur(st);
    raceHud(c, st, () => {
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 360, E.BH - 150, 280, 106, 30); c.fill();
      const sp = st.roll > 0 ? st.roll * 20 : 0, v1 = st.roll > 0 ? 1 + (Math.floor(st.roll * 30) % 6) : st.die || 1, v2 = st.roll > 0 ? 1 + (Math.floor(st.roll * 37) % 6) : st.die2 || 1;
      drawDie(c, 445, E.BH - 97, 74, v1, sp); drawDie(c, 555, E.BH - 97, 74, v2, -sp);
      if (st.need === 'roll' && !cur.bot && st.phase === 'play') { c.strokeStyle = SEATS[cur.seat].c; c.lineWidth = 6; rr(c, 360, E.BH - 150, 280, 106, 30); c.stroke(); }
    });
    if (st.mt > 0 && st.msg) say(c, st.msg, 0, 40, '#fff', { single: true, box: 'rgba(0,0,0,.6)' });
    else if (st.phase === 'play' && !cur.bot && st.need === 'roll') say(c, cur.emo + ' ' + cur.name + ' : touche l’écran pour lancer', 0, 32, '#fff', { single: true, box: 'rgba(0,0,0,.45)' });
  },
});

/* ---------- SERPENTS ET ÉCHELLES ---------- */
const SE_SPEC = { 13: ['⭐', 'Étoile : rejoue !'], 23: ['🚀', 'Fusée : avance de 5'], 31: ['💣', 'Bombe : recule de 4'], 42: ['🧊', 'Glaçon : passe ton prochain tour'], 57: ['⭐', 'Étoile : rejoue !'], 68: ['🚀', 'Fusée : avance de 5'], 74: ['🌀', 'Tornade : échange ta place avec le premier'], 81: ['💣', 'Bombe : recule de 4'], 89: ['🧊', 'Glaçon : passe ton prochain tour'], 94: ['💣', 'Bombe : recule de 4'] };
const SE_JUMP = { 3: 21, 8: 30, 27: 83, 35: 43, 50: 66, 70: 90, 79: 98, 16: 6, 46: 25, 48: 11, 62: 18, 64: 60, 86: 53, 92: 72, 95: 75, 97: 78 };
defGame({
  id: 'serpentsechelles', name: 'Serpents et échelles', icon: '🪜', cat: 'plateau', min: 2, max: 4, target: 1, input: 'tap', fixedView: true, noCorners: true,
  init(st) { st.H = stretchH(40, 2.1); },
  grad: ['#7ed957', '#2f8a3a'],
  tag: 'Monte aux échelles, glisse sur les serpents',
  how: 'Chacun son tour, touche le dé et avance. Au pied d’une échelle, tu grimpes ; sur la tête d’un serpent, tu glisses jusqu’à sa queue. Cases spéciales : ⭐ rejoue, 🚀 avance de 5, 💣 recule de 4, 🧊 passe ton prochain tour, 🌀 échange ta place avec le premier ! Il faut arriver pile sur la case 100 : sinon tu recules de l’excédent. Un 6 fait rejouer.',
  round(st) { st.turn = plOrder(st)[0]; st.need = 'roll'; st.roll = 0; st.wait = 0; st.die = 0; st._bt = 0.8; st.msg = ''; st.mover = null; st.last = 100; st.bonus = 0; st.players.forEach((p) => { p.pos = 0; p.skip = 0; }); },
  xy(i) { const L = raceLay(E.st || {}, 100); return snakeXY(Math.max(0, i - 1), L.cols, L.rows, L.x0, L.y0, L.W, L.Hh); },
  update(st, dt, pr, held, taps) {
    if (st.players[0].pos === undefined) return;
    st.mt = Math.max(0, (st.mt || 0) - dt);
    if (st.slide) { const s = st.slide; s.t += dt; if (s.t >= 0.7) { s.p.pos = s.to; st.slide = null; this.after(st, s.p); } return; }
    if (raceStep(st, dt, (p) => {
      const to = SE_JUMP[p.pos];
      if (to) { st.slide = { p, from: p.pos, to, t: 0 }; st.msg = to > p.pos ? 'Une échelle ! ⬆️' : 'Un serpent ! 🐍'; st.mt = 1.2; fx(to > p.pos ? 'goal' : 'fall'); return; }
      if (this.special(st, p)) return;
      this.after(st, p);
    })) return;
    plDiceUpdate(st, dt, taps, () => { const p = plCur(st); st.mover = p; st.steps = st.die; st.dir = 1; st.stepT = 0.15; });
  },
  special(st, p) { // cases pièges et bonus (seulement en y arrivant au dé)
    const sp = SE_SPEC[p.pos]; if (!sp || st.chain) return false;
    st.msg = sp[1]; st.mt = 1.6; st.chain = 1;
    if (sp[0] === '⭐') { st.bonus = 1; fx('good'); return false; }
    if (sp[0] === '🚀') { st.mover = p; st.steps = 5; st.dir = 1; st.stepT = 0.35; fx('goal'); return true; }
    if (sp[0] === '💣') { st.mover = p; st.steps = 4; st.dir = -1; st.stepT = 0.4; fx('boom'); return true; }
    if (sp[0] === '🧊') { p.skip = 1; fx('bad'); return false; }
    if (sp[0] === '🌀') { const lead = st.players.filter((q) => q !== p && q.pos > p.pos).sort((a, b) => b.pos - a.pos)[0]; if (lead) { const t = lead.pos; lead.pos = p.pos; p.pos = t; fx('swish'); } else { st.msg = 'Tornade… mais tu es déjà premier !'; } return false; }
    return false;
  },
  after(st, p) {
    st.chain = 0;
    if (p.pos === 100) { win(st, [p.seat], pname(st, p.seat) + ' atteint la case 100 !', 3); fx('goal'); return; }
    if (st.die === 6 || st.bonus) { st.msg = (st.msg && st.mt > 0 ? st.msg + ' · ' : '') + 'On rejoue !'; st.mt = 1.4; }
    else { for (let k = 0; k < 6; k++) { plNext(st); const q = plCur(st); if (q.skip) { q.skip = 0; continue; } break; } }
    st.bonus = 0; st.need = 'roll'; st._bt = rnd(0.5, 0.9); st.wait = 0.25;
  },
  draw(c, st) {
    const L = raceLay(st, 100), z = L.cw / 2, q = L.cw / 76;
    c.fillStyle = '#204a2a'; c.fillRect(0, 0, 1000, Math.max(1000, st.H || 1000));
    for (let i = 1; i <= 100; i++) { const [x, y] = this.xy(i), sp = SE_SPEC[i]; c.fillStyle = sp ? (sp[0] === '💣' || sp[0] === '🧊' ? '#ffb3a8' : '#b8f0c0') : (Math.floor((i - 1) / L.cols) + (i - 1)) % 2 ? '#fff3c9' : '#ffe28a'; c.fillRect(x - z + 1, y - z + 1, z * 2 - 2, z * 2 - 2); c.font = `800 ${18 * q}px ${FONT}`; c.fillStyle = 'rgba(90,60,10,.65)'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(i, x - z + 4, y - z + 3); if (sp) emoji(c, sp[0], x + z * 0.15, y + z * 0.2, z * 0.95, 0); }
    // échelles et serpents
    for (const a in SE_JUMP) {
      const b = SE_JUMP[a], [x1, y1] = this.xy(+a), [x2, y2] = this.xy(b), q = raceLay(st, 100).cw / 76;
      if (b > a) { // échelle
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * 16 * q, ny = dx / L * 16 * q;
        c.strokeStyle = '#8a5a2b'; c.lineWidth = 8 * q; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x1 + nx, y1 + ny); c.lineTo(x2 + nx, y2 + ny); c.moveTo(x1 - nx, y1 - ny); c.lineTo(x2 - nx, y2 - ny); c.stroke();
        c.lineWidth = 6; for (let k = 0.1; k < 1; k += 0.12) { c.beginPath(); c.moveTo(x1 + dx * k + nx, y1 + dy * k + ny); c.lineTo(x1 + dx * k - nx, y1 + dy * k - ny); c.stroke(); }
      } else { // serpent ondulé
        const col = ['#e8413c', '#7b3fe4', '#1e88e5', '#ff8f00'][a % 4];
        c.strokeStyle = col; c.lineWidth = 16 * q; c.lineCap = 'round'; c.beginPath();
        for (let k = 0; k <= 1.001; k += 0.04) { const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), w = Math.sin(k * 10) * 22 * q * (1 - k * 0.5); const px = x - dy / L * w, py = y + dx / L * w; k ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x1, y1, 20 * q, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x1 - 7 * q, y1 - 5 * q, 5 * q, 0, TAU); c.arc(x1 + 7 * q, y1 - 5 * q, 5 * q, 0, TAU); c.fill();
      }
    }
    if (st.players[0].pos === undefined) return;
    if (st.slide) { const s = st.slide, k = clamp(s.t / 0.7, 0, 1), [x1, y1] = this.xy(s.from), [x2, y2] = this.xy(s.to); drawPawn(c, lerp(x1, x2, k), lerp(y1, y2, k), 24 * raceLay(st, 100).cw / 76, SEATS[s.p.seat], s.p.bot ? '🤖' : s.p.emo); }
    const save = st.slide && st.slide.p.pos; if (st.slide) st.slide.p.pos = -99;
    raceTokens(c, Object.assign({}, st, { players: st.players.filter((p) => p.pos >= 0) }), (k) => this.xy(k), 22 * raceLay(st, 100).cw / 76);
    if (st.slide) st.slide.p.pos = save;
    raceHud(c, st, () => plDiceDraw(c, st, 500, E.BH - 97, 84));
    const cur = plCur(st);
    if (st.mt > 0 && st.msg) say(c, st.msg, -120, 40, '#fff', { single: true, box: 'rgba(0,0,0,.6)' });
    else if (st.phase === 'play' && !cur.bot && st.need === 'roll') say(c, cur.emo + ' ' + cur.name + ' : touche le dé', -120, 32, '#fff', { single: true, box: 'rgba(0,0,0,.45)' });
  },
});

/* ---------- BRANDUBH (échecs celtiques) ---------- */
// 7×7 : le roi et ses 4 défenseurs au centre, 8 attaquants autour. Le roi gagne en atteignant un coin.
const BD_O = 115, BD_S = 110;
function bdStart() {
  const b = Array(49).fill('');
  b[24] = 'K'; for (const i of [17, 23, 25, 31]) b[i] = 'D';
  for (const i of [3, 10, 21, 22, 26, 27, 38, 45]) b[i] = 'A';
  return b;
}
const bdCorner = (i) => i === 0 || i === 6 || i === 42 || i === 48;
const bdRestricted = (i) => bdCorner(i) || i === 24;
function bdMoves(b, side) { // side 'A' attaquants, 'D' défenseurs (avec le roi)
  const out = [];
  for (let i = 0; i < 49; i++) {
    const p = b[i]; if (!p || (side === 'A' ? p !== 'A' : p === 'A')) continue;
    const r = Math.floor(i / 7), c0 = i % 7;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let rr2 = r + dr, cc = c0 + dc;
      while (rr2 >= 0 && rr2 < 7 && cc >= 0 && cc < 7) {
        const j = rr2 * 7 + cc; if (b[j]) break;
        if (!bdRestricted(j) || p === 'K') out.push([i, j]);
        else if (j === 24) { rr2 += dr; cc += dc; continue; } // on peut traverser le trône vide
        if (bdCorner(j) && p !== 'K') break;
        rr2 += dr; cc += dc;
      }
    }
  }
  return out;
}
function bdApply(b, [f, t]) {
  const n = b.slice(), p = n[f]; n[t] = p; n[f] = ''; let caps = 0;
  const r = Math.floor(t / 7), c0 = t % 7, foe = (q) => q && (p === 'A' ? q !== 'A' : q === 'A');
  const hostile = (j) => { const q = n[j]; if (q) return p === 'A' ? q === 'A' : q !== 'A'; return bdCorner(j) || (j === 24 && !n[24]); };
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const r1 = r + dr, c1 = c0 + dc, r2 = r + 2 * dr, c2 = c0 + 2 * dc;
    if (r2 < 0 || r2 > 6 || c2 < 0 || c2 > 6) continue;
    const j1 = r1 * 7 + c1, j2 = r2 * 7 + c2;
    if (!foe(n[j1])) continue;
    if (n[j1] === 'K') { // le roi sur ou à côté du trône : il faut l'entourer des 4 côtés
      const near = j1 === 24 || [17, 23, 25, 31].includes(j1);
      if (near) { const R = Math.floor(j1 / 7), C = j1 % 7; if ([[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, b2]) => { const k = (R + a) * 7 + C + b2; return n[k] === 'A' || k === 24; })) { n[j1] = 'X'; caps++; } }
      else if (hostile(j2)) { n[j1] = 'X'; caps++; }
      continue;
    }
    if (hostile(j2)) { n[j1] = ''; caps++; }
  }
  return { b: n, caps };
}
function bdWinner(b) { if (b.includes('X')) return 'A'; const k = b.indexOf('K'); if (k >= 0 && bdCorner(k)) return 'D'; return ''; }
function bdEval(b) { // positif = bon pour les défenseurs
  const k = b.indexOf('K'); if (k < 0 || b.includes('X')) return -1e5; if (bdCorner(k)) return 1e5;
  const r = Math.floor(k / 7), c0 = k % 7, dCorner = Math.min(r + c0, r + 6 - c0, 6 - r + c0, 12 - r - c0);
  let s = -dCorner * 25 + b.filter((q) => q === 'D').length * 60 - b.filter((q) => q === 'A').length * 45;
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const j = (r + dr) * 7 + c0 + dc; if (r + dr >= 0 && r + dr < 7 && c0 + dc >= 0 && c0 + dc < 7 && b[j] === 'A') s -= 35; }
  const mob = bdMoves(b, 'D').filter(([f]) => f === k); for (const [, t] of mob) if (bdCorner(t)) s += 400;
  return s;
}
function bdSearch(b, side, depth, alpha, beta) {
  const w = bdWinner(b); if (w) return (w === 'D' ? 1e5 : -1e5) * (side === 'D' ? 1 : -1);
  if (depth <= 0) return bdEval(b) * (side === 'D' ? 1 : -1);
  const ms = bdMoves(b, side); if (!ms.length) return -1e5;
  let best = -Infinity;
  for (const m of ms) { const v = -bdSearch(bdApply(b, m).b, side === 'A' ? 'D' : 'A', depth - 1, -beta, -alpha); if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break; }
  return best;
}
defGame({
  id: 'brandubh', name: 'Échecs celtiques', icon: '👑', cat: 'plateau', min: 2, max: 2, target: 1, input: 'tap', vcenter: true, noCorners: true,
  init(st) { st.H = stretchH(40, 1.8); },
  grad: ['#4f8a5b', '#1f3b2a'],
  tag: 'Brandubh : le roi doit s’échapper',
  how: 'Jeu celte (Brandubh). Un joueur défend le roi 👑 avec 4 gardes, l’autre l’assiège avec 8 attaquants. Toutes les pièces glissent en ligne droite comme une tour. On capture une pièce en la prenant en sandwich entre deux des siennes (les coins et le trône vide comptent comme alliés). Le roi gagne en atteignant un coin ; les attaquants gagnent en l’encerclant (des 4 côtés s’il est sur ou près du trône).',
  round(st) { st.b = bdStart(); st.side = 'A'; st.sel = -1; st.last = null; st._bt = 1; st.msg = ''; st.rep = 0; },
  role(st, s) { return (s === 0) === (st.round % 2 === 0) ? 'A' : 'D'; },
  mover(st) { return st.players.find((p) => this.role(st, p.seat) === st.side); },
  apply(st, m) {
    const r = bdApply(st.b, m); st.b = r.b; st.last = m; st.sel = -1; fx(r.caps ? 'pop' : 'tap');
    const w = bdWinner(st.b);
    if (w) { const p = st.players.find((q) => this.role(st, q.seat) === w); win(st, [p.seat], w === 'D' ? 'Le roi s’échappe ! ' + pname(st, p.seat) + ' gagne' : 'Le roi est pris ! ' + pname(st, p.seat) + ' gagne', 3); return; }
    st.side = st.side === 'A' ? 'D' : 'A';
    if (!bdMoves(st.b, st.side).length) { const p = st.players.find((q) => this.role(st, q.seat) !== st.side); win(st, [p.seat], 'Plus aucun coup : ' + pname(st, p.seat) + ' gagne', 3); return; }
    if (++st.rep > 160) win(st, [], 'Partie nulle', 3);
  },
  update(st, dt, pr, held, taps) {
    if (!st.b || st.phase !== 'play') return;
    const cur = this.mover(st);
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const ms = bdMoves(st.b, st.side), depth = [0, 1, 2, 2][cur.bot], noise = [0, 160, 40, 5][cur.bot];
      let best = ms[0], bv = -Infinity;
      for (const m of ms) { const v = -bdSearch(bdApply(st.b, m).b, st.side === 'A' ? 'D' : 'A', depth, -Infinity, Infinity) + rnd(-noise, noise); if (v > bv) { bv = v; best = m; } }
      this.apply(st, best); st._bt = rnd(0.5, 0.9); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      const c0 = Math.floor((t.x - BD_O) / BD_S), r = Math.floor((t.y - BD_O) / BD_S); if (c0 < 0 || r < 0 || c0 > 6 || r > 6) continue;
      const i = r * 7 + c0, ms = bdMoves(st.b, st.side);
      if (st.sel >= 0) { const m = ms.find(([f, tt]) => f === st.sel && tt === i); if (m) { this.apply(st, m); return; } }
      st.sel = ms.some(([f]) => f === i) ? i : -1; if (st.sel >= 0) fx('flip');
    }
  },
  draw(c, st) {
    c.fillStyle = '#14281b'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0)); bgGrad(c, '#2c5a38', '#14281b');
    c.fillStyle = '#c9a86a'; rr(c, BD_O - 20, BD_O - 20, 7 * BD_S + 40, 7 * BD_S + 40, 24); c.fill();
    if (!st.b) return;
    bandPanels(c, st, (p) => this.role(st, p.seat) === 'D' ? '👑 Défend le roi' : '⚔️ Attaque', { active: st.phase === 'play' && this.mover(st) ? this.mover(st).seat : -1 });
    const cur = this.mover(st), ms = st.sel >= 0 ? bdMoves(st.b, st.side).filter(([f]) => f === st.sel).map(([, t]) => t) : [];
    for (let i = 0; i < 49; i++) {
      const x = BD_O + (i % 7) * BD_S, y = BD_O + Math.floor(i / 7) * BD_S;
      c.fillStyle = bdCorner(i) ? '#7a5a2e' : i === 24 ? '#8a6a3a' : (i % 2 ? '#e8d3a4' : '#dcc28c'); c.fillRect(x + 2, y + 2, BD_S - 4, BD_S - 4);
      if (bdCorner(i)) emoji(c, '🏰', x + BD_S / 2, y + BD_S / 2, 56, 0);
      if (st.last && st.last.includes(i)) { c.fillStyle = 'rgba(255,216,74,.35)'; c.fillRect(x + 2, y + 2, BD_S - 4, BD_S - 4); }
      if (i === st.sel) { c.fillStyle = 'rgba(80,200,255,.45)'; c.fillRect(x + 2, y + 2, BD_S - 4, BD_S - 4); }
      if (ms.includes(i)) { c.fillStyle = 'rgba(20,40,20,.4)'; c.beginPath(); c.arc(x + BD_S / 2, y + BD_S / 2, 15, 0, TAU); c.fill(); }
      const p = st.b[i]; if (!p) continue;
      const cx = x + BD_S / 2, cy = y + BD_S / 2;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx + 3, cy + 30, 34, 12, 0, 0, TAU); c.fill();
      c.fillStyle = p === 'A' ? '#2b2f3a' : '#f4f0e6'; c.beginPath(); c.arc(cx, cy, 38, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = p === 'A' ? '#8a90a0' : '#8a7a5a'; c.stroke();
      if (p === 'K' || p === 'X') emoji(c, p === 'X' ? '💀' : '👑', cx, cy, 46, 0); else if (p === 'D') emoji(c, '🛡️', cx, cy, 36, 0); else emoji(c, '⚔️', cx, cy, 36, 0);
    }
    if (st.phase === 'play' && cur) say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (st.side === 'A' ? ' (attaquants ⚔️)' : ' (roi 👑)') + (cur.bot ? ' réfléchit…' : ', à toi !'), 455, 30, SEATS[cur.seat].c, { single: true });
  },
});

'use strict';
/* ===== Qui est-ce ?, Uno, Dobble, Quiz de maths ===== */

/* ---------- QUI EST-CE ? ---------- */
const QE_NAMES_F = ['Alice', 'Chloé', 'Inès', 'Julie', 'Léa', 'Manon', 'Nina', 'Rose', 'Sarah', 'Zoé', 'Lucie', 'Emma'];
const QE_NAMES_H = ['Bruno', 'Hugo', 'Karim', 'Louis', 'Marc', 'Noé', 'Paul', 'Rémi', 'Théo', 'Victor', 'Yanis', 'Max'];
const QE_HAIR = { blond: '#f2cf5b', brun: '#4a2f1c', roux: '#d35a1e', gris: '#c9c9c9' };
const QE_EYES = { bleus: '#3a8be0', marron: '#6b3f1d', verts: '#3aa65a' };
const QE_SKIN = ['#f6d3b3', '#e8b88f', '#c68a5e', '#8e5b3c'];
const QE_Q = [
  ['Est-ce une femme ?', (f) => f.f],
  ['A-t-il/elle des lunettes ?', (f) => f.glasses],
  ['Porte-t-il/elle un chapeau ?', (f) => f.hat],
  ['A-t-il une barbe ?', (f) => f.beard],
  ['A-t-il une moustache ?', (f) => f.mous],
  ['Est-il chauve ?', (f) => f.hair === 'chauve'],
  ['Cheveux blonds ?', (f) => f.hair === 'blond'],
  ['Cheveux bruns ?', (f) => f.hair === 'brun'],
  ['Cheveux roux ?', (f) => f.hair === 'roux'],
  ['Cheveux gris ?', (f) => f.hair === 'gris'],
  ['Les yeux bleus ?', (f) => f.eyes === 'bleus'],
  ['Les yeux verts ?', (f) => f.eyes === 'verts'],
  ['Des boucles d’oreilles ?', (f) => f.ear],
  ['Les cheveux longs ?', (f) => f.long],
];
function qeFaces() {
  const out = [], key = (f) => [f.f, f.hair, f.eyes, f.glasses, f.hat, f.beard, f.mous, f.ear, f.long].join();
  const nf = shuffle(QE_NAMES_F.slice()), nh = shuffle(QE_NAMES_H.slice()); const seen = new Set();
  while (out.length < 24) {
    const f = out.length % 2 === 0;
    const o = { f, hair: f ? pick(['blond', 'brun', 'roux', 'gris']) : pick(['blond', 'brun', 'roux', 'gris', 'chauve']), eyes: pick(['bleus', 'marron', 'verts']), glasses: Math.random() < 0.3, hat: Math.random() < 0.25, beard: !f && Math.random() < 0.35, mous: !f && Math.random() < 0.35, ear: f && Math.random() < 0.45, long: f ? Math.random() < 0.6 : Math.random() < 0.12, skin: ri(0, 3) };
    if (o.hair === 'chauve') o.long = false;
    if (seen.has(key(o))) continue; seen.add(key(o)); o.name = f ? nf.pop() : nh.pop(); out.push(o);
  }
  return shuffle(out);
}
function qeFace(c, f, x, y, s, down) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (down) { c.fillStyle = '#5a6475'; rr(c, -62, -78, 124, 156, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.font = `900 60px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 0); c.restore(); return; }
  c.fillStyle = '#fffaf0'; rr(c, -62, -78, 124, 156, 14); c.fill();
  const hair = QE_HAIR[f.hair], skin = QE_SKIN[f.skin];
  if (f.long && hair) { c.fillStyle = hair; rr(c, -40, -40, 80, 80, 20); c.fill(); }
  c.fillStyle = skin; c.fillRect(-12, 14, 24, 22); c.beginPath(); c.ellipse(0, -8, 30, 36, 0, 0, TAU); c.fill();
  c.fillStyle = f.f ? '#e85a8a' : '#4a7fd4'; c.beginPath(); c.moveTo(-44, 70); c.quadraticCurveTo(-40, 30, 0, 30); c.quadraticCurveTo(40, 30, 44, 70); c.closePath(); c.fill();
  if (hair) { c.fillStyle = hair; c.beginPath(); c.ellipse(0, -30, 32, 18, 0, Math.PI, 0); c.fill(); c.fillRect(-32, -32, 8, 18); c.fillRect(24, -32, 8, 18); }
  c.fillStyle = '#fff'; for (const ex of [-12, 12]) { c.beginPath(); c.ellipse(ex, -10, 7, 5, 0, 0, TAU); c.fill(); }
  c.fillStyle = QE_EYES[f.eyes]; for (const ex of [-12, 12]) { c.beginPath(); c.arc(ex, -10, 3.6, 0, TAU); c.fill(); }
  c.strokeStyle = '#a0522d'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 10, 9, 0.2, Math.PI - 0.2); c.stroke();
  if (f.glasses) { c.strokeStyle = '#222'; c.lineWidth = 2.5; for (const ex of [-12, 12]) { c.beginPath(); c.arc(ex, -10, 9, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-3, -10); c.lineTo(3, -10); c.stroke(); }
  if (f.beard) { c.fillStyle = hair || '#555'; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(0, 46, 28, 0); c.quadraticCurveTo(0, 22, -28, 0); c.fill(); }
  if (f.mous) { c.fillStyle = hair || '#555'; c.beginPath(); c.ellipse(-7, 4, 8, 3.5, 0.2, 0, TAU); c.ellipse(7, 4, 8, 3.5, -0.2, 0, TAU); c.fill(); }
  if (f.ear) { c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(-30, 4, 4, 0, TAU); c.arc(30, 4, 4, 0, TAU); c.fill(); }
  if (f.hat) { c.fillStyle = '#2b2f3a'; c.fillRect(-38, -46, 76, 8); rr(c, -24, -78, 48, 34, 6); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-24, -52, 48, 6); }
  c.fillStyle = '#2a2140'; c.font = `800 17px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.name, 0, 64 + 4);
  c.restore();
}
const QE_GRID = (i) => [70 + (i % 6) * 150, 60 + Math.floor(i / 6) * 220 + 90];
defGame({
  id: 'quiestce', name: 'Qui est-ce ?', icon: '🕵️', cat: 'plateau', min: 2, max: 2, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#6a8dff', '#3b2f9a'],
  tag: 'Devine le personnage secret',
  how: 'Chacun a un personnage secret. À ton tour, pose UNE question (touche-la à droite) : le jeu répond oui ou non et retourne les visages qui ne collent plus sur ton plateau. Quand tu penses savoir, touche un visage puis « C’est lui / elle ! ». Bonne réponse : tu gagnes. Mauvaise : tu perds la manche !',
  round(st) {
    st.faces = qeFaces(); st.sec = st.players.map(() => ri(0, 23)); st.down = st.players.map(() => Array(24).fill(0));
    st.turn = st.round % 2; st.rv = false; st.sel = -1; st.msg = ''; st.mt = 0; st._bt = 1.2; st.asked = st.players.map(() => []);
  },
  viewSeat(st) { return cViewSeat(st); },
  ask(st, qi) {
    const s = st.turn, o = 1 - s, Q = QE_Q[qi], ans = !!Q[1](st.faces[st.sec[o]]);
    st.faces.forEach((f, i) => { if (!!Q[1](f) !== ans) st.down[s][i] = 1; });
    st.asked[s].push(qi); st.msg = Q[0] + ' → ' + (ans ? 'OUI' : 'NON'); st.mt = 2.4; fx(ans ? 'good' : 'bad');
    st.turn = o; st.rv = false; st.sel = -1; st._bt = rnd(1.2, 1.8);
  },
  accuse(st, i) {
    const s = st.turn, o = 1 - s, ok = i === st.sec[o], p = st.players[s], q = st.players[o];
    if (ok) win(st, [p.seat], pname(st, p.seat) + ' trouve ' + st.faces[i].name + ' !', 3);
    else win(st, [q.seat], 'Raté ! C’était ' + st.faces[st.sec[o]].name + ' : ' + pname(st, q.seat) + ' gagne', 3.4);
  },
  update(st, dt, pr, held, taps) {
    if (!st.faces || st.phase !== 'play') return;
    st.mt = Math.max(0, st.mt - dt);
    const s = st.turn, p = st.players[s];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const up = st.faces.map((f, i) => i).filter((i) => !st.down[s][i]);
      if (up.length === 1 || (p.bot === 1 && up.length <= 3 && Math.random() < 0.5)) { this.accuse(st, p.bot === 1 ? pick(up) : up[0]); return; }
      let best = 0, bv = 1e9;
      QE_Q.forEach((Q, qi) => { if (st.asked[s].includes(qi)) return; const yes = up.filter((i) => Q[1](st.faces[i])).length; const v = Math.abs(yes - up.length / 2) + (p.bot === 1 ? rnd(0, 6) : p.bot === 2 ? rnd(0, 1.5) : 0); if (yes > 0 && yes < up.length && v < bv) { bv = v; best = qi; } });
      this.ask(st, best); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      for (let i = 0; i < 24; i++) { const [x, y] = QE_GRID(i); if (Math.abs(t.x - x) < 62 && Math.abs(t.y - y) < 80) { if (!st.down[s][i]) { st.sel = st.sel === i ? -1 : i; fx('tap'); } else { st.down[s][i] = 0; } return; } }
      if (st.sel >= 0 && t.x > 1000 && t.y > 880) { this.accuse(st, st.sel); return; }
      QE_Q.forEach((Q, qi) => { const bx = 1000 + (qi % 2) * 295, by = 120 + Math.floor(qi / 2) * 100; if (t.x > bx && t.x < bx + 285 && t.y > by && t.y < by + 88 && !st.asked[s].includes(qi)) this.ask(st, qi); });
    }
  },
  draw(c, st) {
    cTable(c, '#3b4fa8');
    if (!st.faces) return;
    const v = this.viewSeat(st), cur = st.players[st.turn], mine = v === st.turn && st.phase === 'play';
    if (v < 0) {
      for (let i = 0; i < 24; i++) { const [x, y] = QE_GRID(i); qeFace(c, null, x, y, 1, true); }
      if (st.phase === 'play' && !cur.bot) { say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, -60, 40, SEATS[cur.seat].c, { single: true, box: 'rgba(0,0,0,.6)' }); say(c, 'puis touche l’écran pour voir ton plateau', 0, 30, '#fff', { single: true, box: 'rgba(0,0,0,.5)' }); }
    } else {
      for (let i = 0; i < 24; i++) { const [x, y] = QE_GRID(i); qeFace(c, st.faces[i], x, y, 1, !!st.down[v][i]); if (i === st.sel && mine) { c.strokeStyle = '#ffd84a'; c.lineWidth = 8; rr(c, x - 66, y - 82, 132, 164, 16); c.stroke(); } }
      // mon personnage secret
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 1000, 10, 580, 96, 20); c.fill();
      qeFace(c, st.faces[st.sec[v]], 1060, 58, 0.55, false);
      c.font = `900 26px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Ton personnage : ' + st.faces[st.sec[v]].name, 1110, 44);
      c.font = `700 20px ${FONT}`; c.fillStyle = '#cfe'; c.fillText(st.down[v].filter((d) => !d).length + ' visages encore debout', 1110, 76);
      QE_Q.forEach((Q, qi) => { const bx = 1000 + (qi % 2) * 295, by = 120 + Math.floor(qi / 2) * 100, used = st.asked[v].includes(qi); c.fillStyle = used ? 'rgba(255,255,255,.12)' : mine ? '#fffaf0' : 'rgba(255,255,255,.55)'; rr(c, bx, by, 285, 88, 18); c.fill(); c.fillStyle = used ? 'rgba(255,255,255,.4)' : '#2a2140'; c.font = `800 21px ${FONT}`; c.textAlign = 'center'; c.fillText(Q[0], bx + 142, by + 44); });
      if (mine) cBtn(c, { x: 1060, y: 890, w: 460, h: 86, label: st.sel >= 0 ? 'C’est ' + st.faces[st.sel].name + ' !' : 'Touche un visage pour accuser', on: st.sel >= 0, col: '#ff6b6b', tc: '#fff' });
    }
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + (cur.bot ? ' réfléchit…' : ' pose une question'), 470, 30, '#fff', { single: true });
    if (st.mt > 0 && st.msg) say(c, st.msg, -440, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.65)' });
  },
});

/* ---------- UNO ---------- */
const UNO_COL = ['#e8413c', '#f5c518', '#2fa84f', '#1e7be0'], UNO_CN = ['Rouge', 'Jaune', 'Vert', 'Bleu'];
// carte : couleur*16 + valeur (0-9, 10 passe, 11 inversion, 12 +2) ; 64 joker, 65 +4
function unoDeck() { const d = []; for (let c = 0; c < 4; c++) { d.push(c * 16); for (let v = 1; v <= 12; v++) d.push(c * 16 + v, c * 16 + v); } for (let i = 0; i < 4; i++) d.push(64, 65); return shuffle(d); }
const unoCol = (k) => (k >= 64 ? -1 : k >> 4), unoVal = (k) => (k >= 64 ? k : k & 15);
const unoLab = (k) => (k === 64 ? '★' : k === 65 ? '+4' : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '⊘', '⇄', '+2'][k & 15]);
function unoCard(c, x, y, w, h, k, hi) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.fillStyle = '#fff'; rr(c, x, y, w, h, 16); c.fill(); c.shadowBlur = 0;
  const col = unoCol(k); c.fillStyle = col < 0 ? '#1b1b2a' : UNO_COL[col]; rr(c, x + 7, y + 7, w - 14, h - 14, 12); c.fill();
  if (col < 0) for (let q = 0; q < 4; q++) { c.fillStyle = UNO_COL[q]; c.beginPath(); c.moveTo(x + w / 2, y + h / 2); c.arc(x + w / 2, y + h / 2, w * 0.33, q * Math.PI / 2, (q + 1) * Math.PI / 2); c.fill(); }
  c.fillStyle = '#fff'; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, w * 0.36, h * 0.3, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = col < 0 ? '#1b1b2a' : UNO_COL[col]; c.font = `900 ${w * 0.38}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(unoLab(k), x + w / 2, y + h / 2 + 2);
  c.fillStyle = '#fff'; c.font = `900 ${w * 0.17}px ${FONT}`; c.fillText(unoLab(k), x + w * 0.2, y + h * 0.13);
  if (hi) { c.strokeStyle = '#ffd84a'; c.lineWidth = 7; rr(c, x - 2, y - 2, w + 4, h + 4, 18); c.stroke(); }
  c.restore();
}
function unoBack(c, x, y, w, h) { c.fillStyle = '#1b1b2a'; rr(c, x, y, w, h, 16); c.fill(); c.fillStyle = '#e8413c'; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, w * 0.36, h * 0.28, 0, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#ffd84a'; c.font = `900 ${w * 0.22}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UNO', x + w / 2, y + h / 2); }
defGame({
  id: 'uno', name: 'Uno', icon: '🟥', cat: 'cartes', min: 2, max: 4, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#e8413c', '#1e7be0'],
  tag: 'Couleurs, +2, +4 et Uno !',
  how: 'Pose une carte de même couleur ou de même symbole que celle du milieu. ⊘ fait passer le suivant, ⇄ change le sens, +2 fait piocher 2 cartes au suivant (qui passe son tour). Le joker ★ change la couleur, le +4 aussi et fait piocher 4. Pas de carte jouable ? Touche la pioche. Le premier sans carte gagne la manche.',
  round(st) {
    const deck = unoDeck(), n = st.players.length;
    st.hands = st.players.map(() => deck.splice(0, 7));
    let top; do { top = deck.shift(); if (top >= 64 || unoVal(top) >= 10) deck.push(top); else break; } while (true);
    st.top = top; st.col = unoCol(top); st.deck = deck; st.disc = []; st.dir = 1;
    st.turn = st.round % n; st.choose = false; st._bt = 1; st.msg = ''; st.mt = 0; st.rv = false;
  },
  ok(st, k) { return k >= 64 || unoCol(k) === st.col || unoVal(k) === unoVal(st.top); },
  give(st, s, n) { for (let i = 0; i < n; i++) { if (!st.deck.length) { st.deck = shuffle(st.disc); st.disc = []; } if (st.deck.length) st.hands[s].push(st.deck.shift()); } },
  nx(st, s) { const n = st.players.length; return (s + st.dir + n) % n; },
  next(st, skip) { st.turn = this.nx(st, skip ? this.nx(st, st.turn) : st.turn); st.rv = false; st._bt = rnd(0.7, 1.1); },
  play(st, i) {
    const s = st.turn, k = st.hands[s][i]; st.hands[s].splice(i, 1); st.disc.push(st.top); st.top = k; fx('flip');
    if (k < 64) st.col = unoCol(k);
    if (!st.hands[s].length) { win(st, [st.players[s].seat], pname(st, s) + ' n’a plus de cartes !', 2.6); return; }
    if (st.hands[s].length === 1) { st.msg = 'UNO ! (' + st.players[s].name + ')'; st.mt = 1.6; fx('say:Uno !'); }
    const v = unoVal(k), n = st.players.length;
    if (k >= 64) { st.choose = true; st.pend = k === 65; if (st.players[s].bot) this.pickCol(st, this.botCol(st, s)); return; }
    if (v === 10) { st.msg = st.players[this.nx(st, s)].name + ' passe son tour'; st.mt = 1.5; this.next(st, true); return; }
    if (v === 11) { if (n === 2) { st.msg = 'Inversion : on rejoue'; st.mt = 1.5; this.next(st, true); return; } st.dir = -st.dir; st.msg = 'Changement de sens !'; st.mt = 1.5; this.next(st); return; }
    if (v === 12) { const t = this.nx(st, s); this.give(st, t, 2); st.msg = st.players[t].name + ' pioche 2'; st.mt = 1.6; this.next(st, true); return; }
    this.next(st);
  },
  pickCol(st, col) { st.col = col; st.choose = false; const s = st.turn; st.msg = 'Couleur : ' + UNO_CN[col]; st.mt = 1.6; fx('pop'); if (st.pend) { const t = this.nx(st, s); this.give(st, t, 4); st.msg += ' · ' + st.players[t].name + ' pioche 4'; this.next(st, true); } else this.next(st); },
  botCol(st, s) { const cnt = [0, 0, 0, 0]; st.hands[s].forEach((k) => { if (k < 64) cnt[unoCol(k)]++; }); return cnt.indexOf(Math.max(...cnt)); },
  viewSeat(st) { if (E.mode !== 'local') return E.mySeat; const hum = st.players.filter((p) => !p.bot); if (hum.length === 1) return hum[0].seat; return !st.players[st.turn].bot && st.rv ? st.turn : -1; },
  update(st, dt, pr, held, taps) {
    if (!st.hands) return;
    st.mt = Math.max(0, st.mt - dt);
    const cur = st.players[st.turn], s = st.turn;
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const h = st.hands[s], opts = h.map((k, i) => i).filter((i) => this.ok(st, h[i]));
      if (!opts.length) { this.give(st, s, 1); st.msg = cur.name + ' pioche'; st.mt = 1.1; fx('tap'); this.next(st); return; }
      const nxt = st.hands[this.nx(st, s)].length, sc = (i) => { const k = h[i], v = unoVal(k); return (k >= 64 ? (cur.bot >= 2 ? -5 : 0) : 0) + (v >= 10 && v < 64 && nxt <= 2 ? 8 : 0) + (k === 65 && nxt <= 2 ? 10 : 0) + rnd(0, cur.bot === 1 ? 10 : 2); };
      this.play(st, opts.sort((a, b) => sc(b) - sc(a))[0]); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      if (st.choose) { for (let q = 0; q < 4; q++) { const x = 480 + q * 170; if (t.x > x && t.x < x + 150 && t.y > 400 && t.y < 550) { this.pickCol(st, q); return; } } continue; }
      const R = cHandRects(st.hands[s].length, 12), i = hitRect(R, t);
      if (i >= 0) { if (this.ok(st, st.hands[s][i])) this.play(st, i); else fx('bad'); return; }
      if (t.x > 860 && t.x < 1020 && t.y > 230 && t.y < 460) { this.give(st, s, 1); st.msg = cur.name + ' pioche'; st.mt = 1.1; fx('tap'); this.next(st); return; }
    }
  },
  draw(c, st) {
    cTable(c, '#7a1f2a');
    if (!st.hands) return;
    const n = st.players.length;
    st.players.forEach((p, i) => {
      const x = 800 - (n * 260) / 2 + i * 260 + 20, y = 16, act = i === st.turn;
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, y, 220, 92, 24); c.fill();
      emoji(c, p.bot ? '🤖' : p.emo, x + 40, y + 46, 46, 0);
      c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(p.name.slice(0, 8), x + 72, y + 30);
      c.font = `800 24px ${FONT}`; c.fillText('🂠 ' + st.hands[i].length + (st.hands[i].length === 1 ? '  UNO !' : ''), x + 72, y + 64);
    });
    unoCard(c, 610, 230, 160, 230, st.top); unoBack(c, 860, 230, 160, 230);
    c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Pioche', 940, 490);
    c.fillStyle = UNO_COL[st.col]; c.beginPath(); c.arc(500, 345, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.font = `900 50px ${FONT}`; c.fillStyle = '#fff'; c.fillText(st.dir > 0 ? '↻' : '↺', 1150, 345);
    const vs = this.viewSeat(st), cur = st.players[st.turn];
    if (st.choose && !cur.bot && vs === st.turn) {
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 300, 1600, 290);
      for (let q = 0; q < 4; q++) { const x = 480 + q * 170; c.fillStyle = UNO_COL[q]; rr(c, x, 400, 150, 150, 26); c.fill(); }
      c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Choisis la couleur', 800, 350);
    }
    if (vs >= 0) {
      const h = st.hands[vs], R = cHandRects(h.length, 12), my = vs === st.turn && st.phase === 'play';
      R.forEach(([x, y, w, hh], i) => unoCard(c, x, y, w, hh, h[i], my && !st.choose && this.ok(st, h[i])));
    } else if (st.phase === 'play' && !cur.bot) {
      say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, 120, 40, SEATS[cur.seat].c, { single: true });
      say(c, 'puis touche l’écran pour voir ton jeu', 175, 30, '#fff', { single: true, noStroke: true });
      for (let i = 0; i < Math.min(8, st.hands[st.turn].length); i++) unoBack(c, 480 + i * 80, 720, 128, 178);
    }
    if (st.mt > 0 && st.msg) say(c, st.msg, 40, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

/* ---------- DOBBLE ---------- */
const DB_SYM = ['🍎', '🐶', '🚗', '⭐', '🌙', '🔑', '🎈', '🍀', '🐱', '🎸', '⚽', '🍕', '🌵', '🐟', '🚀', '🎁', '🍌', '🦋', '🔥', '❄️', '🍓', '🐢', '🎩', '☂️', '🌻', '🦄', '🍦', '🐸', '⚓', '🎲', '💎', '🐝', '🍄', '🏠', '🚲', '🕶️', '🧀', '🐧', '🎯', '🔔', '🦊', '🌈', '🍩', '🐞', '⏰', '🧸', '🎵', '🍋', '🐘', '✏️', '🦀', '🍉', '🛸', '🪁', '🦁', '🥕', '👻'];
const DB_CARDS = (() => {
  const n = 7, cards = [];
  for (let i = 0; i <= n; i++) { const c0 = [0]; for (let j = 0; j < n; j++) c0.push(i * n + j + 1); cards.push(c0); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c0 = [i + 1]; for (let k = 0; k < n; k++) c0.push(n + 1 + n * k + ((i * k + j) % n)); cards.push(c0); }
  return cards; // 57 cartes de 8 symboles, chaque paire en a exactement un en commun
})();
function dbLayout(card) { // positions déterministes des 8 symboles
  const out = [], seed = (k) => seeded(card * 13 + k);
  out.push([0, 0, 0.36 + seed(0) * 0.12, seed(1) * TAU]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + seed(2) * 0.9; out.push([Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.24 + seed(i + 3) * 0.12, seed(i + 9) * TAU]); }
  return out;
}
function dbDraw(c, card, x, y, R, rot, hit) {
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.fillStyle = '#fffdf7'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 16; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.shadowBlur = 0;
  const syms = DB_CARDS[card], L = dbLayout(card), order = shuffleSeeded(card);
  L.forEach(([sx, sy, sz, a], i) => { const sym = syms[order[i]]; c.save(); c.translate(sx * R, sy * R); c.rotate(a); emoji(c, DB_SYM[sym], 0, 0, sz * R, 0); if (hit === sym) { c.strokeStyle = '#3fe07f'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, sz * R * 0.7, 0, TAU); c.stroke(); } c.restore(); });
  c.restore();
}
function shuffleSeeded(card) { const a = [0, 1, 2, 3, 4, 5, 6, 7]; for (let i = 7; i > 0; i--) { const j = Math.floor(seeded(card * 7 + i) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function dbHit(card, cx, cy, R, rot, x, y) { // symbole touché sur une carte
  const dx = x - cx, dy = y - cy, cs = Math.cos(-rot), sn = Math.sin(-rot), lx = dx * cs - dy * sn, ly = dx * sn + dy * cs;
  if (Math.hypot(lx, ly) > R) return -2;
  const syms = DB_CARDS[card], L = dbLayout(card), order = shuffleSeeded(card); let best = -1, bd = 1e9;
  L.forEach(([sx, sy, sz], i) => { const d = Math.hypot(lx - sx * R, ly - sy * R); if (d < sz * R * 0.75 && d < bd) { bd = d; best = syms[order[i]]; } });
  return best;
}
const dbCommon = (a, b) => DB_CARDS[a].find((s) => DB_CARDS[b].includes(s));
defGame({
  id: 'dobble', name: 'Dobble', icon: '🔍', cat: 'cartes', min: 1, max: 4, target: 2, input: 'tap', noCorners: true,
  init(st) { st.H = stretchH(40, 1.9); },
  grad: ['#ff9f43', '#ee5253'],
  tag: 'Trouve le symbole commun',
  how: 'Ta carte et la carte du milieu ont TOUJOURS exactement un symbole en commun. Trouve-le et touche-le sur TA carte ! Le plus rapide marque un point et reçoit une nouvelle carte. Une erreur te bloque une seconde. Le premier à 5 points gagne la manche.',
  round(st) {
    st.deck = shuffle([...Array(57).keys()]); st.mid = st.deck.pop(); st.need = 5; st.fl = null;
    st.players.forEach((p) => { p.card = st.deck.pop(); p.pts = 0; p.frz = 0; p.ok = 0; this.botT(p); });
  },
  botT(p) { if (p.bot) p._t = rnd(...[[0, 0], [4.5, 8], [3, 5.5], [1.8, 3.4]][p.bot]); },
  cardPos(st, s) { const H = st.H || 1000, [x, y] = anchorH(st, s, H > 1300 ? 0.3 : 0.34); return [x, y, H > 1300 ? 185 : 150]; },
  score(st, p) {
    p.pts++; p.ok = 0.6; fx('good'); st.fl = { s: p.seat, sym: dbCommon(p.card, st.mid), t: 0.6 };
    const old = p.card; st.mid = old; p.card = st.deck.length ? st.deck.pop() : ri(0, 56);
    if (p.pts >= st.need) { win(st, [p.seat], pname(st, p.seat) + ' a l’œil le plus rapide !', 2.4); return; }
    for (const q of st.players) this.botT(q);
  },
  update(st, dt, pr, held, taps) {
    if (st.mid === undefined || st.phase !== 'play') return;
    if (st.fl) { st.fl.t -= dt; if (st.fl.t <= 0) st.fl = null; }
    for (const p of st.players) { p.frz = Math.max(0, p.frz - dt); p.ok = Math.max(0, p.ok - dt); if (p.bot) { p._t -= dt; if (p._t <= 0) { this.score(st, p); return; } } }
    for (const t of taps) {
      // en local, la carte touchée désigne le joueur
      for (const p of st.players) {
        if (p.bot || (t.seat >= 0 && t.seat !== p.seat) || p.frz > 0) continue;
        const [x, y, R] = this.cardPos(st, p.seat), rot = viewRot(p.seat), sym = dbHit(p.card, x, y, R, rot, t.x, t.y);
        if (sym === -2) continue;
        if (sym === dbCommon(p.card, st.mid)) { this.score(st, p); return; }
        if (sym >= 0) { p.frz = 1; fx('bad'); }
      }
    }
  },
  draw(c, st) {
    bgGrad(c, '#ffd18a', '#f08a4b');
    if (st.mid === undefined) return;
    dbDraw(c, st.mid, 500, (st.H || 1000) / 2, (st.H || 1000) > 1300 ? 230 : 200, -E.V.rot + (st.time || 0) * 0.05, st.fl ? st.fl.sym : -1);
    for (const p of st.players) {
      const [x, y, R] = this.cardPos(st, p.seat), rot = viewRot(p.seat);
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, R + 12, 0, TAU); c.fill();
      dbDraw(c, p.card, x, y, R, rot, st.fl && st.fl.s === p.seat ? -1 : -1);
      if (p.frz > 0) { c.fillStyle = 'rgba(40,0,0,.45)'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); emoji(c, '❌', x, y, 90, rot); }
      if (p.ok > 0) emoji(c, '✅', x, y, 90 * (1 + (0.6 - p.ok)), rot);
      const [tx, ty] = anchorH(st, p.seat, 0.03); c.save(); c.translate(tx, ty); c.rotate(rot); c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.5)'; c.fillStyle = '#fff'; const txt = (p.bot ? '🤖' : p.emo) + ' ' + (p.pts || 0) + ' / ' + st.need; c.strokeText(txt, 0, 0); c.fillText(txt, 0, 0); c.restore();
    }
  },
});

/* ---------- QUIZ DE MATHS (vrai ou faux) ---------- */
function mqMake(lv) {
  const op = pick(lv === 0 ? ['+', '-'] : lv === 1 ? ['+', '-', '×'] : ['+', '-', '×', '×', '÷']);
  let a, b, r;
  if (op === '+') { a = ri(2, lv ? 60 : 20); b = ri(2, lv ? 40 : 15); r = a + b; }
  else if (op === '-') { a = ri(5, lv ? 80 : 25); b = ri(1, a); r = a - b; }
  else if (op === '×') { a = ri(2, lv > 1 ? 13 : 10); b = ri(2, 10); r = a * b; }
  else { b = ri(2, 10); r = ri(2, 11); a = b * r; }
  const truth = Math.random() < 0.5;
  let shown = r;
  if (!truth) { const d = pick([1, 2, 10, -1, -2, -10, b, -b]); shown = r + (d || 1); if (shown === r || shown < 0) shown = r + 1; }
  return { txt: a + ' ' + op + ' ' + b + ' = ' + shown, truth: shown === r };
}
defGame({
  id: 'quizmaths', name: 'Quiz de maths', icon: '🧮', cat: 'reflexes', min: 1, max: 4, target: 2,
  init(st) { st.H = stretchH(); },
  grad: ['#4fc3f7', '#1565c0'],
  tag: 'Vrai ou faux ? Calcule vite',
  how: 'Un calcul s’affiche avec un résultat. Appuie sur ton bouton seulement si c’est VRAI ! Le plus rapide à répondre juste gagne 2 points, les autres bonnes réponses 1 point. Appuyer sur un calcul FAUX coûte 1 point. 10 calculs par manche.',
  round(st) { st.k = 0; st.players.forEach((p) => (p.pts = 0)); this.ask(st); },
  ask(st) { st.q = mqMake(Math.min(2, st.round)); st.qt = 0; st.got = []; st.res = null; st.T = 3.6; for (const p of st.players) if (p.bot) { const right = Math.random() < [0, 0.65, 0.82, 0.95][p.bot]; p._go = (st.q.truth === right) ? rnd(...[[0, 0], [1.6, 3.2], [1.1, 2.3], [0.7, 1.6]][p.bot]) : 99; } },
  update(st, dt, pr) {
    if (!st.q) return;
    st.qt += dt;
    if (st.res) { if (st.qt > st.T + 1.4) { st.k++; if (st.k >= 10) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points' : 'Égalité !', 2.4); return; } this.ask(st); } return; }
    for (const p of st.players) if (p.bot && st.qt >= p._go && !st.got.includes(p.seat)) pr.push(p.seat);
    for (const s of pr) {
      if (st.got.includes(s)) continue; st.got.push(s); const p = st.players[s];
      if (st.q.truth) { const first = st.got.filter((x) => x !== s).length === 0; p.pts += first ? 2 : 1; p.fb = first ? '+2' : '+1'; fx('good'); }
      else { p.pts -= 1; p.fb = '−1'; fx('bad'); }
    }
    if (st.qt >= st.T) { st.res = st.q.truth ? 'VRAI' : 'FAUX'; fx(st.q.truth ? 'pop' : 'tick'); }
  },
  draw(c, st) {
    bgGrad(c, '#3b8fd8', '#123a78');
    if (!st.q) return;
    const k = clamp(1 - st.qt / st.T, 0, 1);
    const cy = (st.H || 1000) / 2; c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(500, cy, 250, 0, TAU); c.fill();
    c.strokeStyle = k > 0.3 ? '#7CFFB2' : '#ff6b6b'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.arc(500, cy, 250, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke();
    say(c, st.q.txt, 0, 74, '#fff', { box: 'rgba(0,0,0,.25)' });
    if (st.res) say(c, st.res, 110, 64, st.res === 'VRAI' ? '#7CFFB2' : '#ff8a8a');
    else say(c, 'Vrai ? Appuie !', 110, 34, '#cfe9ff', { noStroke: true });
    say(c, 'Calcul ' + Math.min(10, st.k + 1) + '/10', -170, 30, '#fff', { noStroke: true });
    for (const p of st.players) { seatText(c, p, 0.3, (p.pts || 0) + ' pts', 40, '#fff'); if (st.got.includes(p.seat)) seatText(c, p, 0.37, st.res ? (p.fb || '') : '✋', 40, p.fb === '−1' ? '#ff8a8a' : '#ffd84a'); }
  },
});

'use strict';
/* ===== Adresse & tir : fléchettes, arc, stand de tir, couteaux, cornhole, golf, billard ===== */
const turnSeat = (st) => { const p = st.players[st.turn]; return p && !p.bot ? st.turn : -1; };
// glisser en cours du joueur dont c'est le tour (en coordonnées du plateau)
function myDrag(st) {
  const s = st.turn, d = E.drag && E.drag[s];
  if (!d || (E.mode !== 'local' && E.mySeat !== s)) return null;
  const [sx, sy] = toBoard(d.sx, d.sy), [x, y] = toBoard(d.x, d.y); return { sx, sy, x, y };
}
function scoreLine(c, st, y, f) {
  const n = st.players.length;
  st.players.forEach((p, i) => { const x = 500 - (n - 1) * 115 + i * 230, act = i === st.turn && st.phase === 'play'; c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x - 105, y - 30, 210, 60, 30); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x - 70, y, 34, 0); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(f(p), x - 44, y + 1); });
}

/* ---------- FLÉCHETTES ---------- */
const DT_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
function dartScore(x, y) { // cible au centre, rayon 380
  const dx = x - 500, dy = y - 500, r = Math.hypot(dx, dy) / 380;
  if (r < 0.04) return [50, 'Plein centre !']; if (r < 0.095) return [25, '25'];
  if (r > 1) return [0, 'À côté']; let a = Math.atan2(dx, -dy) / TAU * 20 + 0.5; a = ((Math.floor(a) % 20) + 20) % 20; const v = DT_ORDER[a];
  if (r > 0.94) return [v * 2, 'Double ' + v]; if (r > 0.55 && r < 0.62) return [v * 3, 'Triple ' + v]; return [v, String(v)];
}
defGame({
  id: 'flechettes', vcenter: true, noCorners: true, name: 'Fléchettes', icon: '🎯', cat: 'adresse', min: 1, max: 4, target: 1, fixedView: true,
  grad: ['#e84a5f', '#2a363b'],
  tag: 'Vise le triple 20',
  how: 'Chacun son tour, 3 fléchettes. Une ligne verticale balaye la cible de gauche à droite : appuie pour la bloquer. Puis une ligne horizontale monte et descend : appuie encore pour lancer au croisement des deux lignes (la main tremble un tout petit peu). Anneau extérieur = double, anneau du milieu = triple, centre = 25 ou 50. 3 tours chacun : le meilleur total gagne.',
  round(st) { st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.dart = 0; st.end = 0; st.darts = []; st.t = 0; st.fb = null; st.players.forEach((p) => (p.pts = 0)); st._bt = rnd(1, 2); st.aim = [500, 500]; st.stg = 'h'; st.gx = 500; st.gy = 500; st.gt = 0; },
  gauge(st) { const k = 1.6 + st.end * 0.25; return 500 + Math.sin(st.gt * k) * 400; }, // va-et-vient de la jauge
  update(st, dt, pr) {
    if (!st.order || st.phase !== 'play') return;
    st.t += dt; if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.pause > 0) { st.pause -= dt; if (st.pause <= 0) this.nextTurn(st); return; }
    const p = st.players[st.turn];
    if (st.fly) { st.fly.t += dt; if (st.fly.t < st.fly.T) return; st.fly = null; this.land(st, p); return; }
    st.gt += dt; const g = this.gauge(st); if (st.stg === 'h') st.gx = g; else st.gy = g;
    let fire = pr.includes(st.turn);
    if (p.bot) { const tgt = st.stg === 'h' ? 500 : 500 - 0.78 * 380; st._bt -= dt; if (st._bt <= 0 && (Math.abs(g - tgt) < [0, 70, 35, 14][p.bot] || st._bt < -3)) fire = true; }
    if (!fire) return;
    if (st.stg === 'h') { st.stg = 'v'; st.gt = rnd(0, 3); fx('tick'); st._bt = rnd(0.3, 0.7); return; }
    st.stg = 'h'; st.gt = rnd(0, 3); const w = rnd(0, 10) + (p.bot ? rnd(0, [0, 40, 24, 14][p.bot]) : 0), wa = rnd(0, TAU); st.aim = [st.gx + Math.cos(wa) * w, st.gy + Math.sin(wa) * w];
    st.fly = { t: 0, T: 0.42, s: p.seat, x0: 500 + (st.aim[0] - 500) * 0.3, y0: 1000 + Math.min(260, (E.OY || 0) + 120) }; fx('swish');
  },
  land(st, p) {
    const [x, y] = st.aim, [v, lab] = dartScore(x, y); p.pts += v; st.darts.push({ x, y, s: p.seat }); st.fb = { lab: lab + (v ? ' : +' + v : ''), t: 1 }; fx(v >= 50 ? 'goal' : v ? 'knock' : 'bad'); st.shake = 0.15;
    st.dart++; st._bt = rnd(0.6, 1.4);
    if (st.dart >= 3) st.pause = 1.3;
  },
  dart(c, x, y, k, col, a) { // fléchette : la pointe en (x, y), k = échelle
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(k, k);
    c.fillStyle = '#c0c4c8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-3, 16); c.lineTo(3, 16); c.closePath(); c.fill();
    c.fillStyle = '#444'; rr(c, -6, 16, 12, 38, 5); c.fill(); c.fillStyle = '#999'; for (let i = 0; i < 4; i++) c.fillRect(-6, 20 + i * 8, 12, 2);
    c.fillStyle = '#ddd'; c.fillRect(-2, 54, 4, 34);
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 76); c.lineTo(-20, 104); c.lineTo(-4, 98); c.lineTo(0, 104); c.lineTo(4, 98); c.lineTo(20, 104); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; c.stroke();
    c.restore();
  },
  nextTurn(st) {
    st.dart = 0; st.darts = []; st.ti++;
    if (st.ti >= st.order.length) { st.ti = 0; st.end++; }
    if (st.end >= 3) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; }
    st.turn = st.order[st.ti]; st._bt = rnd(1, 1.8);
  },
  draw(c, st) {
    c.fillStyle = '#20262b'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = '#111'; c.beginPath(); c.arc(500, 500, 420, 0, TAU); c.fill();
    for (let i = 0; i < 20; i++) {
      const a0 = (i - 0.5) / 20 * TAU - Math.PI / 2, a1 = a0 + TAU / 20, dark = i % 2 === 0;
      for (const [r0, r1, col] of [[0.095, 0.55, dark ? '#1b1b1b' : '#efe3c4'], [0.55, 0.62, dark ? '#d4343f' : '#2e9e4f'], [0.62, 0.94, dark ? '#1b1b1b' : '#efe3c4'], [0.94, 1, dark ? '#d4343f' : '#2e9e4f']]) {
        c.fillStyle = col; c.beginPath(); c.arc(500, 500, r1 * 380, a0, a1); c.arc(500, 500, r0 * 380, a1, a0, true); c.closePath(); c.fill();
      }
      const am = (i / 20) * TAU - Math.PI / 2; c.font = `900 30px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(DT_ORDER[i], 500 + Math.cos(am) * 400, 500 + Math.sin(am) * 400);
    }
    c.fillStyle = '#2e9e4f'; c.beginPath(); c.arc(500, 500, 0.095 * 380, 0, TAU); c.fill(); c.fillStyle = '#d4343f'; c.beginPath(); c.arc(500, 500, 0.04 * 380, 0, TAU); c.fill();
    if (!st.order) return;
    for (const d of st.darts) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(d.x + 14, d.y + 95, 13, 34, -0.4, 0, TAU); c.fill(); this.dart(c, d.x, d.y, 1.5, SEATS[d.s].c, -0.35); }
    if (st.fly) { const f = st.fly, k = clamp(f.t / f.T, 0, 1), e = 1 - Math.pow(1 - k, 2), x = lerp(f.x0, st.aim[0], e), y = lerp(f.y0, st.aim[1], e) - Math.sin(k * Math.PI) * 140; this.dart(c, x, y, lerp(4.2, 1.5, e), SEATS[f.s].c, lerp(0.1, -0.35, e)); }
    if (st.phase === 'play' && !(st.pause > 0) && !st.fly) {
      const col = SEATS[st.players[st.turn].seat].c, x = st.gx, y = st.gy;
      c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 90, 930, 820, 26, 13); c.fill(); rr(c, 944, 90, 26, 820, 13); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(x, 943, 22, 0, TAU); c.fill(); if (st.stg === 'v') { c.beginPath(); c.arc(957, y, 22, 0, TAU); c.fill(); }
      c.strokeStyle = col; c.lineWidth = 5; c.setLineDash(st.stg === 'h' ? [14, 10] : []); c.beginPath(); c.moveTo(x, 80); c.lineTo(x, 920); c.stroke(); c.setLineDash([]);
      if (st.stg === 'v') { c.setLineDash([14, 10]); c.beginPath(); c.moveTo(80, y); c.lineTo(930, y); c.stroke(); c.setLineDash([]); c.lineWidth = 6; c.beginPath(); c.arc(x, y, 22, 0, TAU); c.stroke(); }
      say(c, st.stg === 'h' ? '① Appuie pour bloquer la ligne verticale' : '② Appuie pour lancer !', -425, 28, '#fff', { single: true, box: 'rgba(0,0,0,.5)' });
    }
    scoreLine(c, st, 1000 + Math.min(90, Math.max(0, (E.OY || 0) - 20)), (p) => p.pts);
    const cur = st.players[st.turn];
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' · fléchette ' + Math.min(3, st.dart + 1) + '/3 · tour ' + (st.end + 1) + '/3', -472, 28, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, -300, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- TIR À L'ARC ---------- */
defGame({
  id: 'arc', vcenter: true, noCorners: true, name: 'Tir à l’arc', icon: '🏹', cat: 'adresse', min: 1, max: 4, target: 1, input: 'flick', fixedView: true, sling: true,
  grad: ['#7fb800', '#2c5f2d'],
  tag: 'Bande l’arc, gare au vent',
  how: 'Chacun son tour. Pose le doigt n’importe où, tire vers l’arrière (vers le bas) pour bander l’arc, vise, et lâche. Plus tu tires loin, plus la flèche va loin : la cible est à mi-distance ! Le vent 🌬️ dévie la flèche, compense-le. 3 flèches par tour, 2 tours.',
  round(st) { st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.n = 0; st.end = 0; st.arrows = []; st.fly = null; st.fb = null; st.wind = rnd(-1, 1); st.players.forEach((p) => (p.pts = 0)); st._bt = rnd(1.2, 2); },
  flickSeat(st) { return turnSeat(st); },
  shoot(st, ax, ay) { // ax, ay : vecteur de tir (vers le haut)
    const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 520, 0.15, 1.3), dx = ax / L, dy = ay / L;
    const range = pw * 900, tx = 500 + dx * range + st.wind * 160 * pw, ty = 900 + dy * range;
    st.fly = { t: 0, T: 0.6 + pw * 0.4, x0: 500, y0: 900, x1: tx, y1: ty }; fx('swish');
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.order || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.fly) {
      const f = st.fly; f.t += dt; if (f.t < f.T) return;
      const d = dist(f.x1, f.y1, 500, 330), v = d < 170 ? Math.max(1, 10 - Math.floor(d / 17)) : 0, p = st.players[st.turn];
      p.pts += v; st.arrows.push({ x: f.x1, y: f.y1, s: p.seat }); st.fb = { lab: v === 10 ? 'Dans le mille ! +10' : v ? '+' + v : 'Raté', t: 1.1 }; fx(v >= 9 ? 'goal' : v ? 'hit' : 'bad');
      st.fly = null; st.n++; st._bt = rnd(1, 1.8);
      if (st.n >= 3) { st.n = 0; st.arrows = []; st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; } if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; } st.turn = st.order[st.ti]; }
      st.wind = clamp(st.wind + rnd(-0.5, 0.5), -1, 1); return;
    }
    const p = st.players[st.turn];
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const er = [0, 0.16, 0.08, 0.035][p.bot], need = (570 / 900) * 520; const ax = -st.wind * 160 / 900 * 520 + rnd(-1, 1) * er * 520, ay = -need * (1 + rnd(-1, 1) * er); this.shoot(st, ax, ay); return; }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.shoot(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#9ad1ff'); g.addColorStop(0.25, '#d8f0ff'); g.addColorStop(0.26, '#7cc35a'); g.addColorStop(1, '#3c8a3a'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    // cible (vue de dessus, au loin)
    for (let i = 10; i >= 1; i--) { c.fillStyle = ['#fff', '#fff', '#222', '#222', '#3aa0ff', '#3aa0ff', '#e8413c', '#e8413c', '#ffd84a', '#ffd84a'][10 - i]; c.beginPath(); c.arc(500, 330, i * 17, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let i = 1; i <= 10; i++) { c.beginPath(); c.arc(500, 330, i * 17, 0, TAU); c.stroke(); }
    if (!st.order) return;
    for (const a of st.arrows) { c.fillStyle = SEATS[a.s].c; c.beginPath(); c.arc(a.x, a.y, 9, 0, TAU); c.fill(); c.strokeStyle = '#4a2f1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x, a.y + 26); c.stroke(); }
    // vent
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 380, 20, 240, 60, 30); c.fill(); emoji(c, '🌬️', 420, 50, 34, 0);
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(530, 50); c.lineTo(530 + st.wind * 70, 50); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); const wx = 530 + st.wind * 70, sg = Math.sign(st.wind) || 1; c.moveTo(wx + sg * 14, 50); c.lineTo(wx - sg * 4, 38); c.lineTo(wx - sg * 4, 62); c.fill();
    // arc et visée
    const d = myDrag(st); let aimX = 0, aimY = -1, pull = 0;
    if (d) { aimX = d.sx - d.x; aimY = d.sy - d.y; pull = Math.min(1.3, Math.hypot(aimX, aimY) / 520); const L = Math.hypot(aimX, aimY) || 1; c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([12, 12]); c.lineWidth = 5; c.beginPath(); c.moveTo(500, 900); c.lineTo(500 + aimX / L * pull * 900, 900 + aimY / L * pull * 900); c.stroke(); c.setLineDash([]); }
    const ang = Math.atan2(aimY, aimX) + Math.PI / 2;
    c.save(); c.translate(500, 930 + Math.min(60, (E.OY || 0) * 0.4)); c.rotate(ang); c.scale(2.4, 2.4); c.strokeStyle = '#7a4a24'; c.lineWidth = 12; c.beginPath(); c.arc(0, 40, 90, -Math.PI * 0.85, -Math.PI * 0.15); c.stroke();
    c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(-Math.PI * 0.85) * 90, 40 + Math.sin(-Math.PI * 0.85) * 90); c.lineTo(0, -10 + pull * 60); c.lineTo(Math.cos(-Math.PI * 0.15) * 90, 40 + Math.sin(-Math.PI * 0.15) * 90); c.stroke();
    if (!st.fly) { c.strokeStyle = '#4a2f1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -10 + pull * 60); c.lineTo(0, -110 + pull * 60); c.stroke(); c.fillStyle = '#c0c0c0'; c.beginPath(); c.moveTo(0, -124 + pull * 60); c.lineTo(-6, -108 + pull * 60); c.lineTo(6, -108 + pull * 60); c.fill(); c.fillStyle = '#e8413c'; c.fillRect(-5, -16 + pull * 60, 10, 12); }
    c.restore();
    if (st.fly) { const f = st.fly, k = clamp(f.t / f.T, 0, 1), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * 120; c.strokeStyle = '#4a2f1c'; c.lineWidth = 12 - k * 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (f.x1 - f.x0) * 0.08, y + 110 - k * 70); c.stroke(); }
    scoreLine(c, st, 1000 + Math.min(90, Math.max(0, (E.OY || 0) - 20)), (p) => p.pts);
    const cur = st.players[st.turn];
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' · flèche ' + Math.min(3, st.n + 1) + '/3 · tour ' + (st.end + 1) + '/2', -390, 26, '#203040', { single: true, noStroke: true });
    if (st.fb) say(c, st.fb.lab, -60, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- STAND DE TIR (cibles mouvantes) ---------- */
const ST_T = [['🦆', 1], ['🦆', 1], ['🦆', 1], ['🐰', 2], ['⭐', 3], ['💣', -3]];
defGame({
  id: 'standtir', noCorners: true, name: 'Stand de tir', icon: '🔫', cat: 'adresse', min: 1, max: 4, target: 2, input: 'raw', fixedView: true,
  grad: ['#ff9966', '#c0392b'],
  tag: 'Tape sur les cibles, vite !',
  how: 'Les cibles défilent sur les rangées du stand. TAPE directement dessus : un tap = un tir. Canard = 1, lapin = 2, étoile = 3, mais la bombe 💣 fait perdre 3 points ! Un tir dans le vide ne coûte rien, mais il faut 0,15 s entre deux tirs. À plusieurs sur le même écran, chaque tir compte pour le joueur dont le coin est le plus proche. 40 secondes : le meilleur score gagne.',
  init(st) { st.H = stretchH(40, 2); },
  rows(st) { const H = st.H || 1000; return clamp(Math.floor((H - 480) / 200), 3, 7); },
  rowY(st, r) { const H = st.H || 1000, n = this.rows(st), top = 360, gap = (H - top - 160) / n; return top + gap * (r + 0.5); },
  round(st) { st.t = 40; st.tg = []; st.spawn = 0; st.fx = []; st.holes = []; st.players.forEach((p) => { p.pts = 0; p.rl = 0; p._bt = rnd(0.5, 1); }); },
  shooter(st, ev) { // local : le joueur humain dont le coin est le plus proche
    if (ev.seat >= 0) return ev.seat; let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const [cx, cy] = anchorH(st, p.seat, 0), d = dist(ev.x, ev.y, cx, cy); if (d < bd) { bd = d; best = p.seat; } } return best;
  },
  shoot(st, s, x, y) {
    const p = st.players[s]; if (!p || p.rl > 0) return; p.rl = 0.15; st.holes.push({ x, y, t: 1.2 });
    const t = st.tg.find((q) => !q.dead && dist(q.x, q.y, x, y) < 70);
    if (t) { t.dead = 1; p.pts += t.v; st.fx.push({ x: t.x, y: t.y, txt: (t.v > 0 ? '+' : '') + t.v, col: t.v > 0 ? SEATS[s].c : '#ff5a5a', t: 0.8, pop: 1 }); fx(t.v > 0 ? 'hit' : 'boom'); }
    else fx('tick');
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (st.t === undefined || st.phase !== 'play') return;
    st.t -= dt; st.spawn -= dt; const n = this.rows(st);
    if (st.spawn <= 0) { const row = ri(0, n - 1), dir = row % 2 ? -1 : 1, [e, v] = pick(ST_T); st.tg.push({ x: dir > 0 ? -80 : 1080, y: this.rowY(st, row), vx: dir * rnd(170, 300) * (1 + st.round * 0.15) * (1 + (40 - st.t) * 0.01), e, v }); st.spawn = rnd(0.22, 0.5) * 3 / n; }
    for (const t of st.tg) t.x += t.vx * dt; st.tg = st.tg.filter((t) => t.x > -120 && t.x < 1120 && !t.dead);
    st.fx = st.fx.filter((f) => (f.t -= dt) > 0); st.holes = st.holes.filter((h) => (h.t -= dt) > 0);
    for (const p of st.players) {
      p.rl = Math.max(0, p.rl - dt);
      if (p.bot) { p._bt -= dt; if (p._bt <= 0) { p._bt = rnd(...[[0, 0], [0.55, 1.1], [0.38, 0.75], [0.25, 0.5]][p.bot]); const ok = st.tg.filter((q) => !q.dead && q.x > 60 && q.x < 940 && (q.v > 0 || Math.random() < [0, 0.25, 0.08, 0][p.bot])); if (ok.length) { const q = pick(ok), e = [0, 45, 25, 10][p.bot]; this.shoot(st, p.seat, q.x + q.vx * 0.05 + rnd(-e, e), q.y + rnd(-e, e)); } } }
    }
    for (const ev of raw) if (ev.ty === 'd') { const s = this.shooter(st, ev); if (s >= 0) this.shoot(st, s, ev.x, ev.y); }
    if (st.t <= 0) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.4); }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#5a2a1a'; c.fillRect(0, 0, 1000, Math.max(1000, H));
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#e74c3c' : '#fff'; c.beginPath(); c.moveTo(i * 100, 170); c.quadraticCurveTo(i * 100 + 50, 250, i * 100 + 100, 170); c.lineTo(i * 100 + 100, 150); c.lineTo(i * 100, 150); c.fill(); }
    if (st.t === undefined) return;
    const n = this.rows(st);
    for (let r = 0; r < n; r++) { const y = this.rowY(st, r); c.fillStyle = r % 2 ? '#2e86de' : '#48b0f7'; c.fillRect(0, y + 50, 1000, 30); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, y + 80, 1000, 8); }
    for (const t of st.tg) { c.fillStyle = '#8a5a2b'; c.fillRect(t.x - 7, t.y + 30, 14, 30); emoji(c, t.e, t.x, t.y, 110, 0); }
    for (const h of st.holes) { c.globalAlpha = Math.min(1, h.t * 2); c.fillStyle = '#111'; c.beginPath(); c.arc(h.x, h.y, 9, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
    for (const f of st.fx) { c.globalAlpha = Math.min(1, f.t * 3); if (f.pop) { c.strokeStyle = f.col; c.lineWidth = 6; c.beginPath(); c.arc(f.x, f.y, 40 + (0.8 - f.t) * 120, 0, TAU); c.stroke(); } c.font = `900 56px ${FONT}`; c.fillStyle = f.col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.txt, f.x, f.y - (0.8 - f.t) * 90); c.globalAlpha = 1; }
    const np = st.players.length; st.players.forEach((p, i) => { const w = 940 / np, x = 30 + i * w; c.fillStyle = SEATS[p.seat].c; rr(c, x + 4, 262, w - 8, 76, 24); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 44, 300, 40, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.pts, x + 80, 302); });
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 410, H - 110, 180, 70, 35); c.fill(); c.fillStyle = '#fff'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.fillText('⏱ ' + Math.max(0, Math.ceil(st.t)), 500, H - 74);
  },
});

/* ---------- LANCER DE COUTEAUX ---------- */
const KN_R = 200;
defGame({
  id: 'couteaux', vcenter: true, name: 'Lancer de couteaux', icon: '🔪', cat: 'adresse', min: 1, max: 4, target: 2,
  grad: ['#c79a63', '#5d3a1a'],
  tag: 'Plante-les dans la bûche qui tourne',
  how: 'La bûche tourne au centre. Tape sur ton bouton (ou n’importe où de ton côté de l’écran) pour lancer un couteau : tu peux en lancer très vite, à la chaîne ! Il se plante du côté de ton coin. S’il heurte un couteau déjà planté, il rebondit et s’envole (−1 point, et ta main est bloquée une demi-seconde). Couteau planté = 1 point, pomme 🍎 = 3 points. La bûche change de vitesse et de sens. 30 secondes.',
  round(st) { st.t = 30; st.a = 0; st.w = 1.4; st.wt = 2; st.kn = []; st.ap = [0, 1, 2].map((i) => ({ a: i * 2.1 + rnd(0, 1), on: 1 })); st.fly = []; st.fb = []; st.bnc = []; st.players.forEach((p) => { p.pts = 0; p.stun = 0; p.cd = 0; p._bt = rnd(0.3, 1); }); },
  dirOf(seat) { const [x, y] = BC[seat]; return Math.atan2(y - 500, x - 500); },
  update(st, dt, pr) {
    if (st.t === undefined || st.phase !== 'play') return;
    st.t -= dt; st.wt -= dt; if (st.wt <= 0) { st.w = rnd(0.8, 2.4) * (Math.random() < 0.4 ? -1 : 1) * (1 + st.round * 0.2); st.wt = rnd(1.2, 3); }
    st.a += st.w * dt; st.fb = st.fb.filter((f) => (f.t -= dt) > 0);
    for (const p of st.players) {
      p.stun = Math.max(0, p.stun - dt); p.cd = Math.max(0, p.cd - dt);
      if (p.bot) { p._bt -= dt; if (p._bt <= 0) { const la = this.dirOf(p.seat) - st.a, risky = st.kn.some((k) => Math.abs(angDiff(k.a, la - st.w * 0.25)) < 0.24); if (!risky || Math.random() < [0, 0.5, 0.2, 0.05][p.bot]) pr.push(p.seat); p._bt = rnd(...[[0, 0], [0.5, 0.9], [0.3, 0.6], [0.18, 0.4]][p.bot]); } }
    }
    for (const s of pr) { const p = st.players[s]; if (!p || p.stun > 0 || p.cd > 0) continue; p.cd = 0.09; st.fly.push({ s, k: 0 }); fx('swish'); }
    for (const f of st.fly) {
      f.k += dt / 0.14; if (f.k < 1) continue; f.done = 1;
      const p = st.players[f.s], la = this.dirOf(f.s) - st.a; // angle sur la bûche
      if (st.kn.some((k) => Math.abs(angDiff(k.a, la)) < 0.13)) { p.pts -= 1; p.stun = 0.5; st.fb.push({ s: f.s, txt: 'Clang ! −1', col: '#ff6b6b', t: 0.8 }); fx('clang'); const a = this.dirOf(f.s), r = KN_R + 90; st.bnc.push({ x: 500 + Math.cos(a) * r, y: 500 + Math.sin(a) * r, vx: Math.cos(a) * 700 + rnd(-300, 300), vy: Math.sin(a) * 700 - 400, a: a + Math.PI, va: rnd(-18, 18), t: 1, s: f.s }); continue; }
      st.kn.push({ a: la, s: f.s }); let v = 1;
      for (const ap of st.ap) if (ap.on && Math.abs(angDiff(ap.a, la)) < 0.25) { ap.on = 0; v += 2; fx('pop'); }
      p.pts += v; st.fb.push({ s: f.s, txt: '+' + v, col: '#ffd84a', t: 0.7 }); fx('knock');
      if (st.kn.length > 16) { st.kn = []; st.ap.forEach((ap, i) => { ap.on = 1; ap.a = i * 2.1 + rnd(0, 1); }); st.fb.push({ s: -1, txt: 'Nouvelle bûche !', col: '#fff', t: 1.2 }); fx('boom'); }
    }
    st.fly = st.fly.filter((f) => !f.done);
    for (const b of st.bnc) { b.t -= dt; b.vy += 1800 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; } st.bnc = st.bnc.filter((b) => b.t > 0);
    if (st.t <= 0) { const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.4); }
  },
  knife(c, x, y, a, col, len) { const w = len / 12; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#d9dee5'; c.beginPath(); c.moveTo(0, -w * 0.9); c.lineTo(len * 0.55, -w * 0.7); c.lineTo(len * 0.55 + w * 2.4, 0); c.lineTo(len * 0.55, w * 0.7); c.lineTo(0, w * 0.9); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(w, -w * 0.5, len * 0.45, w * 0.3); c.fillStyle = '#555'; rr(c, -w * 0.6, -w * 1.5, w * 1.2, w * 3, 3); c.fill(); c.fillStyle = col; rr(c, -len * 0.45, -w * 1.1, len * 0.42, w * 2.2, w * 0.8); c.fill(); c.restore(); },
  draw(c, st) {
    bgGrad(c, '#3b2a1a', '#1a120a');
    if (st.t === undefined) return;
    c.save(); c.translate(500, 500); c.rotate(st.a);
    for (const k of st.kn) this.knife(c, Math.cos(k.a) * (KN_R + 85), Math.sin(k.a) * (KN_R + 85), k.a + Math.PI, SEATS[k.s].c, 170);
    c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(0, 0, KN_R, 0, TAU); c.fill(); c.strokeStyle = '#6b4220'; c.lineWidth = 4; for (let r = 30; r < KN_R; r += 30) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
    for (const ap of st.ap) if (ap.on) emoji(c, '🍎', Math.cos(ap.a) * (KN_R + 30), Math.sin(ap.a) * (KN_R + 30), 66, ap.a + Math.PI / 2);
    c.restore();
    for (const p of st.players) {
      const a = this.dirOf(p.seat), col = SEATS[p.seat].c;
      for (const fl of st.fly.filter((f) => f.s === p.seat)) { const dd = lerp(470, KN_R + 85, fl.k); this.knife(c, 500 + Math.cos(a) * dd, 500 + Math.sin(a) * dd, a + Math.PI, col, 170); }
      c.globalAlpha = p.stun > 0 ? 0.35 : 1; this.knife(c, 500 + Math.cos(a) * 520, 500 + Math.sin(a) * 520, a + Math.PI, col, 170); c.globalAlpha = 1;
      seatText(c, p, 0.24, (p.bot ? '🤖 ' : p.emo + ' ') + p.pts + ' pts', 44, '#fff');
      const f = st.fb.find((q) => q.s === p.seat); if (f) seatText(c, p, 0.33, f.txt, 44, f.col);
    }
    for (const b of st.bnc) { c.globalAlpha = clamp(b.t * 2, 0, 1); this.knife(c, b.x, b.y, b.a, SEATS[b.s].c, 170); c.globalAlpha = 1; }
    const g = st.fb.find((q) => q.s < 0); if (g) say(c, g.txt, 0, 50, '#fff', { box: 'rgba(0,0,0,.5)' });
    say(c, '⏱ ' + Math.max(0, Math.ceil(st.t)), -440, 38, '#fff', { box: 'rgba(0,0,0,.35)' });
  },
});

/* ---------- CORNHOLE ---------- */
const CH_B = { x: 500, y: 300, w: 240, h: 400, hx: 500, hy: 190, hr: 42 };
defGame({
  id: 'cornhole', noCorners: true, name: 'Cornhole', icon: '🎒', cat: 'adresse', min: 1, max: 4, target: 1, input: 'flick', fixedView: true,
  grad: ['#f39c12', '#7e5109'],
  tag: 'Le sac dans le trou !',
  how: 'Chacun son tour, 4 sacs. Lance le sac d’un geste du doigt vers la planche, comme si tu le jetais : la direction du geste vise, et plus il est rapide, plus le sac va loin. Le sac vole puis glisse sur la planche. Sac dans le trou = 3 points, sur la planche = 1. Un sac peut en pousser un autre… dans le trou ! 2 manches.',
  init(st) { st.H = stretchH(40, 2); },
  B(st) { const H = st.H || 1000, h = Math.min(820, H * 0.46), w = Math.min(560, h * 0.62), y = 130 + h / 2; return { x: 500, y, w, h, hx: 500, hy: y - h * 0.27, hr: w * 0.16, ox: 500, oy: H - 240, bs: Math.min(118, w * 0.25) }; },
  round(st) { st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.n = 0; st.end = 0; st.bags = []; st.fly = null; st.fb = null; st.players.forEach((p) => (p.pts = 0)); st._bt = rnd(1.2, 2); },
  flickSeat(st) { return turnSeat(st); },
  reach(st) { const G = this.B(st); return (G.oy - G.hy - 120) / 0.62; }, // portée maxi : le trou est atteint vers 62 % de la vitesse maxi
  throwBag(st, dx, dy, pw) { const G = this.B(st), L = Math.hypot(dx, dy) || 1, d = 120 + clamp(pw, 0, 1.15) * this.reach(st), T = 0.8; st.fly = { t: 0, T, x: G.ox, y: G.oy, vx: dx / L * d / T, vy: dy / L * d / T, s: st.turn }; fx('swish'); },
  onBoard(b) { const G = this.B(E.st || {}); return Math.abs(b.x - G.x) < G.w / 2 && Math.abs(b.y - G.y) < G.h / 2; },
  score(st) { // décompte de la manche du joueur
    let v = 0; for (const b of st.bags) if (b.s === st.turn) v += b.inn ? 3 : this.onBoard(b) ? 1 : 0; return v;
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.order || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const G = this.B(st), moving = st.bags.some((b) => b.v > 5 && !b.inn);
    for (const b of st.bags) { // glissade
      if (b.inn || b.v <= 0) continue;
      const fr = this.onBoard(b) ? 700 : 2000; b.v = Math.max(0, b.v - fr * dt); b.x += b.dx * b.v * dt; b.y += b.dy * b.v * dt;
      if (dist(b.x, b.y, G.hx, G.hy) < G.hr - 8 && b.v < 700) { b.inn = 1; fx('goal'); }
      for (const o of st.bags) if (o !== b && !o.inn && dist(b.x, b.y, o.x, o.y) < G.bs) { const nx = (o.x - b.x) / (dist(b.x, b.y, o.x, o.y) || 1), ny = (o.y - b.y) / (dist(b.x, b.y, o.x, o.y) || 1); o.dx = nx; o.dy = ny; o.v = b.v * 0.6; b.v *= 0.35; o.x += nx * 6; o.y += ny * 6; fx('knock'); }
    }
    if (st.fly) {
      const f = st.fly; f.t += dt; if (f.t < f.T) return;
      const x = f.x + f.vx * f.T, y = f.y + f.vy * f.T, sp = Math.hypot(f.vx, f.vy) * 0.3;
      st.bags.push({ x, y, s: f.s, v: sp, dx: f.vx / (Math.hypot(f.vx, f.vy) || 1), dy: f.vy / (Math.hypot(f.vx, f.vy) || 1), inn: 0 }); fx('knock'); st.fly = null; st.settle = 0.9; return;
    }
    if (moving) return;
    if (st.settle > 0) { st.settle -= dt; if (st.settle > 0) return; st.n++; st._bt = rnd(0.8, 1.4); if (st.n >= 4) { const v = this.score(st), p = st.players[st.turn]; p.pts += v; st.fb = { lab: p.name + ' : +' + v, t: 1.6 }; st.n = 0; st.bags = []; st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; } if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; } st.turn = st.order[st.ti]; } return; }
    const p = st.players[st.turn];
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const er = [0, 0.3, 0.18, 0.1][p.bot], tx = G.hx + rnd(-1, 1) * er * 260, ty = G.hy + 25 + rnd(-1, 1) * er * 300, dx = tx - G.ox, dy = ty - G.oy, L = Math.hypot(dx, dy); this.throwBag(st, dx, dy, (L - 15 - 120) / this.reach(st)); return; }
    for (const f of flicks) { if (f.seat !== st.turn || f.vy > -60) continue; const raw = (Math.hypot(f.vx, f.vy) - 180) / 1320, a = Math.atan2(f.vx, -f.vy) * 0.6; this.throwBag(st, Math.sin(a), -Math.cos(a), 0.62 + (raw - 0.62) * 0.55); return; } // sensibilité réduite : puissance et angle amortis
  },
  draw(c, st) {
    const H = st.H || 1000, G = this.B(st), bs = G.bs;
    c.fillStyle = '#5fa04e'; c.fillRect(0, 0, 1000, Math.max(1000, H)); c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < H; i += 100) c.fillRect(0, i, 1000, 50);
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, G.x - G.w / 2 + 16, G.y - G.h / 2 + 22, G.w, G.h, 16); c.fill();
    c.fillStyle = '#d9a35b'; rr(c, G.x - G.w / 2, G.y - G.h / 2, G.w, G.h, 16); c.fill(); c.strokeStyle = '#8a5a2b'; c.lineWidth = 12; c.stroke();
    c.fillStyle = '#1e3a8a'; c.fillRect(G.x - G.w / 2 + 40, G.y + G.h * 0.05, G.w - 80, G.h * 0.14);
    c.fillStyle = '#1b1208'; c.beginPath(); c.arc(G.hx, G.hy, G.hr, 0, TAU); c.fill(); c.strokeStyle = '#6b4a20'; c.lineWidth = 6; c.stroke();
    if (!st.order) return;
    const bag = (x, y, s, k) => { k = k || 1; c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x - bs / 2 + 5, y - bs * 0.44 + 7, bs, bs * 0.88, 16); c.fill(); c.fillStyle = SEATS[s].c; rr(c, x - bs / 2 * k, y - bs * 0.44 * k, bs * k, bs * 0.88 * k, 16); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([8, 8]); rr(c, x - bs / 2 * k + 8, y - bs * 0.44 * k + 8, bs * k - 16, bs * 0.88 * k - 16, 10); c.stroke(); c.setLineDash([]); };
    for (const b of st.bags) if (!b.inn) bag(b.x, b.y, b.s);
    if (st.fly) { const f = st.fly, k = f.t / f.T, x = f.x + f.vx * f.t, y = f.y + f.vy * f.t, z = Math.sin(k * Math.PI) * 220; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, bs * 0.5, bs * 0.25, 0, 0, TAU); c.fill(); bag(x, y - z, f.s, 1 + z / 400); }
    const d = myDrag(st);
    if (d && !st.fly) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.sx, d.sy); c.lineTo(d.x, d.y); c.stroke(); }
    if (!st.fly) bag(G.ox, G.oy, st.players[st.turn].seat);
    const left = 3 - st.n; for (let i = 0; i < left; i++) bag(G.ox - (left - 1) * 55 + i * 110, H - 110, st.players[st.turn].seat, 0.7);
    scoreLine(c, st, H - 40, (p) => p.pts);
    const cur = st.players[st.turn];
    say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ' · sac ' + Math.min(4, st.n + 1) + '/4 · manche ' + (st.end + 1) + '/2', G.oy - 120 - (st.H || 1000) / 2, 30, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, 0, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- MINI-GOLF ---------- */
const GF_HOLES = [
  { s: [500, 860], h: [500, 160], w: [[200, 80, 600, 30], [200, 80, 30, 860], [770, 80, 30, 860], [200, 910, 600, 30], [340, 470, 320, 34]] },
  { s: [250, 860], h: [760, 180], w: [[120, 80, 760, 30], [120, 80, 30, 860], [850, 80, 30, 860], [120, 910, 760, 30], [120, 520, 520, 34], [420, 300, 460, 34]] },
  { s: [500, 880], h: [500, 150], w: [[150, 80, 700, 30], [150, 80, 30, 860], [820, 80, 30, 860], [150, 910, 700, 30], [300, 640, 140, 34], [560, 640, 140, 34], [430, 420, 140, 34]], mill: [500, 320] },
];
defGame({
  id: 'golf', vcenter: true, noCorners: true, name: 'Mini-golf', icon: '⛳', cat: 'adresse', min: 1, max: 4, target: 1, input: 'flick', fixedView: true, sling: true,
  grad: ['#38ef7d', '#11998e'],
  tag: '3 trous, le moins de coups gagne',
  how: 'Chacun son tour. Pose le doigt, tire vers l’arrière comme une fronde (la flèche montre la direction et la force), puis lâche. La balle rebondit sur les bords. Le moins de coups sur les 3 trous gagne (6 coups maximum par trou). Attention au moulin du dernier trou !',
  round(st) { st.hole = 0; st.players.forEach((p) => (p.tot = 0)); this.setHole(st); },
  setHole(st) { const H = GF_HOLES[st.hole]; st.order = plOrder(st); st.players.forEach((p) => { p.bx = H.s[0]; p.by = H.s[1]; p.vx = 0; p.vy = 0; p.st = 0; p.inn = 0; }); st.ti = 0; st.turn = st.order[0]; st.rolling = false; st._bt = rnd(1, 1.6); st.fb = null; },
  flickSeat(st) { return turnSeat(st); },
  mill(st) { return (st.time || 0) * 1.4; },
  hit(st, p, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.05, 1.2) * 1300; p.vx = ax / L * pw; p.vy = ay / L * pw; p.st++; st.rolling = true; fx('pp'); },
  phys(st, p, dt, sim) {
    const H = GF_HOLES[st.hole], R = 14;
    for (let k = 0; k < 4; k++) {
      const h = dt / 4; p.bx += p.vx * h; p.by += p.vy * h;
      for (const [x, y, w, hh] of H.w) { const cx = clamp(p.bx, x, x + w), cy = clamp(p.by, y, y + hh), dx = p.bx - cx, dy = p.by - cy, d = Math.hypot(dx, dy); if (d < R && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= 1.8 * vn * nx; p.vy -= 1.8 * vn * ny; if (!sim) fx('tick'); } p.bx = cx + nx * R; p.by = cy + ny * R; } }
      if (H.mill) { const a = this.mill(st); for (let b = 0; b < 4; b++) { const ang = a + b * Math.PI / 2, x2 = H.mill[0] + Math.cos(ang) * 150, y2 = H.mill[1] + Math.sin(ang) * 150, ex = x2 - H.mill[0], ey = y2 - H.mill[1], L2 = ex * ex + ey * ey; let t = ((p.bx - H.mill[0]) * ex + (p.by - H.mill[1]) * ey) / L2; t = clamp(t, 0, 1); const qx = H.mill[0] + ex * t, qy = H.mill[1] + ey * t, dx = p.bx - qx, dy = p.by - qy, d = Math.hypot(dx, dy); if (d < R + 8 && d > 0) { const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= 1.8 * vn * nx; p.vy -= 1.8 * vn * ny; } p.vx += nx * 120; p.vy += ny * 120; p.bx = qx + nx * (R + 8); p.by = qy + ny * (R + 8); } } }
    }
    const sp = Math.hypot(p.vx, p.vy), dh = dist(p.bx, p.by, H.h[0], H.h[1]);
    if (dh < 22 && sp < 700) { p.inn = 1; p.vx = p.vy = 0; if (!sim) fx('goal'); return; }
    if (dh < 60 && sp < 400) { p.vx += (H.h[0] - p.bx) * 2 * dt; p.vy += (H.h[1] - p.by) * 2 * dt; }
    const f = Math.max(0, sp - 520 * dt) / (sp || 1); p.vx *= f; p.vy *= f;
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (st.hole === undefined || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const p = st.players[st.turn];
    if (st.rolling) {
      this.phys(st, p, dt);
      if (p.inn || Math.hypot(p.vx, p.vy) < 6) {
        st.rolling = false; p.vx = p.vy = 0;
        if (p.inn) st.fb = { lab: p.st === 1 ? 'Trou en un ! 🎉' : 'Dans le trou en ' + p.st + ' coups', t: 1.6 };
        else if (p.st >= 6) { p.inn = 1; p.st = 7; st.fb = { lab: 'Trop de coups : 7', t: 1.4 }; }
        // joueur suivant (le plus loin du trou joue, simplifié : tour à tour parmi ceux qui ne sont pas rentrés)
        const o = st.order, left = o.filter((s) => !st.players[s].inn);
        if (!left.length) { for (const q of st.players) q.tot += q.st; st.hole++; if (st.hole >= GF_HOLES.length) { const best = Math.min(...st.players.map((q) => q.tot)), ws = st.players.filter((q) => q.tot === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' coups !' : 'Égalité !', 2.8); return; } st.wait = 1.6; return; }
        let k = o.indexOf(st.turn); do { k = (k + 1) % o.length; } while (st.players[o[k]].inn); st.turn = o[k]; st._bt = rnd(0.8, 1.4);
      }
      return;
    }
    if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) this.setHole(st); return; }
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      // robot : essaie quelques coups simulés et garde le meilleur
      let best = null, bd = 1e9; const H = GF_HOLES[st.hole];
      for (let i = 0; i < 60; i++) { const a = Math.atan2(H.h[1] - p.by, H.h[0] - p.bx) + rnd(-1.6, 1.6), L = rnd(60, 480), q = { bx: p.bx, by: p.by, vx: 0, vy: 0, st: 0 }, pw = clamp(L / 420, 0.05, 1.2) * 1300; q.vx = Math.cos(a) * pw; q.vy = Math.sin(a) * pw; const st2 = Object.assign({}, st); for (let t = 0; t < 240 && !q.inn && Math.hypot(q.vx, q.vy) > 6; t++) { st2.time = (st.time || 0) + t / 60; this.phys(st2, q, 1 / 60, true); } const d = q.inn ? 0 : dist(q.bx, q.by, H.h[0], H.h[1]) + rnd(0, [0, 160, 60, 10][p.bot]); if (d < bd) { bd = d; best = [a, L]; } }
      const er = [0, 0.12, 0.05, 0.02][p.bot]; this.hit(st, p, Math.cos(best[0] + rnd(-er, er)) * best[1], Math.sin(best[0] + rnd(-er, er)) * best[1]); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.hit(st, p, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    c.fillStyle = '#2d6a3e'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    if (st.hole === undefined) return;
    const H = GF_HOLES[Math.min(st.hole, GF_HOLES.length - 1)];
    c.fillStyle = '#58c26b'; c.fillRect(H.w[0][0], H.w[0][1], H.w[0][2], H.w[3][1] - H.w[0][1] + 30);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = H.w[0][1]; y < H.w[3][1]; y += 60) c.fillRect(H.w[0][0], y, H.w[0][2], 30);
    c.fillStyle = '#8a5a2b'; for (const [x, y, w, h] of H.w) { rr(c, x, y, w, h, 8); c.fill(); }
    c.fillStyle = '#111'; c.beginPath(); c.arc(H.h[0], H.h[1], 22, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(H.h[0], H.h[1]); c.lineTo(H.h[0], H.h[1] - 90); c.stroke(); c.fillStyle = '#e8413c'; c.beginPath(); c.moveTo(H.h[0], H.h[1] - 90); c.lineTo(H.h[0] + 50, H.h[1] - 75); c.lineTo(H.h[0], H.h[1] - 60); c.fill();
    if (H.mill) { c.fillStyle = '#b5651d'; c.beginPath(); c.arc(H.mill[0], H.mill[1], 26, 0, TAU); c.fill(); c.strokeStyle = '#f5f5f5'; c.lineWidth = 16; c.lineCap = 'round'; const a = this.mill(st); for (let b = 0; b < 4; b++) { c.beginPath(); c.moveTo(H.mill[0], H.mill[1]); c.lineTo(H.mill[0] + Math.cos(a + b * Math.PI / 2) * 150, H.mill[1] + Math.sin(a + b * Math.PI / 2) * 150); c.stroke(); } }
    for (const p of st.players) { if (p.inn || p.bx === undefined) continue; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(p.bx + 3, p.by + 4, 14, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.bx, p.by, 14, 0, TAU); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.stroke(); }
    const p = st.players[st.turn], d = myDrag(st);
    if (d && !st.rolling && p && !p.inn) { const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.05, 1.2); c.strokeStyle = pw > 1 ? '#ff6b6b' : '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.bx, p.by); c.lineTo(p.bx + ax / L * pw * 260, p.by + ay / L * pw * 260); c.stroke(); }
    scoreLine(c, st, 960, (q) => q.tot + q.st);
    say(c, 'Trou ' + (Math.min(st.hole, 2) + 1) + '/3 · ' + (p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' · coup ' + (p.st + 1), -470, 26, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, 0, 48, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- BILLARD (8 américain simplifié) ---------- */
const BL = { x0: 140, y0: 160, x1: 1460, y1: 840, r: 20, pr: 34 };
const BL_POCK = [[BL.x0, BL.y0], [800, BL.y0 - 6], [BL.x1, BL.y0], [BL.x0, BL.y1], [800, BL.y1 + 6], [BL.x1, BL.y1]];
const BL_COL = ['#fff', '#f5c518', '#1e5bd8', '#e8413c', '#7b3fe4', '#ff8f00', '#1f9d55', '#8b1e1e', '#111', '#f5c518', '#1e5bd8', '#e8413c', '#7b3fe4', '#ff8f00', '#1f9d55', '#8b1e1e'];
defGame({
  id: 'billard', name: 'Billard', icon: '🎱', cat: 'adresse', min: 2, max: 2, target: 1, input: 'flick', fixedView: true, sling: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#1f9d55', '#0b3d22'],
  tag: 'Pleines contre rayées, puis la noire',
  how: 'Tire comme une fronde : pose le doigt, recule (la queue apparaît), vise et lâche. La première bille rentrée te donne ta famille (pleines 1-7 ou rayées 9-15). Tu rejoues tant que tu rentres une des tiennes. Blanche dans un trou = faute. Rentre toutes tes billes puis la noire 8 pour gagner… mais la noire trop tôt fait perdre !',
  round(st) {
    const B = [{ n: 0, x: 480, y: 500 }], order = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12]; let k = 0;
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) { B.push({ n: order[k++], x: 1080 + row * 36, y: 500 + (i - row / 2) * 41 }); }
    st.b = B.map((b) => Object.assign(b, { vx: 0, vy: 0, in: 0 })); st.turn = st.round % 2; st.grp = [0, 0]; st.moving = false; st.pot = []; st.first = 0; st._bt = rnd(1, 1.6); st.msg = ''; st.mt = 0;
  },
  flickSeat(st) { return turnSeat(st); },
  shoot(st, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 380, 0.04, 1) * 2300, cb = st.b[0]; cb.vx = ax / L * pw; cb.vy = ay / L * pw; st.moving = true; st.pot = []; st.first = 0; fx('pp'); },
  step(st, dt) {
    const B = st.b.filter((b) => !b.in), R = BL.r;
    for (let k = 0; k < 6; k++) {
      const h = dt / 6;
      for (const b of B) { b.x += b.vx * h; b.y += b.vy * h; }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const j2 = -rv * 0.96; a.vx -= j2 * nx; a.vy -= j2 * ny; b.vx += j2 * nx; b.vy += j2 * ny; if (!st.first && (a.n === 0 || b.n === 0)) st.first = a.n || b.n; if (-rv > 60) fx('tick'); } }
      }
      for (const b of B) {
        if (b.in) continue;
        for (const [px, py] of BL_POCK) if (dist(b.x, b.y, px, py) < BL.pr) { b.in = 1; b.vx = b.vy = 0; st.pot.push(b.n); fx('fall'); }
        if (b.in) continue;
        if (b.x < BL.x0 + R) { b.x = BL.x0 + R; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > BL.x1 - R) { b.x = BL.x1 - R; b.vx = -Math.abs(b.vx) * 0.8; }
        if (b.y < BL.y0 + R) { b.y = BL.y0 + R; b.vy = Math.abs(b.vy) * 0.8; } if (b.y > BL.y1 - R) { b.y = BL.y1 - R; b.vy = -Math.abs(b.vy) * 0.8; }
      }
    }
    for (const b of B) { const sp = Math.hypot(b.vx, b.vy); if (sp < 8) { b.vx = b.vy = 0; continue; } const f = Math.max(0, sp - 380 * dt) / sp; b.vx *= f; b.vy *= f; }
  },
  mine(st, s, n) { const g = st.grp[s]; return g === 1 ? n >= 1 && n <= 7 : g === 2 ? n >= 9 : false; },
  left(st, s) { return st.b.filter((b) => !b.in && b.n !== 0 && b.n !== 8 && this.mine(st, s, b.n)).length; },
  resolve(st) {
    const s = st.turn, o = 1 - s, pot = st.pot, p = st.players[s], q = st.players[o];
    const say2 = (t) => { st.msg = t; st.mt = 2; };
    if (pot.includes(8)) {
      const ok = st.grp[s] && this.left(st, s) === 0 && !pot.includes(0);
      win(st, [ok ? p.seat : q.seat], ok ? pname(st, p.seat) + ' rentre la noire et gagne !' : 'Noire rentrée trop tôt : ' + pname(st, q.seat) + ' gagne', 3); return;
    }
    let foul = pot.includes(0) || !st.first;
    if (!st.grp[s] && pot.some((n) => n > 0)) { const n = pot.find((x) => x > 0); st.grp[s] = n < 8 ? 1 : 2; st.grp[o] = n < 8 ? 2 : 1; say2(p.name + ' prend les ' + (n < 8 ? 'pleines' : 'rayées')); }
    if (st.grp[s] && st.first && st.first !== 8 && !this.mine(st, s, st.first) && this.left(st, s) > 0) foul = true;
    if (pot.includes(0)) { const cb = st.b[0]; cb.in = 0; cb.x = 480; cb.y = 500; cb.vx = cb.vy = 0; }
    const good = !foul && pot.some((n) => n > 0 && (!st.grp[s] || this.mine(st, s, n)));
    if (foul) say2('Faute ! À ' + q.name);
    if (!good) st.turn = o;
    st._bt = rnd(1, 1.6);
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.b || st.phase !== 'play') return;
    st.mt = Math.max(0, st.mt - dt);
    if (st.moving) { this.step(st, dt); if (st.b.every((b) => b.in || (!b.vx && !b.vy))) { st.moving = false; this.resolve(st); } return; }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const cb = st.b[0], targets = st.b.filter((b) => !b.in && b.n && (this.left(st, st.turn) === 0 && st.grp[st.turn] ? b.n === 8 : b.n !== 8 && (!st.grp[st.turn] || this.mine(st, st.turn, b.n))));
      let best = null, bs = -1e9;
      for (const t of targets) for (const [px, py] of BL_POCK) {
        const tx = px - t.x, ty = py - t.y, tl = Math.hypot(tx, ty), gx = t.x - tx / tl * 2 * BL.r, gy = t.y - ty / tl * 2 * BL.r, ax = gx - cb.x, ay = gy - cb.y, al = Math.hypot(ax, ay);
        const cut = (ax * tx + ay * ty) / (al * tl); if (cut < 0.3) continue;
        const blocked = st.b.some((o) => !o.in && o !== t && o.n !== 0 && (() => { const u = ((o.x - cb.x) * ax + (o.y - cb.y) * ay) / (al * al); if (u < 0 || u > 1) return false; return dist(o.x, o.y, cb.x + ax * u, cb.y + ay * u) < 2 * BL.r; })());
        const sc = cut * 2 - (al + tl) / 1500 - (blocked ? 3 : 0);
        if (sc > bs) { bs = sc; best = [ax / al, ay / al, (al + tl)]; }
      }
      if (!best) { const t = targets[0] || st.b.find((b) => !b.in && b.n); best = [(t.x - cb.x) / dist(t.x, t.y, cb.x, cb.y), (t.y - cb.y) / dist(t.x, t.y, cb.x, cb.y), 600]; }
      const er = [0, 0.06, 0.025, 0.008][p.bot], a = Math.atan2(best[1], best[0]) + rnd(-er, er), pw = clamp(best[2] / 1400 + 0.25, 0.3, 0.9) * 380;
      this.shoot(st, Math.cos(a) * pw, Math.sin(a) * pw); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.shoot(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    c.fillStyle = '#3a2412'; c.fillRect(0, 0, 1600, 1000);
    c.fillStyle = '#6b3f1d'; rr(c, BL.x0 - 60, BL.y0 - 60, BL.x1 - BL.x0 + 120, BL.y1 - BL.y0 + 120, 40); c.fill();
    c.fillStyle = '#1f8a4c'; c.fillRect(BL.x0, BL.y0, BL.x1 - BL.x0, BL.y1 - BL.y0);
    c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3; c.beginPath(); c.moveTo(480, BL.y0); c.lineTo(480, BL.y1); c.stroke();
    c.fillStyle = '#0b0b0b'; for (const [x, y] of BL_POCK) { c.beginPath(); c.arc(x, y, BL.pr, 0, TAU); c.fill(); }
    if (!st.b) return;
    for (const b of st.b) {
      if (b.in) continue;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(b.x + 3, b.y + 4, BL.r, 0, TAU); c.fill();
      c.fillStyle = b.n > 8 ? '#fff' : BL_COL[b.n]; c.beginPath(); c.arc(b.x, b.y, BL.r, 0, TAU); c.fill();
      if (b.n > 8) { c.save(); c.beginPath(); c.arc(b.x, b.y, BL.r, 0, TAU); c.clip(); c.fillStyle = BL_COL[b.n]; c.fillRect(b.x - BL.r, b.y - 11, 2 * BL.r, 22); c.restore(); }
      if (b.n) { c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 9, 0, TAU); c.fill(); c.fillStyle = '#111'; c.font = `800 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.n, b.x, b.y + 1); }
    }
    const cb = st.b[0], d = myDrag(st);
    if (d && !st.moving && !cb.in) {
      const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 380, 0.04, 1), ux = ax / L, uy = ay / L;
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(cb.x, cb.y); c.lineTo(cb.x + ux * 900, cb.y + uy * 900); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#d9a35b'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(cb.x - ux * (30 + pw * 120), cb.y - uy * (30 + pw * 120)); c.lineTo(cb.x - ux * (430 + pw * 120), cb.y - uy * (430 + pw * 120)); c.stroke();
    }
    // joueurs et familles
    st.players.forEach((p, i) => {
      const x = i ? 1100 : 130, act = i === st.turn && st.phase === 'play';
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.4)'; rr(c, x, 18, 400, 84, 26); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 44, 60, 44, 0);
      c.font = `900 26px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.name.slice(0, 10), x + 80, 44);
      c.font = `800 22px ${FONT}`; c.fillText(st.grp[i] ? (st.grp[i] === 1 ? 'Pleines' : 'Rayées') + ' · reste ' + this.left(st, i) : 'Famille à prendre', x + 80, 76);
    });
    if (st.mt > 0) say(c, st.msg, -440, 34, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

'use strict';
/* ===== Jeux à physique (moteur Matter.js) : Équilibre, Crash Cars, Chamboule-tout, Flipper =====
   L'hôte fait tourner le moteur (st._w, non transmis) et recopie les positions dans l'état partagé. */
const MT = typeof Matter !== 'undefined' ? Matter : null;
function mtWorld(g) { const e = MT.Engine.create(); e.gravity.y = g === undefined ? 1 : g; e.positionIterations = 8; e.velocityIterations = 6; return e; }
function mtStep(e, dt) { const n = Math.max(1, Math.round(dt / (1 / 120))); for (let i = 0; i < n; i++) MT.Engine.update(e, (dt / n) * 1000); }
function mtSnap(b) { return [Math.round(b.position.x * 10) / 10, Math.round(b.position.y * 10) / 10, Math.round(b.angle * 1000) / 1000]; }
function polyPath(c, verts) { c.beginPath(); verts.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]))); c.closePath(); }

/* ---------- ÉQUILIBRE ANIMAL ---------- */
const EQ_AN = [
  ['🐘', 'box', 150, 105, '#9aa7b8'], ['🦒', 'box', 60, 170, '#f2c14e'], ['🐢', 'dome', 120, 60, '#5fae5f'], ['🐧', 'box', 60, 95, '#3b4a6b'],
  ['🐍', 'box', 190, 30, '#7cc576'], ['🐷', 'circle', 50, 50, '#f4a6c0'], ['🐻', 'box', 100, 100, '#a0703f'], ['🦓', 'box', 140, 80, '#ddd'],
  ['🐸', 'circle', 40, 40, '#5fbf4f'], ['🦛', 'box', 160, 70, '#9a86a8'], ['🐊', 'box', 210, 40, '#4f8a4f'], ['🐙', 'tri', 110, 90, '#e8659a'],
];
const EQ_PL = { x: 500, y: 700, w: 780 }, EQ_GR = 905;
// supports : [nom, forme, hauteur, inclinaison maxi (°), adhérence de la planche, rappel (+ stable / − instable), description]
const EQ_SUP = [
  ['Triangle', 'tri', 190, 12, 0.9, 0, 'classique'],
  ['Boule', 'ball', 170, 22, 0.7, -2.5, 'très instable'],
  ['Bloc', 'box', 150, 7, 1.0, 4, 'stable'],
  ['Ressort', 'spring', 200, 16, 0.85, 6, 'rebondit, revient au centre'],
  ['Rondin', 'log', 160, 15, 0.6, 0, 'un peu glissant'],
  ['Glaçon', 'ice', 160, 10, 0.25, 1.5, 'très glissant'],
];
defGame({
  id: 'equilibre', vcenter: true, name: 'Équilibre animal', icon: '🐘', cat: 'physique', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#a8e063', '#56ab2f'],
  tag: 'Empile sans rien faire tomber',
  how: 'Chacun son tour, un animal arrive en haut. Fais-le glisser avec le doigt pour le placer, tourne-le avec les boutons ⟲ ⟳ à côté de lui, puis lâche-le. La planche est posée sur un support tiré au hasard (triangle, boule, bloc, ressort, rondin, glaçon) : chacun penche et glisse plus ou moins ! Celui qui fait tomber un animal perd la manche ; les autres marquent. Seul, essaie d’en empiler le plus possible.',
  round(st) {
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.held = { k: ri(0, EQ_AN.length - 1), x: 500, a: 0 }; st.bodies = []; st.state = 'aim'; st.wt = 0; st.count = 0; st._bt = rnd(1.2, 2);
    st.sup = ri(0, EQ_SUP.length - 1); // un support au hasard à chaque manche
    const [, sh, sh_h, lim, fr, kk] = EQ_SUP[st.sup], py = EQ_GR - sh_h - 13; st.py = py;
    const e = mtWorld(1), bo = { isStatic: true, friction: 0.8 }, cy = EQ_GR - sh_h / 2;
    const base = sh === 'tri' ? MT.Bodies.polygon(EQ_PL.x, EQ_GR - sh_h / 3, 3, sh_h * 2 / 3, Object.assign(bo, { angle: -Math.PI / 2 })) : sh === 'ball' || sh === 'log' ? MT.Bodies.circle(EQ_PL.x, cy, sh_h / 2, bo) : MT.Bodies.rectangle(EQ_PL.x, cy, sh === 'spring' ? 90 : sh_h, sh_h, bo);
    const plank = MT.Bodies.rectangle(EQ_PL.x, py, EQ_PL.w, 26, { friction: fr, density: 0.004, frictionStatic: fr < 0.5 ? 0.3 : 1.2, frictionAir: sh === 'spring' ? 0.005 : 0.02 });
    const pin = MT.Constraint.create({ pointA: { x: EQ_PL.x, y: py }, bodyB: plank, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 });
    const ground = MT.Bodies.rectangle(500, EQ_GR + 300, 3000, 600, { isStatic: true });
    const d = EQ_PL.w / 2 - 40, sy = py + 13 + d * Math.tan(lim * Math.PI / 180) + 20;
    const stops = [EQ_PL.x - d, EQ_PL.x + d].map((x) => MT.Bodies.rectangle(x, sy, 30, 40, { isStatic: true })); // butées invisibles : inclinaison maxi du support
    MT.Events.on(e, 'beforeUpdate', () => { if (kk) MT.Body.setAngularVelocity(plank, plank.angularVelocity - kk * plank.angle * 0.0006); }); // facteur d'équilibre du support
    MT.Composite.add(e.world, [base, plank, pin, ground, ...stops]); st._w = e; st._plank = plank; st._list = [];
    st.plank = mtSnap(plank);
  },
  mk(k, x, y, a) {
    const [, sh, w, h] = EQ_AN[k], o = { friction: 0.9, frictionStatic: 1.3, restitution: 0.02, density: 0.0016, angle: a };
    if (sh === 'circle') return MT.Bodies.circle(x, y, w / 2, o);
    if (sh === 'dome') return MT.Bodies.fromVertices(x, y, [[...Array(9)].map((_, i) => ({ x: Math.cos(Math.PI + i / 8 * Math.PI) * w / 2, y: Math.sin(Math.PI + i / 8 * Math.PI) * h }))], o) || MT.Bodies.rectangle(x, y, w, h, o);
    if (sh === 'tri') return MT.Bodies.polygon(x, y, 3, w / 1.7, Object.assign(o, { angle: a - Math.PI / 2 }));
    return MT.Bodies.rectangle(x, y, w, h, Object.assign(o, { chamfer: { radius: Math.min(w, h) * 0.2 } }));
  },
  drop(st) {
    const H = st.held, b = this.mk(H.k, H.x, 170, H.a); b.plugin = { k: H.k }; MT.Composite.add(st._w.world, b); st._list.push(b);
    st.state = 'fall'; st.wt = 0; st.count++; fx('pop');
  },
  nextTurn(st) { st.ti = (st.ti + 1) % st.order.length; st.turn = st.order[st.ti]; st.held = { k: ri(0, EQ_AN.length - 1), x: 500, a: 0 }; st.state = 'aim'; st._bt = rnd(1, 1.8); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return; // invité : rien à simuler
    mtStep(st._w, Math.min(dt, 1 / 30));
    st.plank = mtSnap(st._plank); st.bodies = st._list.map((b) => mtSnap(b).concat(b.plugin.k));
    if (st.phase !== 'play') return;
    const fell = st._list.find((b) => b.bounds.max.y > EQ_GR - 4 || b.position.y > EQ_GR); // un animal qui touche l'herbe = tombé
    if (fell && st.state !== 'over') {
      st.state = 'over'; const p = st.players[st.turn]; fx('boom');
      if (st.players.length === 1) { st.over = true; win(st, [], (st.count - 1) + ' animaux empilés !', 3); return; }
      win(st, st.players.filter((q) => q !== p).map((q) => q.seat), pname(st, p.seat) + ' fait tout tomber !', 3); return;
    }
    if (st.state === 'fall') { st.wt += dt; const calm = st._list.every((b) => b.speed < 0.25 && Math.abs(b.angularSpeed) < 0.02) && Math.abs(st._plank.angularSpeed) < 0.01; if ((calm && st.wt > 1.2) || st.wt > 5) this.nextTurn(st); return; }
    const p = st.players[st.turn], H = st.held;
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) { H.x = lerp(H.x, H.tx || 500, 0.05); return; }
      if (H.tx === undefined) { // compense la pente : pose du côté qui remonte
        const ang = st._plank.angle, er = [0, 120, 60, 25][p.bot]; H.tx = clamp(EQ_PL.x - ang * 1900 + rnd(-er, er), EQ_PL.x - 300, EQ_PL.x + 300); H.a = EQ_AN[H.k][1] === 'box' && EQ_AN[H.k][3] > EQ_AN[H.k][2] * 1.5 && p.bot >= 2 ? Math.PI / 2 : 0; st._bt = 0.8; return;
      }
      this.drop(st); return;
    }
    for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== p.seat) continue;
      if (ev.ty === 'd') {
        const [l, r] = this.rotBtns(H); if (dist(ev.x, ev.y, l[0], l[1]) < 58) { H.a -= Math.PI / 4; fx('tick'); continue; }
        if (dist(ev.x, ev.y, r[0], r[1]) < 58) { H.a += Math.PI / 4; fx('tick'); continue; }
        st._grab = ev.id; st._gdx = Math.abs(ev.x - H.x) < 120 && Math.abs(ev.y - 170) < 140 ? H.x - ev.x : 0; H.x = clamp(ev.x + st._gdx, 80, 920);
      } else if (ev.ty === 'm' && st._grab === ev.id) H.x = clamp(ev.x + (st._gdx || 0), 80, 920);
      else if (ev.ty === 'u' && st._grab === ev.id) { st._grab = null; this.drop(st); return; }
      else if (ev.ty === 'kd') { const a = String(ev.id).split(':')[1]; if (a === 'left') H.x = clamp(H.x - 40, 80, 920); else if (a === 'right') H.x = clamp(H.x + 40, 80, 920); else if (a === 'jump') H.a += Math.PI / 4; else if (a === 'act') { this.drop(st); return; } }
    }
  },
  rotBtns(H) { const w = Math.max(EQ_AN[H.k][2], EQ_AN[H.k][3]) / 2 + 70; return [[H.x - w, 170], [H.x + w, 170]]; },
  animal(c, k, x, y, a, alpha) {
    const [e, sh, w, h, col] = EQ_AN[k]; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = alpha || 1;
    c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
    if (sh === 'circle') { c.beginPath(); c.arc(0, 0, w / 2, 0, TAU); c.fill(); c.stroke(); }
    else if (sh === 'dome') { c.beginPath(); c.ellipse(0, h * 0.42, w / 2, h, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
    else if (sh === 'tri') { const r = w / 1.7; c.beginPath(); for (let i = 0; i < 3; i++) { const t = -Math.PI / 2 + i * TAU / 3; i ? c.lineTo(Math.cos(t) * r, Math.sin(t) * r) : c.moveTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); c.fill(); c.stroke(); }
    else { rr(c, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.2); c.fill(); c.stroke(); }
    const es = sh === 'circle' ? w * 0.7 : sh === 'tri' ? w / 1.7 * 0.8 : sh === 'dome' ? Math.min(w * 0.55, h * 0.8) : Math.min(w, h) * 0.78; emoji(c, e, 0, sh === 'dome' ? h * 0.02 : 0, es, 0); c.restore();
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#e9f7d8'); c.fillStyle = g; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = '#7cb35a'; c.fillRect(0, EQ_GR, 1000, 1000 - EQ_GR + (E.OY || 0)); c.fillStyle = '#5f9a40'; c.fillRect(0, EQ_GR, 1000, 8);
    if (!st.plank || st.sup === undefined) return;
    const [nm, sh, h, , , , ds] = EQ_SUP[st.sup], X = EQ_PL.x, cy = EQ_GR - h / 2;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(X, EQ_GR + 4, h * 0.6, 12, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.35)';
    if (sh === 'tri') { c.fillStyle = '#8a6a4a'; c.beginPath(); c.moveTo(X, EQ_GR - h); c.lineTo(X - h * 0.6, EQ_GR); c.lineTo(X + h * 0.6, EQ_GR); c.closePath(); c.fill(); c.stroke(); }
    else if (sh === 'ball') { const gg = c.createRadialGradient(X - h * 0.15, cy - h * 0.15, 5, X, cy, h / 2); gg.addColorStop(0, '#ff8a8a'); gg.addColorStop(1, '#c0392b'); c.fillStyle = gg; c.beginPath(); c.arc(X, cy, h / 2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X, cy, h * 0.17, 0, TAU); c.fill(); }
    else if (sh === 'box') { c.fillStyle = '#6d7b8a'; rr(c, X - h / 2, EQ_GR - h, h, h, 12); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.strokeRect(X - h / 2 + 18, EQ_GR - h + 18, h - 36, h - 36); }
    else if (sh === 'spring') { c.fillStyle = '#555'; rr(c, X - 60, EQ_GR - 22, 120, 22, 6); c.fill(); c.strokeStyle = '#b8c2cc'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); const n = 7; for (let i = 0; i <= n; i++) { const y = EQ_GR - 22 - i * (h - 22) / n, x = i === 0 || i === n ? X : X + (i % 2 ? 42 : -42); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    else if (sh === 'log') { c.fillStyle = '#9a6a3a'; c.beginPath(); c.arc(X, cy, h / 2, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#c99a62'; c.lineWidth = 4; for (const r of [0.33, 0.22, 0.1]) { c.beginPath(); c.arc(X, cy, h * r, 0, TAU); c.stroke(); } }
    else { c.fillStyle = 'rgba(170,225,255,.85)'; rr(c, X - h / 2, EQ_GR - h, h, h, 22); c.fill(); c.strokeStyle = '#7cc4ee'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, X - h / 2 + 16, EQ_GR - h + 14, h * 0.35, 18, 9); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, 250, EQ_GR + 22, 500, 56, 28); c.fill(); c.fillStyle = '#203040'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Support : ' + nm + ' · ' + ds, 500, EQ_GR + 50);
    const [px, py, pa] = st.plank; c.save(); c.translate(px, py); c.rotate(pa); c.fillStyle = EQ_SUP[st.sup][4] < 0.5 ? '#bfe3f5' : '#c8955a'; rr(c, -EQ_PL.w / 2, -13, EQ_PL.w, 26, 8); c.fill(); c.strokeStyle = '#7a5530'; c.lineWidth = 4; c.stroke(); c.restore();
    for (const [x, y, a, k] of st.bodies || []) this.animal(c, k, x, y, a);
    const p = st.players[st.turn];
    if (st.state === 'aim' && st.held && st.phase === 'play') {
      const H = st.held; c.strokeStyle = 'rgba(0,0,0,.15)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(H.x, 230); c.lineTo(H.x, (st.py || 700) - 20); c.stroke(); c.setLineDash([]);
      this.animal(c, H.k, H.x, 170, H.a, 0.9);
      if (!p.bot) this.rotBtns(H).forEach(([x, y], i) => { c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.arc(x, y, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i ? '⟳' : '⟲', x, y + 3); });
    }
    say(c, (p.bot ? '🤖 ' : p.emo + ' ') + p.name + (st.state === 'aim' ? (p.bot ? ' place un animal…' : ' : glisse, tourne, lâche') : '') + ' · ' + st.count + ' animaux', -460, 28, '#203040', { single: true, noStroke: true });
  },
});

/* ---------- CRASH CARS (voitures et motos) ---------- */
const CC_KIND = [['Voiture', 1.0, 160, 40, 30], ['Moto', 0.7, 125, 30, 34], ['Monster', 1.3, 170, 54, 42]];
function ccGround() { // arène en cuvette avec bosses
  const pts = []; for (let i = 0; i <= 40; i++) { const x = i * 40, y = 800 - Math.pow((x - 800) / 800, 2) * 330 + Math.sin(i * 0.9) * 14; pts.push([x, y]); }
  return pts;
}
defGame({
  id: 'crashcars', name: 'Crash cars', icon: '🏎️', cat: 'physique', min: 2, max: 2, target: 3, orient: 'landscape', board: [1600, 900], input: 'raw', noCorners: true, fixedView: true,
  grad: ['#ff512f', '#dd2476'],
  tag: 'Écrase la tête de l’autre pilote',
  how: 'Voitures, motos ou monster trucks dans une arène en cuvette. Chacun a deux boutons dans son coin : AVANT pour foncer, ARRIÈRE pour reculer (aucun bouton : tu roules en roue libre). Le but : toucher la TÊTE de l’autre pilote avec ton véhicule (roues, carrosserie…), sans te faire toucher la tienne ! On peut se retourner, faire des sauts et des loopings. 3 points pour gagner.',
  round(st) {
    const e = mtWorld(1.1); st._w = e; const G = ccGround(); st.ground = G;
    const parts = []; for (let i = 0; i < G.length - 1; i++) { const [x1, y1] = G[i], [x2, y2] = G[i + 1], L = Math.hypot(x2 - x1, y2 - y1); parts.push(MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2 + 30, L + 4, 60, { isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), friction: 1 })); }
    const slick = { isStatic: true, friction: 0, restitution: 0.4 }; // murs glissants : on ne grimpe pas aux murs
    parts.push(MT.Bodies.rectangle(-30, 300, 60, 1400, slick), MT.Bodies.rectangle(1630, 300, 60, 1400, slick), MT.Bodies.rectangle(800, -40, 1700, 60, slick));
    MT.Composite.add(e.world, parts);
    st._v = st.players.map((p, i) => this.vehicle(e, i, ri(0, 2))); st.v = []; st.t = 0; st.hit = null;
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const [a, b] of [[pr2.bodyA, pr2.bodyB], [pr2.bodyB, pr2.bodyA]]) { if (a.plugin && a.plugin.head !== undefined && b.plugin && b.plugin.car !== undefined && b.plugin.car !== a.plugin.head) st._hits = (st._hits || []).concat(a.plugin.head); } });
  },
  btns(i) { // boutons de chaque pilote : [x, y, w, h, sens]
    return i === 0 ? [[20, 730, 200, 150, -1], [240, 730, 200, 150, 1]] : [[1160, 730, 200, 150, 1], [1380, 730, 200, 150, -1]];
  },
  ctl(st, i) { let m = 0; for (const k in st._ptr || {}) { const q = st._ptr[k]; if (q.i === i) m = q.m; } return m; },
  vehicle(e, i, kind) {
    const [, sc, W, R, H] = CC_KIND[kind], x = i ? 1250 : 350, y = 380, dir = i ? -1 : 1, grp = MT.Body.nextGroup(true);
    const body = MT.Bodies.rectangle(x, y, W, H, { collisionFilter: { group: grp }, density: 0.002 * sc, chamfer: { radius: 8 }, friction: 0.6 }); body.plugin = { car: i };
    const head = MT.Bodies.circle(x - dir * 10, y - H / 2 - 22, 17, { collisionFilter: { group: grp }, density: 0.0005 }); head.plugin = { head: i };
    const w1 = MT.Bodies.circle(x - W * 0.36, y + H / 2, R, { collisionFilter: { group: grp }, friction: 1.4, density: 0.0016 * sc }), w2 = MT.Bodies.circle(x + W * 0.36, y + H / 2, R, { collisionFilter: { group: grp }, friction: 1.4, density: 0.0016 * sc });
    w1.plugin = { car: i }; w2.plugin = { car: i };
    const sus = (w, ox) => MT.Constraint.create({ bodyA: body, pointA: { x: ox, y: H / 2 }, bodyB: w, stiffness: 0.35, damping: 0.12, length: 4 });
    const neck = MT.Constraint.create({ bodyA: body, pointA: { x: -dir * 10, y: -H / 2 }, bodyB: head, pointB: { x: 0, y: 15 }, stiffness: 0.9, length: 4 });
    const neck2 = MT.Constraint.create({ bodyA: body, pointA: { x: -dir * 10 + 14, y: -H / 2 }, bodyB: head, stiffness: 0.6, length: 34 });
    MT.Composite.add(e.world, [body, head, w1, w2, sus(w1, -W * 0.36), sus(w2, W * 0.36), neck, neck2]);
    return { body, head, w1, w2, kind, dir, W, H, R };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    st._ptr = st._ptr || {};
    for (const ev of raw || []) {
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'kd' || ev.ty === 'ku') { const a = String(ev.id).split(':')[1], i = ev.seat >= 0 ? ev.seat : 0; if (ev.ty === 'ku') delete st._ptr['k' + a + i]; else if (a === 'left' || a === 'right') st._ptr['k' + a + i] = { i, m: (a === 'right') === (i === 0) ? 1 : -1 }; continue; }
      if (ev.ty === 'u') { delete st._ptr[key]; continue; }
      if (ev.ty === 'd' || ev.ty === 'm') { let hit = null; for (let i = 0; i < 2; i++) { if (ev.seat >= 0 && ev.seat !== st.players[i].seat) continue; for (const [x, y, w, h, m] of this.btns(i)) if (ev.x > x - 20 && ev.x < x + w + 20 && ev.y > y - 60 && ev.y < y + h + 20) hit = { i, m }; } if (hit) st._ptr[key] = hit; else if (ev.ty === 'd') delete st._ptr[key]; }
    }
    if (st.phase === 'play') {
      st.t += dt;
      st._v.forEach((v, i) => {
        const p = st.players[i]; let m = this.ctl(st, i);
        if (p.bot) { const o = st._v[1 - i], mine = v.body.position, oh = o.head.position, toward = Math.sign(oh.x - mine.x); p._t = (p._t || 0) - dt; if (p._t <= 0) { p._go = Math.sign(Math.cos(v.body.angle) * v.dir) === toward ? Math.random() < 0.85 : Math.random() < 0.3; p._t = rnd(0.2, [0, 0.9, 0.6, 0.35][p.bot]); } m = p._go ? 1 : -1; }
        const sp = (m > 0 ? 0.42 : m < 0 ? -0.3 : 0) * (v.kind === 1 ? 1.15 : 1);
        for (const w of [v.w1, v.w2]) MT.Body.setAngularVelocity(w, lerp(w.angularVelocity, sp * v.dir, m ? 0.2 : 0.03));
        if (m <= 0) MT.Body.setAngularVelocity(v.body, v.body.angularVelocity * 0.98);
      });
    }
    mtStep(st._w, Math.min(dt, 1 / 30));
    st.v = st._v.map((v) => ({ k: v.kind, d: v.dir, b: mtSnap(v.body), h: mtSnap(v.head), w1: mtSnap(v.w1), w2: mtSnap(v.w2), W: v.W, H: v.H, R: v.R }));
    if (st.phase !== 'play') return;
    if (st._hits && st._hits.length) {
      const lost = [...new Set(st._hits)]; st._hits = [];
      if (lost.length === 1) { const w = st.players[1 - lost[0]]; win(st, [w.seat], pname(st, w.seat) + ' écrase la tête de ' + st.players[lost[0]].name + ' !', 2.4); fx('boom'); return; }
    }
    if (st.t > 45) win(st, [], 'Temps écoulé : personne ne marque', 2);
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#ff9a5a'); g.addColorStop(1, '#ffd6a0'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = 'rgba(120,40,20,.25)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 220 - 60, 560); c.lineTo(i * 220 + 60, 380 + (i % 3) * 40); c.lineTo(i * 220 + 180, 560); c.fill(); }
    if (st.ground) { c.fillStyle = '#6b4a2e'; c.beginPath(); c.moveTo(0, 900); st.ground.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(1600, 900); c.closePath(); c.fill(); c.strokeStyle = '#3e2a18'; c.lineWidth = 8; c.beginPath(); st.ground.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    (st.v || []).forEach((v, i) => {
      const col = SEATS[st.players[i].seat];
      for (const w of [v.w1, v.w2]) { c.save(); c.translate(w[0], w[1]); c.rotate(w[2]); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(0, 0, v.R, 0, TAU); c.fill(); c.fillStyle = '#bbb'; c.beginPath(); c.arc(0, 0, v.R * 0.45, 0, TAU); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 4; c.beginPath(); c.moveTo(-v.R * 0.45, 0); c.lineTo(v.R * 0.45, 0); c.stroke(); c.restore(); }
      c.save(); c.translate(v.b[0], v.b[1]); c.rotate(v.b[2]); c.scale(v.d, 1);
      if (v.k === 1) { c.fillStyle = col.c; c.beginPath(); c.moveTo(-v.W / 2, v.H / 2); c.lineTo(-v.W / 2 + 10, -v.H / 2); c.lineTo(v.W / 2, -v.H / 4); c.lineTo(v.W / 2, v.H / 2); c.closePath(); c.fill(); }
      else { c.fillStyle = col.c; rr(c, -v.W / 2, -v.H / 2, v.W, v.H, 10); c.fill(); c.fillStyle = 'rgba(200,240,255,.8)'; rr(c, v.W * 0.05, -v.H / 2 + 5, v.W * 0.3, v.H * 0.45, 5); c.fill(); c.fillStyle = col.d; c.fillRect(-v.W / 2, v.H * 0.1, v.W, 6); }
      c.restore();
      c.save(); c.translate(v.h[0], v.h[1]); c.rotate(v.h[2]); c.fillStyle = col.d; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,240,255,.9)'; rr(c, v.d > 0 ? 0 : -14, -7, 14, 10, 4); c.fill(); c.restore();
      emoji(c, st.players[i].bot ? '🤖' : st.players[i].emo, v.h[0], v.h[1] - 44, 30, 0);
    });
    if (st.phase === 'play' && st.t !== undefined) say(c, '⏱ ' + Math.max(0, Math.ceil(45 - st.t)), -400, 34, '#fff', { box: 'rgba(0,0,0,.3)' });
    st.players.forEach((p, i) => { if (p.bot || (E.mode !== 'local' && E.mySeat !== p.seat)) return; const m = this.ctl(st, i); for (const [x, y, w, h, d] of this.btns(i)) { const on = m === d; c.fillStyle = on ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, y, w, h, 28); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const fwd = d > 0; c.fillText(fwd ? 'AVANT' : 'ARRIÈRE', x + w / 2, y + h / 2 + 22); c.font = `900 50px ${FONT}`; c.fillText((i === 0) === fwd ? '▶' : '◀', x + w / 2, y + h / 2 - 22); } });
  },
});

/* ---------- CHAMBOULE-TOUT ---------- */
const SL = { x: 260, y: 600, max: 170 }, SL_KIND = ['mouton', 'trio', 'belier', 'petard'], SL_EMO = { mouton: '🐑', trio: '🐑', belier: '🐏', petard: '🧨' };
defGame({
  id: 'chamboule', name: 'Catapulte à moutons', icon: '🐑', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', fixedView: true, orient: 'landscape', board: [1600, 900], layout: 'full',
  grad: ['#f7971e', '#6b2a8a'],
  tag: 'Tire l’élastique, renverse les loups',
  how: 'Des loups 🐺 se cachent dans leur château. Pose le doigt sur le mouton du lance-pierre, tire vers l’arrière comme un élastique (les points montrent la trajectoire) et lâche ! 4 moutons par tour, chacun avec son pouvoir : TOUCHE l’écran pendant son vol pour l’activer. 🐑 Mouton simple · 🐑🐑🐑 Trio : se sépare en trois · 🐏 Bélier : fonce tout droit, très lourd · 🧨 Mouton pétard : explose (tout seul après l’impact, ou quand tu touches). Loup éliminé = 100 points, bloc cassé = 10, bonus si tous les loups tombent avant la fin. 2 tours chacun.',
  round(st) { st.order = plOrder(st); st.ti = 0; st.end = 0; st.turn = st.order[0]; st.players.forEach((p) => (p.pts = 0)); st.seed = ri(1, 1e6); this.setup(st); },
  rng(st) { st._rs = (st._rs * 16807) % 2147483647; return st._rs / 2147483647; },
  setup(st) {
    const e = mtWorld(1); st._w = e; st.n = 0; st.wt = 0; st.fb = null; st._bt = rnd(1.2, 2); st.fx = []; st.tp = 0; st.shooting = false; st._rs = st.seed + st.end * 7919;
    const ground = MT.Bodies.rectangle(800, 870, 2600, 100, { isStatic: true, friction: 0.8 }), hill = MT.Bodies.rectangle(170, 760, 300, 140, { isStatic: true });
    st._bl = []; st._k = [];
    const MAT = { b: [0.0012, 60, 0.6], p: [0.004, 140, 0.8], v: [0.0009, 22, 0.3] }; // bois, pierre, verre : densité, solidité, friction
    const blk = (x, y, w, h, m) => { const [d, hp, fr] = MAT[m], b = MT.Bodies.rectangle(x, y, w, h, { density: d, friction: fr, restitution: 0.05 }); b.plugin = { m, hp, hp0: hp, w, h }; st._bl.push(b); return b; };
    const king = (x, y) => { const b = MT.Bodies.circle(x, y, 28, { density: 0.0012, friction: 0.6 }); b.plugin = { king: 1, hp: 40 }; st._k.push(b); };
    // château : 2 ou 3 tours côte à côte, de 2 à 4 étages
    const R = () => this.rng(st), towers = 2 + (R() < 0.5 ? 1 : 0), x0 = 1020, span = towers === 3 ? 170 : 230;
    for (let t = 0; t < towers; t++) {
      const cx = x0 + t * span, floors = 2 + Math.floor(R() * 3); let y = 820;
      for (let f = 0; f < floors; f++) {
        const m = f === 0 ? 'p' : R() < 0.35 ? 'v' : R() < 0.5 ? 'p' : 'b', ph = 110 + Math.floor(R() * 3) * 10;
        blk(cx - 60, y - ph / 2, 24, ph, m); blk(cx + 60, y - ph / 2, 24, ph, m); y -= ph;
        blk(cx, y - 11, 170, 22, f % 2 ? 'b' : 'p'); y -= 22;
        if (R() < 0.6 || f === floors - 1) king(cx, y + 22 + ph / 2 + (f === floors - 1 ? -ph / 2 - 50 : 0));
      }
      if (R() < 0.6) { blk(cx - 40, y - 30, 30, 60, 'v'); blk(cx + 40, y - 30, 30, 60, 'v'); }
    }
    if (towers === 2 && R() < 0.7) { blk(x0 + span / 2, 600, 120, 22, 'b'); king(x0 + span / 2, 560); }
    MT.Composite.add(e.world, [ground, hill, ...st._bl, ...st._k]); st._balls = []; st.balls = []; st.pull = null;
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) { const a = pr2.bodyA, b = pr2.bodyB, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y), m = (a.mass + b.mass) || 1, imp = v * Math.min(8, (a.isStatic || b.isStatic ? Math.max(a.mass || 0, b.mass || 0) : Math.min(a.mass, b.mass)) * 2) * (a.plugin.ball || b.plugin.ball ? 3 : 1); void m; for (const x of [a, b]) if (x.plugin && x.plugin.hp !== undefined && imp > 2) x.plugin.hp -= imp; } });
    this.snap(st);
  },
  snap(st) { st.bl = st._bl.map((b) => [...mtSnap(b), b.plugin.w, b.plugin.h, b.plugin.m, Math.round(b.plugin.hp / b.plugin.hp0 * 10) / 10]); st.kg = st._k.map(mtSnap); st.balls = st._balls.map((b) => [...mtSnap(b), b.plugin.kind]); },
  flickSeat(st) { return turnSeat(st); },
  launch(st, vx, vy) {
    const kind = SL_KIND[st.n], heavy = kind === 'belier', b = MT.Bodies.circle(SL.x, SL.y, heavy ? 34 : 30, { density: heavy ? 0.045 : 0.018, restitution: 0.3, friction: 0.5 });
    b.plugin = { ball: 1, kind, bomb: kind === 'petard' }; MT.Composite.add(st._w.world, b); MT.Body.setVelocity(b, { x: vx, y: vy });
    st._balls = [b]; st.used = false; st.n++; st.wt = 0; st.shooting = true; st.boomT = kind === 'petard' ? -1 : null; st.pull = null; fx('swish');
  },
  power(st) { // pouvoir activé en touchant l'écran pendant le vol
    const b = st._balls[0]; if (!b || st.used || st.wt > 3) return; st.used = true; const k = b.plugin.kind;
    if (k === 'trio') { for (const da of [-0.22, 0.22]) { const v = b.velocity, a = Math.atan2(v.y, v.x) + da, sp = Math.hypot(v.x, v.y), c2 = MT.Bodies.circle(b.position.x, b.position.y, 24, { density: 0.014, restitution: 0.3 }); c2.plugin = { ball: 1, kind: 'mouton' }; MT.Composite.add(st._w.world, c2); MT.Body.setVelocity(c2, { x: Math.cos(a) * sp, y: Math.sin(a) * sp }); st._balls.push(c2); } fx('pop'); }
    else if (k === 'belier') { const v = b.velocity, sp = Math.hypot(v.x, v.y) || 1; MT.Body.setVelocity(b, { x: v.x / sp * Math.max(30, sp * 1.8), y: v.y / sp * Math.max(30, sp * 1.8) * 0.6 }); fx('whistle'); }
    else if (k === 'petard') this.explode(st, b);
    else st.used = false;
  },
  explode(st, ball) {
    const x = ball.position.x, y = ball.position.y;
    for (const b of st._bl.concat(st._k)) { const dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy); if (d < 210) { const f = (1 - d / 210); MT.Body.applyForce(b, b.position, { x: dx / (d || 1) * f * 0.06 * b.mass * 24, y: (dy / (d || 1) - 0.5) * f * 0.06 * b.mass * 24 }); b.plugin.hp -= f * 70; } }
    st.fx.push({ x, y, t: 0.6, big: 1 }); fx('boom'); MT.Composite.remove(st._w.world, ball); st._balls = st._balls.filter((q) => q !== ball);
  },
  score(st) { // blocs cassés et rois éliminés
    let pts = 0;
    for (const b of st._bl.slice()) if (b.plugin.hp <= 0 || b.position.y > 950) { st.fx.push({ x: b.position.x, y: b.position.y, t: 0.4, m: b.plugin.m }); MT.Composite.remove(st._w.world, b); st._bl.splice(st._bl.indexOf(b), 1); pts += 10; fx(b.plugin.m === 'v' ? 'pop' : 'knock'); }
    for (const k of st._k.slice()) if (k.plugin.hp <= 0 || k.position.y > 790 || k.position.x > 1650) { st.fx.push({ x: k.position.x, y: k.position.y, t: 0.8, king: 1 }); MT.Composite.remove(st._w.world, k); st._k.splice(st._k.indexOf(k), 1); pts += 100; fx('goal'); }
    return pts;
  },
  botShot(st) { // essaie des tirs dans un monde vide pour viser un roi
    const lv = st.players[st.turn].bot, tg = st._k.length ? pick(st._k).position : { x: 1150, y: 600 }; let best = null;
    const e = mtWorld(1);
    for (let a = -1.25; a <= -0.05; a += 0.1) for (let pw = 0.45; pw <= 1.25; pw += 0.1) {
      const b = MT.Bodies.circle(SL.x, SL.y, 30, { density: 0.02 }); MT.Composite.add(e.world, b); MT.Body.setVelocity(b, { x: Math.cos(a) * pw * 38, y: Math.sin(a) * pw * 38 });
      let dmin = 1e9; for (let i = 0; i < 90; i++) { mtStep(e, 1 / 30); const d = Math.hypot(b.position.x - tg.x, b.position.y - tg.y); if (d < dmin) dmin = d; if (b.position.y > 900) break; }
      MT.Composite.remove(e.world, b); if (!best || dmin < best.d) best = { a, pw, d: dmin };
    }
    const er = [0, 0.09, 0.045, 0.02][lv], a = best.a + rnd(-er, er), pw = best.pw * (1 + rnd(-er, er)); return [Math.cos(a) * pw * 38, Math.sin(a) * pw * 38];
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    mtStep(st._w, Math.min(dt, 1 / 30)); for (const f of st.fx) f.t -= dt; st.fx = st.fx.filter((f) => f.t > 0);
    if (st.phase !== 'play') { this.snap(st); return; }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    const p = st.players[st.turn]; const got = this.score(st); if (got) { st.tp += got; p.pts += got; st.fb = { lab: '+' + got, t: 0.8 }; }
    const b0 = st._balls[0];
    if (b0 && b0.plugin.bomb) { if (st.boomT < 0 && (b0.speed < 18 && st.wt > 0.25 && (b0.position.x > 900 || b0.position.y > 780))) st.boomT = 0.35; if (st.boomT > 0) { st.boomT -= dt; if (st.boomT <= 0) this.explode(st, b0); } }
    // commandes : tirer l'élastique, puis toucher pendant le vol pour le pouvoir
    for (const ev of raw || []) {
      if (ev.ty[0] === 'k' || (ev.seat >= 0 && ev.seat !== p.seat) || p.bot) continue;
      if (st.shooting) { if (ev.ty === 'd') this.power(st); continue; }
      if (ev.ty === 'd' && dist(ev.x, ev.y, SL.x, SL.y) < 230) st.pull = { id: ev.id, x: SL.x, y: SL.y };
      else if (ev.ty === 'm' && st.pull && st.pull.id === ev.id) { const dx = ev.x - SL.x, dy = ev.y - SL.y, L = Math.hypot(dx, dy), k = L > SL.max ? SL.max / L : 1; st.pull.x = SL.x + dx * k; st.pull.y = SL.y + dy * k; }
      else if (ev.ty === 'u' && st.pull && st.pull.id === ev.id) { const dx = SL.x - st.pull.x, dy = SL.y - st.pull.y; st.pull = null; if (Math.hypot(dx, dy) > 25) this.launch(st, dx / SL.max * 40, dy / SL.max * 40); }
    }
    if (p.bot && st.shooting && !st.used && b0 && st.wt > (st._pw || 0.6) && b0.plugin.kind !== 'mouton') this.power(st);
    this.snap(st);
    if (st.shooting) {
      st.wt += dt; const ballDone = st._balls.every((b) => b.speed < 0.6 || b.position.x > 1700 || b.position.y > 900), still = st._bl.every((b) => b.speed < 0.4) && st._k.every((b) => b.speed < 0.4);
      if (!(ballDone && still && st.wt > 1.2) && st.wt < 6) return;
      const bomb = st._balls.find((b) => b.plugin.bomb); if (bomb) { this.explode(st, bomb); st.wt = 0; return; }
      for (const b of st._balls) MT.Composite.remove(st._w.world, b); st._balls = [];
      st.shooting = false;
      if (st.n >= SL_KIND.length || !st._k.length) {
        if (!st._k.length && st.n < SL_KIND.length) { const bonus = (SL_KIND.length - st.n) * 50; p.pts += bonus; st.tp += bonus; }
        st.fb = { lab: p.name + ' : ' + st.tp + ' points' + (!st._k.length ? ' · tous les loups !' : ''), t: 2.2 }; fx(st._k.length ? 'pop' : 'win');
        st.ti++; if (st.ti >= st.order.length) { st.ti = 0; st.end++; }
        if (st.end >= 2) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.6); return; }
        st.turn = st.order[st.ti]; const keep = st.fb; this.setup(st); st.fb = keep;
      }
      return;
    }
    if (p.bot) { st._bt -= dt; if (st._bt > 0) return; const [vx, vy] = this.botShot(st); st._pw = rnd(0.45, 0.9); this.launch(st, vx, vy); st._bt = rnd(1, 1.6); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#6ec6ff'); g.addColorStop(1, '#d9f1ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { const x = 150 + i * 330, y = 110 + (i % 2) * 60; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.arc(x + 42, y - 14, 46, 0, TAU); c.arc(x + 88, y, 36, 0, TAU); c.fill(); }
    c.fillStyle = '#6aa84f'; c.fillRect(0, 820, 1600, 80); c.fillStyle = '#7d5a3c'; c.fillRect(0, 845, 1600, 60); c.fillStyle = '#6aa84f'; rr(c, 20, 690, 300, 150, 30); c.fill();
    const COL = { b: ['#c98b4f', '#8a5a2b'], p: ['#9aa3ad', '#5e6670'], v: ['rgba(170,225,255,.7)', '#5aa9d6'] };
    for (const [x, y, a, w, h, m, hp] of st.bl || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = COL[m][0]; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = COL[m][1]; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h); if (m === 'b') { c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; for (let k = -h / 2 + 12; k < h / 2; k += 16) { c.beginPath(); c.moveTo(-w / 2, k); c.lineTo(w / 2, k); c.stroke(); } } if (hp < 0.55) { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.3, -h * 0.3); c.lineTo(0, 0); c.lineTo(w * 0.2, h * 0.35); c.moveTo(0, 0); c.lineTo(w * 0.35, -h * 0.1); c.stroke(); } c.restore(); }
    for (const [x, y, a] of st.kg || []) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#7d7f8a'; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill(); c.restore(); emoji(c, '🐺', x, y, 56, a); }
    for (const f of st.fx) { const k = f.t; if (f.big) { c.fillStyle = `rgba(255,${150 + 100 * k | 0},40,${k})`; c.beginPath(); c.arc(f.x, f.y, 60 + (1 - k / 0.6) * 200, 0, TAU); c.fill(); emoji(c, '💥', f.x, f.y, 160, 0); } else if (f.king) emoji(c, '⭐', f.x, f.y - (0.8 - k) * 120, 50, 0); else { c.fillStyle = f.m === 'v' ? 'rgba(170,225,255,.8)' : f.m === 'p' ? '#888' : '#a0703f'; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.fillRect(f.x + Math.cos(a) * (0.4 - k) * 160, f.y + Math.sin(a) * (0.4 - k) * 160, 12, 12); } } }
    for (const [x, y, a, k] of st.balls || []) emoji(c, SL_EMO[k], x, y, k === 'belier' ? 76 : k === 'mouton' && (st.balls || []).length > 1 ? 54 : 66, a);
    if (!st.order) return;
    const p = st.players[st.turn], P = st.pull, px = P ? P.x : SL.x, py = P ? P.y : SL.y, armed = !st.shooting && st.n < SL_KIND.length;
    // fourche arrière, élastique, projectile, fourche avant
    c.strokeStyle = '#6b3f1d'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(SL.x, 820); c.lineTo(SL.x, SL.y + 70); c.lineTo(SL.x - 34, SL.y - 30); c.stroke();
    if (armed) { c.strokeStyle = '#4a2a14'; c.lineWidth = 9; c.beginPath(); c.moveTo(SL.x - 34, SL.y - 30); c.lineTo(px - 10, py); c.stroke(); }
    if (P) { const vx = (SL.x - P.x) / SL.max * 40, vy = (SL.y - P.y) / SL.max * 40; let x = SL.x, y = SL.y, ux = vx, uy = vy; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 24; i++) { for (let k = 0; k < 2; k++) { x += ux; y += uy; uy += 0.55; } c.beginPath(); c.arc(x, y, 7 - i * 0.22, 0, TAU); c.fill(); } }
    if (armed) emoji(c, SL_EMO[SL_KIND[st.n]], px, py, 70, 0);
    if (armed) { c.strokeStyle = '#4a2a14'; c.lineWidth = 9; c.beginPath(); c.moveTo(SL.x + 34, SL.y - 30); c.lineTo(px + 10, py); c.stroke(); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 22; c.beginPath(); c.moveTo(SL.x, SL.y + 70); c.lineTo(SL.x + 34, SL.y - 30); c.stroke();
    if (armed && !P && !p.bot) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 60, 470, 420, 56, 28); c.fill(); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Tire le mouton vers l’arrière, puis lâche', 270, 499); }
    if (st.shooting && !st.used && st.balls && st.balls[0] && st.balls[0][3] !== 'mouton' && !p.bot) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 560, 830, 480, 56, 28); c.fill(); c.fillStyle = '#ffe08a'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('👆 Touche l’écran : pouvoir !', 800, 859); }
    for (let i = st.n + 1; i < SL_KIND.length; i++) emoji(c, SL_EMO[SL_KIND[i]], 60 + (i - st.n - 1) * 70, 860, 52, 0);
    const n = st.players.length; st.players.forEach((q, i) => { const x = 800 - (n - 1) * 130 + i * 260, act = i === st.turn; c.fillStyle = act ? SEATS[q.seat].c : 'rgba(0,0,0,.4)'; rr(c, x - 115, 20, 230, 60, 30); c.fill(); emoji(c, q.bot ? '🤖' : q.emo, x - 80, 50, 34, 0); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(q.pts, x - 50, 52); });
    say(c, 'Tour ' + (st.end + 1) + '/2 · ' + 'mouton ' + Math.min(SL_KIND.length, st.n + (st.shooting ? 0 : 1)) + '/' + SL_KIND.length + ' · loups restants : ' + (st.kg || []).length, -330, 28, '#203040', { single: true, noStroke: true });
    if (st.fb) say(c, st.fb.lab, -170, 46, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- FLIPPER ---------- */
const FP = { lx: 330, rx: 670, y: 870, L: 135 };
defGame({
  id: 'flipper', vcenter: true, name: 'Flipper', icon: '🕹️', cat: 'physique', min: 1, max: 4, target: 1, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#8e2de2', '#4a00e0'],
  tag: 'Fais monter le score',
  how: 'Touche la moitié gauche de l’écran pour le flipper gauche, la moitié droite pour le droit (ou les deux en même temps). Fais rebondir la bille sur les champignons (100 points), les cibles (250) et les rampes. 3 billes chacun, à tour de rôle : le plus gros score gagne.',
  round(st) {
    st.order = plOrder(st); st.ti = 0; st.turn = st.order[0]; st.balls = 0; st.players.forEach((p) => (p.pts = 0)); st.fb = null; st.L = 0; st.R = 0;
    const e = mtWorld(0.75); st._w = e; const W = [];
    const wall = (x1, y1, x2, y2, opt) => { const L = Math.hypot(x2 - x1, y2 - y1); const b = MT.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, L, 24, Object.assign({ isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1), restitution: 0.4, friction: 0.02 }, opt || {})); W.push(b); return b; };
    wall(90, 980, 90, 140); wall(910, 980, 910, 140); wall(90, 150, 300, 40); wall(910, 150, 700, 40); wall(290, 40, 710, 40);
    wall(90, 720, FP.lx - 8, FP.y - 10); wall(910, 720, FP.rx + 8, FP.y - 10);
    const sl1 = wall(180, 600, 250, 740, { restitution: 1.3 }), sl2 = wall(820, 600, 750, 740, { restitution: 1.3 }); sl1.plugin = { pts: 50 }; sl2.plugin = { pts: 50 };
    st.bump = [[350, 330, 46], [650, 330, 46], [500, 470, 46], [500, 210, 36]];
    for (const [x, y, r] of st.bump) { const b = MT.Bodies.circle(x, y, r, { isStatic: true, restitution: 1.5 }); b.plugin = { pts: 100, bump: 1 }; W.push(b); }
    st.tg = [[200, 300], [800, 300], [200, 420], [800, 420]].map(([x, y]) => ({ x, y, on: 1 }));
    for (const t of st.tg) { const b = MT.Bodies.rectangle(t.x, t.y, 22, 70, { isStatic: true, restitution: 0.8 }); b.plugin = { tgt: t }; W.push(b); }
    const mkF = (x, side) => { const f = MT.Bodies.rectangle(x + side * FP.L / 2, FP.y, FP.L, 26, { density: 0.02, chamfer: { radius: 12 }, restitution: 0.2, friction: 0.1 }); const pin = MT.Constraint.create({ pointA: { x, y: FP.y }, bodyB: f, pointB: { x: -side * FP.L / 2, y: 0 }, stiffness: 1, length: 0 }); W.push(f, pin); return f; };
    st._fl = mkF(FP.lx, 1); st._fr = mkF(FP.rx, -1);
    MT.Composite.add(e.world, W);
    MT.Events.on(e, 'collisionStart', (ev) => { for (const pr2 of ev.pairs) for (const b of [pr2.bodyA, pr2.bodyB]) { const pl = b.plugin || {}; if (pl.pts) { st._gain = (st._gain || 0) + pl.pts; if (pl.bump) st._flash = b.position; } if (pl.tgt && pl.tgt.on) { pl.tgt.on = 0; st._gain = (st._gain || 0) + 250; } } });
    this.newBall(st);
  },
  newBall(st) { if (st._ball) MT.Composite.remove(st._w.world, st._ball); st._ball = MT.Bodies.circle(rnd(420, 580), 120, 18, { restitution: 0.5, friction: 0.01, frictionAir: 0.002, density: 0.002 }); MT.Composite.add(st._w.world, st._ball); MT.Body.setVelocity(st._ball, { x: rnd(-4, 4), y: 2 }); st.wait = 0.6; },
  flip(st, f, side, up) { const rest = side * 0.5, top = -side * 0.45, a = f.angle; let w = up ? -side * 0.55 : side * 0.3; if ((side > 0 && ((up && a <= top) || (!up && a >= rest))) || (side < 0 && ((up && a >= top) || (!up && a <= rest)))) { w = 0; MT.Body.setAngle(f, up ? top : rest); } MT.Body.setAngularVelocity(f, w); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st._w) return;
    const p = st.players[st.turn];
    if (st.phase === 'play' && !p.bot) for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== p.seat) continue;
      st._ptr = st._ptr || {};
      if (ev.ty === 'd') { st._ptr[ev.id] = ev.x < 500 ? 'L' : 'R'; fx('tick'); }
      else if (ev.ty === 'u') delete st._ptr[ev.id];
      else if (ev.ty === 'kd' || ev.ty === 'ku') { const a = String(ev.id).split(':')[1], k = 'k' + a; if (ev.ty === 'ku') delete st._ptr[k]; else st._ptr[k] = a === 'left' ? 'L' : a === 'right' ? 'R' : 'B'; }
    }
    let L = false, R = false;
    for (const k in st._ptr || {}) { const v = st._ptr[k]; if (v === 'L' || v === 'B') L = true; if (v === 'R' || v === 'B') R = true; }
    if (p.bot && st._ball) { const b = st._ball.position, v = st._ball.velocity, near = b.y > FP.y - 120 && b.y < FP.y + 10 && v.y > -2; const sk = [0, 0.3, 0.5, 0.7][p.bot]; if (near && Math.random() < sk) { if (b.x < 520) p._l = 0.25; if (b.x > 480) p._r = 0.25; } p._l = (p._l || 0) - dt; p._r = (p._r || 0) - dt; L = p._l > 0; R = p._r > 0; }
    st.L = L ? 1 : 0; st.R = R ? 1 : 0;
    for (let i = 0; i < 3; i++) { this.flip(st, st._fl, 1, L); this.flip(st, st._fr, -1, R); MT.Engine.update(st._w, Math.min(dt, 1 / 30) * 1000 / 3); }
    if (st._ball && st._ball.speed > 26) MT.Body.setVelocity(st._ball, { x: st._ball.velocity.x * 26 / st._ball.speed, y: st._ball.velocity.y * 26 / st._ball.speed });
    st.fls = [mtSnap(st._fl), mtSnap(st._fr)]; st.ball = st._ball ? mtSnap(st._ball) : null;
    if (st._flash) { st.flash = [st._flash.x, st._flash.y, 0.15]; st._flash = null; } else if (st.flash) { st.flash[2] -= dt; if (st.flash[2] <= 0) st.flash = null; }
    if (st._gain) { p.pts += st._gain; fx('pop'); st._gain = 0; if (st.tg.every((t) => !t.on)) { st.tg.forEach((t) => (t.on = 1)); p.pts += 1000; st.fb = { lab: 'Toutes les cibles : +1000 !', t: 1.6 }; fx('goal'); } }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.phase !== 'play') return;
    st.bt2 = (st.bt2 || 0) + dt; if (st.bt2 > 75 && st._ball) MT.Body.setPosition(st._ball, { x: 500, y: 1020 }); // une bille dure 75 s au plus
    if (st._ball && st._ball.position.y > 1010) { st.bt2 = 0;
      st.balls++; fx('fall'); const per = 3, total = per * st.order.length;
      if (st.balls >= total) { const best = Math.max(...st.players.map((q) => q.pts)), ws = st.players.filter((q) => q.pts === best).map((q) => q.seat); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité !', 2.8); return; }
      st.ti = (st.ti + 1) % st.order.length; st.turn = st.order[st.ti]; st._ptr = {}; st.fb = { lab: 'Bille perdue ! À ' + st.players[st.turn].name, t: 1.4 }; this.newBall(st);
    }
  },
  draw(c, st) {
    c.fillStyle = '#140a2e'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0));
    c.fillStyle = '#2a1460'; c.beginPath(); c.moveTo(90, 980); c.lineTo(90, 150); c.lineTo(300, 40); c.lineTo(700, 40); c.lineTo(910, 150); c.lineTo(910, 980); c.closePath(); c.fill();
    c.strokeStyle = '#b388ff'; c.lineWidth = 12; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.moveTo(90, 720); c.lineTo(FP.lx - 8, FP.y - 10); c.moveTo(910, 720); c.lineTo(FP.rx + 8, FP.y - 10); c.stroke();
    c.strokeStyle = '#ff4fa3'; c.lineWidth = 14; c.beginPath(); c.moveTo(180, 600); c.lineTo(250, 740); c.moveTo(820, 600); c.lineTo(750, 740); c.stroke();
    for (const [x, y, r] of st.bump || []) { const fl = st.flash && dist(st.flash[0], st.flash[1], x, y) < 5; c.fillStyle = fl ? '#fff' : '#ffd84a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(x, y, r * 0.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('100', x, y); }
    for (const t of st.tg || []) { c.fillStyle = t.on ? '#3fe07f' : '#2b4a35'; rr(c, t.x - 11, t.y - 35, 22, 70, 6); c.fill(); }
    for (const f of st.fls || []) { c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); c.fillStyle = '#ff4fa3'; rr(c, -FP.L / 2, -13, FP.L, 26, 13); c.fill(); c.restore(); }
    if (st.ball) { c.fillStyle = '#e8eef5'; c.beginPath(); c.arc(st.ball[0], st.ball[1], 18, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(st.ball[0] - 6, st.ball[1] - 6, 6, 0, TAU); c.fill(); }
    if (!st.order) return;
    const p = st.players[st.turn];
    c.fillStyle = 'rgba(255,255,255,.08)'; if (st.L) c.fillRect(0, 900, 500, 100); if (st.R) c.fillRect(500, 900, 500, 100);
    const n = st.players.length; st.players.forEach((q, i) => { const x = 500 - (n - 1) * 115 + i * 230, act = i === st.turn; c.fillStyle = act ? SEATS[q.seat].c : 'rgba(255,255,255,.12)'; rr(c, x - 105, 950, 210, 44, 22); c.fill(); c.font = `900 24px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((q.bot ? '🤖 ' : q.emo + ' ') + q.pts, x, 973); });
    say(c, (p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' · bille ' + (Math.floor(st.balls / st.order.length) + 1) + '/3', -480, 24, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, 0, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

'use strict';
/* ===== Arcade : Duel de canons, Tanks, Gravity run, Flappy ===== */
const lastAlive = (st, alive, label) => {
  const al = st.players.filter(alive);
  if (st.players.length > 1 && al.length <= 1) { if (al.length) win(st, [al[0].seat], pname(st, al[0].seat) + ' ' + label, 2.4); else win(st, [], 'Personne ne s’en sort !', 2.2); return true; }
  return false;
};

/* ---------- DUEL DE CANONS ---------- */
const CN_X = [200, 1400], CN_G = 900;
defGame({
  id: 'canons', name: 'Duel de canons', icon: '💥', cat: 'physique', min: 2, max: 2, target: 2, input: 'flick', fixedView: true, sling: true, orient: 'landscape', board: [1600, 900], layout: 'full',
  grad: ['#4b6cb7', '#182848'],
  tag: 'Vise par-dessus la colline',
  how: 'Chacun son tour. Pose le doigt, tire vers l’arrière comme une fronde (la ligne montre l’angle et la force), puis lâche : le boulet part en cloche. Attention au vent 🌬️ ! Chaque explosion creuse le terrain. Touche le canon adverse 3 fois pour gagner la manche.',
  round(st) {
    const h = []; const a = rnd(0, TAU), b = rnd(0, TAU);
    for (let i = 0; i <= 80; i++) { const x = i * 20; h.push(clamp(650 - Math.sin(x / 1600 * Math.PI) * rnd(250, 260) - Math.sin(x / 210 + a) * 40 - Math.sin(x / 90 + b) * 15, 260, 820)); }
    for (const cx of CN_X) for (let i = Math.round(cx / 20) - 3; i <= Math.round(cx / 20) + 3; i++) h[i] = h[Math.round(cx / 20)];
    st.h = h; st.hp = [3, 3]; st.turn = st.round % 2; st.shot = null; st.boom = null; st.wind = rnd(-1, 1); st._bt = rnd(1.2, 2); st.fb = null;
  },
  H(st, x) { const i = clamp(x / 20, 0, 79.999), k = Math.floor(i), f = i - k; return lerp(st.h[k], st.h[k + 1], f); },
  flickSeat(st) { return turnSeat(st); },
  fire(st, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.3) * 1250, x = CN_X[st.turn], y = this.H(st, x) - 40; st.shot = { x, y, vx: ax / L * pw, vy: ay / L * pw, t: 0 }; fx('boom'); },
  sim(st, s, ax, ay) { const L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.3) * 1250; let x = CN_X[s], y = this.H(st, x) - 40, vx = ax / L * pw, vy = ay / L * pw; for (let t = 0; t < 8; t += 1 / 60) { vx += st.wind * 140 / 60; vy += CN_G / 60; x += vx / 60; y += vy / 60; if (x < 0 || x > 1600) return 9999; if (y >= this.H(st, x)) return Math.abs(x - CN_X[1 - s]); } return 9999; },
  explode(st, x, y) {
    for (let i = 0; i <= 80; i++) { const d = Math.abs(i * 20 - x); if (d < 70) st.h[i] = Math.min(860, Math.max(st.h[i], y + Math.sqrt(70 * 70 - d * d) * 0.6)); }
    st.boom = { x, y, t: 0.5 }; fx('boom');
    for (let s = 0; s < 2; s++) { const cx = CN_X[s], cy = this.H(st, cx) - 20; if (dist(x, y, cx, cy) < 75) { st.hp[s]--; st.fb = { lab: (s === st.turn ? 'Aïe, ' : 'Touché ! ') + st.players[s].name + ' : ' + st.hp[s] + ' ❤️', t: 1.6 }; fx('hit'); } }
    const dead = st.hp.findIndex((v) => v <= 0);
    if (dead >= 0) { const w = st.players[1 - dead]; win(st, [w.seat], pname(st, w.seat) + ' détruit le canon adverse !', 2.6); return; }
    st.turn = 1 - st.turn; st.wind = clamp(st.wind + rnd(-0.6, 0.6), -1, 1); st._bt = rnd(1, 1.6);
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.h || st.phase !== 'play') return;
    if (st.boom) { st.boom.t -= dt; if (st.boom.t <= 0) st.boom = null; }
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    if (st.shot) {
      const s = st.shot; for (let k = 0; k < 3; k++) { const h = dt / 3; s.vx += st.wind * 140 * h; s.vy += CN_G * h; s.x += s.vx * h; s.y += s.vy * h; if (s.x < -50 || s.x > 1650 || s.y > 950) { st.shot = null; st.turn = 1 - st.turn; st._bt = rnd(1, 1.6); st.fb = { lab: 'Hors du terrain !', t: 1.2 }; return; } if (s.y >= this.H(st, s.x)) { st.shot = null; this.explode(st, s.x, s.y); return; } }
      return;
    }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      let best = null, bd = 1e9, dir = st.turn ? -1 : 1;
      for (let i = 0; i < 160; i++) { const a = rnd(0.25, 1.35), L = rnd(150, 540), ax = Math.cos(a) * L * dir, ay = -Math.sin(a) * L, d = this.sim(st, st.turn, ax, ay); if (d < bd) { bd = d; best = [ax, ay]; } }
      const er = [0, 0.14, 0.06, 0.025][p.bot]; this.fire(st, best[0] * (1 + rnd(-er, er)), best[1] * (1 + rnd(-er, er))); return;
    }
    for (const f of flicks) { if (f.seat !== st.turn || !isFinite(f.sx)) continue; this.fire(st, f.sx - f.px, f.sy - f.py); return; }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#5b86e5'); g.addColorStop(1, '#bfe3ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    if (!st.h) return;
    c.fillStyle = '#4f8a3a'; c.beginPath(); c.moveTo(0, 900); st.h.forEach((y, i) => c.lineTo(i * 20, y)); c.lineTo(1600, 900); c.closePath(); c.fill();
    c.strokeStyle = '#3a6a2a'; c.lineWidth = 8; c.beginPath(); st.h.forEach((y, i) => (i ? c.lineTo(i * 20, y) : c.moveTo(0, y))); c.stroke();
    const d = myDrag(st);
    for (let s = 0; s < 2; s++) {
      const x = CN_X[s], y = this.H(st, x), col = SEATS[st.players[s].seat], dir = s ? -1 : 1;
      let ang = -0.6; if (d && st.turn === s && !st.shot) ang = Math.atan2(d.sy - d.y, (d.sx - d.x) * dir);
      c.save(); c.translate(x, y - 34); c.scale(dir, 1); c.rotate(ang); c.fillStyle = '#333'; rr(c, 0, -12, 80, 24, 8); c.fill(); c.restore();
      c.fillStyle = col.c; c.beginPath(); c.arc(x, y - 30, 34, Math.PI, 0); c.fill(); c.fillStyle = '#5a3a1a'; c.beginPath(); c.arc(x - 22, y - 8, 14, 0, TAU); c.arc(x + 22, y - 8, 14, 0, TAU); c.fill();
      emoji(c, st.players[s].bot ? '🤖' : st.players[s].emo, x, y - 110, 40, 0);
      c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('❤️'.repeat(Math.max(0, st.hp[s])), x, y - 150);
    }
    if (d && !st.shot && st.players[st.turn] && !st.players[st.turn].bot) { const ax = d.sx - d.x, ay = d.sy - d.y, L = Math.hypot(ax, ay) || 1, pw = clamp(L / 420, 0.1, 1.3), x = CN_X[st.turn], y = this.H(st, x) - 40; c.strokeStyle = 'rgba(255,255,255,.85)'; c.setLineDash([10, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ax / L * pw * 220, y + ay / L * pw * 220); c.stroke(); c.setLineDash([]); }
    if (st.shot) { c.fillStyle = '#111'; c.beginPath(); c.arc(st.shot.x, st.shot.y, 13, 0, TAU); c.fill(); }
    if (st.boom) { const k = 1 - st.boom.t / 0.5; c.fillStyle = `rgba(255,${160 - k * 120},40,${1 - k})`; c.beginPath(); c.arc(st.boom.x, st.boom.y, 30 + k * 70, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 680, 20, 240, 60, 30); c.fill(); emoji(c, '🌬️', 720, 50, 34, 0); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(830, 50); c.lineTo(830 + st.wind * 70, 50); c.stroke();
    const p = st.players[st.turn]; say(c, (p.bot ? '🤖 ' : p.emo + ' ') + p.name + (p.bot ? ' vise…' : ' : tire en arrière et lâche'), -340, 28, '#fff', { single: true });
    if (st.fb) say(c, st.fb.lab, -230, 40, '#ffd84a', { single: true, box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- TANKS ---------- */
const TK_WALLS = [[240, 240, 160, 40], [600, 240, 160, 40], [240, 720, 160, 40], [600, 720, 160, 40], [480, 400, 40, 200], [140, 470, 120, 40], [740, 470, 120, 40]];
defGame({
  id: 'tanks', name: 'Tanks', icon: '🪖', cat: 'physique', min: 2, max: 4, target: 3,
  grad: ['#5a7d3a', '#2a3d1a'],
  tag: 'Un seul bouton : avance, tourne, tire',
  how: 'Ton tank tourne sur lui-même tant que tu ne touches à rien. Garde ton bouton appuyé pour avancer tout droit, et LÂCHE pour tirer. Les obus rebondissent sur les murs (attention aux tiens !). Le dernier tank debout gagne la manche.',
  init(st) { st.H = stretchH(); const k = (st.H || 1000) / 1000; st.walls = TK_WALLS.map(([x, y, w, h]) => [x, Math.round(y * k), w, Math.round(h * k)]); },
  round(st) {
    st.t = 0; st.sh = [];
    st.players.forEach((p) => { const [x, y] = anchorH(st, p.seat, 0.12); p.x = x; p.y = y; p.a = Math.atan2((st.H || 1000) / 2 - y, 500 - x); p.alive = 1; p.dir = 1; p.cd = 0; p.was = 0; p._bt = rnd(0.5, 1.2); });
  },
  wallHit(x, y, r) { const st = E.st || {}, H = st.H || 1000; if (x < r + 20 || x > 980 - r || y < r + 20 || y > H - 20 - r) return true; return (st.walls || TK_WALLS).some(([wx, wy, w, h]) => x > wx - r && x < wx + w + r && y > wy - r && y < wy + h + r); },
  fire(st, p) { if (p.cd > 0 || st.sh.filter((b) => b.s === p.seat).length >= 3) return; st.sh.push({ x: p.x + Math.cos(p.a) * 46, y: p.y + Math.sin(p.a) * 46, vx: Math.cos(p.a) * 560, vy: Math.sin(p.a) * 560, s: p.seat, life: 3.5 }); p.cd = 0.45; fx('shot'); },
  update(st, dt, pr, held) {
    if (st.t === undefined || st.phase !== 'play') return;
    st.t += dt;
    for (const p of st.players) {
      if (!p.alive) continue; p.cd = Math.max(0, p.cd - dt);
      let h = held[p.seat];
      if (p.bot) {
        p._bt -= dt;
        const foes = st.players.filter((q) => q.alive && q !== p), tgt = foes.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
        const aim = tgt ? Math.abs(angDiff(Math.atan2(tgt.y - p.y, tgt.x - p.x), p.a)) : 9;
        if (p._mode === 'drive') { h = 1; if (p._bt <= 0 || this.wallHit(p.x + Math.cos(p.a) * 60, p.y + Math.sin(p.a) * 60, 30)) { p._mode = ''; h = 0; } }
        else if (p._mode === 'shoot') { h = 1; if (p._bt <= 0) { p._mode = ''; h = 0; } }
        else if (aim < [0, 0.35, 0.22, 0.12][p.bot] && p.cd <= 0) { p._mode = 'shoot'; p._bt = 0.05; h = 1; }
        else if (p._bt <= 0) { p._mode = 'drive'; p._bt = rnd(0.3, 0.8); h = 1; }
        p.held = h;
      }
      if (h) { const nx = p.x + Math.cos(p.a) * 200 * dt, ny = p.y + Math.sin(p.a) * 200 * dt; if (!this.wallHit(nx, ny, 32)) { p.x = nx; p.y = ny; } }
      else p.a += p.dir * 2.4 * dt;
      if (p.was && !h) { this.fire(st, p); p.dir = -p.dir; }
      p.was = h ? 1 : 0;
    }
    for (const b of st.sh) {
      b.life -= dt; const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      if (this.wallHit(nx, b.y, 8)) { b.vx = -b.vx; fx('tick'); } else b.x = nx;
      if (this.wallHit(b.x, ny, 8)) { b.vy = -b.vy; fx('tick'); } else b.y = ny;
      for (const p of st.players) if (p.alive && dist(b.x, b.y, p.x, p.y) < 34 && b.s !== p.seat) { p.alive = 0; b.life = 0; fx('boom'); }
    }
    st.sh = st.sh.filter((b) => b.life > 0);
    lastAlive(st, (p) => p.alive, 'est le dernier tank debout !');
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#b8a47a'; c.fillRect(0, 0, 1000, H); c.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < Math.max(1000, H); i += 50) { c.fillRect(i, 0, 2, H); c.fillRect(0, i, 1000, 2); }
    c.strokeStyle = '#5a4a2a'; c.lineWidth = 20; c.strokeRect(10, 10, 980, H - 20);
    c.fillStyle = '#6b5a3a'; for (const [x, y, w, h] of st.walls || TK_WALLS) { rr(c, x, y, w, h, 8); c.fill(); }
    if (st.t === undefined) return;
    for (const p of st.players) {
      if (!p.alive) { emoji(c, '💥', p.x, p.y, 70, 0); continue; }
      const col = SEATS[p.seat]; c.save(); c.translate(p.x, p.y); c.rotate(p.a);
      c.fillStyle = '#333'; c.fillRect(-30, -30, 60, 12); c.fillRect(-30, 18, 60, 12);
      c.fillStyle = col.c; rr(c, -26, -22, 52, 44, 10); c.fill(); c.fillStyle = col.d; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillRect(0, -5, 44, 10);
      c.restore();
    }
    for (const b of st.sh) { c.fillStyle = SEATS[b.s].d; c.beginPath(); c.arc(b.x, b.y, 8, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 3, 0, TAU); c.fill(); }
  },
});

/* ---------- GRAVITY RUN ---------- */
const GR_FLOOR = 760, GR_CEIL = 140;
defGame({
  id: 'gravity', name: 'Gravity run', icon: '🔄', cat: 'modernes', min: 1, max: 4, target: 3, orient: 'landscape', board: [1600, 900],
  grad: ['#00c9ff', '#6a3093'],
  tag: 'Inverse la gravité au bon moment',
  how: 'Ton coureur avance tout seul. Appuie pour inverser la gravité : il tombe vers le plafond, puis vers le sol au prochain appui. Il faut toujours atterrir sur une plateforme ! Celui qui tombe dans le vide est éliminé ; ça accélère petit à petit. Le dernier en course gagne.',
  round(st) {
    st.cam = 0; st.v = 380; st.floor = [[-400, 900]]; st.ceil = [[-400, 600]]; st.gen = 900;
    this.extend(st);
    st.players.forEach((p, i) => { p.x = 360 - i * 50; p.y = GR_FLOOR - 26; p.vy = 0; p.g = 1; p.alive = 1; p.dist = 0; p._r = rnd(0, 1); });
  },
  extend(st) {
    while (st.gen < st.cam + 2400) {
      const gap = rnd(150, 230) + Math.min(80, st.cam / 400), len = rnd(320, 700), lane = Math.random() < 0.5 ? 'floor' : 'ceil';
      const L = st[lane], other = lane === 'floor' ? 'ceil' : 'floor', O = st[other];
      // on laisse un trou sur une voie pendant que l'autre continue : il y a toujours un chemin
      const x0 = st.gen; O.push([x0 - 40, x0 + gap + len * 0.6]); L.push([x0 + gap, x0 + gap + len]); st.gen = x0 + gap + len * 0.6;
    }
    st.floor = st.floor.filter((s) => s[1] > st.cam - 300); st.ceil = st.ceil.filter((s) => s[1] > st.cam - 300);
  },
  on(segs, x) { return segs.some(([a, b]) => x >= a - 14 && x <= b + 14); },
  update(st, dt, pr) {
    if (st.cam === undefined || st.phase !== 'play') return;
    st.v += dt * 16; st.cam += st.v * dt; this.extend(st);
    for (const p of st.players) {
      if (!p.alive) continue;
      const wx = st.cam + p.x, ground = p.g > 0 ? p.y >= GR_FLOOR - 26 - 0.5 && this.on(st.floor, wx) : p.y <= GR_CEIL + 26 + 0.5 && this.on(st.ceil, wx);
      let flip = pr.includes(p.seat);
      if (p.bot && ground) { // regarde devant : si sa voie s'arrête bientôt, il change
        const ahead = wx + st.v * [0, 0.12, 0.22, 0.32][p.bot] + 40, mine = p.g > 0 ? st.floor : st.ceil, oth = p.g > 0 ? st.ceil : st.floor;
        if (!this.on(mine, ahead) && this.on(oth, ahead + 60) && Math.random() < [0, 0.5, 0.75, 0.9][p.bot]) flip = true;
      }
      if (flip && ground) { p.g = -p.g; fx('flip'); }
      p.vy += p.g * 2600 * dt; p.y += p.vy * dt;
      if (p.g > 0 && p.y >= GR_FLOOR - 26 && p.y - p.vy * dt <= GR_FLOOR - 26 + 2 && this.on(st.floor, wx)) { p.y = GR_FLOOR - 26; p.vy = 0; }
      if (p.g < 0 && p.y <= GR_CEIL + 26 && p.y - p.vy * dt >= GR_CEIL + 26 - 2 && this.on(st.ceil, wx)) { p.y = GR_CEIL + 26; p.vy = 0; }
      if (p.y > 980 || p.y < -80) { p.alive = 0; fx('fall'); }
      if (p.alive) p.dist = Math.floor(st.cam / 10);
    }
    if (st.players.length === 1) { if (!st.players[0].alive) { st.over = true; win(st, [], st.players[0].dist + ' m parcourus !', 2.4); } return; }
    lastAlive(st, (p) => p.alive, 'court le plus loin !');
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#1a0b3a'); g.addColorStop(1, '#0b2a4a'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    if (st.cam === undefined) return;
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 60; i++) { const x = ((i * 397 - st.cam * 0.2) % 1700 + 1700) % 1700 - 50; c.fillRect(x, (i * 131) % 900, 2, 2); }
    for (const [segs, y] of [[st.floor, GR_FLOOR], [st.ceil, GR_CEIL - 40]]) for (const [a, b] of segs) { const x = a - st.cam; c.fillStyle = '#00c9ff'; c.fillRect(x, y, b - a, 40); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y === GR_FLOOR ? y : y + 34, b - a, 6); }
    for (const p of st.players) {
      if (!p.alive) continue; const col = SEATS[p.seat], run = Math.sin(st.cam / 18 + p.seat) * 10;
      c.save(); c.translate(p.x, p.y); c.scale(1, p.g); c.fillStyle = col.c; rr(c, -18, -26, 36, 40, 10); c.fill();
      c.strokeStyle = col.d; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 12); c.lineTo(-6 + run, 26); c.moveTo(6, 12); c.lineTo(6 - run, 26); c.stroke();
      c.restore(); emoji(c, p.bot ? '🤖' : p.emo, p.x, p.y - 4 * p.g, 28, 0);
    }
    say(c, Math.floor(st.cam / 10) + ' m', -400, 34, '#fff', { box: 'rgba(0,0,0,.3)' });
  },
});

/* ---------- FLAPPY ---------- */
defGame({
  id: 'flappy', name: 'Flappy', icon: '🐤', cat: 'modernes', min: 1, max: 4, target: 3, orient: 'landscape', board: [1600, 900],
  grad: ['#f9d423', '#ff4e50'],
  tag: 'Passe entre les tuyaux',
  how: 'Chaque appui sur ton bouton fait battre des ailes ton oiseau. Passe entre les tuyaux sans les toucher, ni le sol ni le plafond ! Tous les oiseaux volent en même temps : le dernier en l’air gagne. Seul, fais le meilleur score.',
  round(st) { st.cam = 0; st.pipes = []; st.next = 950; while (st.next < 1800) { st.pipes.push({ x: st.next, gy: rnd(260, 640), gap: 290 }); st.next += rnd(380, 480); } // parcours visible dès le départ
    st.players.forEach((p, i) => { p.x = 420 - i * 45; p.y = 400 + i * 20; p.vy = 0; p.alive = 1; p.sc = 0; p._t = rnd(0, 0.3); }); st.go = 1.2; },
  update(st, dt, pr) {
    if (st.cam === undefined || st.phase !== 'play') return;
    if (st.go > 0) { st.go -= dt; for (const p of st.players) if (pr.includes(p.seat)) st.go = 0; if (st.go > 0) return; }
    const v = 300 + st.cam * 0.01; st.cam += v * dt;
    while (st.next < st.cam + 1800) { const gap = Math.max(210, 290 - st.cam / 200); st.pipes.push({ x: st.next, gy: rnd(200, 700), gap }); st.next += rnd(380, 480); }
    st.pipes = st.pipes.filter((q) => q.x - st.cam > -200);
    for (const p of st.players) {
      if (!p.alive) continue;
      let flap = pr.includes(p.seat);
      if (p.bot) { const nx = st.pipes.find((q) => q.x - st.cam + 60 > p.x), target = nx ? nx.gy + 30 : 450, err = [0, 70, 35, 12][p.bot]; p._t -= dt; if (p._t <= 0 && p.y > target + rnd(-err, err) && p.vy > -100) { flap = true; p._t = 0.18; } }
      if (flap) { p.vy = -560; fx('flap'); }
      p.vy += 1700 * dt; p.y += p.vy * dt;
      const wx = st.cam + p.x;
      if (p.y < 20 || p.y > 860) { p.alive = 0; fx('fall'); continue; }
      for (const q of st.pipes) { if (Math.abs(wx - q.x) < 60 + 24 && (p.y < q.gy - q.gap / 2 + 24 || p.y > q.gy + q.gap / 2 - 24)) { p.alive = 0; fx('boom'); break; } if (!q['p' + p.seat] && wx > q.x + 60) { q['p' + p.seat] = 1; p.sc++; } }
    }
    if (st.players.length === 1) { if (!st.players[0].alive) { st.over = true; win(st, [], st.players[0].sc + ' tuyaux passés !', 2.4); } return; }
    lastAlive(st, (p) => p.alive, 'vole le plus longtemps !');
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#7fd6ff'); g.addColorStop(1, '#d8f4ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    if (st.cam === undefined) return;
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { const x = ((i * 410 - st.cam * 0.3) % 1900 + 1900) % 1900 - 150; c.beginPath(); c.ellipse(x, 120 + (i % 3) * 60, 90, 34, 0, 0, TAU); c.fill(); }
    for (const q of st.pipes) { const x = q.x - st.cam; c.fillStyle = '#5ac43a'; c.fillRect(x - 60, 0, 120, q.gy - q.gap / 2); c.fillRect(x - 60, q.gy + q.gap / 2, 120, 900); c.fillStyle = '#3e9a28'; c.fillRect(x - 70, q.gy - q.gap / 2 - 36, 140, 36); c.fillRect(x - 70, q.gy + q.gap / 2, 140, 36); }
    c.fillStyle = '#d9b26a'; c.fillRect(0, 860, 1600, 40);
    for (const p of st.players) {
      if (!p.alive) continue; c.save(); c.translate(p.x, p.y); c.rotate(clamp(p.vy / 900, -0.5, 0.9));
      c.fillStyle = SEATS[p.seat].c; c.beginPath(); c.ellipse(0, 0, 30, 24, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(12, -8, 9, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(15, -8, 4, 0, TAU); c.fill();
      c.fillStyle = '#ff9f1a'; c.beginPath(); c.moveTo(26, 0); c.lineTo(44, 5); c.lineTo(26, 10); c.fill(); c.fillStyle = SEATS[p.seat].d; c.beginPath(); c.ellipse(-8, 6 + Math.sin(st.cam / 20) * 6, 14, 8, 0, 0, TAU); c.fill(); c.restore();
    }
    if (st.go > 0) say(c, 'Appuie pour décoller !', 0, 44, '#fff', { box: 'rgba(0,0,0,.4)' });
    say(c, st.players.map((p) => (p.bot ? '🤖' : p.emo) + ' ' + p.sc).join('   '), -400, 32, '#fff', { box: 'rgba(0,0,0,.3)' });
  },
});

'use strict';
/* ===== 10 idées : Patate chaude, Course de grenouilles, Morpion géant, Puissance 4 retourné, Sumo de toupies,
   Boules de neige, Mikado, Dessin express, Hockey 2 palets, Twister des doigts ===== */
SFX.good = () => { tone(880, 0.08, 'triangle', 0.1); setTimeout(() => tone(1320, 0.1, 'triangle', 0.09), 70); };
SFX.croak = () => tone(190, 0.12, 'sawtooth', 0.06, 90);
SFX.splash = () => noise(0.22, 0.14, 1800);
function pBtnRect(c, x, y, w, h, col, txt, size, rot) {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot || 0);
  c.fillStyle = col; rr(c, -w / 2, -h / 2, w, h, Math.min(18, h / 2)); c.fill();
  c.fillStyle = '#fff'; c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 2); c.restore();
}

/* ---------- PATATE CHAUDE ---------- */
defGame({
  id: 'patate', name: 'Patate chaude', icon: '🥔', cat: 'reflexes', min: 2, max: 4, target: 3,
  init(st) { st.H = stretchH(); },
  grad: ['#ff7e5f', '#b3202a'],
  tag: 'Passe la bombe avant qu’elle saute',
  how: 'La bombe passe de joueur en joueur. Dès qu’elle est posée devant toi, appuie pour l’envoyer au suivant. Mais si tu appuies pendant qu’elle vole vers toi, tu la rates : elle te colle 1 seconde ! La mèche a une durée secrète (le tic-tac accélère…). Celui qui la tient quand elle explose est éliminé ; le dernier en vie gagne la manche.',
  round(st) { st.order = plOrder(st); st.dir = Math.random() < 0.5 ? 1 : -1; st.bomb = null; st.boom = null; st.wait = 0.6; st.rev = 0; st.players.forEach((p) => (p.fb = null)); },
  alive(st) { return st.order.filter((s) => st.players[s].alive); },
  next(st, s) { const a = this.alive(st), i = a.indexOf(s); return a[(i + st.dir + a.length) % a.length]; },
  newBomb(st) { const a = this.alive(st), s = pick(a); st.bomb = { s, from: s, fl: 0, fuse: rnd(6, 15), t: 0, stick: 0 }; st._tk = 0; this.botT(st); },
  pass(st) {
    const b = st.bomb; b.from = b.s;
    if (this.alive(st).length > 2 && Math.random() < 0.12) { st.dir = -st.dir; st.rev = 1.2; }
    b.s = this.next(st, b.s); b.fl = 0.32; b.stick = 0; fx('swish'); this.botT(st);
  },
  botT(st) { for (const p of st.players) if (p.bot) { p._rt = rnd(...[[0, 0], [0.5, 1.1], [0.33, 0.75], [0.2, 0.45]][p.bot]); p._fum = Math.random() < [0, 0.18, 0.08, 0.03][p.bot]; } },
  update(st, dt, pr) {
    if (!st.order) return;
    st.rev = Math.max(0, st.rev - dt);
    for (const p of st.players) if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
    if (st.boom) {
      st.boom.t -= dt; if (st.boom.t > 0) return; st.boom = null;
      const a = this.alive(st); if (a.length <= 1) { win(st, a, a.length ? pname(st, a[0]) + ' survit à la bombe !' : 'Boum !', 2.4); return; }
      st.wait = 0.8; return;
    }
    if (!st.bomb) { st.wait -= dt; if (st.wait <= 0) this.newBomb(st); return; }
    const b = st.bomb; b.t += dt; b.fl = Math.max(0, b.fl - dt); b.stick = Math.max(0, b.stick - dt);
    st._tk += dt; if (st._tk >= clamp((b.fuse - b.t) * 0.09, 0.1, 0.55)) { st._tk = 0; fx('tick'); }
    if (b.t >= b.fuse) { st.players[b.s].alive = 0; st.boom = { s: b.s, t: 1.4 }; st.bomb = null; fx('boom'); return; }
    const h = st.players[b.s];
    if (h.bot) {
      if (b.fl > 0 && h._fum) { h._fum = false; b.stick = b.fl + 1; h.fb = { txt: 'Raté !', t: 1 }; fx('bad'); }
      else if (b.fl <= 0 && b.stick <= 0) { h._rt -= dt; if (h._rt <= 0) { this.pass(st); return; } }
    }
    for (const s of pr) {
      if (s !== b.s || !st.players[s].alive) continue;
      if (b.fl > 0) { if (b.stick <= 0) { b.stick = b.fl + 1; st.players[s].fb = { txt: 'Raté ! Collée 🧤', t: 1.2 }; fx('bad'); } continue; }
      if (b.stick > 0) continue;
      this.pass(st); return;
    }
  },
  draw(c, st) {
    bgGrad(c, '#ffb36b', '#8a2a1a');
    if (!st.order) return;
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; c.setLineDash([14, 16]); c.beginPath(); c.ellipse(500, (st.H || 1000) / 2, 270, 270 + ((st.H || 1000) - 1000) * 0.35, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.25);
      if (!p.alive) { emoji(c, '💀', x, y, 80, viewRot(p.seat)); continue; }
      seatToken(c, st, p, 0.25, 58);
      if (p.fb) seatText(c, p, 0.08, p.fb.txt, 34, '#ffe08a');
    }
    const b = st.bomb;
    if (b) {
      const P = (s) => anchorH(st, s, 0.4), [x1, y1] = P(b.s), [x0, y0] = P(b.from), k = 1 - b.fl / 0.32;
      const x = lerp(x0, x1, k), y = lerp(y0, y1, k), sz = 110 + Math.sin(k * Math.PI) * 50 * (b.fl > 0 ? 1 : 0);
      const shake = b.fuse - b.t < 2.5 ? Math.sin(st.time * 60) * 5 : 0;
      emoji(c, '💣', x + shake, y, sz, 0);
      const fl = 0.6 + 0.4 * Math.sin(st.time * 40); c.fillStyle = `rgba(255,${200 + 55 * fl | 0},80,${fl})`; c.beginPath(); c.arc(x + sz * 0.3 + shake, y - sz * 0.38, 10 + fl * 8, 0, TAU); c.fill();
      if (b.stick > 0 && b.fl <= 0) emoji(c, '🧤', x + 60, y + 50, 54, 0);
      const h = st.players[b.s];
      if (!h.bot && b.fl <= 0 && b.stick <= 0) seatText(c, h, 0.53, 'PASSE !', 40, '#fff');
    }
    if (st.boom) { const k = 1 - st.boom.t / 1.4, [x, y] = anchorH(st, st.boom.s, 0.33); c.fillStyle = `rgba(255,${200 - k * 150 | 0},40,${1 - k})`; c.beginPath(); c.arc(x, y, 60 + k * 260, 0, TAU); c.fill(); emoji(c, '💥', x, y, 160 + k * 120, 0); }
    if (st.rev > 0) say(c, '🔄 Changement de sens !', 0, 44, '#fff', { box: 'rgba(0,0,0,.4)' });
  },
});

/* ---------- COURSE DE GRENOUILLES ---------- */
const GN_JT = 0.4, GN_W0 = 0.07, GN_W1 = 0.3, GN_LEN = 26;
defGame({
  id: 'grenouilles', name: 'Course de grenouilles', icon: '🐸', cat: 'sports', min: 1, max: 4, target: 2,
  init(st) { st.H = stretchH(); },
  grad: ['#56ccf2', '#1b7f5a'],
  tag: 'Saute en rythme, pas trop vite',
  how: 'Chaque appui fait sauter ta grenouille d’un nénuphar. Attends qu’elle ait atterri : quand le cercle se referme sur elle (il devient vert), appuie pour un SUPER saut. Appuyer pendant le saut ou juste à l’atterrissage la fait glisser dans l’eau (1 seconde perdue) ; trop tard, elle saute normalement. Le premier de l’autre côté de la mare gagne.',
  round(st) { st.t = 0; st.lanes = [2, 1, 3, 0].filter((s) => st.players[s]); st.players.forEach((p) => Object.assign(p, { d: 0, from: 0, to: 0, air: 0, gnd: 1, stun: 0, fb: null, _p: -1 })); },
  jump(st, p, kind) { p.from = p.d; p.to = p.d + (kind === 2 ? 1.4 : 1); p.air = GN_JT; p.fb = kind === 2 ? { txt: 'Super !', t: 0.6, col: '#7CFFB2' } : null; fx(kind === 2 ? 'croak' : 'flip'); },
  press(st, p) {
    if (p.stun > 0) return;
    if (p.air > 0 || p.gnd < GN_W0) { p.stun = 1; p.air = 0; p.d = p.to; p.gnd = 0; p.fb = { txt: 'Plouf !', t: 1, col: '#9fd8ff' }; fx('splash'); return; }
    this.jump(st, p, p.gnd <= GN_W1 ? 2 : 1);
  },
  update(st, dt, pr) {
    if (st.lanes === undefined) return;
    st.t += dt;
    for (const p of st.players) {
      if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
      if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) p.gnd = GN_W0; continue; }
      if (p.air > 0) { p.air -= dt; p.d = lerp(p.from, p.to, 1 - Math.max(0, p.air) / GN_JT); if (p.air <= 0) { p.d = p.to; p.gnd = 0; p._p = -1; } }
      else p.gnd += dt;
      if (p.bot && p.air <= 0) {
        if (p._p < 0) { const er = [0, 0.11, 0.065, 0.03][p.bot]; p._p = (GN_W0 + GN_W1) / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * er * 2; }
        if (p.gnd >= p._p) pr.push(p.seat);
      }
    }
    for (const s of pr) { const p = st.players[s]; if (p) this.press(st, p); }
    const done = st.players.filter((p) => p.d >= GN_LEN).sort((a, b) => b.d - a.d);
    if (done.length) {
      if (st.players.length === 1) { st.over = true; win(st, [], 'Arrivée en ' + st.t.toFixed(1) + ' s !', 3); return; }
      win(st, [done[0].seat], pname(st, done[0].seat) + ' traverse la mare en premier !', 2.4);
    }
  },
  draw(c, st) {
    const HH = E.BH, g = c.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#2d9fd8'); g.addColorStop(1, '#126b8a'); c.fillStyle = g; c.fillRect(0, 0, 1000, HH);
    c.fillStyle = '#6dbb4a'; c.fillRect(0, 0, 80, HH); c.fillStyle = '#e8d26a'; c.fillRect(920, 0, 80, HH);
    for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.ellipse((i * 211 + st.time * 20) % 1000, (i * 137) % 1000, 50, 6, 0, 0, TAU); c.fill(); }
    if (!st.lanes) return;
    const n = st.lanes.length, X = (d) => 110 + d / GN_LEN * 790;
    st.lanes.forEach((s, i) => {
      const p = st.players[s], y = HH / 2 + (i - (n - 1) / 2) * Math.min(n > 2 ? 300 : 360, (HH - 200) / n), col = SEATS[s];
      for (let k = 0; k <= GN_LEN; k += 1) { c.fillStyle = k % 2 ? '#3f9a3a' : '#4daf45'; c.beginPath(); c.ellipse(X(k), y + 10, 26, 18, 0, 0.3, TAU - 0.3); c.lineTo(X(k), y + 10); c.fill(); }
      c.strokeStyle = col.c + '88'; c.lineWidth = 4; c.setLineDash([8, 10]); c.beginPath(); c.moveTo(90, y + 48); c.lineTo(910, y + 48); c.stroke(); c.setLineDash([]);
      emoji(c, p.bot ? '🤖' : p.emo, 40, y, 48, 0);
      const hop = p.air > 0 ? Math.sin((1 - p.air / GN_JT) * Math.PI) : 0, fx0 = X(p.d), fy = y - hop * 60;
      if (!p.air && !p.stun && p.gnd < GN_W1 + 0.15) { const mid = (GN_W0 + GN_W1) / 2, r = 42 + Math.max(0, mid - p.gnd) * 340, ok = p.gnd >= GN_W0 && p.gnd <= GN_W1; c.strokeStyle = ok ? '#7CFFB2' : 'rgba(255,255,255,.55)'; c.lineWidth = ok ? 8 : 4; c.beginPath(); c.arc(fx0, y, r, 0, TAU); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(fx0, y + 24, 30 - hop * 10, 9, 0, 0, TAU); c.fill();
      c.fillStyle = col.c; c.beginPath(); c.arc(fx0, fy, 34, 0, TAU); c.fill();
      emoji(c, p.stun > 0 ? '💦' : '🐸', fx0, fy - 2, p.stun > 0 ? 50 : 56 + hop * 14, 0);
      if (p.fb) { c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(p.fb.txt, fx0, fy - 58); c.fillStyle = p.fb.col; c.fillText(p.fb.txt, fx0, fy - 58); }
    });
    emoji(c, '🏁', 960, 60, 60, 0);
  },
});

/* ---------- MORPION GÉANT (ULTIMATE) ---------- */
const UT_L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const UT_W = [1.25, 1, 1.25, 1, 1.5, 1, 1.25, 1, 1.25];
const utLine = (a, p) => UT_L.some((l) => a[l[0]] === p && a[l[1]] === p && a[l[2]] === p);
function utMoves(S) {
  const out = [];
  for (let B = 0; B < 9; B++) { if (S.sb[B] >= 0 || (S.next >= 0 && S.next !== B)) continue; for (let k = 0; k < 9; k++) if (S.b[B * 9 + k] < 0) out.push(B * 9 + k); }
  return out;
}
function utPlay(S, m, p) {
  const B = (m / 9) | 0, k = m % 9, u = [m, B, S.sb[B], S.next, S.w]; S.b[m] = p;
  const cells = S.b.slice(B * 9, B * 9 + 9);
  if (utLine(cells, p)) S.sb[B] = p; else if (cells.every((v) => v >= 0)) S.sb[B] = 2;
  if (S.sb[B] === p && utLine(S.sb, p)) S.w = p;
  else if (S.sb.every((v) => v >= 0)) { const a = S.sb.filter((v) => v === 0).length, b = S.sb.filter((v) => v === 1).length; S.w = a > b ? 0 : b > a ? 1 : 3; }
  S.next = S.sb[k] < 0 ? k : -1;
  return u;
}
function utUndo(S, u) { S.b[u[0]] = -1; S.sb[u[1]] = u[2]; S.next = u[3]; S.w = u[4]; }
function utEval(S, me, toMove) {
  const op = 1 - me;
  if (S.w === me) return 1e5; if (S.w === op) return -1e5; if (S.w === 3) return 0;
  let v = 0;
  for (let B = 0; B < 9; B++) {
    if (S.sb[B] === me) { v += 100 * UT_W[B]; continue; } if (S.sb[B] === op) { v -= 100 * UT_W[B]; continue; } if (S.sb[B] === 2) continue;
    for (const l of UT_L) { let a = 0, b = 0; for (const i of l) { const x = S.b[B * 9 + i]; if (x === me) a++; else if (x === op) b++; } if (a && !b) v += a === 2 ? 9 * UT_W[B] : 1; else if (b && !a) v -= b === 2 ? 9 * UT_W[B] : 1; }
  }
  for (const l of UT_L) { let a = 0, b = 0, d = 0; for (const i of l) { const x = S.sb[i]; if (x === me) a++; else if (x === op) b++; else if (x === 2) d++; } if (d) continue; if (a && !b) v += a === 2 ? 260 : 25; else if (b && !a) v -= b === 2 ? 260 : 25; }
  if (S.next < 0) v += toMove === me ? 35 : -35;
  return v;
}
function utNega(S, depth, al, be, p, me) {
  if (S.w >= 0 || depth === 0) { const e = utEval(S, me, p); return p === me ? e : -e; }
  const ms = utMoves(S); if (!ms.length) return 0;
  let best = -1e9;
  for (const m of ms) { const u = utPlay(S, m, p); const v = -utNega(S, depth - 1, -be, -al, 1 - p, me); utUndo(S, u); if (v > best) best = v; if (v > al) al = v; if (al >= be) break; }
  return best;
}
defGame({
  id: 'ultimate', name: 'Morpion géant', icon: '#️⃣', cat: 'strategie', min: 1, max: 2, target: 2, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#a18cd1', '#5b3fa0'],
  tag: '9 morpions dans un grand',
  how: 'Le grand plateau contient 9 petits morpions. Aligne 3 symboles dans un petit morpion pour le gagner. Mais la case où tu joues décide où l’adversaire jouera : si tu joues en haut à droite d’un petit morpion, il devra jouer dans le petit morpion en haut à droite du grand ! (Si ce morpion est déjà terminé, il joue où il veut.) Gagne 3 petits morpions alignés. Seul, tu affrontes un robot.',
  init(st) { st.H = stretchH(40, 1.6); if (st.players.length === 1) st.players.push({ seat: 1, name: 'Robo', emo: '🤖', bot: 2, score: 0, alive: 1 }); },
  round(st) { st.S = { b: new Array(81).fill(-1), sb: new Array(9).fill(-1), next: -1, w: -1 }; st.turn = st.round % 2; st.last = -1; st._bt = rnd(0.7, 1.1); },
  geo() { return { x0: 70, y0: Math.max(140, (E.BH || 1000) / 2 - 405), Bs: 290, gap: 10 }; },
  cellXY(m) { const { x0, y0, Bs, gap } = this.geo(), B = (m / 9) | 0, k = m % 9, cs = (Bs - 24) / 3; return [x0 + (B % 3) * (Bs + gap) + 12 + (k % 3 + 0.5) * cs, y0 + ((B / 3) | 0) * (Bs + gap) + 12 + (((k / 3) | 0) + 0.5) * cs, cs]; },
  botMove(st) {
    const S = st.S, me = st.turn, lv = st.players[me].bot, ms = utMoves(S);
    const depth = lv === 1 ? 1 : lv === 2 ? 2 : ms.length > 20 ? 2 : 4, noise = [0, 90, 20, 0][lv];
    let best = ms[0], bv = -1e9;
    for (const m of ms) { const u = utPlay(S, m, me); const v = -utNega(S, depth - 1, -1e9, 1e9, 1 - me, me) + rnd(-noise, noise); utUndo(S, u); if (v > bv) { bv = v; best = m; } }
    return best;
  },
  play(st, m) {
    const S = st.S, p = st.turn, B = (m / 9) | 0, before = S.sb[B];
    utPlay(S, m, p); st.last = m; fx(S.sb[B] !== before ? 'good' : 'pop');
    if (S.w >= 0) {
      if (S.w === 3) win(st, [], 'Égalité parfaite !', 2.4);
      else { const full = !utLine(S.sb, S.w); win(st, [S.w], pname(st, S.w) + (full ? ' a gagné le plus de morpions !' : ' aligne 3 morpions !'), 2.6); }
      return;
    }
    st.turn = 1 - p; st._bt = rnd(0.6, 1.1);
  },
  update(st, dt, pr, held, taps) {
    if (!st.S || st.phase !== 'play') return;
    const p = st.players[st.turn];
    if (p.bot) { st._bt -= dt; if (st._bt <= 0) this.play(st, this.botMove(st)); return; }
    const ms = utMoves(st.S);
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== st.turn) continue;
      let best = -1, bd = 1e9;
      for (const m of ms) { const [x, y, cs] = this.cellXY(m), d = Math.max(Math.abs(t.x - x), Math.abs(t.y - y)); if (d < cs * 0.5 && d < bd) { bd = d; best = m; } }
      if (best >= 0) { this.play(st, best); return; }
    }
  },
  mark(c, p, x, y, r, w) {
    c.strokeStyle = SEATS[p].c; c.lineWidth = w; c.lineCap = 'round';
    if (p === 0) { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); }
    else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  },
  draw(c, st) {
    bgGrad(c, '#3b2a6b', '#170f33');
    if (!st.S) return;
    const S = st.S, { x0, y0, Bs, gap } = this.geo(), ms = st.phase === 'play' ? utMoves(S) : [];
    const act = new Set(ms.map((m) => (m / 9) | 0));
    for (let B = 0; B < 9; B++) {
      const bx = x0 + (B % 3) * (Bs + gap), by = y0 + ((B / 3) | 0) * (Bs + gap);
      c.fillStyle = act.has(B) ? SEATS[st.turn].c + '40' : 'rgba(255,255,255,.07)'; rr(c, bx, by, Bs, Bs, 18); c.fill();
      if (act.has(B)) { c.strokeStyle = SEATS[st.turn].c; c.lineWidth = 5; rr(c, bx, by, Bs, Bs, 18); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; const cs = (Bs - 24) / 3;
      for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(bx + 12 + i * cs, by + 16); c.lineTo(bx + 12 + i * cs, by + Bs - 16); c.moveTo(bx + 16, by + 12 + i * cs); c.lineTo(bx + Bs - 16, by + 12 + i * cs); c.stroke(); }
      for (let k = 0; k < 9; k++) { const v = S.b[B * 9 + k]; if (v < 0) continue; const [x, y] = this.cellXY(B * 9 + k); c.globalAlpha = S.sb[B] >= 0 ? 0.35 : 1; this.mark(c, v, x, y, cs * 0.28, 8); c.globalAlpha = 1; if (B * 9 + k === st.last) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x - cs * 0.45, y - cs * 0.45, cs * 0.9, cs * 0.9); } }
      if (S.sb[B] === 0 || S.sb[B] === 1) this.mark(c, S.sb[B], bx + Bs / 2, by + Bs / 2, Bs * 0.32, 22);
      else if (S.sb[B] === 2) { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, bx, by, Bs, Bs, 18); c.fill(); }
    }
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round';
    for (let i = 1; i < 3; i++) { const o = i * (Bs + gap) - gap / 2; c.beginPath(); c.moveTo(x0 + o, y0); c.lineTo(x0 + o, y0 + 3 * Bs + 2 * gap); c.moveTo(x0, y0 + o); c.lineTo(x0 + 3 * Bs + 2 * gap, y0 + o); c.stroke(); }
    st.players.forEach((p, i) => { const x = i ? 750 : 250; c.fillStyle = st.turn === i && st.phase === 'play' ? SEATS[i].c : 'rgba(0,0,0,.3)'; const yy = y0 - 90; rr(c, x - 200, yy - 38, 400, 76, 38); c.fill(); this.mark(c, i, x - 150, yy, 18, 7); emoji(c, p.bot ? '🤖' : p.emo, x - 95, yy, 40, 0); c.font = `900 30px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.name.slice(0, 9) + ' · ' + p.score, x - 65, yy + 2); });
    if (st.phase === 'play') { const p = st.players[st.turn]; say(c, (p.bot ? '🤖 réfléchit…' : 'À ' + p.name + ' : ' + (S.next < 0 ? 'joue où tu veux' : 'joue dans le morpion en surbrillance')), y0 + 3 * Bs + 2 * gap + 50 - E.BH / 2, 28, '#fff', { single: true }); }
  },
});

/* ---------- PUISSANCE 4 RETOURNÉ ---------- */
function p4All(g, C, R, s) { for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) if (g[r * C + k] === s) { const l = p4Win(g, C, R, r, k, s); if (l) return l; } return null; }
defGame({
  id: 'p4flip', name: 'Puissance 4 retourné', icon: '🙃', cat: 'strategie', min: 2, max: 4, target: 2, fixedView: true, input: 'tap', vcenter: true, noCorners: true,
  init(st) { st.H = stretchH(40, 1.8); },
  grad: ['#f7971e', '#b1361e'],
  tag: 'Toutes les 5 pièces, tout se retourne',
  how: 'Comme le Puissance 4 : touche une colonne pour lâcher ton jeton, aligne-en 4. Mais toutes les 5 pièces jouées, le plateau se retourne et les jetons retombent de l’autre côté ! Un alignement peut apparaître (ou disparaître) au retournement. Si plusieurs joueurs alignent 4 en même temps, ils marquent tous.',
  round(st) { const [C, R] = p4Dims(st); st.C = C; st.R = R; st.g = new Array(C * R).fill(-1); st.turn = st.round % st.players.length; st.fall = null; st.wl = null; st._bt = -1; st.np = 0; st.flip = null; st.anim = null; st.hov = -1; },
  doFlip(st) {
    const { C, R } = st, ng = new Array(C * R).fill(-1), an = [];
    for (let k = 0; k < C; k++) {
      const stack = []; for (let r = R - 1; r >= 0; r--) if (st.g[r * C + k] >= 0) stack.push([st.g[r * C + k], r]);
      stack.reverse().forEach(([v, r], i) => { const nr = R - 1 - i; ng[nr * C + k] = v; an.push({ c: k, v, y: R - 1 - r, to: nr, vel: 0 }); });
    }
    st.g2 = ng; st.anim = an; st.g = new Array(C * R).fill(-1);
  },
  afterMove(st) {
    const { C, R } = st, ws = st.players.map((p) => p.seat).filter((s) => p4All(st.g, C, R, s));
    if (ws.length) { st.wl = []; for (const s of ws) st.wl.push(...p4All(st.g, C, R, s)); win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' aligne 4 !' : 'Double alignement !', 2.6); return true; }
    if (st.g.every((v) => v >= 0)) { win(st, [], 'Grille pleine : égalité', 1.8); return true; }
    return false;
  },
  update(st, dt, pr, held, taps) {
    const { C, R } = st;
    if (st.flip) { st.flip.t += dt; if (st.flip.t >= 0.7 && !st.anim) this.doFlip(st); }
    if (st.anim) {
      let moving = false; for (const a of st.anim) { if (a.y < a.to) { a.vel += 30 * dt; a.y = Math.min(a.to, a.y + a.vel * dt); moving = true; if (a.y >= a.to) fx('tick'); } }
      if (!moving && st.flip.t > 0.9) { st.g = st.g2; st.anim = null; st.flip = null; if (this.afterMove(st)) return; st.turn = (st.turn + 1) % st.players.length; st._bt = -1; }
      return;
    }
    if (st.flip) return;
    if (st.fall) {
      const f = st.fall; f.v += 30 * dt; f.y += f.v * dt;
      if (f.y >= f.r) {
        st.g[f.r * C + f.c] = f.s; st.fall = null; fx('pop'); st.np++;
        if (this.afterMove(st)) return;
        if (st.np % 5 === 0) { st.flip = { t: 0 }; fx('swish'); return; }
        st.turn = (st.turn + 1) % st.players.length; st._bt = -1;
      }
      return;
    }
    const cur = st.players[st.turn];
    const drop = (col) => { const r = p4Drop(st.g, C, R, col); if (r < 0) { fx('bad'); return false; } st.fall = { c: col, r, y: -1, v: 2, s: cur.seat }; fx('flip'); return true; };
    if (cur.bot) { if (st._bt < 0) { st._bt = GMAP.p4.botCol(st, cur.seat); st._bw = rnd(0.5, 0.9); } st._bw -= dt; st.hov = st._bt; if (st._bw <= 0) drop(st._bt); return; }
    const { cs, x0, y0, h } = p4Lay(st);
    for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (t.y < y0 - cs * 1.4 || t.y > y0 + h + 20) continue; const col = Math.floor((t.x - x0) / cs); if (col < 0 || col >= C) continue; st.hov = col; if (drop(col)) break; }
  },
  draw(c, st) {
    c.fillStyle = '#1c0d05'; c.fillRect(0, -(E.OY || 0), 1000, 1000 + 2 * (E.OY || 0)); bgGrad(c, '#4a2a12', '#1c0d05');
    if (!st.g) return;
    bandPanels(c, st, (p) => '🏆 ' + p.score + ' manche' + (p.score > 1 ? 's' : ''), { active: st.phase === 'play' ? st.players[st.turn].seat : -1 });
    const { C, R } = st, { cs, w, h, x0, y0 } = p4Lay(st), cur = st.players[st.turn];
    const piece = (k, r, v) => { const x = x0 + (k + 0.5) * cs, y = y0 + (r + 0.5) * cs, gr = c.createRadialGradient(x - cs * 0.12, y - cs * 0.12, 2, x, y, cs * 0.4); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, SEATS[v].c); gr.addColorStop(1, SEATS[v].d); c.fillStyle = gr; c.beginPath(); c.arc(x, y, cs * 0.38, 0, TAU); c.fill(); };
    if (!st.fall && !st.flip && st.phase === 'play') {
      for (let k = 0; k < C; k++) { const x = x0 + (k + 0.5) * cs, full = st.g[k] >= 0; c.fillStyle = full ? 'rgba(255,255,255,.05)' : (st.hov === k ? SEATS[cur.seat].c + '88' : 'rgba(255,255,255,.1)'); c.beginPath(); c.arc(x, y0 - cs * 0.6, cs * 0.36, 0, TAU); c.fill(); }
      say(c, (cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name + ', à toi !', -430, 40, SEATS[cur.seat].c, { single: true });
    }
    const left = 5 - (st.np % 5);
    say(c, st.flip ? '🙃 Ça se retourne !' : '🔄 Retournement dans ' + left + (left > 1 ? ' pièces' : ' pièce'), 420, 34, left === 1 && !st.flip ? '#ffb347' : '#fff', { single: true });
    c.save();
    if (st.flip && !st.anim) { const k = Math.cos(Math.min(1, st.flip.t / 0.7) * Math.PI); c.translate(500, y0 + h / 2); c.scale(1, Math.abs(k) < 0.02 ? 0.02 : k); c.translate(-500, -(y0 + h / 2)); }
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { const v = st.g[r * C + k]; if (v >= 0) piece(k, r, v); }
    if (st.anim) for (const a of st.anim) piece(a.c, a.y, a.v);
    if (st.fall) piece(st.fall.c, st.fall.y, st.fall.s);
    c.beginPath(); rr(c, x0 - 14, y0 - 10, w + 28, h + 24, 28);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { c.moveTo(x0 + (k + 0.5) * cs + cs * 0.4, y0 + (r + 0.5) * cs); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.4, 0, TAU); }
    c.fillStyle = '#e8892b'; c.fill('evenodd'); c.restore();
    if (st.wl) for (const [k, r] of st.wl) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(x0 + (k + 0.5) * cs, y0 + (r + 0.5) * cs, cs * 0.3, 0, TAU); c.stroke(); }
  },
});

/* ---------- SUMO DE TOUPIES ---------- */
const TP_R = 440, TP_r = 50;
defGame({
  id: 'toupies', name: 'Sumo de toupies', icon: '🪀', cat: 'physique', min: 2, max: 4, target: 3, input: 'flick', noCorners: true,
  grad: ['#c471f5', '#5b2a86'],
  tag: 'La dernière qui tourne gagne',
  how: 'Lance ta toupie d’un geste depuis ton bord : plus le geste est rapide, plus elle tourne vite (et fort !). Dans l’arène creuse, les toupies se cognent : la plus rapide repousse l’autre et lui vole de la vitesse. Pendant le combat, un petit geste donne un coup de pouce à ta toupie (ça lui coûte un peu de rotation). Éjectée de l’arène ou à l’arrêt : éliminée !',
  init(st) { st.H = stretchH(40, 1.7); st.ry = TP_R + ((st.H || 1000) - 1000) * 0.45; },
  cy(st) { return (st.H || 1000) / 2; },
  er(st, x, y) { return Math.hypot((x - 500) / TP_R, (y - this.cy(st)) / (st.ry || TP_R)); }, // 1 = bord de l'arène
  base(s) { const st = E.st || {}, H = st.H || 1000, [cx, cy] = [[0, H], [1000, 0], [0, 0], [1000, H]][s], a = Math.atan2(cy - H / 2, cx - 500); return [500 + Math.cos(a) * (TP_R - 70), H / 2 + Math.sin(a) * ((st.ry || TP_R) - 70)]; },
  flickSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot || !p.alive) continue; const [bx, by] = p.go ? [p.x, p.y] : this.base(p.seat), d = dist(x, y, bx, by); if (d < bd) { bd = d; best = p.seat; } } return best; },
  round(st) { st.lt = 5; st.fight = false; st.players.forEach((p) => { const [x, y] = this.base(p.seat); Object.assign(p, { x, y, vx: 0, vy: 0, sp: 0, a: rnd(0, TAU), alive: 1, go: 0, cd: 0, fall: 0, why: '' }); p._t = rnd(0.8, 2.2); }); },
  launch(st, p, vx, vy) { const s = Math.hypot(vx, vy) || 1, k = clamp(s, 180, 1500); p.vx = vx / s * (140 + k * 0.32); p.vy = vy / s * (140 + k * 0.32); p.sp = 40 + k / 1500 * 60; p.go = 1; fx('swish'); },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (st.lt === undefined) return;
    const live = st.players.filter((p) => p.alive);
    for (const f of flicks) {
      const p = st.players[f.seat]; if (!p || !p.alive || p.bot) continue;
      if (!p.go) { this.launch(st, p, f.vx, f.vy); continue; }
      if (p.cd > 0) continue; const s = Math.hypot(f.vx, f.vy) || 1; p.vx += f.vx / s * 240; p.vy += f.vy / s * 240; p.sp -= 4; p.cd = 0.7; fx('flip');
    }
    if (!st.fight) {
      st.lt -= dt;
      for (const p of live) if (!p.go && (p.bot ? (p._t -= dt) <= 0 : st.lt <= 0)) { const a = Math.atan2(this.cy(st) - p.y, 500 - p.x) + rnd(-0.5, 0.5), sp = p.bot ? [0, rnd(500, 950), rnd(850, 1250), rnd(1150, 1480)][p.bot] : 450; this.launch(st, p, Math.cos(a) * sp, Math.sin(a) * sp); }
      if (live.every((p) => p.go)) st.fight = true;
    }
    for (const p of live) {
      if (!p.go) continue;
      p.cd = Math.max(0, p.cd - dt);
      const dx = p.x - 500, dy = p.y - this.cy(st);
      p.vx -= dx * 1.15 * dt; p.vy -= dy * 1.15 * dt; const fr = Math.exp(-0.45 * dt); p.vx *= fr; p.vy *= fr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.sp -= 3.4 * dt; p.a += (6 + p.sp * 0.25) * dt;
      if (p.bot && st.fight && p.cd <= 0 && Math.random() < dt * [0, 0.8, 1.3, 1.8][p.bot]) {
        let tx, ty; const far = this.er(st, p.x, p.y) > 0.7;
        if (far) { tx = 500; ty = this.cy(st); } else { const foe = live.filter((q) => q !== p && q.go).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0]; if (!foe || foe.sp > p.sp * 1.3) { tx = 500; ty = this.cy(st); } else { tx = foe.x; ty = foe.y; } }
        const a = Math.atan2(ty - p.y, tx - p.x) + rnd(-0.3, 0.3); p.vx += Math.cos(a) * 240; p.vy += Math.sin(a) * 240; p.sp -= 4; p.cd = 0.7;
      }
    }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const A = live[i], B = live[j]; if (!A.go || !B.go) continue;
      const d = dist(A.x, A.y, B.x, B.y); if (d >= TP_r * 2 || d === 0) continue;
      const nx = (A.x - B.x) / d, ny = (A.y - B.y) / d, ov = TP_r * 2 - d; A.x += nx * ov / 2; A.y += ny * ov / 2; B.x -= nx * ov / 2; B.y -= ny * ov / 2;
      const vn = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny; if (vn >= 0) continue;
      const J = -1.85 * vn / 2, sa = Math.max(1, A.sp), sb = Math.max(1, B.sp), tot = sa + sb;
      A.vx += nx * (J + sb * 2.4); A.vy += ny * (J + sb * 2.4); B.vx -= nx * (J + sa * 2.4); B.vy -= ny * (J + sa * 2.4);
      const hit = 5 + Math.abs(vn) * 0.022; A.sp -= hit * (sb / tot) * 2; B.sp -= hit * (sa / tot) * 2; fx('clang');
    }
    for (const p of live) {
      if (!p.go) continue;
      if (this.er(st, p.x, p.y) > 1.02) { p.alive = 0; p.fall = 1; p.why = 'éjectée'; fx('fall'); }
      else if (p.sp <= 0) { p.alive = 0; p.fall = 1; p.why = 'à plat'; fx('bad'); }
    }
    for (const p of st.players) if (p.fall > 0) p.fall = Math.max(0, p.fall - dt);
    if (st.fight || live.length < st.players.length) lastAlive(st, (p) => p.alive, 'tourne encore : victoire !');
  },
  top(c, p, x, y, sc, wob) {
    const col = SEATS[p.seat];
    c.save(); c.translate(x + Math.cos(p.a * 0.3) * wob, y + Math.sin(p.a * 0.3) * wob); c.scale(sc, sc);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(8, 12, TP_r, TP_r * 0.85, 0, 0, TAU); c.fill();
    c.rotate(p.a); c.fillStyle = col.d; c.beginPath(); c.arc(0, 0, TP_r, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? col.c : '#fff'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, TP_r - 6, i * TAU / 6, (i + 1) * TAU / 6); c.closePath(); c.fill(); }
    c.fillStyle = '#333'; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.restore();
    emoji(c, p.bot ? '🤖' : p.emo, x, y - TP_r * sc - 22, 34 * sc, 0);
    if (p.alive) { c.strokeStyle = p.sp > 25 ? '#7CFFB2' : '#ff6b6b'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, TP_r * sc + 9, -Math.PI / 2, -Math.PI / 2 + clamp(p.sp / 100, 0, 1) * TAU); c.stroke(); }
  },
  draw(c, st) {
    c.fillStyle = '#1c0f2e'; c.fillRect(0, 0, 1000, Math.max(1000, E.BH));
    const cy = this.cy(st), ry = st.ry || TP_R, g = c.createRadialGradient(500, cy, 40, 500, cy, ry); g.addColorStop(0, '#f2e1c2'); g.addColorStop(1, '#a07a4f'); c.fillStyle = g; c.beginPath(); c.ellipse(500, cy, TP_R, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = '#5a3c20'; c.lineWidth = 16; c.stroke();
    for (const r of [120, 240, 360]) { c.strokeStyle = 'rgba(90,60,30,.18)'; c.lineWidth = 3; c.beginPath(); c.ellipse(500, cy, r, r * ry / TP_R, 0, 0, TAU); c.stroke(); }
    if (st.lt === undefined) return;
    for (const p of st.players) {
      if (!p.alive && p.fall <= 0) continue;
      if (!p.go) { const [bx, by] = this.base(p.seat); this.top(c, p, bx, by, 0.9, 0); if (!p.bot && st.phase === 'play') { const a = Math.atan2(cy - by, 500 - bx); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 6; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(bx + Math.cos(a) * 70, by + Math.sin(a) * 70); c.lineTo(bx + Math.cos(a) * 170, by + Math.sin(a) * 170); c.stroke(); c.setLineDash([]); } continue; }
      this.top(c, p, p.x, p.y, p.alive ? 1 : 0.4 + p.fall * 0.6, p.alive ? (p.sp < 20 ? (20 - p.sp) * 0.6 : 0) : 10);
    }
    if (!st.fight && st.phase === 'play') say(c, 'Lancez vos toupies d’un geste ! ' + Math.max(0, Math.ceil(st.lt)), 0, 36, '#fff', { box: 'rgba(0,0,0,.45)' });
  },
});

/* ---------- BOULES DE NEIGE ---------- */
const NG_BR = 32, NG_CR = 38;
function dragOf(s) { const d = E.drag && E.drag[s]; if (!d || (E.mode !== 'local' && E.mySeat !== s)) return null; const [sx, sy] = toBoard(d.sx, d.sy), [x, y] = toBoard(d.x, d.y); return { sx, sy, x, y }; }
defGame({
  id: 'neige', name: 'Boules de neige', icon: '☃️', cat: 'adresse', min: 2, max: 4, target: 3, input: 'flick', noCorners: true,
  grad: ['#a8e6ff', '#3a6fb0'],
  tag: 'Abrite-toi derrière ton mur',
  how: 'Ton bonhomme est caché derrière un mur de neige. Fais un geste vers un adversaire pour lancer une boule : ton bonhomme se déplace d’abord là où tu as posé le doigt (le long de ton mur), puis lance par-dessus. Les boules adverses font fondre ton mur, bloc par bloc ; une fois les trous faits, tu es exposé ! 3 boules reçues et tu es éliminé. Deux boules qui se croisent s’annulent.',
  seatRot(s) { return E.st && E.st.duo ? (s === 0 ? 0 : Math.PI) : CORNER_ROT[s]; },
  init(st) { st.duo = st.players.length === 2; st.H = stretchH(60, 2); },
  geo(st, s) {
    const H = st.H || 1000;
    if (st.duo) { const top = s === 1; return { B: [500, top ? 110 : H - 110], n: [0, top ? 1 : -1], t: [top ? -1 : 1, 0], U: 330, wd: 150, nb: 7, sp: 88 }; }
    const [bx, by] = anchorH(st, s, (st.H || 1000) > 1300 ? 0.1 : 0.17), d = dist(bx, by, 500, H / 2), n = [(500 - bx) / d, (H / 2 - by) / d];
    return { B: [bx, by], n, t: [-n[1], n[0]], U: 110, wd: 128, nb: 5, sp: 56 };
  },
  pos(st, p) { const G = this.geo(st, p.seat); return [G.B[0] + G.t[0] * p.u, G.B[1] + G.t[1] * p.u]; },
  flickSeat(st, x, y) { let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot || !p.alive) continue; const [px, py] = this.pos(st, p), d = dist(x, y, px, py); if (d < bd) { bd = d; best = p.seat; } } return best; },
  round(st) {
    st.balls = []; st.bl = []; st.pf = [];
    for (const p of st.players) {
      const G = this.geo(st, p.seat);
      for (let i = 0; i < G.nb; i++) { const o = (i - (G.nb - 1) / 2) * G.sp; st.bl.push({ x: G.B[0] + G.n[0] * G.wd + G.t[0] * o, y: G.B[1] + G.n[1] * G.wd + G.t[1] * o, hp: 2, s: p.seat, o }); }
      Object.assign(p, { u: 0, tu: 0, q: null, cd: 0, lives: 3, hit: 0, up: 0, alive: 1 }); p._t = rnd(1, 2.2);
    }
  },
  throw(st, p) {
    const G = this.geo(st, p.seat), [px, py] = this.pos(st, p); let [dx, dy] = p.q, L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const dn = dx * G.n[0] + dy * G.n[1]; if (dn < 0.2) { dx += G.n[0] * (0.2 - dn) * 1.6; dy += G.n[1] * (0.2 - dn) * 1.6; L = Math.hypot(dx, dy); dx /= L; dy /= L; }
    st.balls.push({ x: px + dx * 46, y: py + dy * 46, vx: dx * 900, vy: dy * 900, s: p.seat }); p.cd = 0.55; p.q = null; p.up = 0.35; fx('swish');
  },
  update(st, dt, pr, held, taps, sticks, flicks) {
    if (!st.balls) return;
    const H = st.H || 1000;
    for (const f of flicks) {
      const p = st.players[f.seat]; if (!p || !p.alive || p.bot) continue;
      const G = this.geo(st, p.seat);
      if (isFinite(f.sx)) p.tu = clamp((f.sx - G.B[0]) * G.t[0] + (f.sy - G.B[1]) * G.t[1], -G.U, G.U);
      p.q = [f.vx, f.vy];
    }
    for (const p of st.players) {
      if (!p.alive) continue;
      p.cd = Math.max(0, p.cd - dt); p.hit = Math.max(0, p.hit - dt); p.up = Math.max(0, p.up - dt);
      if (p.bot && !p.q) {
        p._t -= dt;
        if (p._t <= 0) {
          const foes = st.players.filter((q) => q.alive && q !== p); if (!foes.length) continue;
          const tg = pick(foes), G = this.geo(st, p.seat), mine = st.bl.filter((b) => b.s === p.seat && b.hp > 0);
          p.tu = mine.length ? clamp(pick(mine).o + rnd(-8, 8), -G.U, G.U) : rnd(-G.U, G.U);
          const sx = G.B[0] + G.t[0] * p.tu, sy = G.B[1] + G.t[1] * p.tu, [tx, ty] = this.pos(st, tg), a = Math.atan2(ty - sy, tx - sx) + rnd(-1, 1) * [0, 0.16, 0.09, 0.045][p.bot];
          p.q = [Math.cos(a) * 1000, Math.sin(a) * 1000]; p._t = rnd(...[[0, 0], [1.7, 2.8], [1.15, 2], [0.8, 1.4]][p.bot]);
        }
      }
      const d = p.tu - p.u, mv = 900 * dt; p.u = Math.abs(d) <= mv ? p.tu : p.u + Math.sign(d) * mv;
      if (p.q && Math.abs(p.u - p.tu) < 3 && p.cd <= 0) this.throw(st, p);
    }
    for (const b of st.balls) {
      if (b.dead) continue;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < -30 || b.x > 1030 || b.y < -30 || b.y > H + 30) { b.dead = 1; continue; }
      for (const k of st.bl) if (k.s !== b.s && k.hp > 0 && dist(b.x, b.y, k.x, k.y) < NG_BR + 12) { k.hp--; b.dead = 1; st.pf.push({ x: b.x, y: b.y, t: 0.5 }); fx('pop'); break; }
      if (b.dead) continue;
      for (const q of st.players) if (q.alive && q.seat !== b.s) { const [qx, qy] = this.pos(st, q); if (dist(b.x, b.y, qx, qy) < NG_CR + 12) { b.dead = 1; q.lives--; q.hit = 0.6; st.pf.push({ x: b.x, y: b.y, t: 0.6 }); fx('hit'); if (q.lives <= 0) { q.alive = 0; fx('boom'); } break; } }
      if (b.dead) continue;
      for (const o of st.balls) if (o !== b && !o.dead && o.s !== b.s && dist(b.x, b.y, o.x, o.y) < 28) { b.dead = o.dead = 1; st.pf.push({ x: b.x, y: b.y, t: 0.5 }); fx('pop'); break; }
    }
    st.balls = st.balls.filter((b) => !b.dead);
    for (const f of st.pf) f.t -= dt; st.pf = st.pf.filter((f) => f.t > 0);
    lastAlive(st, (p) => p.alive, 'gagne la bataille de neige !');
  },
  draw(c, st) {
    const H = Math.max(1000, st.H || 1000), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eaf6ff'); g.addColorStop(1, '#c8def2'); c.fillStyle = g; c.fillRect(0, 0, 1000, H);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 45; i++) { const x = (i * 97 + (st.time || 0) * 18 * (1 + (i % 3))) % 1000, y = (i * 173 + (st.time || 0) * 55 * (1 + (i % 2))) % H; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); }
    if (!st.balls) return;
    for (const k of st.bl) { if (k.hp <= 0) { c.fillStyle = 'rgba(150,190,220,.35)'; c.beginPath(); c.ellipse(k.x, k.y + 8, NG_BR * 0.8, NG_BR * 0.35, 0, 0, TAU); c.fill(); continue; } const r = k.hp === 2 ? NG_BR : NG_BR * 0.72; c.fillStyle = '#fff'; c.strokeStyle = '#9cc0de'; c.lineWidth = 4; c.beginPath(); c.arc(k.x, k.y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = SEATS[k.s].c + '55'; c.beginPath(); c.arc(k.x, k.y + r * 0.5, r * 0.45, 0, Math.PI); c.fill(); }
    for (const p of st.players) {
      const [x, y] = this.pos(st, p), G = this.geo(st, p.seat);
      if (!p.alive) { emoji(c, '☃️', x, y, 70, viewRot(p.seat)); continue; }
      const dg = !p.bot && dragOf(p.seat); if (dg) { const dx = dg.x - dg.sx, dy = dg.y - dg.sy, L = Math.hypot(dx, dy); if (L > 15) { c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 5; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx / L * 260, y + dy / L * 260); c.stroke(); c.setLineDash([]); } }
      const sc = 1 + p.up * 0.4;
      c.fillStyle = p.hit > 0 && Math.floor(p.hit * 20) % 2 ? '#fff' : SEATS[p.seat].c; c.beginPath(); c.arc(x, y, NG_CR * sc, 0, TAU); c.fill(); c.strokeStyle = SEATS[p.seat].d; c.lineWidth = 5; c.stroke();
      emoji(c, p.bot ? '🤖' : p.emo, x, y, 46 * sc, viewRot(p.seat));
      for (let i = 0; i < p.lives; i++) { const o = (i - 1) * 30; emoji(c, '❤️', x - G.n[0] * 58 + G.t[0] * o, y - G.n[1] * 58 + G.t[1] * o, 24, viewRot(p.seat)); }
    }
    for (const b of st.balls) { c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(b.x + 5, b.y + 7, 14, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = '#8aa'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 14, 0, TAU); c.fill(); c.stroke(); }
    for (const f of st.pf) { c.fillStyle = `rgba(255,255,255,${f.t * 1.5})`; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.arc(f.x + Math.cos(a) * (1 - f.t) * 60, f.y + Math.sin(a) * (1 - f.t) * 60, 8, 0, TAU); c.fill(); } }
  },
});

/* ---------- MIKADO ---------- */
const MK_KIND = [[20, '#1d1d1d'], [10, '#2b6cff'], [5, '#e63946'], [3, '#2a9d8f'], [2, '#f4a261']], MK_NUM = [1, 4, 6, 7, 7], MK_T = 8, MK_LIM = 18;
function mkEnds(s) { const c = Math.cos(s.a) * s.L / 2, d = Math.sin(s.a) * s.L / 2; return [s.x - c, s.y - d, s.x + c, s.y + d]; }
function segClose(a, b) { // distance entre deux segments + paramètres (0..1) des points les plus proches
  const [x1, y1, x2, y2] = a, [x3, y3, x4, y4] = b, ux = x2 - x1, uy = y2 - y1, vx = x4 - x3, vy = y4 - y3, wx = x1 - x3, wy = y1 - y3;
  const A = ux * ux + uy * uy, B = ux * vx + uy * vy, C = vx * vx + vy * vy, D = ux * wx + uy * wy, F = vx * wx + vy * wy, den = A * C - B * B;
  let s = den > 1e-6 ? clamp((B * F - C * D) / den, 0, 1) : 0, t = (B * s + F) / C;
  if (t < 0) { t = 0; s = clamp(-D / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((B - D) / A, 0, 1); }
  return [Math.hypot(x1 + ux * s - x3 - vx * t, y1 + uy * s - y3 - vy * t), s, t];
}
function mkCross(a, b) { const [d, , t] = segClose(mkEnds(a), mkEnds(b)); return d < MK_T * 2 ? t * 2 - 1 : null; }
function ptSeg(px, py, s) { const [x1, y1, x2, y2] = mkEnds(s), ux = x2 - x1, uy = y2 - y1, t = clamp(((px - x1) * ux + (py - y1) * uy) / (ux * ux + uy * uy), 0, 1); return Math.hypot(px - x1 - ux * t, py - y1 - uy * t); }
defGame({
  id: 'mikado', name: 'Mikado', icon: '🥢', cat: 'adresse', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#e9c46a', '#a0522d'],
  tag: 'Retire une baguette sans rien bouger',
  how: 'Chacun son tour, pose le doigt sur une baguette et fais-la glisser hors du tas. Si une AUTRE baguette bouge trop, ton tour s’arrête. Astuces : une baguette posée sur le dessus se retire facilement ; tirer une baguette dans sa longueur, doucement, dérange moins que la pousser de côté. Tant que tu réussis, tu continues. Valeurs : noire 20, bleue 10, rouge 5, verte 3, orange 2.',
  init(st) { st.H = stretchH(40, 1.8); },
  round(st) {
    st.sk = []; MK_NUM.forEach((n, k) => { for (let i = 0; i < n; i++) st.sk.push({ k }); });
    shuffle(st.sk).forEach((s) => { const r = Math.sqrt(Math.random()) * 150, a = rnd(0, TAU); Object.assign(s, { x: 500 + Math.cos(a) * r, y: (st.H || 1000) / 2 + 40 + Math.sin(a) * r * (1 + ((st.H || 1000) - 1000) / 900), a: rnd(0, Math.PI), L: rnd(560, 640), mv: 0, md: 0 }); });
    st.order = plOrder(st); st.turn = st.order[st.round % st.order.length]; st.fail = null; st.got = null; st._g = null; st._bot = null; st._bt = rnd(1, 1.6); st._acc = [0, 0];
    st.players.forEach((p) => (p.pts = 0));
  },
  nextTurn(st) { st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; st.sk.forEach((s) => { s.mv = 0; s.md = 0; }); st._bt = rnd(1, 1.6); },
  endRound(st) {
    if (st.players.length === 1) { st.over = true; win(st, [], st.players[0].pts + ' points !', 3); return; }
    const best = Math.max(...st.players.map((p) => p.pts)), ws = st.players.filter((p) => p.pts === best).map((p) => p.seat);
    win(st, ws, ws.length === 1 ? pname(st, ws[0]) + ' : ' + best + ' points !' : 'Égalité à ' + best + ' points', 2.8);
  },
  take(st, i) {
    const s = st.sk[i], p = st.players[st.turn], v = MK_KIND[s.k][0]; p.pts += v; st.got = { txt: '+' + v, x: s.x, y: s.y, t: 1 };
    st.sk.splice(i, 1); st._g = null; st._bot = null; st.sk.forEach((q) => { q.mv = 0; q.md = 0; }); fx('good'); st._bt = rnd(0.8, 1.3);
    if (!st.sk.length) this.endRound(st);
  },
  move(st, i, dx, dy, spd) {
    const S = st.sk, d = S[i], L = Math.hypot(dx, dy); if (!L) return;
    const n = Math.ceil(L / 6), cx = dx / n, cy = dy / n, cl = L / n;
    const along = Math.abs(Math.cos(Math.atan2(dy, dx) - d.a)), fdir = lerp(0.6, 0.07, along), fsp = 0.7 + clamp(spd / 1500, 0, 0.7), fr = clamp((spd - 300) / 3000, 0, 0.12);
    for (let k = 0; k < n; k++) {
      d.x += cx; d.y += cy; d.md += cl;
      for (let j = 0; j < S.length; j++) {
        if (j === i) continue; const t = mkCross(d, S[j]); if (t === null) continue;
        const f = j > i ? fdir * fsp * (1 - 0.75 * Math.abs(t)) : fr; if (!f) continue;
        S[j].x += cx * f; S[j].y += cy * f; S[j].mv += cl * f;
        if (j > i) for (let m = j + 1; m < S.length; m++) if (m !== i && mkCross(S[j], S[m]) !== null) { S[m].x += cx * f * 0.45; S[m].y += cy * f * 0.45; S[m].mv += cl * f * 0.45; }
      }
      const bad = S.findIndex((s, j) => j !== i && s.mv > MK_LIM);
      if (bad >= 0) { st.fail = { j: bad, t: 1.8 }; st._g = null; st._bot = null; fx('bad'); return; }
    }
    if (d.md > 40 && !S.some((s, j) => j !== i && mkCross(d, s) !== null)) this.take(st, i);
  },
  botPlan(st) {
    const S = st.sk, lv = st.players[st.turn].bot, cand = [];
    S.forEach((d, i) => {
      for (const a of [d.a, d.a + Math.PI, d.a + Math.PI / 2, d.a - Math.PI / 2]) {
        const ux = Math.cos(a), uy = Math.sin(a), along = Math.abs(Math.cos(a - d.a)), fdir = lerp(0.6, 0.07, along), save = [d.x, d.y];
        let need = 0, cost = 0;
        for (let s = 0; s <= 720; s += 15) { d.x = save[0] + ux * s; d.y = save[1] + uy * s; let any = false; S.forEach((q, j) => { if (j === i) return; const t = mkCross(d, q); if (t !== null) { any = true; if (j > i) cost += 15 * fdir * (1 - 0.75 * Math.abs(t)); } }); if (!any && s >= 45) { need = s; break; } need = s; }
        d.x = save[0]; d.y = save[1];
        cand.push({ i, ux, uy, need, cost: cost + need * 0.002 - MK_KIND[d.k][0] * 0.05 });
      }
    });
    cand.sort((a, b) => a.cost - b.cost);
    const c = cand[ri(0, Math.min(cand.length - 1, [0, 5, 2, 0][lv]))];
    return { i: c.i, ux: c.ux, uy: c.uy, left: c.need + 20, sp: [0, 700, 430, 260][lv] * rnd(0.9, 1.1) };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.sk || st.phase !== 'play') return;
    if (st.got) { st.got.t -= dt; if (st.got.t <= 0) st.got = null; }
    if (st.fail) { st.fail.t -= dt; if (st.fail.t <= 0) { st.fail = null; if (st.players.length === 1) { this.endRound(st); return; } this.nextTurn(st); } return; }
    const p = st.players[st.turn];
    if (p.bot) {
      if (!st._bot) { st._bt -= dt; if (st._bt <= 0) st._bot = this.botPlan(st); return; }
      const B = st._bot, step = Math.min(B.left, B.sp * dt); B.left -= step; const i = B.i;
      this.move(st, i, B.ux * step, B.uy * step, B.sp * rnd(0.9, 1.3));
      if (st._bot && st._bot.left <= 0) st._bot.left = 30;
      return;
    }
    for (const ev of raw) {
      if (ev.seat >= 0 && ev.seat !== st.turn) continue;
      if (ev.ty === 'd' && !st._g) {
        for (let j = st.sk.length - 1; j >= 0; j--) if (ptSeg(ev.x, ev.y, st.sk[j]) < 26) { st._g = { id: ev.id, i: j, lx: ev.x, ly: ev.y }; fx('tick'); break; }
      } else if (ev.ty === 'm' && st._g && st._g.id === ev.id) { st._acc[0] += ev.x - st._g.lx; st._acc[1] += ev.y - st._g.ly; st._g.lx = ev.x; st._g.ly = ev.y; }
      else if (ev.ty === 'u' && st._g && st._g.id === ev.id) st._g = null;
    }
    if (st._g && (st._acc[0] || st._acc[1])) { const [ax, ay] = st._acc; st._acc = [0, 0]; this.move(st, st._g.i, ax, ay, Math.hypot(ax, ay) / Math.max(dt, 1 / 120)); }
    else st._acc = [0, 0];
  },
  stick(c, s, hi, bad) {
    const [x1, y1, x2, y2] = mkEnds(s), col = MK_KIND[s.k][1];
    c.lineCap = 'round';
    if (hi || bad) { c.strokeStyle = bad ? '#ff3b3b' : '#fff'; c.lineWidth = MK_T * 2 + 10; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = MK_T * 2; c.beginPath(); c.moveTo(x1 + 3, y1 + 5); c.lineTo(x2 + 3, y2 + 5); c.stroke();
    c.strokeStyle = '#f3dfb0'; c.lineWidth = MK_T * 2 - 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = col; c.lineWidth = MK_T * 2 - 2;
    for (const f of s.k === 0 ? [0.15, 0.3, 0.45, 0.55, 0.7, 0.85] : [0.2, 0.5, 0.8]) { c.beginPath(); c.moveTo(lerp(x1, x2, f - 0.05), lerp(y1, y2, f - 0.05)); c.lineTo(lerp(x1, x2, f + 0.05), lerp(y1, y2, f + 0.05)); c.stroke(); }
    if (s.k === 0) { c.strokeStyle = '#e8c547'; c.lineWidth = 6; for (const f of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(lerp(x1, x2, f - 0.01), lerp(y1, y2, f - 0.01)); c.lineTo(lerp(x1, x2, f + 0.01), lerp(y1, y2, f + 0.01)); c.stroke(); } }
  },
  draw(c, st) {
    const HH = E.BH, g = c.createRadialGradient(500, HH / 2, 60, 500, HH / 2, 760 + (HH - 1000) / 2); g.addColorStop(0, '#d9a066'); g.addColorStop(1, '#7a4a24'); c.fillStyle = g; c.fillRect(0, 0, 1000, HH);
    c.strokeStyle = 'rgba(80,40,10,.15)'; c.lineWidth = 3; for (let y = 30; y < HH; y += 46) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 14, 600, y - 14, 1000, y + 6); c.stroke(); }
    if (!st.sk) return;
    const gi = st._g ? st._g.i : st._bot ? st._bot.i : -1;
    st.sk.forEach((s, i) => this.stick(c, s, i === gi, st.fail && st.fail.j === i && Math.floor(st.fail.t * 6) % 2 === 0));
    scoreLine(c, st, 60, (p) => (p.pts || 0) + ' pts');
    if (st.got) say(c, st.got.txt, -E.BH / 2 + 220, 60, '#7CFFB2', { single: true });
    const p = st.players[st.turn];
    if (st.phase === 'play') say(c, st.fail ? '💥 Ça a bougé !' : (p.bot ? '🤖 ' + p.name + ' retire une baguette…' : p.emo + ' ' + p.name + ' : glisse une baguette hors du tas'), E.BH / 2 - 60, st.fail ? 44 : 30, st.fail ? '#ffb0b0' : '#fff', { single: true, box: 'rgba(0,0,0,.35)' });
    let x = 230; MK_KIND.forEach(([v, col]) => { c.fillStyle = col; rr(c, x, 120, 70, 14, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(v, x + 76, 128); x += 115; });
  },
});

/* ---------- DESSIN EXPRESS ---------- */
const PX_T = {
  soleil: [['c', .5, .5, .17], ['l', .5, .1, .5, .24], ['l', .5, .76, .5, .9], ['l', .1, .5, .24, .5], ['l', .76, .5, .9, .5], ['l', .22, .22, .32, .32], ['l', .68, .68, .78, .78], ['l', .78, .22, .68, .32], ['l', .22, .78, .32, .68]],
  maison: [['l', .22, .85, .22, .48, .78, .48, .78, .85, .22, .85], ['l', .14, .5, .5, .18, .86, .5], ['l', .43, .85, .43, .66, .57, .66, .57, .85], ['l', .29, .56, .37, .56, .37, .63, .29, .63, .29, .56]],
  arbre: [['l', .45, .9, .45, .62], ['l', .55, .9, .55, .62], ['c', .5, .42, .22], ['l', .3, .9, .7, .9]],
  chat: [['c', .5, .56, .26], ['l', .29, .43, .28, .18, .45, .31], ['l', .55, .31, .72, .18, .71, .43], ['c', .41, .52, .035], ['c', .59, .52, .035], ['l', .47, .62, .53, .62, .5, .66, .47, .62], ['l', .2, .6, .4, .64], ['l', .2, .7, .4, .67], ['l', .8, .6, .6, .64], ['l', .8, .7, .6, .67]],
  poisson: [['e', .44, .5, .27, .16], ['l', .7, .5, .9, .34, .9, .66, .7, .5], ['c', .29, .46, .03], ['a', .36, .5, .12, -.35, .35]],
  voiture: [['l', .08, .66, .08, .5, .24, .48, .34, .32, .64, .32, .76, .48, .92, .5, .92, .66, .08, .66], ['c', .27, .68, .08], ['c', .73, .68, .08], ['l', .5, .32, .5, .48]],
  bateau: [['l', .12, .64, .88, .64, .74, .8, .26, .8, .12, .64], ['l', .5, .64, .5, .12], ['l', .5, .16, .8, .58, .5, .58], ['l', .47, .22, .22, .58, .47, .58]],
  fleur: [['c', .5, .34, .07], ['c', .5, .2, .07], ['c', .5, .48, .07], ['c', .36, .34, .07], ['c', .64, .34, .07], ['l', .5, .55, .5, .9], ['l', .5, .74, .66, .62, .52, .7]],
  étoile: [['s', .5, .53, .4]],
  cœur: [['h', .5, .52, .4]],
  lune: [['a', .5, .5, .35, .5, 1.5], ['l', .5, .85, .55, .78], ['a', .64, .5, .3, .6, 1.4], ['l', .5, .15, .55, .22]],
  nuage: [['a', .3, .6, .14, .5, 1.5], ['a', .45, .44, .17, 1, 1.85], ['a', .66, .47, .16, 1.15, 2], ['a', .76, .62, .12, 1.5, 2.5], ['l', .3, .74, .76, .74]],
  pomme: [['c', .5, .58, .27], ['l', .5, .31, .53, .16], ['l', .53, .24, .68, .16, .57, .3]],
  parapluie: [['a', .5, .5, .36, 1, 2], ['l', .14, .5, .86, .5], ['l', .5, .5, .5, .82], ['a', .44, .82, .06, 0, 1]],
  lunettes: [['c', .3, .52, .14], ['c', .7, .52, .14], ['a', .5, .52, .06, 1, 2], ['l', .16, .5, .05, .4], ['l', .84, .5, .95, .4]],
  clé: [['c', .24, .5, .12], ['l', .36, .5, .88, .5], ['l', .76, .5, .76, .63], ['l', .86, .5, .86, .63]],
  tasse: [['l', .24, .35, .3, .8, .64, .8, .7, .35, .24, .35], ['a', .7, .56, .11, -.5, .5], ['l', .4, .28, .44, .2, .4, .12], ['l', .55, .28, .59, .2, .55, .12]],
  bonhomme: [['c', .5, .74, .18], ['c', .5, .45, .13], ['c', .5, .25, .09], ['l', .38, .17, .62, .17], ['l', .43, .17, .43, .05, .57, .05, .57, .17], ['l', .37, .45, .2, .36], ['l', .63, .45, .8, .36]],
  escargot: [['p', .58, .5, .24], ['l', .1, .76, .9, .76], ['l', .16, .76, .16, .58], ['l', .16, .58, .1, .44], ['l', .16, .58, .24, .45]],
  avion: [['l', .08, .5, .84, .44, .93, .5, .84, .56, .08, .5], ['l', .42, .47, .32, .18, .52, .47], ['l', .42, .53, .32, .82, .52, .53], ['l', .12, .5, .07, .34, .18, .48]],
  champignon: [['a', .5, .52, .34, 1, 2], ['l', .16, .52, .84, .52], ['l', .41, .52, .41, .86, .59, .86, .59, .52], ['c', .38, .38, .05], ['c', .6, .32, .05]],
  sapin: [['l', .5, .08, .3, .36, .4, .36, .2, .66, .8, .66, .6, .36, .7, .36, .5, .08], ['l', .45, .66, .45, .82, .55, .82, .55, .66]],
  glace: [['l', .35, .5, .5, .92, .65, .5, .35, .5], ['c', .5, .4, .15], ['c', .5, .22, .11]],
  fusée: [['l', .5, .06, .37, .28, .37, .7, .63, .7, .63, .28, .5, .06], ['l', .37, .52, .24, .74, .37, .7], ['l', .63, .52, .76, .74, .63, .7], ['c', .5, .38, .06], ['l', .43, .72, .5, .9, .57, .72]],
  ballon: [['e', .5, .38, .22, .27], ['l', .5, .65, .46, .73, .54, .81, .48, .92]],
  enveloppe: [['l', .12, .28, .88, .28, .88, .74, .12, .74, .12, .28], ['l', .12, .28, .5, .55, .88, .28]],
};
const PX_X = ['guitare', 'vélo', 'girafe', 'chapeau', 'téléphone', 'gâteau', 'château', 'dinosaure', 'papillon', 'montre', 'crayon', 'livre', 'robot', 'banane', 'serpent', 'éléphant', 'pizza', 'tortue', 'araignée', 'abeille', 'lapin', 'cerise', 'train', 'piano', 'fantôme', 'couronne'];
function pxArea(st) { const H = st.H || 1000, s = Math.min(900, H - 420); return [500 - s / 2, H / 2 - s / 2, s]; }
function pxShape(pr) {
  const [t, ...a] = pr, arc = (cx, cy, rx, ry, a0, a1) => { const n = Math.max(10, Math.round(Math.abs(a1 - a0) * 9)); return [...Array(n + 1)].map((_, i) => { const u = a0 + (a1 - a0) * i / n; return [cx + Math.cos(u) * rx, cy + Math.sin(u) * ry]; }); };
  if (t === 'c') return arc(a[0], a[1], a[2], a[2], 0, TAU);
  if (t === 'e') return arc(a[0], a[1], a[2], a[3], 0, TAU);
  if (t === 'a') return arc(a[0], a[1], a[2], a[2], a[3] * Math.PI, a[4] * Math.PI);
  if (t === 's') return [...Array(11)].map((_, i) => { const u = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? a[2] * 0.42 : a[2]; return [a[0] + Math.cos(u) * r, a[1] + Math.sin(u) * r]; });
  if (t === 'h') return [...Array(41)].map((_, i) => { const u = i / 40 * TAU, k = a[2] / 17; return [a[0] + 16 * Math.sin(u) ** 3 * k, a[1] - (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * k]; });
  if (t === 'p') return [...Array(61)].map((_, i) => { const u = i / 60 * 3 * TAU, r = a[2] * (1 - i / 66); return [a[0] + Math.cos(u) * r, a[1] + Math.sin(u) * r]; });
  const pts = []; for (let i = 0; i < a.length; i += 2) pts.push([a[i], a[i + 1]]); return pts;
}
function pxPlan(word, PX_A) { // traits du robot, découpés tous les ~12 px
  return PX_T[word].map((pr) => { const pts = pxShape(pr).map(([u, v]) => [PX_A[0] + u * PX_A[2], PX_A[1] + v * PX_A[2]]), out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(dist(x0, y0, x1, y1) / 12)); for (let k = 1; k <= n; k++) out.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]); } return out; });
}
defGame({
  id: 'dessin', name: 'Dessin express', icon: '🖍️', cat: 'plateau', min: 2, max: 4, target: 6, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#f6d365', '#fda085'],
  tag: 'Dessine, les autres devinent',
  how: 'Chacun son tour, un joueur reçoit un mot secret (les autres ferment les yeux !) et le dessine au doigt sur la feuille. Les autres choisissent la bonne réponse parmi 4, dans leur coin. Le premier qui trouve marque 1 point (2 s’il trouve en moins de 15 s), et le dessinateur aussi. Une mauvaise réponse et tu ne peux plus répondre pour ce dessin. Les robots dessinent aussi !',
  panel(st, s) { const top = s === 1 || s === 2, left = s === 0 || s === 2; return { x: left ? 20 : 520, y: top ? 14 : (st.H || 1000) - 164, w: 460, h: 150, rot: E.mode === 'local' && top ? Math.PI : 0 }; },
  btn(i) { return { x: 10 + (i % 2) * 225, y: 10 + ((i / 2) | 0) * 70, w: 215, h: 60 }; },
  local(P, x, y) { let lx = x - P.x, ly = y - P.y; if (P.rot) { lx = P.w - lx; ly = P.h - ly; } return [lx, ly]; },
  init(st) { st.H = stretchH(40, 1.9); },
  round(st) {
    st.order = plOrder(st); st.dr = st.order[st.round % st.order.length]; const d = st.players[st.dr], tw = Object.keys(PX_T), all = tw.concat(PX_X);
    st.word = pick(d.bot ? tw : all); st.opts = shuffle([st.word, ...shuffle(all.filter((w) => w !== st.word)).slice(0, 3)]);
    st.strokes = []; st.np = 0; st.guess = {}; st.t = 0; st.T = 50; st.stage = 'init'; st._sid = null;
    st._plan = d.bot ? pxPlan(st.word, pxArea(st)) : null; st._si = 0; st._pi = 0; st._tot = st._plan ? st._plan.reduce((a, s) => a + s.length, 0) : 0; st._done = 0;
    for (const p of st.players) if (p.bot && p.seat !== st.dr) { p._g = d.bot ? rnd(...[[0, 0], [0.55, 0.95], [0.4, 0.8], [0.3, 0.6]][p.bot]) : rnd(...[[0, 0], [16, 34], [11, 26], [8, 20]][p.bot]); p._ok = Math.random() < (d.bot ? [0, 0.6, 0.8, 0.95] : [0, 0.4, 0.55, 0.7])[p.bot]; }
  },
  guessers(st) { return st.players.filter((p) => p.seat !== st.dr); },
  guess(st, s, i) {
    if (st.guess[s] !== undefined) return; st.guess[s] = i; const p = st.players[s];
    if (st.opts[i] === st.word) { const pts = st.t < 15 ? 2 : 1; p.score += pts; st.players[st.dr].score += 1; win(st, [s, st.dr], pname(st, s) + ' trouve « ' + st.word + ' » ! +' + pts, 2.8, false); return; }
    fx('bad');
    if (this.guessers(st).every((q) => st.guess[q.seat] !== undefined)) win(st, [], 'Personne n’a trouvé : « ' + st.word + ' »', 2.8, false);
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.order || st.phase !== 'play') return;
    const d = st.players[st.dr];
    if (st.stage === 'init') st.stage = E.mode === 'local' && !d.bot && humansLocal(st) > 1 ? 'secret0' : 'draw';
    if (st.stage !== 'draw') { for (const ev of raw) if (ev.ty === 'd' && (ev.seat < 0 || ev.seat === st.dr)) { st.stage = st.stage === 'secret0' ? 'secret1' : 'draw'; fx('tick'); break; } return; }
    st.t += dt; st.peek = Math.max(0, (st.peek || 0) - dt);
    if (st._plan) { // le robot dessine
      let n = Math.round(650 * dt / 12);
      while (n-- > 0 && st._si < st._plan.length) { const S = st._plan[st._si]; if (st._pi === 0) st.strokes.push([]); const [x, y] = S[st._pi]; st.strokes[st.strokes.length - 1].push(Math.round(x), Math.round(y)); st._pi++; st._done++; if (st._pi >= S.length) { st._si++; st._pi = 0; } }
    }
    const PX_A = pxArea(st);
    for (const ev of raw) {
      if (ev.ty[0] === 'k') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') {
        let used = false;
        for (const p of st.players) {
          const P = this.panel(st, p.seat), [lx, ly] = this.local(P, ev.x, ev.y); if (lx < 0 || ly < 0 || lx > P.w || ly > P.h) continue;
          used = true; if (ev.seat >= 0 && ev.seat !== p.seat) break;
          if (p.seat === st.dr) { if (!p.bot && lx > 325) { st.strokes = []; st.np = 0; fx('swish'); } else if (!p.bot) { st.peek = 2.5; fx('tick'); } break; }
          if (p.bot) break;
          for (let i = 0; i < 4; i++) { const b = this.btn(i); if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) { this.guess(st, p.seat, i); if (st.phase !== 'play') return; } }
          break;
        }
        if (used || d.bot || (ev.seat >= 0 && ev.seat !== st.dr)) continue;
        if (ev.x >= PX_A[0] && ev.x <= PX_A[0] + PX_A[2] && ev.y >= PX_A[1] && ev.y <= PX_A[1] + PX_A[2] && st.np < 1400) { st.strokes.push([Math.round(ev.x), Math.round(ev.y)]); st.np++; st._sid = key; }
      } else if (ev.ty === 'm' && key === st._sid && st.np < 1400) {
        const S = st.strokes[st.strokes.length - 1], x = clamp(ev.x, PX_A[0], PX_A[0] + PX_A[2]), y = clamp(ev.y, PX_A[1], PX_A[1] + PX_A[2]);
        if (S && dist(x, y, S[S.length - 2], S[S.length - 1]) > 6) { S.push(Math.round(x), Math.round(y)); st.np++; }
      } else if (ev.ty === 'u' && key === st._sid) st._sid = null;
    }
    for (const p of st.players) {
      if (!p.bot || p.seat === st.dr || st.guess[p.seat] !== undefined || !st.strokes.length) continue;
      const ready = d.bot ? st._done / st._tot >= p._g : st.t >= p._g && st.np > 25;
      if (ready) { const ok = st.opts.indexOf(st.word), i = p._ok ? ok : pick([0, 1, 2, 3].filter((k) => k !== ok)); this.guess(st, p.seat, i); if (st.phase !== 'play') return; }
    }
    if (st.t >= st.T) win(st, [], 'Temps écoulé : c’était « ' + st.word + ' »', 2.8, false);
  },
  draw(c, st) {
    bgGrad(c, '#ffd9a0', '#e8835a');
    if (!st.order) return;
    const [ax, ay, aw] = pxArea(st), d = st.players[st.dr];
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, ax + 8, ay + 10, aw, aw, 18); c.fill(); c.fillStyle = '#fffdf6'; rr(c, ax, ay, aw, aw, 18); c.fill();
    if (st.stage === 'draw' && st.phase === 'play') { c.fillStyle = st.t > st.T - 10 ? '#ff6b6b' : '#7cc576'; rr(c, ax + 20, ay + 12, (aw - 40) * clamp(1 - st.t / st.T, 0, 1), 10, 5); c.fill(); }
    c.strokeStyle = '#222'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const S of st.strokes || []) { c.beginPath(); c.moveTo(S[0], S[1]); if (S.length === 2) c.lineTo(S[0] + 0.1, S[1]); for (let i = 2; i < S.length; i += 2) c.lineTo(S[i], S[i + 1]); c.stroke(); }
    const ended = st.phase === 'end', good = st.opts.indexOf(st.word);
    for (const p of st.players) {
      const P = this.panel(st, p.seat), col = SEATS[p.seat];
      c.save(); c.translate(P.x + P.w / 2, P.y + P.h / 2); c.rotate(P.rot); c.translate(-P.w / 2, -P.h / 2);
      c.fillStyle = col.d; rr(c, 0, 0, P.w, P.h, 22); c.fill(); c.strokeStyle = col.c; c.lineWidth = 5; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (p.seat === st.dr) {
        emoji(c, p.bot ? '🤖' : p.emo, 46, p.bot ? 75 : 50, p.bot ? 54 : 42, 0); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.textAlign = 'left';
        const mine = !p.bot && st.stage === 'draw' && ((E.mode !== 'local' && E.mySeat === st.dr) || (E.mode === 'local' && humansLocal(st) === 1) || st.peek > 0);
        c.fillText('✏️ ' + p.name.slice(0, 7) + ' dessine', 84, mine || !p.bot ? 48 : 75); if (mine) { c.fillStyle = '#ffe08a'; c.font = `900 ${st.word.length > 9 ? 26 : 32}px ${FONT}`; c.fillText('« ' + st.word + ' »', 84, 104); } else if (!p.bot && st.stage === 'draw') { c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `800 22px ${FONT}`; c.fillText('👁️ Touche ici : revoir le mot', 30, 104); }
        if (!p.bot) { c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, 330, 30, 120, 90, 18); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 24px ${FONT}`; c.fillText('🗑️', 390, 58); c.fillText('Effacer', 390, 96); }
      } else {
        for (let i = 0; i < 4; i++) {
          const b = this.btn(i), mine = st.guess[p.seat] === i;
          c.fillStyle = ended && i === good ? '#2e9e5b' : mine ? '#d64545' : st.guess[p.seat] !== undefined ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.88)';
          rr(c, b.x, b.y, b.w, b.h, 16); c.fill();
          c.fillStyle = (ended && i === good) || mine ? '#fff' : st.guess[p.seat] !== undefined ? 'rgba(255,255,255,.5)' : '#222'; c.font = `900 ${st.opts[i].length > 9 ? 24 : 28}px ${FONT}`; c.fillText(st.opts[i], b.x + b.w / 2, b.y + b.h / 2 + 2);
        }
        if (p.bot) { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 0, 0, P.w, P.h, 22); c.fill(); emoji(c, '🤖', P.w / 2, P.h / 2, 60, 0); }
      }
      c.restore();
    }
    const row = ay - 164 > 100, n = st.players.length;
    st.players.forEach((p, i) => { const cx = row ? 500 + (i - (n - 1) / 2) * 170 : 85 + (i % 2) * 830, cy = row ? ay - 55 : ay + 200 + ((i / 2) | 0) * 140; c.fillStyle = i === st.dr ? SEATS[p.seat].c : 'rgba(0,0,0,.3)'; rr(c, cx - 75, cy - 40, 150, 80, 22); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, cx - 32, cy, 40, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.score, cx + 32, cy + 2); });
    if (st.stage === 'secret0' || st.stage === 'secret1') {
      c.save(); c.translate(500, ay + aw / 2); c.rotate(viewRot(st.dr)); c.fillStyle = 'rgba(20,20,40,.92)'; rr(c, -300, -200, 600, 400, 30); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
      if (st.stage === 'secret0') { c.font = `900 34px ${FONT}`; c.fillText('🙈 Les autres, fermez les yeux !', 0, -90); c.font = `900 30px ${FONT}`; c.fillText(d.emo + ' ' + d.name + ', touche l’écran', 0, 0); c.fillText('pour voir ton mot', 0, 50); }
      else { c.font = `900 30px ${FONT}`; c.fillText('Ton mot :', 0, -100); c.font = `900 64px ${FONT}`; c.fillStyle = '#ffe08a'; c.fillText(st.word.toUpperCase(), 0, -20); c.font = `900 28px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Retiens-le, puis touche', 0, 70); c.fillText('pour commencer à dessiner', 0, 110); }
      c.restore();
    }
    if (ended && st.word) say(c, '« ' + st.word + ' »', 0, 64, '#fff', { box: 'rgba(0,0,0,.55)' });
  },
});

/* ---------- HOCKEY 2 PALETS ---------- */
defGame({
  id: 'hockey2', name: 'Hockey à 2 palets', icon: '🏑', cat: 'agilite', min: 2, max: 4, target: 7, input: 'touch',
  seatRot(s) { return GMAP.hockey.seatRot(s); }, grip(st, s) { return GMAP.hockey.grip(st, s); }, ctrlPos(st, s) { return GMAP.hockey.ctrlPos(st, s); }, touchSeat(st, x, y) { return GMAP.hockey.touchSeat(st, x, y); },
  grad: ['#ffd26f', '#3677ff'],
  tag: 'Le air hockey, en double chaos',
  how: 'Comme le air hockey, mais avec DEUX palets en même temps ! Ton maillet suit ton doigt. À 2 : marque dans le but d’en face, le premier à 7 gagne. À 3 ou 4 : chacun défend son coin, 3 buts encaissés et tu es éliminé. Les palets se cognent aussi entre eux.',
  init(st) { GMAP.hockey.init(st); },
  round(st) {
    for (const p of st.players) {
      p.lives = 3; p.alive = 1; p.mvx = 0; p.mvy = 0;
      if (st.duo) { p.mx = 500; p.my = p.seat === 0 ? (st.H || 1000) - 140 : 140; }
      else { const a = AH_A[p.seat] + Math.PI / 4; p.mx = BC[p.seat][0] + Math.cos(a) * 320; p.my = BC[p.seat][1] + Math.sin(a) * 320; }
    }
    st.pk = [{}, {}]; this.serve(st, 0, -1); this.serve(st, 1, -1);
  },
  serve(st, i, toward) {
    const k = st.pk[i], H = st.H || 1000; k.x = 500 + (i ? 110 : -110); k.y = H / 2; k.w = 0.9;
    let a; if (st.duo && toward >= 0) a = (toward === 0 ? Math.PI / 2 : -Math.PI / 2) + rnd(-0.5, 0.5); else if (!st.duo && toward >= 0) a = Math.atan2(BC[toward][1] - 500, BC[toward][0] - k.x) + rnd(-0.4, 0.4); else a = st.duo ? (i ? -1 : 1) * Math.PI / 2 + rnd(-0.6, 0.6) : rnd(0, TAU);
    k.vx = Math.cos(a) * 300; k.vy = Math.sin(a) * 300;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch) {
    if (!st.pk) return;
    const H = st.H || 1000, r = AH_PR, hk = GMAP.hockey;
    for (const p of st.players) {
      if (!p.alive) continue; const ox = p.mx, oy = p.my; let vx = 0, vy = 0;
      if (p.bot) {
        const [gx, gy] = hk.goalPt(st, p.seat), k = st.pk.filter((q) => q.w <= 0).sort((a, b) => dist(a.x, a.y, gx, gy) - dist(b.x, b.y, gx, gy))[0] || st.pk[0];
        const mine = st.duo ? (p.seat === 0 ? k.y > H / 2 - 30 : k.y < H / 2 + 30) : dist(k.x, k.y, gx, gy) < AH_ZONE + 60;
        let tx, ty; const d0 = dist(k.x, k.y, gx, gy) || 1;
        if (mine) { tx = k.x + (k.x - gx) / d0 * -18; ty = k.y + (k.y - gy) / d0 * -18; } else { const R0 = st.duo ? 150 : AH_GR + 70; tx = gx + (k.x - gx) / d0 * R0; ty = gy + (k.y - gy) / d0 * R0; }
        p._rt = (p._rt || 0) - dt; if (p._rt <= 0 || p._tx === undefined) { const e = [0, 70, 40, 15][p.bot]; p._rt = [0, 0.3, 0.18, 0.08][p.bot]; p._tx = tx + rnd(-e, e); p._ty = ty + rnd(-e, e); }
        const sp = [0, 380, 540, 720][p.bot], dd = dist(p._tx, p._ty, p.mx, p.my), kk = Math.min(1, dd / 30); if (dd) { vx = (p._tx - p.mx) / dd * sp * kk; vy = (p._ty - p.my) / dd * sp * kk; }
      } else { const t = touch[p.seat]; if (t.on) { const [gx0, gy0] = hk.grip(st, p.seat), gx = t.x + gx0, gy = t.y + gy0, dd = dist(gx, gy, p.mx, p.my), mx = 2600 * dt, k = dd > mx ? mx / dd : 1; vx = (gx - p.mx) * k / dt; vy = (gy - p.my) * k / dt; } }
      p.mx += vx * dt; p.my += vy * dt; hk.clampM(st, p); p.mvx = (p.mx - ox) / dt; p.mvy = (p.my - oy) / dt;
    }
    for (let i = 0; i < 2; i++) {
      const k = st.pk[i]; if (k.w > 0) { k.w -= dt; continue; }
      const f = Math.exp(-0.35 * dt); k.vx *= f; k.vy *= f; { const sp = Math.hypot(k.vx, k.vy) || 1, mn = st.duo ? 90 : 240; if (sp < mn) { k.vx *= mn / sp; k.vy *= mn / sp; } }
      k.x += k.vx * dt; k.y += k.vy * dt;
      if (st.duo) {
        const mouth = Math.abs(k.x - 500) < AH_GW - r * 0.3;
        if (mouth && (k.y > H + r || k.y < -r)) {
          const s = k.y > H ? 0 : 1, sc = st.players[1 - s]; sc.score++; fx('goal'); st.flash = 1; st.fs = sc.seat;
          if (sc.score >= st.target) { win(st, [sc.seat], pname(st, sc.seat) + ' gagne !', 2.2, false); return; }
          this.serve(st, i, s); continue;
        }
        if (k.x < r) { k.x = r; k.vx = Math.abs(k.vx); fx('bounce'); } if (k.x > 1000 - r) { k.x = 1000 - r; k.vx = -Math.abs(k.vx); fx('bounce'); }
        if (!mouth) { if (k.y < r) { k.y = r; k.vy = Math.abs(k.vy); fx('bounce'); } if (k.y > H - r) { k.y = H - r; k.vy = -Math.abs(k.vy); fx('bounce'); } }
      } else {
        if (k.x < r) { k.x = r; k.vx = Math.abs(k.vx); } if (k.x > 1000 - r) { k.x = 1000 - r; k.vx = -Math.abs(k.vx); }
        if (k.y < r) { k.y = r; k.vy = Math.abs(k.vy); } if (k.y > 1000 - r) { k.y = 1000 - r; k.vy = -Math.abs(k.vy); }
        let scored = false;
        for (let s = 0; s < 4; s++) {
          const [cx, cy] = BC[s], d = dist(k.x, k.y, cx, cy), p = st.players[s];
          if (d >= AH_GR - r * 0.3) continue;
          if (p && p.alive) {
            p.lives--; fx('bad'); if (p.lives <= 0) { p.alive = 0; fx('boom'); }
            const al = st.players.filter((q) => q.alive); if (al.length <= 1) { win(st, al.length ? [al[0].seat] : [], al.length ? pname(st, al[0].seat) + ' gagne !' : 'Égalité'); return; }
            this.serve(st, i, -1); scored = true; break;
          }
          const nx = (k.x - cx) / d, ny = (k.y - cy) / d, dot = k.vx * nx + k.vy * ny; if (dot < 0) { k.vx -= 2 * dot * nx; k.vy -= 2 * dot * ny; } k.x = cx + nx * (AH_GR - r * 0.3); k.y = cy + ny * (AH_GR - r * 0.3); fx('bounce');
        }
        if (scored) continue;
      }
      for (const p of st.players) {
        if (!p.alive) continue; const d = dist(k.x, k.y, p.mx, p.my);
        if (d < r + AH_MR && d > 0) { const nx = (k.x - p.mx) / d, ny = (k.y - p.my) / d; k.x = p.mx + nx * (r + AH_MR); k.y = p.my + ny * (r + AH_MR); const dot = (k.vx - p.mvx) * nx + (k.vy - p.mvy) * ny; if (dot < 0) { k.vx -= 1.9 * dot * nx; k.vy -= 1.9 * dot * ny; } const sp = Math.hypot(k.vx, k.vy); if (sp > 1300) { k.vx *= 1300 / sp; k.vy *= 1300 / sp; } fx('hit'); }
      }
    }
    const [a, b] = st.pk;
    if (a.w <= 0 && b.w <= 0) { const d = dist(a.x, a.y, b.x, b.y); if (d < r * 2 && d > 0) { const nx = (a.x - b.x) / d, ny = (a.y - b.y) / d, ov = r * 2 - d; a.x += nx * ov / 2; a.y += ny * ov / 2; b.x -= nx * ov / 2; b.y -= ny * ov / 2; const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn < 0) { a.vx -= vn * nx; a.vy -= vn * ny; b.vx += vn * nx; b.vy += vn * ny; fx('hit'); } } }
    st.flash = Math.max(0, (st.flash || 0) - dt);
  },
  draw(c, st) {
    const save = [st.px, st.py]; st.px = undefined; GMAP.hockey.draw(c, st); st.px = save[0]; st.py = save[1];
    if (!st.pk) return;
    for (const k of st.pk) { c.globalAlpha = k.w > 0 ? 0.45 : 1; c.fillStyle = '#1b1b2a'; c.shadowColor = '#0006'; c.shadowBlur = 10; c.beginPath(); c.arc(k.x, k.y, AH_PR, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.arc(k.x, k.y, AH_PR * 0.6, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  },
});

/* ---------- TWISTER DES DOIGTS ---------- */
const TW_COL = [['#e74c3c', 'ROUGE'], ['#3498db', 'BLEU'], ['#f1c40f', 'JAUNE'], ['#2ecc71', 'VERT']];
defGame({
  id: 'twister', name: 'Twister des doigts', icon: '🖐️', cat: 'agilite', min: 1, max: 4, target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#f857a6', '#4a6cf7'],
  tag: 'Garde tes doigts sur l’écran',
  how: 'Chacun son tour, le jeu annonce une couleur : pose UN doigt de plus sur un rond libre de cette couleur, et laisse tous tes autres doigts posés ! Quand tu as trop de doigts sur l’écran, on te demande de DÉPLACER un doigt : soulève-en un et pose-le sur la couleur annoncée. Se tromper de couleur, lever un doigt au mauvais moment ou être trop lent : éliminé ! Seul, tiens le plus longtemps possible.',
  init(st) { st.H = stretchH(150, 2); st.rows = clamp(Math.floor(((st.H || 1000) - 200) / 165), 5, 9); },
  cxy(st, i) { const H = st.H || 1000, R = st.rows || 5; return [170 + (i % 5) * 165, H / 2 - (R - 1) * 82.5 + ((i / 5) | 0) * 165]; },
  cap(st) { return [0, 6, 4, 3, 2][st.players.length]; },
  round(st) { st.cells = shuffle([...Array(5 * (st.rows || 5))].map((_, i) => i % 4)).map((c) => ({ c, o: -1 })); st._f = {}; st.order = plOrder(st); st.turn = -1; st.n = 0; st.fb = null; this.next(st); },
  mine(st, s) { return st.cells.filter((c) => c.o === s).length; },
  next(st) {
    const al = st.order.filter((s) => st.players[s].alive); if (!al.length) return;
    const i = al.indexOf(st.turn); st.turn = al[(i + 1) % al.length];
    const free = [0, 1, 2, 3].filter((k) => st.cells.some((c) => c.o < 0 && c.c === k)); st.need = pick(free);
    st.mode = this.mine(st, st.turn) >= this.cap(st) ? 'move' : 'add'; st.lifted = 0; st.tt = 0; st.T = Math.max(3.5, 7 - st.n * 0.12); st._bt = rnd(0.8, 2);
  },
  out(st, s, why) {
    const p = st.players[s]; if (!p.alive) return; p.alive = 0; st.cells.forEach((c) => { if (c.o === s) c.o = -1; });
    for (const k in st._f) if (st._f[k].s === s) delete st._f[k];
    st.fb = { txt: pname(st, s) + ' ' + why, t: 2 }; fx('bad');
    const al = st.players.filter((q) => q.alive);
    if (st.players.length === 1) { st.over = true; win(st, [], st.n + ' doigts bien placés !', 3); return; }
    if (al.length <= 1) { win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' a les doigts les plus souples !' : 'Tout le monde tombe !', 2.6); return; }
    if (s === st.turn) this.next(st);
  },
  place(st, s, i) { st.cells[i].o = s; st.n++; fx('pop'); this.next(st); },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.cells || st.phase !== 'play') return;
    if (st.fb) { st.fb.t -= dt; if (st.fb.t <= 0) st.fb = null; }
    for (const ev of raw) {
      if (ev.ty[0] === 'k' || st.phase !== 'play') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') {
        const cur = st.players[st.turn]; if (cur.bot || (ev.seat >= 0 && ev.seat !== st.turn)) continue;
        const i = st.cells.findIndex((c, k) => { const [x, y] = this.cxy(st, k); return dist(x, y, ev.x, ev.y) < 76; });
        if (i < 0 || st.cells[i].o >= 0) continue;
        if (st.cells[i].c === st.need) { st._f[key] = { s: st.turn, i }; this.place(st, st.turn, i); }
        else this.out(st, st.turn, 'se trompe de couleur !');
      } else if (ev.ty === 'u') {
        const f = st._f[key]; if (!f) continue; delete st._f[key]; st.cells[f.i].o = -1;
        if (f.s === st.turn && st.mode === 'move' && !st.lifted) { st.lifted = 1; fx('tick'); } else this.out(st, f.s, 'a levé un doigt !');
      }
    }
    if (st.phase !== 'play') return;
    st.tt += dt;
    const cur = st.players[st.turn];
    if (cur.bot) {
      st._bt -= dt;
      if (st._bt <= 0) {
        if (Math.random() < [0, 0.1, 0.06, 0.035][cur.bot] * (1 + this.mine(st, st.turn) * 0.35)) { this.out(st, st.turn, 'glisse !'); return; }
        if (st.mode === 'move') { const own = st.cells.filter((c) => c.o === st.turn); if (own.length) pick(own).o = -1; }
        const fr = st.cells.map((c, k) => k).filter((k) => st.cells[k].o < 0 && st.cells[k].c === st.need); if (fr.length) this.place(st, st.turn, pick(fr)); else this.next(st);
      }
      return;
    }
    if (st.tt >= st.T) this.out(st, st.turn, 'est trop lent !');
  },
  draw(c, st) {
    bgGrad(c, '#2c2a4a', '#12111f');
    if (!st.cells) return;
    st.cells.forEach((cl, i) => {
      const [x, y] = this.cxy(st, i), col = TW_COL[cl.c][0], hot = st.phase === 'play' && cl.c === st.need && cl.o < 0;
      c.fillStyle = col; c.globalAlpha = hot ? 1 : 0.55; c.beginPath(); c.arc(x, y, hot ? 70 + Math.sin(st.time * 8) * 4 : 64, 0, TAU); c.fill(); c.globalAlpha = 1;
      if (cl.o >= 0) { const p = st.players[cl.o]; c.lineWidth = 10; c.strokeStyle = SEATS[cl.o].c; c.beginPath(); c.arc(x, y, 60, 0, TAU); c.stroke(); emoji(c, p.bot ? '🤖' : p.emo, x, y, 52, 0); }
    });
    if (st.phase === 'play' && st.turn >= 0) {
      const p = st.players[st.turn], [col, name] = TW_COL[st.need];
      const txt = (p.bot ? '🤖 ' : p.emo + ' ') + p.name + (st.mode === 'move' ? ' : DÉPLACE un doigt sur ' : ' : un doigt sur ') + name;
      say(c, txt, -E.BH / 2 + 45, 32, col);
      c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 200, E.BH - 25, 600, 14, 7); c.fill(); c.fillStyle = col; rr(c, 200, E.BH - 25, 600 * clamp(1 - st.tt / st.T, 0, 1), 14, 7); c.fill();
    }
    st.players.forEach((p, i) => { const [x, y] = [[60, E.BH - 60], [940, 60], [60, 60], [940, E.BH - 60]][p.seat]; c.globalAlpha = p.alive ? 1 : 0.35; emoji(c, p.alive ? (p.bot ? '🤖' : p.emo) : '💀', x, y, 44, viewRot(p.seat)); c.globalAlpha = 1; });
    if (st.fb) say(c, st.fb.txt, 0, 38, '#fff', { box: 'rgba(0,0,0,.6)' });
  },
});

'use strict';
/* ===== Tetris duel, Skyjo, Flip 7, 5000, Bataille corse, Coinche, Poker, Pili Pili ===== */

/* ---------- TETRIS DUEL ---------- */
const TT_W = 10, TT_H = 20;
const TT_P = { // pièces (cases d'une grille 4×4) et couleurs
  I: [[[0, 1], [1, 1], [2, 1], [3, 1]], '#3ad0f0'], O: [[[1, 0], [2, 0], [1, 1], [2, 1]], '#f7d33c'], T: [[[0, 1], [1, 1], [2, 1], [1, 0]], '#b45cf0'],
  S: [[[1, 0], [2, 0], [0, 1], [1, 1]], '#5ee05e'], Z: [[[0, 0], [1, 0], [1, 1], [2, 1]], '#f05858'], J: [[[0, 0], [0, 1], [1, 1], [2, 1]], '#4a7cf2'], L: [[[2, 0], [0, 1], [1, 1], [2, 1]], '#f2a03a'],
};
const TT_K = Object.keys(TT_P);
function ttCells(k, r) { let c = TT_P[k][0].map(([x, y]) => [x, y]); const n = k === 'I' ? 4 : k === 'O' ? 4 : 3; for (let i = 0; i < r % 4; i++) c = c.map(([x, y]) => [n - 1 - y, x]); return c; }
function ttFits(b, k, r, px, py) { return ttCells(k, r).every(([x, y]) => { const X = px + x, Y = py + y; return X >= 0 && X < TT_W && Y < TT_H && (Y < 0 || !b[Y * TT_W + X]); }); }
function ttEval(b) { // heuristique classique : hauteur, trous, irrégularités
  let agg = 0, holes = 0, bump = 0, prev = -1;
  for (let x = 0; x < TT_W; x++) { let h = 0, seen = false; for (let y = 0; y < TT_H; y++) { if (b[y * TT_W + x]) { if (!seen) { h = TT_H - y; seen = true; } } else if (seen) holes++; } agg += h; if (prev >= 0) bump += Math.abs(h - prev); prev = h; }
  return -0.51 * agg - 0.36 * holes * 2 - 0.18 * bump;
}
function ttClear(b) { let n = 0; for (let y = TT_H - 1; y >= 0; y--) { let full = true; for (let x = 0; x < TT_W; x++) if (!b[y * TT_W + x]) { full = false; break; } if (full) { b.splice(y * TT_W, TT_W); b.unshift(...new Array(TT_W).fill(0)); n++; y++; } } return n; }
defGame({
  id: 'tetris', name: 'Tetris duel', icon: '🟦', cat: 'modernes', min: 1, max: 4, humans: [1, 2], target: 3, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#5b4cff', '#14103a'],
  tag: 'Tes lignes tombent chez les autres',
  how: 'Fais glisser le doigt à gauche ou à droite pour déplacer la pièce, touche pour la tourner, glisse vite vers le bas pour la lâcher (ou garde le doigt vers le bas pour accélérer). Complète des lignes pour les effacer. En effaçant 2 lignes d’un coup, tu envoies 1 ligne de déchets à un adversaire, 3 lignes → 2, 4 lignes → 4 ! Celui dont la pile atteint le haut est éliminé. Seul : tiens le plus longtemps possible. Clavier : flèches, ↑ pour tourner, ↓ pour lâcher.',
  init(st) { st.H = stretchH(40, 2.1); },
  round(st) {
    st.t = 0;
    for (const p of st.players) { Object.assign(p, { b: new Array(TT_W * TT_H).fill(0), bag: [], k: null, r: 0, x: 3, y: -1, nx: null, fall: 0, lock: 0, inc: 0, lines: 0, alive: 1, fl: 0 }); p._plan = null; this.spawn(st, p); }
    st.drag = {};
  },
  nextK(p) { if (!p.bag.length) p.bag = shuffle(TT_K.slice()); return p.bag.pop(); },
  spawn(st, p) {
    p.k = p.nx || this.nextK(p); p.nx = this.nextK(p); p.r = 0; p.x = 3; p.y = -1; p.lock = 0; p.fall = 0; p._plan = null;
    if (!ttFits(p.b, p.k, p.r, p.x, p.y)) { p.alive = 0; fx('boom'); this.check(st); }
  },
  check(st) {
    const al = st.players.filter((q) => q.alive);
    if (st.players.length === 1) { if (!al.length) { st.over = true; win(st, [], st.players[0].lines + ' lignes effacées !', 3); } return; }
    if (al.length <= 1) win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' tient le plus longtemps !' : 'Égalité', 2.6);
  },
  place(st, p) {
    for (const [cx, cy] of ttCells(p.k, p.r)) { const X = p.x + cx, Y = p.y + cy; if (Y < 0) { p.alive = 0; fx('boom'); this.check(st); return; } p.b[Y * TT_W + X] = TT_K.indexOf(p.k) + 1; }
    const n = ttClear(p.b); p.lines += n;
    if (n) { fx(n >= 4 ? 'big' : 'good'); p.fl = 0.3; }
    else fx('tick');
    const send = [0, 0, 1, 2, 4][n];
    if (send && st.players.length > 1) { // on annule d'abord ses propres déchets en attente
      const cancel = Math.min(p.inc, send); p.inc -= cancel; const rest = send - cancel;
      if (rest) { const foes = st.players.filter((q) => q !== p && q.alive); if (foes.length) { const q = foes.sort((a, b) => b.lines - a.lines)[ri(0, foes.length - 1)]; q.inc += rest; q.hitT = 0.8; } }
    }
    if (!n && p.inc) { // les déchets arrivent
      const k = Math.min(p.inc, 8), hole = ri(0, TT_W - 1); p.inc -= k;
      for (let i = 0; i < k; i++) { p.b.splice(0, TT_W); const row = new Array(TT_W).fill(8); row[hole] = 0; p.b.push(...row); }
      fx('bad');
    }
    this.spawn(st, p);
  },
  move(st, p, dx, dr) { if (!p.alive || !p.k) return false; for (const kick of dr ? [0, -1, 1, -2, 2] : [0]) { if (ttFits(p.b, p.k, (p.r + dr) % 4, p.x + dx + kick, p.y)) { p.x += dx + kick; p.r = (p.r + dr) % 4; if (p.lock > 0) p.lock = Math.min(p.lock, 0.3); return true; } } return false; },
  drop(st, p) { while (ttFits(p.b, p.k, p.r, p.x, p.y + 1)) p.y++; this.place(st, p); },
  ghost(p) { let y = p.y; while (ttFits(p.b, p.k, p.r, p.x, y + 1)) y++; return y; },
  botPlan(p) {
    let best = null;
    for (let r = 0; r < 4; r++) for (let x = -2; x < TT_W; x++) {
      if (!ttFits(p.b, p.k, r, x, 0) && !ttFits(p.b, p.k, r, x, -1)) continue;
      let y = ttFits(p.b, p.k, r, x, 0) ? 0 : -1; while (ttFits(p.b, p.k, r, x, y + 1)) y++;
      const b = p.b.slice(); let ok = true; for (const [cx, cy] of ttCells(p.k, r)) { if (y + cy < 0) { ok = false; break; } b[(y + cy) * TT_W + x + cx] = 1; } if (!ok) continue;
      const n = ttClear(b), v = ttEval(b) + n * 0.76 * 3 + rnd(0, [0, 4, 1.2, 0.2][p.bot]);
      if (!best || v > best.v) best = { r, x, v };
    }
    return best || { r: 0, x: 3 };
  },
  bigCs(st) { const H = st.H || 1000; return Math.min(88, 900 / TT_W, (H - (st.players.length > 1 ? 330 : 30) - 150) / TT_H); },
  views(st) { // disposition : grands puits pour les joueurs qui regardent cet écran, petits pour les autres
    const H = st.H || 1000, big = E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat], small = st.players.map((p) => p.seat).filter((s) => !big.includes(s)), V = [];
    if (big.length <= 1) {
      const top = small.length ? 330 : 30, cs = Math.min(88, 900 / TT_W, (H - top - 150) / TT_H), w = cs * TT_W;
      if (big.length) V.push({ s: big[0], x: 500 - w / 2 - 60, y: top + 20, cs, rot: 0, area: [0, 0, 1000, H] });
      small.forEach((s, i) => { const c = 13.5, ww = c * TT_W; V.push({ s, x: 500 + (i - (small.length - 1) / 2) * 300 - ww / 2, y: 40, cs: c, small: 1 }); });
    } else {
      const half = H / 2, cs = Math.min(60, (half - 120) / TT_H, 640 / TT_W), w = cs * TT_W;
      big.slice(0, 2).forEach((s, i) => V.push({ s, x: 470 - w / 2, y: i ? half + 60 : 60, cs, rot: i || E.mode !== 'local' ? 0 : Math.PI, area: i ? [0, half, 1000, half] : [0, 0, 1000, half], top: !i }));
      small.concat(big.slice(2)).forEach((s, i) => { const c = 11, ww = c * TT_W; V.push({ s, x: 820 - ww / 2, y: i ? half + 60 + (i - 1) * 260 : 60, cs: c, small: 1 }); });
    }
    return V;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.drag || st.phase !== 'play') return;
    st.t += dt;
    const grav = Math.max(0.1, 0.75 - st.t * 0.005), V = this.views(st);
    for (const ev of raw) {
      if (ev.ty === 'kd') { const p = st.players[ev.seat >= 0 ? ev.seat : V.find((v) => !v.small)?.s ?? 0]; if (!p || !p.alive || p.bot) continue; const a = String(ev.id).split(':')[1]; if (a === 'left') this.move(st, p, -1, 0); else if (a === 'right') this.move(st, p, 1, 0); else if (a === 'jump') this.move(st, p, 0, 1); else if (a === 'act') this.drop(st, p); continue; }
      if (ev.ty === 'ku') continue;
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') {
        const v = ev.seat >= 0 ? { s: ev.seat, rot: 0, cs: this.bigCs(st) } : V.find((w) => !w.small && ev.y >= w.area[1] && ev.y <= w.area[1] + w.area[3]); if (!v) continue;
        const p = st.players[v.s]; if (!p.alive || p.bot) continue;
        st.drag[key] = { s: v.s, x: ev.x, y: ev.y, t: st.t, mx: 0, my: 0, rot: v.rot, cs: v.cs * 1.15, soft: 0 };
      } else if (ev.ty === 'm') {
        const d = st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.k) continue;
        let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; }
        while (dx - d.mx > d.cs) { d.mx += d.cs; this.move(st, p, 1, 0); } while (dx - d.mx < -d.cs) { d.mx -= d.cs; this.move(st, p, -1, 0); }
        while (dy - d.my > d.cs * 1.2) { d.my += d.cs * 1.2; if (ttFits(p.b, p.k, p.r, p.x, p.y + 1)) { p.y++; p.fall = 0; } d.soft = 1; }
        d.lx = ev.x; d.ly = ev.y;
      } else if (ev.ty === 'u') {
        const d = st.drag[key]; delete st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.k) continue;
        let dx = (ev.x || d.x) - d.x, dy = (ev.y || d.y) - d.y; if (d.rot) { dx = -dx; dy = -dy; } const T = st.t - d.t;
        if (Math.abs(dx) < d.cs * 0.6 && Math.abs(dy) < d.cs * 0.6 && T < 0.35) { this.move(st, p, 0, 1); fx('flip'); }
        else if (dy > d.cs * 2.5 && T < 0.3 && Math.abs(dy) > Math.abs(dx) * 1.5) this.drop(st, p);
      }
    }
    for (const p of st.players) {
      if (!p.alive || !p.k) continue;
      p.fl = Math.max(0, p.fl - dt); p.hitT = Math.max(0, (p.hitT || 0) - dt);
      if (p.bot) {
        if (!p._plan) { p._plan = this.botPlan(p); p._mt = 0; }
        p._mt -= dt;
        if (p._mt <= 0) {
          p._mt = [0, 0.16, 0.09, 0.05][p.bot];
          if (p.r !== p._plan.r) { if (!this.move(st, p, 0, 1)) p._plan.r = p.r; }
          else if (p.x !== p._plan.x) { if (!this.move(st, p, Math.sign(p._plan.x - p.x), 0)) p._plan.x = p.x; }
          else if (p.bot >= 2 || st.t % 1 < 0.5) { this.drop(st, p); continue; }
        }
      }
      if (ttFits(p.b, p.k, p.r, p.x, p.y + 1)) { p.lock = 0; p.fall += dt; if (p.fall >= grav) { p.fall = 0; p.y++; } }
      else { p.lock += dt; if (p.lock >= 0.5) this.place(st, p); }
      if (st.phase !== 'play') return;
    }
  },
  well(c, st, p, v) {
    const { x, y, cs } = v, w = cs * TT_W, h = cs * TT_H;
    c.save(); if (v.rot) { c.translate(500, v.area[1] + v.area[3] / 2); c.rotate(v.rot); c.translate(-500, -(v.area[1] + v.area[3] / 2)); }
    c.fillStyle = p.hitT > 0 ? 'rgba(255,80,80,.25)' : 'rgba(0,0,0,.45)'; rr(c, x - 6, y - 6, w + 12, h + 12, 10); c.fill();
    c.strokeStyle = SEATS[p.seat].c; c.lineWidth = v.small ? 3 : 5; rr(c, x - 6, y - 6, w + 12, h + 12, 10); c.stroke();
    if (!v.small) { c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (let i = 1; i < TT_W; i++) { c.beginPath(); c.moveTo(x + i * cs, y); c.lineTo(x + i * cs, y + h); c.stroke(); } }
    const cell = (cx, cy, col, a) => { if (cy < 0) return; c.globalAlpha = a || 1; c.fillStyle = col; c.fillRect(x + cx * cs + 1, y + cy * cs + 1, cs - 2, cs - 2); if (!v.small) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + cx * cs + 1, y + cy * cs + 1, cs - 2, cs * 0.18); } c.globalAlpha = 1; };
    for (let i = 0; i < TT_W * TT_H; i++) { const k = p.b[i]; if (k) cell(i % TT_W, (i / TT_W) | 0, k === 8 ? '#7d7d8c' : TT_P[TT_K[k - 1]][1]); }
    if (p.alive && p.k) {
      const col = TT_P[p.k][1]; if (!v.small) { const gy = this.ghost(p); for (const [cx, cy] of ttCells(p.k, p.r)) cell(p.x + cx, gy + cy, col, 0.22); }
      for (const [cx, cy] of ttCells(p.k, p.r)) cell(p.x + cx, p.y + cy, col);
    }
    if (p.fl > 0) { c.fillStyle = `rgba(255,255,255,${p.fl})`; c.fillRect(x, y, w, h); }
    if (p.inc) { c.fillStyle = '#ff5a5a'; const hh = Math.min(h, p.inc * cs); c.fillRect(x - 6 - (v.small ? 6 : 12), y + h - hh, v.small ? 5 : 9, hh); }
    // tête du joueur, prochaine pièce, lignes
    emoji(c, p.bot ? '🤖' : p.emo, x + w / 2, y - (v.small ? 0 : 0) + h + (v.small ? 22 : 40), v.small ? 26 : 44, 0);
    c.fillStyle = '#fff'; c.font = `900 ${v.small ? 20 : 30}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.lines + ' lignes', x + w / 2, y + h + (v.small ? 46 : 84));
    if (!v.small && p.nx) { const q = cs * 0.55, nx0 = x + w + 26; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, nx0, y, q * 4 + 20, q * 3 + 20, 10); c.fill(); for (const [cx, cy] of ttCells(p.nx, 0)) { c.fillStyle = TT_P[p.nx][1]; c.fillRect(nx0 + 10 + cx * q, y + 10 + cy * q, q - 2, q - 2); } }
    if (!p.alive) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x, y, w, h); emoji(c, '💀', x + w / 2, y + h / 2, v.small ? 50 : 120, 0); }
    c.restore();
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#221a5e'); g.addColorStop(1, '#0b0820'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.drag) return;
    for (const v of this.views(st)) { const p = st.players[v.s]; if (p && p.b) this.well(c, st, p, v); }
  },
});

/* ---------- SKYJO ---------- */
const SK_COL = (v) => v < 0 ? ['#3b4fd8', '#fff'] : v === 0 ? ['#7fd3f7', '#123'] : v <= 4 ? ['#5cc85c', '#fff'] : v <= 8 ? ['#f5d23d', '#3a2a00'] : ['#e8503a', '#fff'];
function skCard(c, x, y, w, h, cd, o) {
  o = o || {}; c.save(); if (o.glow) { c.shadowColor = '#fff'; c.shadowBlur = 24; }
  if (!cd || !cd.up) { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#1d3d7a'); g.addColorStop(1, '#0f1f45'); c.fillStyle = g; rr(c, x, y, w, h, w * 0.14); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; rr(c, x + 5, y + 5, w - 10, h - 10, w * 0.1); c.stroke(); c.font = `900 ${w * 0.3}px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.5)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x + w / 2, y + h / 2); }
  else { const [bg, fg] = SK_COL(cd.v); c.fillStyle = bg; rr(c, x, y, w, h, w * 0.14); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * 0.36, h * 0.3, 0, 0, TAU); c.fill(); c.fillStyle = fg; c.font = `900 ${w * 0.46}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cd.v, x + w / 2, y + h / 2 + 2); c.font = `900 ${w * 0.16}px ${FONT}`; c.fillText(cd.v, x + w * 0.18, y + h * 0.13); }
  if (o.sel) { c.strokeStyle = '#fff'; c.lineWidth = 6; rr(c, x - 4, y - 4, w + 8, h + 8, w * 0.16); c.stroke(); }
  c.restore();
}
defGame({
  id: 'skyjo', name: 'Skyjo', icon: '🌤️', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#4a90e2', '#1a2f6b'],
  tag: 'Le moins de points possible',
  how: 'Chacun a 12 cartes face cachée (de −2 à 12) et en retourne 2 au départ. À ton tour : prends la carte de la défausse ou pioche. Échange-la avec une de tes cartes (cachée ou visible) ; si tu as pioché, tu peux aussi la jeter et retourner une de tes cartes cachées. 3 cartes identiques visibles dans une colonne disparaissent ! Quand quelqu’un a tout retourné, les autres jouent un dernier tour. S’il n’a pas le score le plus bas de la manche, ses points sont doublés. À 100 points, le plus petit total gagne.',
  init(st) { st.H = stretchH(40, 2); st.tot = st.players.map(() => 0); },
  round(st) {
    const deck = []; for (let i = 0; i < 5; i++) deck.push(-2); for (let i = 0; i < 10; i++) deck.push(-1); for (let i = 0; i < 15; i++) deck.push(0); for (let v = 1; v <= 12; v++) for (let i = 0; i < 10; i++) deck.push(v);
    shuffle(deck); st.deck = deck; st.disc = [deck.pop()];
    for (const p of st.players) { p.g = []; for (let i = 0; i < 12; i++) p.g.push({ v: deck.pop(), up: 0 }); p.nr = 0; p.rs = null; }
    st.stage = 'reveal'; st.order = plOrder(st); st.hold = null; st.from = null; st.ender = -1; st.left = -1; st.msg = 'Chacun retourne 2 cartes'; st._bt = rnd(0.6, 1); st.res = null;
  },
  vis(p) { return p.g.reduce((a, c) => a + (c && c.up ? c.v : 0), 0); },
  lay(st, s) {
    const H = st.H || 1000, n = st.players.length, mid = 300, top = s === 1 || s === 2, two = n === 2;
    const areaH = (H - mid) / 2 - 20, areaW = two ? 960 : 480, cw = Math.min((areaW - 40) / 4 - 10, (areaH - 110) / 3 / 1.38 - 10), ch = cw * 1.38;
    const gw = cw * 4 + 30, gh = ch * 3 + 20, cx = two ? 500 : (s === 0 || s === 2) ? 250 : 750, cy = top ? 20 + areaH / 2 + 30 : H - 20 - areaH / 2 - 30;
    return { x: cx - gw / 2, y: cy - gh / 2, cw, ch, gw, gh, cx, cy, rot: E.mode === 'local' && top ? Math.PI : 0 };
  },
  slot(L, i) { return [L.x + (i % 4) * (L.cw + 10), L.y + ((i / 4) | 0) * (L.ch + 10)]; },
  hitSlot(st, s, t) {
    const L = this.lay(st, s); let x = t.x, y = t.y; if (L.rot) { x = 2 * L.cx - x; y = 2 * L.cy - y; }
    for (let i = 0; i < 12; i++) { const [sx, sy] = this.slot(L, i); if (st.players[s].g[i] && x >= sx && x <= sx + L.cw && y >= sy && y <= sy + L.ch) return i; } return -1;
  },
  piles(st) { const H = st.H || 1000, cy = H / 2; return { deck: [300, cy - 95, 130, 180], disc: [460, cy - 95, 130, 180], hold: [680, cy - 95, 130, 180] }; },
  inR(r, t) { return t.x >= r[0] && t.x <= r[0] + r[2] && t.y >= r[1] && t.y <= r[1] + r[3]; },
  cols(st, p) { // colonnes de 3 identiques visibles → défausse
    for (let c = 0; c < 4; c++) { const a = [c, c + 4, c + 8].map((i) => p.g[i]); if (a.every((x) => x && x.up) && a[0].v === a[1].v && a[1].v === a[2].v) { for (const i of [c, c + 4, c + 8]) { st.disc.push(p.g[i].v); p.g[i] = null; } st.msg = pname(st, p.seat) + ' élimine une colonne !'; fx('good'); } }
  },
  endTurn(st, p) {
    this.cols(st, p); st.hold = null; st.from = null;
    if (st.ender < 0 && p.g.every((c) => !c || c.up)) { st.ender = p.seat; st.left = st.players.length - 1; st.msg = pname(st, p.seat) + ' a tout retourné : dernier tour !'; fx('big'); }
    else if (st.ender >= 0) st.left--;
    if (st.ender >= 0 && st.left <= 0) { this.score(st); return; }
    st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; st.stage = 'pick'; st._bt = rnd(0.8, 1.3);
    if (!st.deck.length) { const top = st.disc.pop(); st.deck = shuffle(st.disc); st.disc = [top]; }
  },
  score(st) {
    for (const p of st.players) for (const c of p.g) if (c) c.up = 1;
    for (const p of st.players) this.cols(st, p);
    const rs = st.players.map((p) => this.vis(p)), low = Math.min(...rs);
    st.players.forEach((p, i) => { let r = rs[i]; if (p.seat === st.ender && r > 0 && rs.some((x, j) => j !== i && x <= r)) { r *= 2; p.dbl = 1; } else p.dbl = 0; p.rs = r; st.tot[i] += r; p.score = st.tot[i]; });
    void low;
    const best = Math.min(...st.tot);
    if (Math.max(...st.tot) >= 100) { const ws = st.players.filter((p, i) => st.tot[i] === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + best + ' points !', 4, false); return; }
    st.stage = 'score'; win(st, [], 'Fin de manche', 4, false);
  },
  bot(st, p) {
    const lv = p.bot, hidden = p.g.map((c, i) => c && !c.up ? i : -1).filter((i) => i >= 0);
    const worst = () => { let b = -1, bv = -99; p.g.forEach((c, i) => { if (c && c.up && c.v > bv) { bv = c.v; b = i; } }); return [b, bv]; };
    const colFit = (v) => { for (let c = 0; c < 4; c++) { const a = [c, c + 4, c + 8]; const ups = a.filter((i) => p.g[i] && p.g[i].up && p.g[i].v === v); if (ups.length === 2) { const o = a.find((i) => p.g[i] && !(p.g[i].up && p.g[i].v === v)); if (o !== undefined) return o; } } return -1; };
    const target = (v) => { const cf = colFit(v); if (cf >= 0 && lv >= 2) return cf; const [w, wv] = worst(); if (wv > v + (lv >= 2 ? 2 : 3)) return w; if (v <= (lv >= 2 ? 4 : 3) && hidden.length) return pick(hidden); return -1; };
    const top = st.disc[st.disc.length - 1], ti = target(top);
    if (ti >= 0 && Math.random() > [0, 0.25, 0.08, 0][lv]) return { take: 'disc', at: ti };
    const v = st.deck[st.deck.length - 1], di = target(v);
    if (di >= 0) return { take: 'deck', at: di };
    if (st.ender >= 0 && hidden.length === 1) { const [w] = worst(); return { take: 'deck', at: v < 6 ? hidden[0] : w }; }
    return { take: 'deck', at: -1, flip: hidden.length ? pick(hidden) : -1 };
  },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    const P = this.piles(st);
    if (st.stage === 'reveal') {
      for (const p of st.players) if (p.bot && p.nr < 2) { p._rv = (p._rv || rnd(0.4, 1.2)) - dt; if (p._rv <= 0) { const h = p.g.map((c, i) => c.up ? -1 : i).filter((i) => i >= 0); p.g[pick(h)].up = 1; p.nr++; p._rv = rnd(0.3, 0.8); fx('flip'); } }
      for (const t of taps) for (const p of st.players) { if (p.bot || p.nr >= 2 || (t.seat >= 0 && t.seat !== p.seat)) continue; const i = this.hitSlot(st, p.seat, t); if (i >= 0 && !p.g[i].up) { p.g[i].up = 1; p.nr++; fx('flip'); } }
      if (st.players.every((p) => p.nr >= 2)) { const best = st.players.slice().sort((a, b) => this.vis(b) - this.vis(a))[0]; st.turn = best.seat; st.stage = 'pick'; st.msg = pname(st, best.seat) + ' commence (plus grand total)'; st._bt = 1; }
      return;
    }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      if (st.stage === 'pick') { st._plan = this.bot(st, p); if (st._plan.take === 'disc') { st.hold = st.disc.pop(); st.from = 'disc'; } else { st.hold = st.deck.pop(); st.from = 'deck'; } fx('flip'); st.stage = 'hold'; st._bt = rnd(0.7, 1.1); return; }
      if (st.stage === 'hold') { const pl = st._plan, at = pl.at;
        if (at >= 0) { const old = p.g[at]; st.disc.push(old.v); p.g[at] = { v: st.hold, up: 1 }; fx('pop'); this.endTurn(st, p); return; }
        st.disc.push(st.hold); st.hold = null; if (pl.flip >= 0) { p.g[pl.flip].up = 1; fx('flip'); } this.endTurn(st, p); return; }
      return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (st.stage === 'pick') { if (this.inR(P.deck, t)) { st.hold = st.deck.pop(); st.from = 'deck'; st.stage = 'hold'; fx('flip'); return; } if (this.inR(P.disc, t)) { st.hold = st.disc.pop(); st.from = 'disc'; st.stage = 'hold'; fx('flip'); return; } continue; }
      if (st.stage === 'hold') {
        if (st.from === 'deck' && this.inR(P.disc, t)) { st.disc.push(st.hold); st.hold = null; st.stage = 'flip'; fx('tap'); return; }
        const i = this.hitSlot(st, p.seat, t); if (i >= 0) { const old = p.g[i]; st.disc.push(old.v); p.g[i] = { v: st.hold, up: 1 }; fx('pop'); this.endTurn(st, p); return; }
        continue;
      }
      if (st.stage === 'flip') { const i = this.hitSlot(st, p.seat, t); if (i >= 0 && !p.g[i].up) { p.g[i].up = 1; fx('flip'); this.endTurn(st, p); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a5bb0'); g.addColorStop(1, '#13275a'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.order) return;
    const P = this.piles(st), cur = st.players[st.turn];
    for (const p of st.players) {
      const L = this.lay(st, p.seat), act = st.stage !== 'reveal' && p === cur && st.phase === 'play';
      c.save(); if (L.rot) { c.translate(L.cx, L.cy); c.rotate(L.rot); c.translate(-L.cx, -L.cy); }
      c.fillStyle = act ? SEATS[p.seat].c + '55' : 'rgba(0,0,0,.25)'; rr(c, L.x - 16, L.y - 74, L.gw + 32, L.gh + 90, 24); c.fill(); if (act) { c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 5; c.stroke(); }
      emoji(c, p.bot ? '🤖' : p.emo, L.x + 22, L.y - 40, 40, 0); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      const i = st.players.indexOf(p); c.fillText(p.name.slice(0, 8) + ' · ' + st.tot[i] + ' pts' + (p.rs !== null && st.stage === 'score' ? '  (+' + p.rs + (p.dbl ? ' ×2' : '') + ')' : '  (visible : ' + this.vis(p) + ')'), L.x + 52, L.y - 38);
      const can = act && !cur.bot && (st.stage === 'hold' || st.stage === 'flip');
      for (let k = 0; k < 12; k++) { const cd = p.g[k], [x, y] = this.slot(L, k); if (!cd) { c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3; rr(c, x, y, L.cw, L.ch, 14); c.stroke(); continue; } skCard(c, x, y, L.cw, L.ch, cd, { glow: (can && (st.stage === 'hold' || !cd.up)) || (st.stage === 'reveal' && !p.bot && p.nr < 2 && !cd.up) }); }
      c.restore();
    }
    // pioche, défausse, carte en main
    const top = st.disc[st.disc.length - 1], my = st.phase === 'play' && st.stage !== 'reveal' && !cur.bot;
    skCard(c, ...P.deck, null, { glow: my && st.stage === 'pick' }); c.fillStyle = '#fff'; c.font = `800 22px ${FONT}`; c.textAlign = 'center'; c.fillText('Pioche', P.deck[0] + 65, P.deck[1] + 206);
    if (top !== undefined) skCard(c, ...P.disc, { v: top, up: 1 }, { glow: my && (st.stage === 'pick' || (st.stage === 'hold' && st.from === 'deck')) }); c.fillStyle = '#fff'; c.fillText(my && st.stage === 'hold' && st.from === 'deck' ? 'Jeter ici' : 'Défausse', P.disc[0] + 65, P.disc[1] + 206);
    if (st.hold !== null && st.hold !== undefined) { skCard(c, ...P.hold, { v: st.hold, up: 1 }, { sel: 1 }); c.fillStyle = '#fff'; c.fillText('En main', P.hold[0] + 65, P.hold[1] + 206); }
    const hint = st.stage === 'reveal' ? 'Chacun retourne 2 de ses cartes' : cur.bot ? '🤖 ' + cur.name + ' joue…' : st.stage === 'pick' ? cur.emo + ' ' + cur.name + ' : pioche ou prends la défausse' : st.stage === 'hold' ? (st.from === 'deck' ? 'Échange avec une de tes cartes, ou jette-la' : 'Échange avec une de tes cartes') : st.stage === 'flip' ? 'Retourne une de tes cartes cachées' : '';
    if (st.phase === 'play') { c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 60, H / 2 + 115, 880, 56, 28); c.fill(); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.fillText(hint, 500, H / 2 + 145); if (st.msg) { c.fillStyle = '#ffe08a'; c.font = `800 24px ${FONT}`; c.fillText(st.msg, 500, H / 2 - 125); } }
  },
});

/* ---------- FLIP 7 ---------- */
function f7Deck() { const d = [{ t: 'n', v: 0 }]; for (let v = 1; v <= 12; v++) for (let i = 0; i < v; i++) d.push({ t: 'n', v }); for (const v of [2, 4, 6, 8, 10]) d.push({ t: 'm', v }); d.push({ t: 'x2' }); for (let i = 0; i < 3; i++) d.push({ t: 'f' }, { t: '3' }, { t: 'sc' }); return shuffle(d); }
function f7Card(c, x, y, w, h, cd, dim) {
  const [bg, fg, txt] = cd.t === 'n' ? [['#fff3d6', '#c9a227', '#9ad1ff', '#7ee0a0', '#ffb2a8', '#d9b3ff'][cd.v % 6], '#222', String(cd.v)] : cd.t === 'm' ? ['#ff9f43', '#fff', '+' + cd.v] : cd.t === 'x2' ? ['#ffd84a', '#5a3b00', '×2'] : cd.t === 'f' ? ['#7fd8ff', '#0a3550', '❄️'] : cd.t === '3' ? ['#ff6b9a', '#fff', '3️⃣'] : ['#ff5a5a', '#fff', '❤️'];
  c.save(); c.globalAlpha = dim ? 0.35 : 1; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 3, y + 5, w, h, 12); c.fill(); c.fillStyle = bg; rr(c, x, y, w, h, 12); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = fg; c.font = `900 ${w * (txt.length > 2 ? 0.36 : 0.5)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w / 2, y + h / 2 + 2); c.restore();
}
const F7_NAME = { f: '❄️ Gel', 3: '3️⃣ Pioche-trois', sc: '❤️ Seconde chance' };
defGame({
  id: 'flip7', name: 'Flip 7', icon: '7️⃣', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#ff5f9e', '#5a1f8a'],
  tag: 'Retourne sans doublon',
  how: 'À ton tour : « Encore » pour retourner une carte, ou « Stop » pour mettre tes points à l’abri. Si tu retournes un nombre que tu as déjà : perdu, 0 point pour la manche ! 7 nombres différents = FLIP 7 : +15 et la manche s’arrête. Cartes bonus : +2 à +10, ×2 (double tes nombres). Cartes action : ❄️ Gel (le joueur choisi s’arrête et garde ses points), 3️⃣ Pioche-trois (le joueur choisi retourne 3 cartes d’un coup), ❤️ Seconde chance (annule un doublon). Le premier à 200 points gagne.',
  init(st) { st.H = stretchH(40, 2); st.tot = st.players.map(() => 0); st.deck = f7Deck(); st.dealer = -1; },
  round(st) {
    st.order = plOrder(st); st.dealer = (st.dealer + 1) % st.order.length;
    for (const p of st.players) { p.cards = []; p.st = 'in'; p.sc = 0; }
    st.dealQ = st.order.slice(st.dealer).concat(st.order.slice(0, st.dealer)); st.turn = st.dealQ[st.dealQ.length - 1]; st._nt = 0;
    st.pending = null; st.f3 = null; st.msg = ''; st._bt = 0.6; st.ended = false; st.last = null;
  },
  draw1(st) { if (!st.deck.length) st.deck = f7Deck(); return st.deck.pop(); },
  nums(p) { return p.cards.filter((c) => c.t === 'n').map((c) => c.v); },
  pts(p) { if (p.st === 'bust') return 0; const n = this.nums(p).reduce((a, b) => a + b, 0) * (p.cards.some((c) => c.t === 'x2') ? 2 : 1); return n + p.cards.filter((c) => c.t === 'm').reduce((a, c) => a + c.v, 0) + (p.st === 'f7' ? 15 : 0); },
  active(st) { return st.order.filter((s) => st.players[s].st === 'in'); },
  give(st, s, cd) { // une carte arrive devant s ; renvoie false si elle demande un choix
    const p = st.players[s]; st.last = { s, cd, t: 0.6 };
    if (cd.t === 'n') {
      if (this.nums(p).includes(cd.v)) {
        if (p.sc) { p.sc = 0; p.cards = p.cards.filter((c) => c.t !== 'sc'); st.msg = pname(st, s) + ' : seconde chance utilisée !'; fx('good'); return true; }
        p.st = 'bust'; p.cards.push(cd); st.msg = pname(st, s) + ' retourne un deuxième ' + cd.v + ' : perdu !'; fx('boom'); return true;
      }
      p.cards.push(cd); fx('flip');
      if (new Set(this.nums(p)).size >= 7) { p.st = 'f7'; st.msg = '🎉 FLIP 7 pour ' + pname(st, s) + ' ! +15'; fx('big'); st.ended = true; }
      return true;
    }
    if (cd.t === 'm' || cd.t === 'x2') { p.cards.push(cd); fx('pop'); return true; }
    if (cd.t === 'sc') {
      if (!p.sc) { p.sc = 1; p.cards.push(cd); fx('good'); return true; }
      const others = this.active(st).filter((o) => o !== s && !st.players[o].sc); if (!others.length) { st.msg = 'Seconde chance défaussée'; return true; }
      st.pending = { type: 'sc', from: s, opts: others }; return false;
    }
    const act = this.active(st); if (!act.length) return true;
    st.pending = { type: cd.t, from: s, opts: act }; return false;
  },
  apply(st, type, from, to) {
    const q = st.players[to]; st.pending = null;
    if (type === 'sc') { q.sc = 1; q.cards.push({ t: 'sc' }); st.msg = pname(st, from) + ' donne une seconde chance à ' + q.name; fx('good'); return; }
    if (type === 'f') { q.st = 'stay'; st.msg = '❄️ ' + q.name + ' est gelé avec ' + this.pts(q) + ' points'; fx('swish'); return; }
    st.f3 = { s: to, left: 3, q: [] }; st.msg = '3️⃣ ' + q.name + ' doit retourner 3 cartes !'; fx('swish');
  },
  botTarget(st, type, from, opts) {
    const me = st.players[from], others = opts.filter((s) => s !== from);
    if (type === 'sc') return pick(opts);
    if (type === 'f') { if (opts.includes(from) && this.pts(me) >= 25 && me.bot >= 2) return from; return others.length ? others.sort((a, b) => this.pts(st.players[b]) - this.pts(st.players[a]))[0] : from; }
    return others.length ? others.sort((a, b) => this.nums(st.players[b]).length - this.nums(st.players[a]).length)[0] : from;
  },
  botHit(st, p) {
    const mine = this.nums(p), risk = st.deck.filter((c) => c.t === 'n' && mine.includes(c.v)).length / Math.max(1, st.deck.length) * (p.sc ? 0.25 : 1);
    const i = st.players.indexOf(p); if (st.tot[i] + this.pts(p) >= 200) return false;
    const th = [0, 0.34, 0.27, 0.22][p.bot] - (this.pts(p) > 35 ? 0.06 : 0) + rnd(-0.04, 0.04);
    return risk < th;
  },
  nextTurn(st) {
    if (st.ended || !this.active(st).length) { this.finish(st); return; }
    const o = st.order; let k = o.indexOf(st.turn);
    for (let i = 1; i <= o.length; i++) { const s = o[(k + i) % o.length]; if (st.players[s].st === 'in') { st.turn = s; break; } }
    st._bt = rnd(0.6, 1);
  },
  finish(st) {
    st.players.forEach((p, i) => { p.rp = this.pts(p); st.tot[i] += p.rp; p.score = st.tot[i]; for (const cd of p.cards) void cd; });
    const best = Math.max(...st.tot);
    if (best >= 200) { const ws = st.players.filter((p, i) => st.tot[i] === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' atteint ' + best + ' points !', 4, false); return; }
    win(st, [], 'Fin de manche', 3.4, false);
  },
  btns(st) {
    const H = st.H || 1000, y = H - 150;
    if (st.pending) { const o = st.pending.opts, w = Math.min(220, 900 / o.length); return o.map((s, i) => ({ x: 500 - (o.length * w) / 2 + i * w + 6, y, w: w - 12, h: 100, s, label: (st.players[s].bot ? '🤖' : st.players[s].emo) + ' ' + st.players[s].name.slice(0, 6) })); }
    return [{ x: 110, y, w: 360, h: 100, act: 'hit', label: '🂠 Encore' }, { x: 530, y, w: 360, h: 100, act: 'stay', label: '✋ Stop' }];
  },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.last) st.last.t -= dt;
    st._bt -= dt; if (st._bt > 0) return;
    if (st.pending) {
      const pl = st.players[st.pending.from];
      if (pl.bot || st.pending.opts.length === 1) { this.apply(st, st.pending.type, st.pending.from, pl.bot ? this.botTarget(st, st.pending.type, st.pending.from, st.pending.opts) : st.pending.opts[0]); st._bt = 0.7; return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== pl.seat) continue; const b = this.btns(st).find((b) => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h); if (b) { this.apply(st, st.pending.type, st.pending.from, b.s); st._bt = 0.6; return; } }
      return;
    }
    if (st.f3) { // pioche-trois en cours
      const F = st.f3, p = st.players[F.s];
      if (F.left > 0 && p.st === 'in' && !st.ended) { const cd = this.draw1(st); F.left--; if (cd.t === 'f' || cd.t === '3') { F.q.push(cd); st.last = { s: F.s, cd, t: 0.6 }; fx('flip'); } else this.give(st, F.s, cd); st._bt = 0.55; return; }
      st.f3 = null; if (p.st === 'in' && F.q.length && !st.ended) { for (const cd of F.q.slice(1)) st.deck.unshift(cd); this.give(st, F.s, F.q[0]); st._bt = 0.6; return; }
      st._bt = 0.4; return;
    }
    if (st.dealQ.length) { const s = st.dealQ.shift(); if (st.players[s].st === 'in' && !st.ended) this.give(st, s, this.draw1(st)); st._bt = 0.5; if (!st.dealQ.length) st._nt = 1; return; }
    if (st._nt) { st._nt = 0; this.nextTurn(st); return; }
    if (st.ended || !this.active(st).length) { this.finish(st); return; }
    const p = st.players[st.turn]; if (p.st !== 'in') { this.nextTurn(st); return; }
    let act = null;
    if (p.bot) act = this.botHit(st, p) ? 'hit' : 'stay';
    else for (const t of taps) { if (t.seat >= 0 && t.seat !== p.seat) continue; const b = this.btns(st).find((b) => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h); if (b) act = b.act; }
    if (!act) return;
    if (act === 'stay') { p.st = 'stay'; st.msg = pname(st, p.seat) + ' s’arrête avec ' + this.pts(p) + ' points'; fx('tap'); this.nextTurn(st); return; }
    this.give(st, p.seat, this.draw1(st)); st._bt = 0.5; st._nt = 1;
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1660'); g.addColorStop(1, '#14082a'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.order) return;
    const n = st.order.length, rowH = Math.min(330, (H - 400) / n), cur = st.players[st.turn];
    st.order.forEach((s, i) => {
      const p = st.players[s], y = 40 + i * rowH, act = p === cur && st.phase === 'play' && !st.pending && !st.dealQ.length && !st.f3, k = st.players.indexOf(p);
      c.fillStyle = act ? SEATS[s].c + '55' : 'rgba(255,255,255,.07)'; rr(c, 20, y, 960, rowH - 16, 24); c.fill(); if (act) { c.strokeStyle = SEATS[s].c; c.lineWidth = 5; c.stroke(); }
      emoji(c, p.bot ? '🤖' : p.emo, 62, y + 44, 44, 0); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(p.name.slice(0, 9) + ' · ' + st.tot[k], 100, y + 44);
      const stt = p.st === 'bust' ? '💥 Perdu' : p.st === 'stay' ? '✋ ' + this.pts(p) + ' pts' : p.st === 'f7' ? '🎉 FLIP 7 · ' + this.pts(p) : '+' + this.pts(p);
      c.textAlign = 'right'; c.fillStyle = p.st === 'bust' ? '#ff8a8a' : '#ffe08a'; c.fillText(stt, 950, y + 44);
      const cards = p.cards.slice().sort((a, b) => (a.t === 'n' ? 0 : 1) - (b.t === 'n' ? 0 : 1) || (a.v || 0) - (b.v || 0)), ch = Math.min(150, rowH - 110), cw = ch * 0.72, gap = Math.min(cw + 8, 900 / Math.max(1, cards.length));
      cards.forEach((cd, j) => f7Card(c, 40 + j * gap, y + 80, cw, ch, cd, p.st === 'bust'));
    });
    const yb = H - 300;
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 20, yb - 20, 960, 290, 30); c.fill();
    if (st.last && st.last.t > 0) f7Card(c, 60, yb - 4, 90, 125, st.last.cd);
    c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.textAlign = 'left'; c.fillText(st.msg || '', 170, yb + 30, 800);
    if (st.phase !== 'play') return;
    const showB = st.pending ? !st.players[st.pending.from].bot && st.pending.opts.length > 1 : !st.dealQ.length && !st.f3 && !cur.bot && cur.st === 'in';
    c.font = `800 26px ${FONT}`; c.fillStyle = '#cfe';
    c.fillText(st.pending ? (st.players[st.pending.from].bot ? '🤖 choisit…' : F7_NAME[st.pending.type] + ' : ' + st.players[st.pending.from].name + ', choisis un joueur') : st.f3 ? '3️⃣ ' + st.players[st.f3.s].name + ' retourne ' + st.f3.left + ' carte(s)…' : st.dealQ.length ? 'Distribution…' : (cur.bot ? '🤖 ' + cur.name + ' réfléchit…' : cur.emo + ' ' + cur.name + ' : encore une carte ?'), 170, yb + 75, 800);
    if (showB) this.btns(st).forEach((b) => cBtn(c, Object.assign({ fs: 34 }, b)));
  },
});

/* ---------- 5000 (DÉS) ---------- */
function f5Score(vals, strict) { // strict : tous les dés doivent rapporter (sinon -1)
  if (!vals.length) return strict ? -1 : 0;
  const c = [0, 0, 0, 0, 0, 0, 0]; for (const v of vals) c[v]++;
  if (vals.length === 5 && [1, 2, 3, 4, 5].every((v) => c[v] === 1) || vals.length === 5 && [2, 3, 4, 5, 6].every((v) => c[v] === 1)) return 1000;
  let pts = 0, bad = false;
  for (let f = 1; f <= 6; f++) {
    let n = c[f];
    if (n >= 3) { pts += (f === 1 ? 1000 : f * 100) * (n === 3 ? 1 : n === 4 ? 2 : 4); n = 0; }
    if (f === 1) pts += n * 100; else if (f === 5) pts += n * 50; else if (n) bad = true;
  }
  return strict && bad ? -1 : pts;
}
function drawDie5(c, x, y, s, v, o) {
  o = o || {}; c.save(); c.translate(x, y); c.rotate(o.a || 0);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -s / 2 + 4, -s / 2 + 7, s, s, s * 0.2); c.fill();
  c.fillStyle = o.lock ? '#cfd8e6' : '#fff'; rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.fill();
  if (o.sel) { c.strokeStyle = '#ffcf3d'; c.lineWidth = 9; rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.stroke(); }
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
  c.fillStyle = v === 1 || v === 5 ? '#d62f2f' : '#1d1d2a'; for (const [a, b] of P) { c.beginPath(); c.arc(a * s * 0.26, b * s * 0.26, s * 0.09, 0, TAU); c.fill(); }
  c.restore();
}
defGame({
  id: 'cinqmille', name: 'Le 5000', icon: '🎲', cat: 'plateau', min: 1, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#e44d26', '#5a1a0a'],
  tag: 'Le jeu de dés qui fait monter les points',
  how: 'Lance les 5 dés, puis touche les dés qui rapportent pour les mettre de côté : 1 = 100, 5 = 50, trois identiques = 100 × la valeur (trois 1 = 1000), quatre = double, cinq = ×4, suite 1-2-3-4-5 ou 2-3-4-5-6 = 1000. Ensuite : relance les dés restants pour gagner plus… ou garde tes points. Si un lancer ne rapporte rien, tu perds les points du tour ! Si tes 5 dés rapportent, tu relances les 5. Il faut au moins 500 en un tour pour ouvrir son compteur. Le premier à 5000 gagne.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.order = plOrder(st); st.turn = st.order[0]; st.players.forEach((p) => { p.score = 0; }); this.newTurn(st); },
  newTurn(st) { st.dice = [0, 1, 2, 3, 4].map(() => ({ v: ri(1, 6), lock: 0, sel: 0 })); st.tp = 0; st.stage = 'roll'; st.rt = 0.8; st.msg = ''; st._bt = rnd(0.7, 1.1); },
  roll(st) { for (const d of st.dice) if (!d.lock) { d.v = ri(1, 6); d.sel = 0; } st.stage = 'roll'; st.rt = 0.8; fx('roll'); },
  selPts(st) { return f5Score(st.dice.filter((d) => d.sel).map((d) => d.v), true); },
  afterRoll(st) {
    const free = st.dice.filter((d) => !d.lock).map((d) => d.v);
    if (f5Score(free) <= 0) { st.msg = '💥 Raté ! Tu perds ' + st.tp + ' points'; st.stage = 'bust'; st.bt = 1.8; st.tp = 0; fx('bad'); return; }
    st.stage = 'choose'; st._bt = rnd(0.8, 1.2);
  },
  take(st) { // valide la sélection
    const v = this.selPts(st); if (v <= 0) return false; st.tp += v; for (const d of st.dice) if (d.sel) { d.lock = 1; d.sel = 0; }
    if (st.dice.every((d) => d.lock)) { for (const d of st.dice) d.lock = 0; st.msg = '🔥 Main pleine : on relance les 5 dés !'; fx('good'); }
    return true;
  },
  bank(st) {
    const p = st.players[st.turn];
    p.score += st.tp; st.msg = pname(st, p.seat) + ' garde ' + st.tp + ' points'; fx('good');
    if (p.score >= 5000) { win(st, [p.seat], pname(st, p.seat) + ' atteint ' + p.score + ' !', 3.5, false); st.over = true; return; }
    this.next(st);
  },
  next(st) { if (st.players.length === 1 && st.nt >= 20) { st.over = true; win(st, [], st.players[0].score + ' points en 20 tours', 3.5, false); return; } st.nt = (st.nt || 0) + 1; st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; this.newTurn(st); },
  canBank(st) { const p = st.players[st.turn], v = this.selPts(st), tot = st.tp + Math.max(0, v); return (v > 0 || st.dice.every((d) => !d.sel && !d.lock) === false && v > 0) && (p.score > 0 || tot >= 500); },
  botChoose(st) {
    const p = st.players[st.turn], free = st.dice.map((d, i) => [d, i]).filter(([d]) => !d.lock), vals = free.map(([d]) => d.v), c = [0, 0, 0, 0, 0, 0, 0]; for (const v of vals) c[v]++;
    if (vals.length === 5 && f5Score(vals, true) === 1000) { free.forEach(([d]) => (d.sel = 1)); }
    else {
      for (const [d] of free) if (c[d.v] >= 3 || d.v === 1) d.sel = 1;
      if (!free.some(([d]) => d.sel)) { const five = free.find(([d]) => d.v === 5); if (five) five[0].sel = 1; }
      else if (p.bot >= 1) for (const [d] of free) if (d.v === 5 && !d.sel && (free.filter(([x]) => !x.sel).length <= 2 || p.bot === 1)) d.sel = 1;
    }
    const left = st.dice.filter((d) => !d.lock && !d.sel).length, tot = st.tp + this.selPts(st), need = p.score === 0 ? 500 : 0;
    const th = [0, 350, 450, 550][p.bot] + rnd(-80, 80), leader = Math.max(...st.players.filter((q) => q !== p).map((q) => q.score), 0);
    const bankNow = tot >= need && (p.score + tot >= 5000 || (left === 0 ? false : left <= 2 ? tot >= 250 : tot >= th + (leader > 4000 ? 300 : 0)));
    return bankNow ? 'bank' : 'roll';
  },
  btns(st) { const H = st.H || 1000, y = H - 170, v = this.selPts(st), p = st.players[st.turn], tot = st.tp + Math.max(0, v); return [{ x: 70, y, w: 410, h: 110, act: 'roll', label: '🎲 Relancer', on: v > 0 }, { x: 520, y, w: 410, h: 110, act: 'bank', label: '💰 Garder ' + (v > 0 ? tot : ''), on: v > 0 && (p.score > 0 || tot >= 500), fs: 30 }]; },
  diceXY(st, i) { const H = st.H || 1000; return [140 + i * 180, H / 2 - 20]; },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.stage === 'roll') { st.rt -= dt; if (st.rt <= 0) this.afterRoll(st); return; }
    if (st.stage === 'bust') { st.bt -= dt; if (st.bt <= 0) this.next(st); return; }
    const p = st.players[st.turn];
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const a = this.botChoose(st); if (!this.take(st)) { const f = st.dice.find((d) => !d.lock && (d.v === 1 || d.v === 5)); if (f) { f.sel = 1; this.take(st); } }
      if (a === 'bank') this.bank(st); else this.roll(st); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      for (let i = 0; i < 5; i++) { const d = st.dice[i], [x, y] = this.diceXY(st, i); if (!d.lock && Math.abs(t.x - x) < 85 && Math.abs(t.y - y) < 85) { d.sel = d.sel ? 0 : 1; fx('tap'); } }
      const b = this.btns(st).find((b) => b.on && t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y && t.y <= b.y + b.h);
      if (b) { this.take(st); if (b.act === 'bank') this.bank(st); else this.roll(st); return; }
    }
  },
  draw(c, st) {
    const H = st.H || 1000, g = c.createRadialGradient(500, H / 2, 80, 500, H / 2, H * 0.7); g.addColorStop(0, '#2f8f53'); g.addColorStop(1, '#0f3d22'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H));
    if (!st.order) return;
    const n = st.order.length, cur = st.players[st.turn];
    st.order.forEach((s, i) => { const p = st.players[s], w = 940 / n, x = 30 + i * w, act = p === cur; c.fillStyle = act ? SEATS[s].c : 'rgba(0,0,0,.3)'; rr(c, x + 5, 40, w - 10, 140, 26); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + w / 2, 85, 46, 0); c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.score, x + w / 2, 145); });
    c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, 60, 230, 880, 14, 7); c.fill(); st.order.forEach((s) => { const p = st.players[s]; c.fillStyle = SEATS[s].c; c.beginPath(); c.arc(60 + 880 * clamp(p.score / 5000, 0, 1), 237, 16, 0, TAU); c.fill(); }); c.font = `800 22px ${FONT}`; c.fillStyle = '#fff'; c.fillText('5000', 940, 270);
    c.fillStyle = '#fff'; c.font = `900 44px ${FONT}`; c.fillText((cur.bot ? '🤖 ' : cur.emo + ' ') + cur.name, 500, H / 2 - 260);
    c.font = `900 70px ${FONT}`; c.fillStyle = '#ffe08a'; const sp = this.selPts(st); c.fillText(st.tp + (sp > 0 ? ' + ' + sp : '') + ' pts', 500, H / 2 - 170);
    st.dice.forEach((d, i) => { const [x, y] = this.diceXY(st, i), rolling = st.stage === 'roll' && !d.lock; drawDie5(c, x, d.lock ? y + 190 : y, d.lock ? 110 : 150, rolling ? ri(1, 6) : d.v, { lock: d.lock, sel: d.sel, a: rolling ? rnd(-0.4, 0.4) : 0 }); });
    if (st.dice.some((d) => d.lock)) { c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `800 24px ${FONT}`; c.fillText('Dés mis de côté', 500, H / 2 + 270); }
    if (st.msg) { c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, 60, H / 2 + 310, 880, 70, 35); c.fill(); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.fillText(st.msg, 500, H / 2 + 346); }
    if (st.stage === 'choose' && !cur.bot && st.phase === 'play') { this.btns(st).forEach((b) => cBtn(c, Object.assign({ fs: 36 }, b))); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.fillText(cur.score === 0 ? 'Touche les dés qui rapportent · il faut 500 pour ouvrir' : 'Touche les dés qui rapportent', 500, H - 205); }
  },
});

/* ---------- BATAILLE CORSE ---------- */
const BC_LAB = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], BC_HEAD = { 11: 1, 12: 2, 13: 3, 1: 4 };
defGame({
  id: 'corse', name: 'Bataille corse', icon: '✋', cat: 'cartes', min: 2, max: 4, target: 2,
  grad: ['#c0392b', '#2c1a12'],
  tag: 'Tape sur les doublés !',
  how: 'Les cartes sont posées tour à tour au centre, toutes seules. Quand une tête tombe (Valet, Dame, Roi, As), le joueur suivant a 1, 2, 3 ou 4 cartes pour poser une tête à son tour ; sinon, celui qui a posé la tête ramasse le tas. Mais surtout : TAPE sur ton bouton dès que deux cartes de même valeur se suivent (doublé) ou sont séparées d’une seule carte (sandwich) : le premier qui tape ramasse le tas ! Taper pour rien coûte une carte. Celui qui n’a plus de cartes est éliminé ; à la fin du temps, celui qui en a le plus gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ s, r }); shuffle(deck);
    st.order = plOrder(st); st.players.forEach((p) => { p.h = []; p.alive = 1; p.fb = null; }); deck.forEach((cd, i) => st.players[st.order[i % st.order.length]].h.push(cd));
    st.pile = []; st.turn = st.order[0]; st.chal = null; st.col = null; st.tick = 1; st.t = 0; st.T = 150; st.ok = false; st.okT = 0;
  },
  alive(st) { return st.order.filter((s) => st.players[s].h.length > 0); },
  nextOf(st, s) { const o = st.order; for (let i = 1; i <= o.length; i++) { const q = o[(o.indexOf(s) + i) % o.length]; if (st.players[q].h.length) return q; } return s; },
  valid(st) { const P = st.pile, n = P.length; return n >= 2 && (P[n - 1].r === P[n - 2].r || (n >= 3 && P[n - 1].r === P[n - 3].r)); },
  grab(st, s, why) { const p = st.players[s]; p.h.push(...st.pile); st.pile = []; st.chal = null; st.col = null; st.turn = s; st.tick = 1.1; st.ok = false; p.fb = { txt: why, t: 1.4 }; fx(why === 'Tapé !' ? 'big' : 'good'); this.check(st); },
  check(st) {
    const al = this.alive(st);
    if (al.length <= 1 && !st.pile.length) { win(st, al, al.length ? pname(st, al[0]) + ' a toutes les cartes !' : 'Égalité', 2.8); return true; }
    if (st.t >= st.T) { const best = Math.max(...st.players.map((p) => p.h.length)), ws = st.players.filter((p) => p.h.length === best).map((p) => p.seat); win(st, ws, 'Temps écoulé : ' + pname(st, ws[0]) + ' a le plus de cartes', 2.8); return true; }
    return false;
  },
  update(st, dt, pr) {
    if (!st.order || st.phase !== 'play') return;
    st.t += dt; if (st.t >= st.T && this.check(st)) return;
    for (const p of st.players) if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
    if (st.ok) st.okT += dt;
    // robots : réflexe
    for (const p of st.players) if (p.bot && st.ok && st.okT >= (p._rt ?? 9)) { pr.push(p.seat); }
    for (const s of pr) {
      const p = st.players[s]; if (!p) continue;
      if (st.ok) { this.grab(st, s, 'Tapé !'); return; }
      if (!p.h.length) continue;
      st.pile.unshift(p.h.shift()); p.fb = { txt: 'Raté ! −1 carte', t: 1.2 }; fx('bad');
    }
    if (st.col) { st.col.t -= dt; if (st.col.t <= 0) { this.grab(st, st.col.s, 'Ramasse le tas'); } return; }
    st.tick -= dt; if (st.tick > 0) return;
    st.tick = Math.max(0.5, 0.95 - st.t * 0.003);
    let cur = st.players[st.turn]; if (!cur.h.length) { st.turn = this.nextOf(st, st.turn); cur = st.players[st.turn]; if (!cur.h.length) { if (this.check(st)) return; return; } }
    const cd = cur.h.shift(); st.pile.push(cd); fx('flip');
    st.ok = this.valid(st); st.okT = 0;
    if (st.ok) for (const p of st.players) if (p.bot) p._rt = rnd(...[[0, 0], [0.75, 1.3], [0.5, 0.85], [0.32, 0.55]][p.bot]);
    for (const p of st.players) if (p.bot && !st.ok && Math.random() < [0, 0.03, 0.012, 0.004][p.bot] && p.h.length) { st.pile.unshift(p.h.shift()); p.fb = { txt: 'Raté ! −1 carte', t: 1.2 }; }
    if (BC_HEAD[cd.r]) { st.chal = { by: st.turn, left: BC_HEAD[cd.r] }; st.turn = this.nextOf(st, st.turn); return; }
    if (st.chal) { st.chal.left--; if (st.chal.left <= 0 || !cur.h.length) { st.col = { s: st.chal.by, t: 1.1 }; return; } return; }
    st.turn = this.nextOf(st, st.turn);
    if (!cur.h.length) this.check(st);
  },
  draw(c, st) {
    bgGrad(c, '#7a2a1e', '#1e0d08'); const H = st.H || 1000;
    if (!st.order) return;
    const P = st.pile, n = P.length;
    for (let k = Math.max(0, n - 4); k < n; k++) { const cd = P[k], i = k - (n - 4), a = (k * 0.7) % 0.6 - 0.3; c.save(); c.translate(500 + (i - 1.5) * 30, H / 2 + (i - 1.5) * 8); c.rotate(a * 0.5); drawCardGen(c, -95, -135, 190, 270, BC_LAB[cd.r], SUITS[cd.s], isRed(cd.s), { hi: k === n - 1 }); c.restore(); }
    c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n + ' carte' + (n > 1 ? 's' : '') + ' au centre', 500, H / 2 + 200);
    if (st.chal && !st.col) say(c, '👑 ' + st.players[st.turn].name + ' : ' + st.chal.left + ' carte' + (st.chal.left > 1 ? 's' : '') + ' pour poser une tête', -250, 30, '#ffe08a', { single: true });
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.2), act = p.seat === st.turn && !st.col;
      c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y, 70, 0, TAU); c.fill(); if (act) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
      emoji(c, p.h.length ? (p.bot ? '🤖' : p.emo) : '💀', x, y - 14, 50, viewRot(p.seat));
      c.save(); c.translate(x, y); c.rotate(viewRot(p.seat)); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.fillText(p.h.length, 0, 38); c.restore();
      if (p.fb) seatText(c, p, 0.33, p.fb.txt, 32, p.fb.txt === 'Tapé !' ? '#7CFFB2' : '#ffd0a0');
    }
    const left = Math.max(0, st.T - st.t); c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `800 26px ${FONT}`; c.fillText('⏱ ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'), 500, H / 2 - 200);
  },
});

/* ---------- COINCHE (belote aux enchères) ---------- */
const CO_VALS = [80, 90, 100, 110, 120, 130, 140, 150, 160, 250];
const coLab = (v) => (v === 250 ? 'Capot' : String(v));
defGame(Object.assign({}, GMAP.belote, {
  id: 'coinche', name: 'Coinche', icon: '🂱', quick: false,
  grad: ['#7b2d8e', '#2a0f33'],
  tag: 'La belote aux enchères',
  how: 'Belote à 4 en équipes (face à face), mais on reçoit ses 8 cartes d’un coup et on annonce un contrat : un nombre de points (80 à 160, ou Capot = tous les plis) et une couleur d’atout. Chacun peut surenchérir ou passer ; après 3 « passe », le dernier contrat est joué. L’équipe adverse peut « Coincher » : les points du contrat sont doublés ! Si l’équipe qui a pris fait au moins son contrat (belote comprise), elle marque le contrat + ses points ; sinon la défense marque 160 + le contrat. La première équipe à 1000 gagne.',
  deal(st) {
    const deck = []; for (let s = 0; s < 4; s++) for (const r of B_RANKS) deck.push({ s, r }); shuffle(deck);
    st.hands = [[], [], [], []]; for (const s of cOrder(st)) st.hands[s] = deck.splice(0, 8);
    st.up = null; st.turn = cNext(st, st.dealer); st.cb = { v: 0, s: -1, by: -1 }; st.np = 0; st.coef = 1; st.sel = { v: 80, s: 0 };
    st.atout = -1; st.taker = -1; st.stage = 'bid'; st.rv = false; st._bt = 1; st.won = [[], []]; st.trick = []; st.tt = 0; st.msg = ''; st.belote = -1; st.last = -1; st.hist = [];
    this.sortHands(st);
  },
  sortHands(st) { for (const h of st.hands) if (h) h.sort((a, b) => a.s - b.s || B_NO[b.r][0] - B_NO[a.r][0]); },
  startPlay(st) {
    st.atout = st.cb.s; st.taker = st.cb.by; st.contract = st.cb.v;
    for (const s of cOrder(st)) { const h = st.hands[s]; if (h.some((c) => c.s === st.atout && c.r === 12) && h.some((c) => c.s === st.atout && c.r === 11)) st.belote = s; }
    for (const h of st.hands) if (h) h.sort((a, b) => a.s - b.s || bStr(st, b) - bStr(st, a));
    st.msg = pname(st, st.taker) + ' : ' + coLab(st.contract) + ' ' + SUITS[st.atout] + (st.coef > 1 ? ' · coinché !' : ''); fx('pop');
    st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1.2;
  },
  bidAct(st, s, a) {
    const name = st.players[s].name;
    if (a.t === 'coinche') { st.coef = 2; st.hist.push(name + ' : Coinche !'); fx('big'); this.startPlay(st); return; }
    if (a.t === 'bid') { st.cb = { v: a.v, s: a.s, by: s }; st.np = 0; st.hist.push(name + ' : ' + coLab(a.v) + ' ' + SUITS[a.s]); fx('pop'); if (a.v === 250) { /* capot : plus d'enchère possible */ } }
    else { st.np++; st.hist.push(name + ' : passe'); fx('tap'); }
    if (st.cb.by < 0 && st.np >= 4) { st.msg = 'Personne ne prend : on redistribue'; st.dealer = cNext(st, st.dealer); this.deal(st); return; }
    if (st.cb.by >= 0 && (st.np >= 3 || st.cb.v === 250 && st.np >= 3)) { this.startPlay(st); return; }
    st.turn = cNext(st, s); st.rv = false; st._bt = rnd(0.9, 1.3);
    const nv = CO_VALS.find((v) => v > st.cb.v); st.sel = { v: nv || 250, s: st.sel.s };
  },
  botBid(st, s) {
    const h = st.hands[s], lv = st.players[s].bot, sc = (suit) => { let v = 0; for (const c of h) { if (c.s === suit) v += c.r === 10 ? 3 : c.r === 8 ? 2.2 : c.r === 0 ? 1.4 : c.r === 9 ? 1.1 : 0.8; else if (c.r === 0) v += 1.1; else if (c.r === 9) v += 0.4; } return v; };
    let best = 0, bs = 0; for (let su = 0; su < 4; su++) { const v = sc(su); if (v > bs) { bs = v; best = su; } }
    const est = Math.floor((45 + bs * 10.5 + rnd(-8, 8) * (4 - lv)) / 10) * 10, cb = st.cb, partner = cb.by >= 0 && bTeam(cb.by) === bTeam(s);
    if (cb.by >= 0 && !partner && lv >= 2 && cb.v >= 110) { const def = h.filter((c) => c.r === 0).length + h.filter((c) => c.s === cb.s).length * 0.8; if (def >= 4.2) return { t: 'coinche' }; }
    const need = cb.by < 0 ? 80 : CO_VALS.find((v) => v > cb.v) || 999;
    if (need <= 160 && est >= need + (partner ? 20 : 0)) return { t: 'bid', v: Math.min(160, Math.max(need, partner ? need : Math.min(est - 10, need + 10))), s: best };
    return { t: 'pass' };
  },
  bidButtons(st) {
    const cb = st.cb, opp = cb.by >= 0 && bTeam(cb.by) !== bTeam(st.turn), sel = st.sel, min = cb.by < 0 ? 80 : CO_VALS.find((v) => v > cb.v);
    const bs = [{ x: 430, y: 400, w: 90, h: 90, label: '−', act: { t: 'dec' }, col: '#cfd6e0', fs: 50, on: sel.v > (min || 999) }, { x: 530, y: 400, w: 200, h: 90, label: coLab(sel.v), act: { t: 'none' }, col: '#fffdf7', fs: 40 }, { x: 740, y: 400, w: 90, h: 90, label: '+', act: { t: 'inc' }, col: '#cfd6e0', fs: 50, on: sel.v < 250 }];
    [0, 1, 2, 3].forEach((su, i) => bs.push({ x: 860 + i * 110, y: 400, w: 100, h: 90, label: SUITS[su], act: { t: 'suit', s: su }, fs: 46, tc: isRed(su) ? '#c81e1e' : '#111', col: sel.s === su ? '#ffd84a' : '#fffdf7' }));
    bs.push({ x: 430, y: 520, w: 330, h: 90, label: 'Annoncer ' + coLab(sel.v) + ' ' + SUITS[sel.s], act: { t: 'bid' }, col: '#7CFFB2', fs: 30, on: !!min && sel.v >= min });
    bs.push({ x: 780, y: 520, w: 200, h: 90, label: 'Passer', act: { t: 'pass' }, col: '#cfd6e0', fs: 30 });
    if (opp) bs.push({ x: 1000, y: 520, w: 230, h: 90, label: 'Coincher !', act: { t: 'coinche' }, col: '#ff6b6b', tc: '#fff', fs: 30 });
    return bs;
  },
  update(st, dt, pr, held, taps) {
    st.deal = null;
    if (st.stage === 'bid') {
      const cur = st.players[st.turn];
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bidAct(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) {
        if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
        const b = cBtnHit(this.bidButtons(st), t); if (!b) continue; const a = b.act, i = CO_VALS.indexOf(st.sel.v);
        if (a.t === 'inc') st.sel.v = CO_VALS[Math.min(CO_VALS.length - 1, i + 1)]; else if (a.t === 'dec') st.sel.v = CO_VALS[Math.max(0, i - 1)]; else if (a.t === 'suit') st.sel.s = a.s;
        else if (a.t === 'bid') this.bidAct(st, st.turn, { t: 'bid', v: st.sel.v, s: st.sel.s }); else if (a.t !== 'none') this.bidAct(st, st.turn, a);
        fx('tap'); return;
      }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  endDeal(st) {
    const pts = st.won.map((w) => w.reduce((a, c) => a + bVal(st, c), 0)); pts[bTeam(st.last)] += 10;
    const T = bTeam(st.taker), D = 1 - T, bel = st.belote >= 0 ? bTeam(st.belote) : -1, v = st.contract, m = st.coef;
    const made = v === 250 ? !st.won[D].length : pts[T] + (bel === T ? 20 : 0) >= v;
    const add = [0, 0]; let txt;
    if (made) { add[T] = v * m + pts[T]; add[D] = pts[D]; txt = 'Contrat réussi (' + pts[T] + ' pts)'; } else { add[D] = (160 + v) * m; txt = 'Chute ! (' + pts[T] + ' / ' + v + ')'; }
    if (bel >= 0) add[bel] += 20;
    st.tot[0] += add[0]; st.tot[1] += add[1]; st.players.forEach((p) => (p.score = st.tot[bTeam(p.seat)]));
    const w = st.tot[0] >= 1000 || st.tot[1] >= 1000 ? (st.tot[0] >= st.tot[1] ? 0 : 1) : -1;
    if (w >= 0) { st.over = true; win(st, cOrder(st).filter((s) => bTeam(s) === w), 'Équipe ' + (w ? 'jaune' : 'bleue') + ' : ' + st.tot[w] + ' points !', 3, false); fx('big'); return; }
    win(st, [], txt + ' · ' + st.tot[0] + ' à ' + st.tot[1], 3, false); st.deal = 'done';
  },
  draw(c, st) {
    cTable(c, '#5a2a6e'); if (!st.hands) return; this._st = st;
    cChips(c, st, { team: (s) => bTeam(s) === 1, line: (s) => (st.taker === s ? '★ ' + coLab(st.contract) + ' ' + SUITS[st.atout] : st.cb && st.cb.by === s && st.stage === 'bid' ? '🗣 ' + coLab(st.cb.v) + ' ' + SUITS[st.cb.s] : '') + (st.dealer === s ? ' · donne' : '') });
    say(c, 'Bleus ' + st.tot[0] + ' · Jaunes ' + st.tot[1] + (st.atout >= 0 ? '   ·   Atout ' + SUITS[st.atout] + '   ·   Contrat ' + coLab(st.contract) + (st.coef > 1 ? ' coinché' : '') : ''), -360, 30, '#fff', { single: true, noStroke: true });
    if (st.stage === 'bid') {
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 420, 150, 760, 230, 26); c.fill(); c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      st.hist.slice(-5).forEach((h, i) => c.fillText(h, 800, 180 + i * 42)); if (!st.hist.length) c.fillText('Enchères : à ' + st.players[st.turn].name + ' de parler', 800, 260);
      const vs = cViewSeat(st);
      if (vs >= 0) { cHandRects(st.hands[vs].length).forEach(([x, y, w, h], i) => this.drawC(c, x, y, w, h, st.hands[vs][i])); if (vs === st.turn && st.phase === 'play') this.bidButtons(st).forEach((b) => cBtn(c, b)); }
      else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      return;
    }
    tkDraw(c, st, this);
  },
}));

/* ---------- POKER (Texas Hold'em) ---------- */
const PK_LAB = { 11: 'V', 12: 'D', 13: 'R', 14: 'A' }, PK_CAT = ['Carte haute', 'Paire', 'Deux paires', 'Brelan', 'Suite', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
function pkEval5(cs) {
  const r = cs.map((c) => c.r).sort((a, b) => b - a), fl = cs.every((c) => c.s === cs[0].s), u = [...new Set(r)];
  let st = 0; if (u.length === 5) { if (r[0] - r[4] === 4) st = r[0]; else if (r[0] === 14 && r[1] === 5) st = 5; }
  const cnt = {}; for (const x of r) cnt[x] = (cnt[x] || 0) + 1;
  const g = Object.entries(cnt).map(([k, n]) => [n, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), ks = g.map((x) => x[1]);
  if (st && fl) return [8, st]; if (g[0][0] === 4) return [7, ...ks]; if (g[0][0] === 3 && g[1][0] === 2) return [6, ...ks]; if (fl) return [5, ...r]; if (st) return [4, st];
  if (g[0][0] === 3) return [3, ...ks]; if (g[0][0] === 2 && g[1][0] === 2) return [2, ...ks]; if (g[0][0] === 2) return [1, ...ks]; return [0, ...r];
}
const pkCmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
function pkBest(cs) { let best = null; const n = cs.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const five = cs.filter((_, i) => i !== a && i !== b); if (n === 7) { const v = pkEval5(five); if (!best || pkCmp(v, best) > 0) best = v; } } if (n === 5) return pkEval5(cs); if (n === 6) { for (let a = 0; a < 6; a++) { const v = pkEval5(cs.filter((_, i) => i !== a)); if (!best || pkCmp(v, best) > 0) best = v; } } return best; }
function pkEquity(hole, board, nOpp, sims) {
  const used = new Set(hole.concat(board).map((c) => c.s * 20 + c.r)), deck = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) if (!used.has(s * 20 + r)) deck.push({ s, r });
  let w = 0;
  for (let k = 0; k < sims; k++) {
    for (let i = deck.length - 1; i > deck.length - 1 - (5 - board.length + nOpp * 2) && i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    let p = deck.length; const bd = board.slice(); while (bd.length < 5) bd.push(deck[--p]);
    const me = pkBest(hole.concat(bd)); let res = 1;
    for (let o = 0; o < nOpp; o++) { const v = pkBest([deck[--p], deck[--p]].concat(bd)), d = pkCmp(v, me); if (d > 0) { res = 0; break; } if (d === 0) res = Math.min(res, 0.5); }
    w += res;
  }
  return w / sims;
}
defGame({
  id: 'poker', name: 'Poker', icon: '♠️', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#1e6b45', '#06200f'],
  tag: 'Texas Hold’em, jetons et bluff',
  how: 'Texas Hold’em : chacun reçoit 2 cartes cachées, puis 5 cartes communes arrivent au centre (3, puis 1, puis 1). À chaque étape on mise : « Parole » / « Suivre », « Relancer » ou « Se coucher ». La meilleure combinaison de 5 cartes parmi tes 2 cartes et les 5 du centre gagne le pot (paire, deux paires, brelan, suite, couleur, full, carré, quinte flush). Les petites et grosses blindes augmentent toutes les 6 mains. Le dernier joueur qui a encore des jetons gagne. Sur un seul appareil, passe le téléphone : chacun regarde ses cartes à son tour.',
  init(st) { st.players.forEach((p) => { p.chips = 1000; p.score = 1000; }); st.btn = -1; st.hands = 0; },
  round(st) {
    st.order = cOrder(st).filter((s) => st.players[s].chips > 0);
    const al = st.order; st.btn = al[(al.indexOf(st.btn) + 1 + al.length) % al.length] ?? al[0];
    const lvl = Math.floor(st.hands / 6), bb = 20 * Math.pow(2, lvl); st.bb = bb; st.hands++;
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) deck.push({ s, r }); shuffle(deck); st.deck = deck;
    for (const p of st.players) { p.hole = p.chips > 0 ? [deck.pop(), deck.pop()] : null; p.bet = 0; p.put = 0; p.fold = p.chips <= 0; p.allin = false; p.acted = false; p.last = ''; p.won = 0; }
    st.board = []; st.street = 0; st.show = false; st.msg = ''; st.rv = false;
    const nx = (s) => al[(al.indexOf(s) + 1) % al.length], sb = al.length === 2 ? st.btn : nx(st.btn), bbS = nx(sb);
    this.pay(st, sb, bb / 2); this.pay(st, bbS, bb); st.players[sb].last = 'Petite blinde'; st.players[bbS].last = 'Grosse blinde';
    st.cb = bb; st.mr = bb; st.turn = nx(bbS); st._bt = rnd(0.8, 1.2); st.stage = 'bet'; st.sbS = sb; st.bbS = bbS;
    this.skipDone(st);
  },
  pay(st, s, x) { const p = st.players[s], a = Math.min(x, p.chips); p.chips -= a; p.bet += a; p.put += a; if (!p.chips) p.allin = true; return a; },
  pot(st) { return st.players.reduce((a, p) => a + p.put, 0); },
  live(st) { return st.order.filter((s) => !st.players[s].fold); },
  canAct(st) { return st.order.filter((s) => { const p = st.players[s]; return !p.fold && !p.allin; }); },
  skipDone(st) { // si personne d'autre ne peut miser, on passe directement à la suite
    const ca = this.canAct(st);
    if (this.live(st).length <= 1) { this.endHand(st); return; }
    if (ca.length === 0 || (ca.length === 1 && st.players[ca[0]].bet >= Math.max(...this.live(st).map((s) => st.players[s].bet)))) { this.nextStreet(st, true); return; }
    let s = st.turn; for (let i = 0; i < st.order.length; i++) { const p = st.players[s]; if (!p.fold && !p.allin) break; s = st.order[(st.order.indexOf(s) + 1) % st.order.length]; } st.turn = s; st.rv = false;
  },
  act(st, s, a, amt) {
    const p = st.players[s], call = st.cb - p.bet;
    if (a === 'fold') { p.fold = true; p.last = 'Couché'; fx('tap'); }
    else if (a === 'call') { this.pay(st, s, call); p.last = call ? 'Suit' : 'Parole'; fx('chip'); }
    else { const to = Math.max(st.cb + st.mr, amt), add = Math.min(to - p.bet, p.chips); const before = st.cb; this.pay(st, s, add); if (p.bet > st.cb) { st.mr = Math.max(st.mr, p.bet - st.cb); st.cb = p.bet; for (const q of st.players) if (q !== p) q.acted = false; } p.last = p.allin ? 'Tapis !' : 'Relance ' + p.bet; void before; fx('pop'); }
    p.acted = true;
    if (this.live(st).length <= 1) { this.endHand(st); return; }
    const ca = this.canAct(st); if (ca.every((q) => st.players[q].acted && st.players[q].bet === st.cb)) { this.nextStreet(st); return; }
    let nx = s; for (let i = 0; i < st.order.length; i++) { nx = st.order[(st.order.indexOf(nx) + 1) % st.order.length]; const q = st.players[nx]; if (!q.fold && !q.allin && (!q.acted || q.bet < st.cb)) break; }
    st.turn = nx; st.rv = false; st._bt = rnd(0.9, 1.5);
  },
  nextStreet(st, auto) {
    for (const p of st.players) { p.bet = 0; p.acted = false; } st.cb = 0; st.mr = st.bb;
    if (st.street >= 3) { this.endHand(st); return; }
    st.street++; const n = st.street === 1 ? 3 : 1; for (let i = 0; i < n; i++) st.board.push(st.deck.pop()); fx('deal');
    const al = st.order; let s = st.btn; for (let i = 0; i < al.length; i++) { s = al[(al.indexOf(s) + 1) % al.length]; if (!st.players[s].fold && !st.players[s].allin) break; }
    st.turn = s; st.rv = false; st._bt = rnd(1, 1.5);
    const ca = this.canAct(st); if (auto || ca.length <= 1) { st.stage = 'run'; st.rt = 1.2; }
  },
  endHand(st) {
    const live = this.live(st); st.show = live.length > 1; st.stage = 'end';
    if (live.length > 1) while (st.board.length < 5) st.board.push(st.deck.pop());
    const val = {}; for (const s of live) val[s] = pkBest(st.players[s].hole.concat(st.board));
    // pots successifs (tapis)
    let lv = [...new Set(st.players.filter((p) => p.put > 0).map((p) => p.put))].sort((a, b) => a - b), prev = 0, lines = [];
    for (const L of lv) {
      const part = st.players.reduce((a, p) => a + Math.min(Math.max(p.put - prev, 0), L - prev), 0); const elig = live.filter((s) => st.players[s].put >= L);
      if (part > 0 && elig.length) { let best = [elig[0]]; for (const s of elig.slice(1)) { const d = pkCmp(val[s] || [0], val[best[0]] || [0]); if (d > 0) best = [s]; else if (d === 0) best.push(s); } const sh = Math.floor(part / best.length); best.forEach((s) => { st.players[s].chips += sh; st.players[s].won += sh; }); lines.push(best); }
      prev = L;
    }
    const top = st.players.filter((p) => p.won > 0).sort((a, b) => b.won - a.won)[0];
    st.players.forEach((p) => (p.score = p.chips));
    const txt = top ? pname(st, top.seat) + ' gagne ' + top.won + (st.show && val[top.seat] ? ' · ' + PK_CAT[val[top.seat][0]] : '') : '';
    fx('chip');
    const alive = st.players.filter((p) => p.chips > 0);
    if (alive.length <= 1 || st.hands >= 40) { const best = Math.max(...st.players.map((p) => p.chips)), ws = st.players.filter((p) => p.chips === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' remporte tous les jetons !', 4, false); return; }
    win(st, [], txt, st.show ? 4.5 : 2.5, false);
  },
  bot(st, s) {
    const p = st.players[s], lv = p.bot, nOpp = this.live(st).length - 1, call = st.cb - p.bet, pot = this.pot(st);
    let eq;
    if (!st.board.length) { const [a, b] = p.hole, hi = Math.max(a.r, b.r), lo = Math.min(a.r, b.r); eq = (hi + lo) / 28 * 0.55 + (a.r === b.r ? 0.25 + hi / 60 : 0) + (a.s === b.s ? 0.05 : 0) + (hi - lo <= 2 ? 0.03 : 0); eq = clamp(eq - (nOpp - 1) * 0.06, 0.05, 0.95); }
    else eq = pkEquity(p.hole, st.board, nOpp, [0, 60, 140, 260][lv]);
    eq += rnd(-0.08, 0.08) * (4 - lv) / 2;
    const odds = call / Math.max(1, pot + call), bluff = Math.random() < [0, 0.03, 0.06, 0.08][lv];
    if ((eq > 0.72 || bluff) && p.chips > call) { const amt = st.cb + Math.max(st.mr, Math.round(pot * (eq > 0.85 ? 0.9 : 0.6) / st.bb) * st.bb); return ['raise', amt]; }
    if (call === 0) return eq > 0.55 && Math.random() < 0.5 ? ['raise', st.cb + st.mr] : ['call'];
    if (eq > odds + [0, 0.02, 0.06, 0.1][lv] || (call <= st.bb && eq > 0.3)) return ['call'];
    return ['fold'];
  },
  btns(st) {
    const p = st.players[st.turn], call = st.cb - p.bet, pot = this.pot(st), mn = st.cb + st.mr;
    const bs = [{ x: 960, y: 640, w: 290, h: 84, act: ['fold'], label: 'Se coucher', col: '#cfd6e0', fs: 28 }, { x: 1270, y: 640, w: 290, h: 84, act: ['call'], label: call ? 'Suivre ' + Math.min(call, p.chips) : 'Parole', col: '#7CFFB2', fs: 28 }];
    if (p.chips > call) bs.push({ x: 960, y: 744, w: 190, h: 84, act: ['raise', mn], label: 'Mise ' + Math.min(mn, p.bet + p.chips), fs: 26 }, { x: 1165, y: 744, w: 190, h: 84, act: ['raise', st.cb + Math.max(st.mr, pot)], label: 'Pot', fs: 26 }, { x: 1370, y: 744, w: 190, h: 84, act: ['raise', p.bet + p.chips], label: 'Tapis', col: '#ff6b6b', tc: '#fff', fs: 26 });
    return bs;
  },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.stage === 'run') { st.rt -= dt; if (st.rt <= 0) { if (st.street >= 3) this.endHand(st); else this.nextStreet(st, true); } return; }
    if (st.stage !== 'bet') return;
    const p = st.players[st.turn];
    if (p.fold || p.allin) { this.skipDone(st); return; }
    if (p.bot) { st._bt -= dt; if (st._bt <= 0) { const [a, x] = this.bot(st, st.turn); this.act(st, st.turn, a, x); } return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (cNeedReveal(st) && !st.rv) { st.rv = true; fx('flip'); return; }
      const b = cBtnHit(this.btns(st), t); if (b) { this.act(st, st.turn, b.act[0], b.act[1]); return; }
    }
  },
  drawC(c, x, y, w, h, cd, o) { drawCardGen(c, x, y, w, h, PK_LAB[cd.r] || String(cd.r), SUITS[cd.s], isRed(cd.s), o); },
  draw(c, st) {
    cTable(c, '#1e7a4a'); if (!st.order) return;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(800, 420, 620, 260, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 6; c.stroke();
    cChips(c, st, { line: (s) => { const p = st.players[s]; return p.chips <= 0 && !p.put ? 'éliminé' : '🪙 ' + p.chips + (p.bet ? ' · mise ' + p.bet : '') + (p.last ? ' · ' + p.last : '') + (s === st.btn ? ' · Ⓓ' : ''); } });
    for (let i = 0; i < 5; i++) { const x = 800 - 2.5 * 150 + i * 150 + 6, cd = st.board[i]; if (cd) this.drawC(c, x, 240, 138, 192, cd); else { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; rr(c, x, 240, 138, 192, 16); c.stroke(); } }
    c.fillStyle = '#ffe08a'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Pot : ' + this.pot(st) + '   ·   blindes ' + st.bb / 2 + '/' + st.bb, 800, 480);
    if (st.show || st.stage === 'end') {
      const live = this.live(st); live.forEach((s, i) => { const p = st.players[s], x = 800 + (i - (live.length - 1) / 2) * 360; if (!p.hole) return; this.drawC(c, x - 120, 560, 110, 154, p.hole[0], { hi: p.won > 0 }); this.drawC(c, x + 4, 560, 110, 154, p.hole[1], { hi: p.won > 0 }); emoji(c, p.bot ? '🤖' : p.emo, x - 150, 540, 40, 0); if (st.show) { const v = pkBest(p.hole.concat(st.board)); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.fillText(PK_CAT[v[0]], x, 740); } });
      return;
    }
    const vs = cViewSeat(st);
    if (vs >= 0 && st.players[vs].hole) {
      const p = st.players[vs]; this.drawC(c, 420, 600, 170, 236, p.hole[0], { dim: p.fold }); this.drawC(c, 610, 600, 170, 236, p.hole[1], { dim: p.fold });
      if (st.board.length >= 3 && !p.fold) { const v = pkBest(p.hole.concat(st.board)); c.fillStyle = '#fff'; c.font = `800 28px ${FONT}`; c.fillText(PK_CAT[v[0]], 600, 870); }
      if (st.turn === vs && st.stage === 'bet' && !p.fold && !p.allin) this.btns(st).forEach((b) => cBtn(c, b));
    } else if (st.stage === 'bet' && !st.players[st.turn].bot) cPassScreen(c, st);
    if (st.stage === 'bet' && st.players[st.turn].bot) say(c, '🤖 ' + st.players[st.turn].name + ' réfléchit…', 200, 30, '#fff', { single: true });
  },
});
SFX.chip = () => { tone(1800, 0.04, 'square', 0.04); setTimeout(() => tone(2300, 0.04, 'square', 0.035), 45); };

/* ---------- PILI PILI ---------- */
const PP_MIS = [ // [id, nom, règle, nombre de cartes]
  ['classique', '🌶️ Manche classique', 'Pas de règle spéciale.', 5],
  ['aveugle', '🙈 Pari à l’aveugle', 'On parie AVANT de regarder ses cartes.', 4],
  ['inverse', '🙃 Monde à l’envers', 'La plus PETITE carte remporte le pli.', 5],
  ['dernier', '🏁 Dernier pli double', 'Le dernier pli compte pour 2.', 6],
  ['pasdezero', '🚫 Pas de zéro', 'Interdit de parier 0.', 3],
  ['echange', '🔄 Échange', 'Chacun donne sa plus forte carte à son voisin de gauche.', 5],
  ['secret', '🤫 Paris secrets', 'Les paris restent cachés jusqu’à la fin de la manche.', 4],
  ['double', '🔥 Double piment', 'Les Pilis de cette manche comptent double.', 3],
  ['grosse', '🃏 Grosse main', '8 cartes chacun !', 8],
  ['petite', '🤏 Mini manche', '2 cartes seulement.', 2],
  ['solo', '☝️ Une seule carte', 'Une carte chacun : tout se joue sur un pli.', 1],
  ['longue', '🎢 Montagnes russes', '7 cartes chacun.', 7],
];
const ppVal = (st, cd) => (cd.j ? (st.mis === 'inverse' ? -1 : 99) : st.mis === 'inverse' ? 56 - cd.v : cd.v);
defGame({
  id: 'pilipili', name: 'Pili Pili', icon: '🌶️', cat: 'cartes', min: 3, max: 4, target: 999, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#e8402a', '#4a0d07'],
  tag: 'Parie juste sur tes plis',
  how: 'Cartes de 1 à 55, plus un Joker qui gagne toujours. À chaque manche, une carte Mission change les règles (à l’envers, pari à l’aveugle, paris secrets…). Le nombre de cartes distribuées change selon la Mission (de 1 à 8). Après avoir vu tes cartes, parie combien de plis tu vas remporter ; le dernier à parier ne peut pas choisir un pari qui rendrait le total des paris égal au nombre de plis (il y a forcément au moins un perdant !). Chacun pose une carte, la plus forte remporte le pli (pas de couleur à suivre). À la fin de la manche, chaque pli d’écart avec ton pari = 1 Pili 🌶️ de pénalité. Dès qu’un joueur atteint 10 Pilis, celui qui en a le MOINS gagne.',
  maxRow: 8,
  init(st) { st.dealer = -1; st.nm = 0; st.players.forEach((p) => { p.pili = 0; p.score = 0; }); },
  round(st) {
    const o = cOrder(st); st.dealer = o[(o.indexOf(st.dealer) + 1) % o.length] ?? o[0];
    const deck = []; for (let v = 1; v <= 55; v++) deck.push({ v }); deck.push({ v: 0, j: 1 }); shuffle(deck);
    const M = st.nm === 0 ? PP_MIS[0] : pick(PP_MIS.slice(1)); st.mis = M[0]; st.n = M[3]; st.nm++;
    st.hands = [[], [], [], []]; for (const s of o) st.hands[s] = deck.splice(0, st.n);
    if (st.mis === 'echange') { const give = o.map((s) => { const h = st.hands[s]; let k = 0; h.forEach((c, i) => { if (ppVal(st, c) > ppVal(st, h[k])) k = i; }); return h.splice(k, 1)[0]; }); o.forEach((s, i) => st.hands[cNext(st, s)].push(give[i])); }
    for (const h of st.hands) h.sort((a, b) => ppVal(st, a) - ppVal(st, b));
    st.bids = {}; st.pw = {}; o.forEach((s) => (st.pw[s] = 0)); st.stage = 'bid'; st.turn = cNext(st, st.dealer); st.rv = false; st._bt = 1.6; st.trick = []; st.tt = 0; st.msg = ''; st.ntr = 0; st.intro = 2.4;
  },
  allowed(st, s) {
    const o = cOrder(st), out = [];
    for (let b = 0; b <= st.n + (st.mis === 'dernier' ? 1 : 0); b++) {
      if (st.mis === 'pasdezero' && b === 0) continue;
      if (Object.keys(st.bids).length === o.length - 1) { const sum = Object.values(st.bids).reduce((a, x) => a + x, 0); if (sum + b === st.n + (st.mis === 'dernier' ? 1 : 0)) continue; } // le total des paris ne doit jamais tomber juste
      out.push(b);
    }
    return out;
  },
  botBid(st, s) {
    const h = st.hands[s], n = cOrder(st).length, lv = st.players[s].bot;
    let e = 0; if (st.mis === 'aveugle') e = st.n / n; else for (const c of h) { const v = ppVal(st, c); e += c.j ? 1 : Math.pow(Math.max(0, v - 1) / 55, n - 1) * (v > 45 ? 1.1 : 1); }
    e += rnd(-0.6, 0.6) * (4 - lv) / 3; const A = this.allowed(st, s); let best = A[0]; for (const b of A) if (Math.abs(b - e) < Math.abs(best - e)) best = b; return best;
  },
  bid(st, s, b) {
    st.bids[s] = b; st.players[s].last = st.mis === 'secret' ? '🤫' : 'parie ' + b; fx('tap');
    if (Object.keys(st.bids).length === cOrder(st).length) { st.stage = 'play'; tkStart(st, cNext(st, st.dealer)); st._bt = 1; return; }
    st.turn = cNext(st, s); st.rv = false; st._bt = rnd(0.7, 1.1);
  },
  legal(st, s) { return st.hands[s].map((c, i) => i); },
  trickWinner(st) { let b = st.trick[0]; for (const t of st.trick) if (ppVal(st, t.c) > ppVal(st, b.c)) b = t; return b.s; },
  collect(st, w) { st.ntr++; st.pw[w] += st.mis === 'dernier' && st.hands.every((h) => !h || !h.length) ? 2 : 1; },
  botPlay(st, s, L) {
    const h = st.hands[s], need = st.bids[s] - st.pw[s], vals = L.map((i) => [i, ppVal(st, h[i])]).sort((a, b) => a[1] - b[1]);
    const best = st.trick.length ? Math.max(...st.trick.map((t) => ppVal(st, t.c))) : -2, win = vals.filter(([, v]) => v > best), lose = vals.filter(([, v]) => v <= best);
    if (need > 0) { if (win.length) return (st.trick.length === cOrder(st).length - 1 ? win[0] : win[win.length - 1])[0]; return vals[0][0]; }
    if (lose.length) return lose[lose.length - 1][0]; return vals[0][0];
  },
  endDeal(st) {
    const o = cOrder(st), m = st.mis === 'double' ? 2 : 1, parts = [];
    for (const s of o) { const d = Math.abs(st.bids[s] - st.pw[s]) * m, p = st.players[s]; p.pili += d; p.score = p.pili; p.last = st.bids[s] + ' → ' + st.pw[s] + (d ? ' · +' + d + '🌶️' : ' ✓'); parts.push(p.name + (d ? ' +' + d : ' ✓')); }
    if (st.players.some((p) => p.pili >= 10)) { const low = Math.min(...st.players.map((p) => p.pili)), ws = st.players.filter((p) => p.pili === low).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + low + ' Pili' + (low > 1 ? 's' : '') + ' !', 4, false); return; }
    win(st, [], 'Pilis : ' + parts.join(' · '), 3.5, false); st.deal = 'done';
  },
  update(st, dt, pr, held, taps) {
    st.deal = null; if (!st.hands || st.phase !== 'play') return;
    if (st.intro > 0) { st.intro -= dt; return; }
    if (st.stage === 'bid') {
      const cur = st.players[st.turn];
      if (cur.bot) { st._bt -= dt; if (st._bt <= 0) this.bid(st, st.turn, this.botBid(st, st.turn)); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const b = cBtnHit(this.bidBtns(st), t); if (b) { this.bid(st, st.turn, b.v); return; } }
      return;
    }
    tkUpdate(st, this, dt, taps);
  },
  bidBtns(st) { const A = this.allowed(st, st.turn), n = st.n + 1 + (st.mis === 'dernier' ? 1 : 0), w = Math.min(130, 1200 / n); return [...Array(n).keys()].map((b) => ({ x: 800 - (n * w) / 2 + b * w + 6, y: 470, w: w - 12, h: 100, label: String(b), v: b, on: A.includes(b), fs: 44 })); },
  drawC(c, x, y, w, h, cd, o) {
    o = o || {}; c.save(); c.globalAlpha = o.dim ? 0.45 : 1;
    const hot = cd.j ? ['#2b2b2b', '#ffcc33'] : cd.v > 45 ? ['#c0392b', '#fff'] : cd.v > 30 ? ['#e67e22', '#fff'] : cd.v > 15 ? ['#f1c40f', '#4a3000'] : ['#27ae60', '#fff'];
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 3, y + 6, w, h, 16); c.fill(); c.fillStyle = hot[0]; rr(c, x, y, w, h, 16); c.fill(); if (o.hi) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w * 0.36, 0, TAU); c.fill();
    c.fillStyle = hot[1]; c.font = `900 ${w * 0.42}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cd.j ? '🃏' : cd.v, x + w / 2, y + h / 2 + 3);
    c.font = `900 ${w * 0.16}px ${FONT}`; c.fillText(cd.j ? 'J' : cd.v, x + w * 0.17, y + h * 0.11); const pk = cd.j ? 3 : Math.ceil(cd.v / 14); c.font = `${w * 0.13}px ${FONT}`; c.fillText('🌶️'.repeat(pk), x + w / 2, y + h * 0.88);
    c.restore();
  },
  draw(c, st) {
    cTable(c, '#8a2a1a'); if (!st.hands) return;
    const M = PP_MIS.find((m) => m[0] === st.mis);
    cChips(c, st, { line: (s) => { const p = st.players[s]; const b = st.bids[s]; return '🌶️ ' + p.pili + (b !== undefined ? ' · ' + (st.mis === 'secret' && st.stage === 'play' && st.phase === 'play' ? 'pari ?' : 'pari ' + b) + ' · plis ' + st.pw[s] : ''); } });
    say(c, M[1] + ' — ' + M[2] + '   ·   ' + st.n + ' cartes', -360, 28, '#ffe08a', { single: true, noStroke: true });
    if (st.intro > 0) { c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, 360, 300, 880, 300, 40); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 56px ${FONT}`; c.fillText(M[1], 800, 400); c.font = `800 34px ${FONT}`; c.fillText(M[2], 800, 490); return; }
    if (st.stage === 'bid') {
      const vs = cViewSeat(st), blind = st.mis === 'aveugle';
      if (vs >= 0) {
        cHandRects(st.hands[vs].length, this.maxRow).forEach(([x, y, w, h], i) => (blind ? drawBackGen(c, x, y, w, h) : this.drawC(c, x, y, w, h, st.hands[vs][i])));
        if (vs === st.turn && st.phase === 'play') { say(c, 'Combien de plis vas-tu remporter ?', -100, 34, '#fff', { single: true }); this.bidBtns(st).forEach((b) => cBtn(c, b)); }
        if (st.mis !== 'secret') { const o = cOrder(st), nb = Object.keys(st.bids).length, sum = Object.values(st.bids).reduce((a, x) => a + x, 0), tot = st.n + (st.mis === 'dernier' ? 1 : 0); say(c, 'Total des paris : ' + sum + ' / ' + tot + ' plis' + (nb === o.length - 1 ? '   ·   interdit pour le dernier : ' + (tot - sum) : ''), 210, 26, '#ffe08a', { single: true, noStroke: true }); }
      } else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
      if (st.players[st.turn].bot) say(c, '🤖 ' + st.players[st.turn].name + ' parie…', -100, 30, '#fff', { single: true });
      return;
    }
    tkDraw(c, st, this);
  },
});

'use strict';
/* ===== Yams, Président, 6 qui prend, Perudo, Dominos, Uno Flip ===== */

/* ---------- YAMS ---------- */
const YM_CAT = [['1', 'As'], ['2', 'Deux'], ['3', 'Trois'], ['4', 'Quatre'], ['5', 'Cinq'], ['6', 'Six'], ['br', 'Brelan'], ['ca', 'Carré'], ['fu', 'Full'], ['ps', 'Petite suite'], ['gs', 'Grande suite'], ['ya', 'Yams'], ['ch', 'Chance']];
function ymScore(k, d) {
  const c = [0, 0, 0, 0, 0, 0, 0]; for (const v of d) c[v]++; const sum = d.reduce((a, b) => a + b, 0), mx = Math.max(...c);
  if (/^[1-6]$/.test(k)) return c[+k] * +k;
  if (k === 'br') return mx >= 3 ? sum : 0; if (k === 'ca') return mx >= 4 ? sum : 0; if (k === 'fu') return c.includes(3) && c.includes(2) || mx === 5 ? 25 : 0;
  const has = (a) => a.every((v) => c[v]); if (k === 'ps') return has([1, 2, 3, 4]) || has([2, 3, 4, 5]) || has([3, 4, 5, 6]) ? 30 : 0; if (k === 'gs') return has([1, 2, 3, 4, 5]) || has([2, 3, 4, 5, 6]) ? 40 : 0;
  if (k === 'ya') return mx === 5 ? 50 : 0; return sum;
}
function ymUp(sc) { return ['1', '2', '3', '4', '5', '6'].reduce((a, k) => a + (sc[k] || 0), 0); }
function ymTot(sc) { const up = ymUp(sc); return up + (up >= 63 ? 35 : 0) + YM_CAT.slice(6).reduce((a, [k]) => a + (sc[k] || 0), 0); }
defGame({
  id: 'yams', name: 'Yams', icon: '🎰', cat: 'plateau', min: 1, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#1e88e5', '#0b2e5a'],
  tag: '5 dés, 3 lancers, 13 cases',
  how: 'À ton tour, lance les 5 dés jusqu’à 3 fois : entre deux lancers, touche les dés que tu veux garder. Puis inscris ton résultat dans une case libre de ta colonne (la feuille montre en gris ce que chaque case rapporterait). As à Six : total des dés de cette valeur (bonus de 35 si tu atteins 63). Brelan / Carré : total des 5 dés. Full 25, Petite suite (4 qui se suivent) 30, Grande suite 40, Yams (5 identiques) 50, Chance : total. Après 13 tours, le plus gros total gagne.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.order = plOrder(st); st.players.forEach((p) => { p.sc = {}; p.score = 0; }); st.turn = st.order[0]; this.newTurn(st); },
  newTurn(st) { st.dice = [1, 2, 3, 4, 5].map(() => ({ v: ri(1, 6), hold: 0 })); st.left = 3; st.stage = 'roll0'; st._bt = rnd(0.6, 1); st.rt = 0; },
  roll(st) { for (const d of st.dice) if (!d.hold) d.v = ri(1, 6); st.left--; st.rt = 0.6; fx('roll'); st.stage = 'roll'; },
  vals(st) { return st.dice.map((d) => d.v); },
  write(st, k) {
    const p = st.players[st.turn]; p.sc[k] = ymScore(k, this.vals(st)); p.score = ymTot(p.sc); fx(p.sc[k] ? 'good' : 'tap');
    st.msg = pname(st, p.seat) + ' : ' + YM_CAT.find((c) => c[0] === k)[1] + ' +' + p.sc[k];
    if (st.players.every((q) => Object.keys(q.sc).length === 13)) { const best = Math.max(...st.players.map((q) => q.score)), ws = st.players.filter((q) => q.score === best).map((q) => q.seat); st.over = true; win(st, ws, st.players.length === 1 ? best + ' points !' : pname(st, ws[0]) + ' gagne avec ' + best + ' !', 4, false); return; }
    st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; this.newTurn(st);
  },
  botHold(st, p) {
    const d = this.vals(st), c = [0, 0, 0, 0, 0, 0, 0]; for (const v of d) c[v]++; const free = (k) => p.sc[k] === undefined;
    const seq = [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [3, 4, 5, 6], [2, 3, 4, 5], [1, 2, 3, 4]].find((s) => s.filter((v) => c[v]).length >= s.length - 1 && (free('gs') || free('ps')));
    let face = 6; for (let f = 6; f >= 1; f--) if (c[f] > c[face]) face = f;
    st.dice.forEach((x) => (x.hold = 0));
    if (seq && c[face] < 3) { const used = {}; st.dice.forEach((x) => { if (seq.includes(x.v) && !used[x.v]) { x.hold = 1; used[x.v] = 1; } }); return; }
    if (c[face] >= 2 || p.bot === 1) st.dice.forEach((x) => { if (x.v === face) x.hold = 1; });
    else st.dice.forEach((x) => { if (x.v >= 5) x.hold = 1; });
  },
  botPick(st, p) {
    const d = this.vals(st); let best = null, bv = -1e9;
    for (const [k] of YM_CAT) {
      if (p.sc[k] !== undefined) continue; const s = ymScore(k, d);
      let v = s; if (/^[1-6]$/.test(k)) v = s - +k * 3 + (s >= +k * 3 ? 6 : 0); else if (k === 'ch') v = s - 22; else if (k === 'ya' && !s) v = -12; else if (!s) v = -8 - (k === 'gs' ? 6 : k === 'fu' ? 3 : 0); else if (k === 'br' || k === 'ca') v = s - 15;
      v += rnd(-3, 3) * (4 - p.bot);
      if (v > bv) { bv = v; best = k; }
    }
    return best;
  },
  geo(st) { const H = st.H || 1000, n = st.players.length, top = 120, sheetY = 520, rowH = Math.min(64, (H - sheetY - 40) / 16); return { top, sheetY, rowH, colW: Math.min(200, 640 / n), x0: 340 }; },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    if (st.stage === 'roll') { st.rt -= dt; if (st.rt <= 0) st.stage = 'pick'; return; }
    const p = st.players[st.turn], G = this.geo(st);
    if (p.bot) {
      st._bt -= dt; if (st._bt > 0) return; st._bt = rnd(0.7, 1.1);
      if (st.stage === 'roll0') { this.roll(st); return; }
      const k = this.botPick(st, p), s = ymScore(k, this.vals(st));
      if (st.left > 0 && (s < (k === 'ya' ? 50 : k === 'gs' ? 40 : k === 'fu' ? 25 : 30) || /^[1-6]$/.test(k) && s < +k * 4)) { this.botHold(st, p); this.roll(st); return; }
      this.write(st, k); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (st.stage === 'pick') st.dice.forEach((d, i) => { if (Math.abs(t.x - (120 + i * 190)) < 85 && Math.abs(t.y - (G.top + 110)) < 85) { d.hold = d.hold ? 0 : 1; fx('tap'); } });
      if (st.left > 0 && t.x > 260 && t.x < 740 && t.y > G.top + 230 && t.y < G.top + 330) { this.roll(st); return; }
      if (st.stage === 'pick') { const col = st.order.indexOf(st.turn), cx = G.x0 + col * G.colW; YM_CAT.forEach(([k], r) => { const y = G.sheetY + (r + (r >= 6 ? 1 : 0)) * G.rowH; if (p.sc[k] === undefined && t.x > cx && t.x < cx + G.colW && t.y > y && t.y < y + G.rowH) this.write(st, k); }); if (st.stage !== 'pick') return; }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; bgGrad(c, '#15457f', '#061a33'); if (!st.order) return;
    const G = this.geo(st), p = st.players[st.turn], my = !p.bot && st.phase === 'play';
    c.fillStyle = '#fff'; c.font = `900 38px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((p.bot ? '🤖 ' : p.emo + ' ') + p.name + ' · lancers restants : ' + st.left, 500, 70);
    st.dice.forEach((d, i) => { const rolling = st.stage === 'roll' && !d.hold; drawDie5(c, 120 + i * 190, G.top + 110 + (d.hold ? 18 : 0), 150, rolling ? ri(1, 6) : d.v, { lock: d.hold, sel: d.hold, a: rolling ? rnd(-0.4, 0.4) : 0 }); });
    if (st.stage === 'roll0' || (st.left > 0 && st.stage === 'pick')) cBtn(c, { x: 260, y: G.top + 230, w: 480, h: 100, label: st.stage === 'roll0' ? '🎲 Lancer' : '🎲 Relancer (' + st.left + ')', on: my, fs: 38 });
    // feuille de score
    c.font = `800 ${G.rowH * 0.42}px ${FONT}`;
    st.order.forEach((s, i) => { const q = st.players[s], x = G.x0 + i * G.colW; c.fillStyle = s === st.turn ? SEATS[s].c : 'rgba(0,0,0,.3)'; rr(c, x + 4, G.sheetY - 70, G.colW - 8, 62, 16); c.fill(); emoji(c, q.bot ? '🤖' : q.emo, x + G.colW / 2, G.sheetY - 40, 40, 0); });
    const rows = YM_CAT.slice(0, 6).concat([['bonus', 'Bonus (63)']]).concat(YM_CAT.slice(6)).concat([['tot', 'TOTAL']]);
    rows.forEach(([k, lab], r) => {
      const y = G.sheetY + r * G.rowH; c.fillStyle = r % 2 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.12)'; c.fillRect(20, y, G.x0 - 20 + st.order.length * G.colW, G.rowH);
      c.fillStyle = k === 'tot' ? '#ffe08a' : '#fff'; c.textAlign = 'left'; c.fillText(lab, 36, y + G.rowH / 2);
      st.order.forEach((s, i) => {
        const q = st.players[s], x = G.x0 + i * G.colW + G.colW / 2; c.textAlign = 'center'; let txt = '', col = '#fff';
        if (k === 'bonus') { const u = ymUp(q.sc); txt = u >= 63 ? '35' : u + '/63'; col = u >= 63 ? '#7CFFB2' : 'rgba(255,255,255,.5)'; }
        else if (k === 'tot') txt = ymTot(q.sc);
        else if (q.sc[k] !== undefined) txt = q.sc[k];
        else if (s === st.turn && st.stage === 'pick') { txt = ymScore(k, this.vals(st)); col = my ? 'rgba(124,255,178,.75)' : 'rgba(255,255,255,.35)'; }
        c.fillStyle = col; c.fillText(txt, x, y + G.rowH / 2);
      });
    });
    if (my && st.stage === 'pick') { c.fillStyle = '#cfe'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.fillText('Touche des dés pour les garder, puis une case pour noter', 500, G.sheetY - 100); }
  },
});

/* ---------- PRÉSIDENT ---------- */
const PR_LAB = { 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'V', 12: 'D', 13: 'R', 14: 'A', 15: '2' }, PR_TIT = ['👑 Président', '🎩 Vice-président', '😐 Vice-trou', '🕳️ Trou'];
defGame({
  id: 'president', name: 'Président', icon: '🎩', cat: 'cartes', min: 3, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#c9a227', '#3a2a05'],
  tag: 'Deviens Président, évite d’être Trou',
  how: 'Débarrasse-toi de tes cartes le plus vite possible. Le premier joueur pose une carte, une paire, un brelan ou un carré ; les suivants doivent poser le même nombre de cartes, de valeur plus forte, ou passer. Ordre : 3 (le plus faible) … Roi, As, 2 (le plus fort). Un 2 ferme le pli. Quand tout le monde passe, le dernier à avoir joué recommence. Le premier qui n’a plus de cartes est Président (+2 points), le second Vice-président (+1). À la manche suivante, le Trou donne ses 2 meilleures cartes au Président, qui lui rend ses 2 plus mauvaises. Le premier à 10 points gagne.',
  init(st) { st.rank = null; },
  round(st) {
    const o = cOrder(st), deck = []; for (let s = 0; s < 4; s++) for (let r = 3; r <= 15; r++) deck.push({ s, r }); shuffle(deck);
    st.hands = [[], [], [], []]; deck.forEach((cd, i) => st.hands[o[i % o.length]].push(cd)); this.sortAll(st);
    st.done = []; st.msg = '';
    if (st.rank) { const P = st.rank[0], T = st.rank[st.rank.length - 1], hp = st.hands[P], ht = st.hands[T]; const best = ht.splice(ht.length - 2, 2), worst = hp.splice(0, 2); hp.push(...best); ht.push(...worst); this.sortAll(st); st.msg = 'Échange : ' + st.players[T].name + ' donne ses 2 meilleures cartes à ' + st.players[P].name; }
    st.turn = st.rank ? st.rank[st.rank.length - 1] : o.find((s) => st.hands[s].some((c) => c.r === 3 && c.s === 1)) ?? o[0];
    st.pile = null; st.lastBy = -1; st.passes = new Set(); st.sel = []; st.rv = false; st._bt = 1.4; st.played = null;
  },
  sortAll(st) { for (const h of st.hands) h.sort((a, b) => a.r - b.r || a.s - b.s); },
  groups(h) { const g = {}; h.forEach((c, i) => (g[c.r] = g[c.r] || []).push(i)); return g; },
  legal(st, s, idx) { // idx : indices choisis
    if (!idx.length) return false; const h = st.hands[s], r = h[idx[0]].r; if (!idx.every((i) => h[i].r === r)) return false;
    if (!st.pile) return idx.length <= 4; return idx.length === st.pile.n && r > st.pile.r;
  },
  play(st, s, idx) {
    const h = st.hands[s], cards = idx.map((i) => h[i]); idx.sort((a, b) => b - a).forEach((i) => h.splice(i, 1));
    st.pile = { r: cards[0].r, n: cards.length, cards, by: s }; st.lastBy = s; st.passes = new Set(); st.sel = []; fx('flip');
    st.players[s].last = cards.length === 1 ? '' : ['', '', 'Paire', 'Brelan', 'Carré'][cards.length];
    if (!h.length) { st.done.push(s); st.msg = pname(st, s) + ' : ' + PR_TIT[Math.min(st.done.length - 1, 1)].slice(2) + ' !'; fx('good'); if (this.checkEnd(st)) return; }
    if (cards[0].r === 15) { st.tt = 1; st.lead = h.length ? s : this.nxt(st, s); return; } // un 2 ferme le pli
    st.turn = this.nxt(st, s); st.rv = false; st._bt = rnd(0.8, 1.2);
  },
  nxt(st, s) { const o = cOrder(st); for (let i = 1; i <= o.length; i++) { const q = o[(o.indexOf(s) + i) % o.length]; if (st.hands[q].length) return q; } return s; },
  pass(st, s) {
    st.passes.add(s); st.players[s].last = 'passe'; fx('tap');
    const act = cOrder(st).filter((q) => st.hands[q].length && q !== st.lastBy);
    if (act.every((q) => st.passes.has(q))) { st.tt = 0.9; st.lead = st.hands[st.lastBy].length ? st.lastBy : this.nxt(st, st.lastBy); return; }
    st.turn = this.nxt(st, s); st.rv = false; st._bt = rnd(0.7, 1.1);
  },
  checkEnd(st) {
    const o = cOrder(st), left = o.filter((s) => st.hands[s].length);
    if (left.length > 1) return false;
    st.rank = st.done.concat(left); const pts = st.rank.length === 3 ? [2, 0, -1] : [2, 1, 0, -1];
    st.rank.forEach((s, i) => { st.players[s].score = Math.max(0, (st.players[s].score || 0) + pts[i]); st.players[s].title = PR_TIT[st.rank.length === 3 && i === 2 ? 3 : i]; });
    const best = Math.max(...st.players.map((p) => p.score));
    if (best >= 10) { const ws = st.players.filter((p) => p.score === best).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne la partie !', 4, false); return true; }
    win(st, [st.rank[0]], pname(st, st.rank[0]) + ' est Président !', 3.2, false); return true;
  },
  bot(st, s) {
    const h = st.hands[s], g = this.groups(h), lv = st.players[s].bot, opts = [];
    for (const r in g) { const idx = g[r]; if (!st.pile) opts.push(idx); else if (idx.length >= st.pile.n && +r > st.pile.r) opts.push(idx.slice(0, st.pile.n)); }
    if (!opts.length) return null;
    opts.sort((a, b) => h[a[0]].r - h[b[0]].r || b.length - a.length);
    const few = h.length <= 4, o = opts.filter((x) => h[x[0]].r < 15 || few || lv === 1); if (!o.length) return Math.random() < 0.5 ? opts[0] : null;
    if (st.pile && lv >= 2 && st.pile.r >= 13 && !few && Math.random() < 0.5) return null;
    return o[0];
  },
  btns(st) { return [{ x: 1120, y: 560, w: 200, h: 84, act: 'play', label: 'Jouer', col: '#7CFFB2', on: this.legal(st, st.turn, st.sel) }, { x: 1340, y: 560, w: 200, h: 84, act: 'pass', label: 'Passer', col: '#cfd6e0', on: !!st.pile }]; },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    if (st.tt > 0) { st.tt -= dt; if (st.tt <= 0) { st.pile = null; st.passes = new Set(); st.turn = st.lead; st.rv = false; st._bt = 1; for (const p of st.players) p.last = ''; } return; }
    const cur = st.players[st.turn];
    if (!st.hands[st.turn].length) { st.turn = this.nxt(st, st.turn); return; }
    if (cur.bot) { st._bt -= dt; if (st._bt > 0) return; const m = this.bot(st, st.turn); if (m) this.play(st, st.turn, m); else this.pass(st, st.turn); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
      const b = cBtnHit(this.btns(st), t); if (b) { if (b.act === 'play') this.play(st, st.turn, st.sel.slice()); else this.pass(st, st.turn); return; }
      const R = cHandRects(st.hands[st.turn].length, 13), i = hitRect(R, t); if (i < 0) continue;
      const h = st.hands[st.turn]; if (st.sel.includes(i)) st.sel = st.sel.filter((x) => x !== i); else { st.sel = st.sel.filter((x) => h[x].r === h[i].r); st.sel.push(i); if (st.pile && st.sel.length < st.pile.n) { const g = this.groups(h)[h[i].r]; st.sel = g.slice(0, st.pile.n); } } fx('tap'); return;
    }
  },
  draw(c, st) {
    cTable(c, '#6b5310'); if (!st.hands) return;
    cChips(c, st, { line: (s) => { const p = st.players[s]; return '🂠 ' + st.hands[s].length + ' · ' + (p.score || 0) + ' pts' + (p.last ? ' · ' + p.last : '') + (p.title && !st.hands[s].length ? '' : ''); } });
    if (st.msg) say(c, st.msg, -360, 26, '#ffe08a', { single: true, noStroke: true });
    if (st.pile) st.pile.cards.forEach((cd, i) => drawCardGen(c, 800 - st.pile.n * 70 + i * 140 - 0, 230, 128, 178, PR_LAB[cd.r], SUITS[cd.s], isRed(cd.s), { hi: 1 }));
    else { c.fillStyle = 'rgba(255,255,255,.6)'; c.font = `800 30px ${FONT}`; c.textAlign = 'center'; c.fillText('Pli libre', 800, 320); }
    st.done.forEach((s, i) => { c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'left'; c.fillText(PR_TIT[i] + ' : ' + st.players[s].name, 40, 160 + i * 34); });
    const vs = cViewSeat(st);
    if (vs >= 0 && st.hands[vs]) {
      const h = st.hands[vs], R = cHandRects(h.length, 13); R.forEach(([x, y, w, hh], i) => drawCardGen(c, x, st.sel.includes(i) && vs === st.turn ? y - 30 : y, w, hh, PR_LAB[h[i].r], SUITS[h[i].s], isRed(h[i].s), { sel: st.sel.includes(i) && vs === st.turn }));
      if (vs === st.turn && st.phase === 'play' && !st.tt) this.btns(st).forEach((b) => cBtn(c, b));
    } else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
    if (st.players[st.turn].bot && st.phase === 'play') say(c, '🤖 ' + st.players[st.turn].name + ' joue…', 40, 28, '#fff', { single: true });
  },
});

/* ---------- 6 QUI PREND ---------- */
const sqBull = (n) => (n === 55 ? 7 : n % 11 === 0 ? 5 : n % 10 === 0 ? 3 : n % 5 === 0 ? 2 : 1);
function sqCard(c, x, y, w, h, n, o) {
  o = o || {}; const b = sqBull(n), col = ['#fff', '#fff', '#a8e0ff', '#ffe08a', '#ffb3b3', '#ffb3b3', '#ffb3b3', '#d9a3ff'][b];
  c.save(); c.globalAlpha = o.dim ? 0.4 : 1; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 3, y + 5, w, h, 12); c.fill(); c.fillStyle = col; rr(c, x, y, w, h, 12); c.fill();
  if (o.sel) { c.strokeStyle = '#ff6b6b'; c.lineWidth = 7; c.stroke(); }
  c.fillStyle = '#5a2a8a'; c.font = `900 ${w * 0.4}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x + w / 2, y + h / 2 + 4);
  c.font = `${w * 0.15}px ${FONT}`; c.fillText('🐮'.repeat(b), x + w / 2, y + h * 0.15); c.restore();
}
defGame({
  id: 'sixqp', name: '6 qui prend', icon: '🐮', cat: 'cartes', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#9b59b6', '#2c0f3d'],
  tag: 'Évite les têtes de bœuf',
  how: 'Tout le monde choisit une carte en secret, puis on les révèle. De la plus petite à la plus grande, chaque carte va au bout de la rangée qui se termine par le nombre le plus proche en dessous. Celui qui pose la 6ᵉ carte d’une rangée ramasse les 5 premières (et leurs têtes de bœuf 🐮) ! Si ta carte est plus petite que toutes les fins de rangées, tu choisis une rangée à ramasser. Quand quelqu’un atteint 66 têtes de bœuf, celui qui en a le moins gagne.',
  init(st) { st.players.forEach((p) => { p.bulls = 0; p.score = 0; }); },
  round(st) {
    const deck = shuffle([...Array(104)].map((_, i) => i + 1)), o = cOrder(st);
    st.hands = [[], [], [], []]; for (const s of o) st.hands[s] = deck.splice(0, 10).sort((a, b) => a - b);
    st.rows = [0, 1, 2, 3].map(() => [deck.pop()]); st.rows.sort((a, b) => a[0] - b[0]);
    st.pick = {}; st.stage = 'pick'; st.turn = o.find((s) => !st.players[s].bot) ?? o[0]; st.rv = false; st.rev = null; st.msg = ''; st._bt = 0.8; st.chooseRow = null;
  },
  bots(st) { for (const s of cOrder(st)) { const p = st.players[s]; if (!p.bot || st.pick[s] !== undefined) continue; const h = st.hands[s]; let best = h[0], bv = 1e9; for (const n of h) { const ends = st.rows.map((r) => r[r.length - 1]), below = ends.filter((e) => e < n); let v; if (!below.length) v = 4 + Math.min(...st.rows.map((r) => r.reduce((a, x) => a + sqBull(x), 0))); else { const ri0 = ends.indexOf(Math.max(...below)), len = st.rows[ri0].length; v = len >= 5 ? st.rows[ri0].reduce((a, x) => a + sqBull(x), 0) * 2 : (n - ends[ri0]) * 0.05 + len * 0.3; } v += rnd(0, [0, 3, 1, 0.2][p.bot]); if (v < bv) { bv = v; best = n; } } st.pick[s] = best; } },
  nextHuman(st) { const hs = cOrder(st).filter((s) => !st.players[s].bot && st.pick[s] === undefined); if (hs.length) { st.turn = hs[0]; st.rv = false; return; } this.reveal(st); },
  reveal(st) { st.rev = cOrder(st).map((s) => ({ s, n: st.pick[s] })).sort((a, b) => a.n - b.n); for (const { s, n } of st.rev) st.hands[s] = st.hands[s].filter((x) => x !== n); st.stage = 'place'; st.k = 0; st._bt = 1.2; fx('flip'); },
  take(st, s, ri0, n) { const got = st.rows[ri0].reduce((a, x) => a + sqBull(x), 0); st.players[s].bulls += got; st.players[s].score = st.players[s].bulls; st.rows[ri0] = [n]; st.msg = pname(st, s) + ' ramasse ' + got + ' 🐮'; fx('bad'); },
  placeOne(st) {
    const { s, n } = st.rev[st.k], ends = st.rows.map((r) => r[r.length - 1]), below = ends.map((e, i) => [e, i]).filter(([e]) => e < n);
    if (!below.length) {
      if (st.players[s].bot) { const sums = st.rows.map((r) => r.reduce((a, x) => a + sqBull(x), 0)); this.take(st, s, sums.indexOf(Math.min(...sums)), n); }
      else { st.chooseRow = { s, n }; st.turn = s; st.rv = true; return false; }
    } else { const ri0 = below.sort((a, b) => b[0] - a[0])[0][1]; if (st.rows[ri0].length >= 5) this.take(st, s, ri0, n); else { st.rows[ri0].push(n); fx('pop'); } }
    st.k++; st._bt = 0.9; return true;
  },
  rowRect(i) { return [120, 150 + i * 150, 1360, 140]; },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    if (st.stage === 'pick') {
      this.bots(st); const cur = st.players[st.turn];
      if (cur.bot || st.pick[st.turn] !== undefined) { this.nextHuman(st); return; }
      for (const t of taps) { if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; } const R = cHandRects(st.hands[st.turn].length, 10), i = hitRect(R, t); if (i >= 0) { st.pick[st.turn] = st.hands[st.turn][i]; fx('tap'); this.nextHuman(st); return; } }
      return;
    }
    if (st.chooseRow) {
      for (const t of taps) { if (t.seat >= 0 && t.seat !== st.chooseRow.s) continue; for (let i = 0; i < 4; i++) { const [x, y, w, h] = this.rowRect(i); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { this.take(st, st.chooseRow.s, i, st.chooseRow.n); st.chooseRow = null; st.k++; st._bt = 0.8; return; } } }
      return;
    }
    st._bt -= dt; if (st._bt > 0) return;
    if (st.k < st.rev.length) { this.placeOne(st); return; }
    // fin du tour
    if (st.players.some((p) => p.bulls >= 66) || st.hands.every((h) => !h || !h.length)) {
      if (st.players.some((p) => p.bulls >= 66)) { const low = Math.min(...st.players.map((p) => p.bulls)), ws = st.players.filter((p) => p.bulls === low).map((p) => p.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + low + ' 🐮', 4, false); return; }
      win(st, [], 'Fin de la manche : on redistribue', 2.6, false); return;
    }
    st.pick = {}; st.rev = null; st.stage = 'pick'; st.turn = cOrder(st).find((s) => !st.players[s].bot) ?? 0; st.rv = false;
  },
  draw(c, st) {
    cTable(c, '#4a2468'); if (!st.hands) return;
    cChips(c, st, { line: (s) => '🐮 ' + st.players[s].bulls + (st.stage === 'pick' ? (st.pick[s] !== undefined ? ' · ✓ choisi' : ' · choisit…') : st.rev ? ' · ' + (st.rev.find((r) => r.s === s) || {}).n : '') });
    st.rows.forEach((r, i) => { const [x, y, w, h] = this.rowRect(i); c.fillStyle = st.chooseRow ? 'rgba(255,107,107,.25)' : 'rgba(0,0,0,.2)'; rr(c, x - 10, y - 6, w, h, 18); c.fill(); r.forEach((n, j) => sqCard(c, x + j * 150, y, 120, 128, n)); c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([10, 8]); c.lineWidth = 3; rr(c, x + 5 * 150, y, 120, 128, 12); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'right'; c.fillText(r.reduce((a, x) => a + sqBull(x), 0) + ' 🐮', x + w - 20, y + h / 2); });
    if (st.rev) st.rev.forEach((r, i) => { if (i < st.k) return; const x = 1500, y = 150 + (i - st.k) * 100; sqCard(c, x - 40, y, 90, 92, r.n); emoji(c, st.players[r.s].bot ? '🤖' : st.players[r.s].emo, x - 70, y + 46, 34, 0); });
    if (st.msg) say(c, st.msg, 300, 28, '#ffe08a', { single: true, box: 'rgba(0,0,0,.5)' });
    if (st.chooseRow) { say(c, st.players[st.chooseRow.s].name + ' : ta carte ' + st.chooseRow.n + ' est trop petite, touche une rangée à ramasser', -380, 28, '#fff', { single: true, box: 'rgba(0,0,0,.6)' }); return; }
    if (st.stage === 'pick') { const vs = cViewSeat(st); if (vs >= 0 && st.hands[vs] && st.pick[vs] === undefined && vs === st.turn) { cHandRects(st.hands[vs].length, 10).forEach(([x, y, w, h], i) => sqCard(c, x, y + 30, w, h - 30, st.hands[vs][i])); say(c, 'Choisis ta carte en secret', 280, 30, '#fff', { single: true }); } else if (!st.players[st.turn].bot && st.phase === 'play') cPassScreen(c, st); }
  },
});

/* ---------- PERUDO ---------- */
defGame({
  id: 'perudo', name: 'Perudo', icon: '🏴‍☠️', cat: 'plateau', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#d35400', '#3d1400'],
  tag: 'Le bluff aux dés cachés',
  how: 'Chacun a 5 dés cachés sous son gobelet. À ton tour, annonce combien de dés d’une valeur il y a sur TOUTE la table (ex. « cinq 3 »), en tenant compte que les 1 (Pacos) sont des jokers. Le suivant doit surenchérir (plus de dés, ou une valeur plus haute) ou crier « Dudo ! » s’il pense que c’est faux. On soulève les gobelets : celui qui s’est trompé perd un dé. Annoncer des Pacos : il suffit de la moitié de la quantité. Le dernier à avoir des dés gagne.',
  init(st) { st.players.forEach((p) => { p.nd = 5; p.score = 5; }); st.start = cOrder(st)[0]; },
  round(st) {
    for (const p of st.players) p.d = p.nd > 0 ? [...Array(p.nd)].map(() => ri(1, 6)).sort() : [];
    st.bid = null; st.turn = st.players[st.start].nd > 0 ? st.start : this.nxt(st, st.start); st.sel = { q: 1, f: 2 }; st.rv = false; st._bt = 1.2; st.res = null; st.hist = [];
  },
  nxt(st, s) { const o = cOrder(st); for (let i = 1; i <= o.length; i++) { const q = o[(o.indexOf(s) + i) % o.length]; if (st.players[q].nd > 0) return q; } return s; },
  total(st) { return st.players.reduce((a, p) => a + p.nd, 0); },
  ok(st, q, f) {
    const b = st.bid; if (q < 1 || q > this.total(st)) return false; if (!b) return f !== 1 || true;
    if (f === 1 && b.f !== 1) return q >= Math.ceil(b.q / 2); if (f !== 1 && b.f === 1) return q >= b.q * 2 + 1;
    return q > b.q || (q === b.q && f > b.f);
  },
  minBid(st, f) { for (let q = 1; q <= this.total(st); q++) if (this.ok(st, q, f)) return q; return 99; },
  bidAct(st, s, q, f) { st.bid = { q, f, by: s }; st.hist.push(st.players[s].name + ' : ' + q + ' × ' + (f === 1 ? 'Paco' : f)); fx('tap'); st.turn = this.nxt(st, s); st.rv = false; st._bt = rnd(1, 1.5); st.sel = { q: this.minBid(st, st.sel.f > 1 ? st.sel.f : 2), f: st.sel.f }; },
  dudo(st, s) {
    const b = st.bid, cnt = st.players.reduce((a, p) => a + p.d.filter((v) => v === b.f || (b.f !== 1 && v === 1)).length, 0), loser = cnt >= b.q ? s : b.by;
    st.res = { s, cnt, loser, t: 4 }; st.players[loser].nd--; st.players[loser].score = st.players[loser].nd; st.start = st.players[loser].nd > 0 ? loser : this.nxt(st, loser); fx('boom');
    st.hist.push(st.players[s].name + ' : DUDO ! Il y en a ' + cnt + ' → ' + st.players[loser].name + ' perd un dé');
  },
  bot(st, s) {
    const p = st.players[s], b = st.bid, unk = this.total(st) - p.nd, mine = (f) => p.d.filter((v) => v === f || (f !== 1 && v === 1)).length, exp = (f) => mine(f) + unk * (f === 1 ? 1 / 6 : 1 / 3);
    if (b) { const e = exp(b.f), m = [0, 1.6, 1.1, 0.7][p.bot]; if (b.q > e + m + rnd(-0.3, 0.3)) return { dudo: 1 }; }
    let best = null, bv = -99; for (let f = 1; f <= 6; f++) { const q = this.minBid(st, f); if (q > this.total(st)) continue; const v = exp(f) - q + (f === 1 ? -0.3 : 0) + rnd(-0.4, 0.4); if (v > bv) { bv = v; best = { q, f }; } }
    if (!best || (b && bv < -1.8)) return b ? { dudo: 1 } : { q: 1, f: 2 };
    return best;
  },
  btns(st) {
    const sel = st.sel, bs = [{ x: 330, y: 600, w: 90, h: 90, label: '−', act: 'dec', col: '#cfd6e0', fs: 50 }, { x: 430, y: 600, w: 140, h: 90, label: String(sel.q), act: 'none', col: '#fffdf7', fs: 46 }, { x: 580, y: 600, w: 90, h: 90, label: '+', act: 'inc', col: '#cfd6e0', fs: 50 }];
    for (let f = 1; f <= 6; f++) bs.push({ x: 700 + (f - 1) * 100, y: 600, w: 90, h: 90, label: f === 1 ? 'P' : String(f), act: 'f' + f, col: sel.f === f ? '#ffd84a' : '#fffdf7', fs: 40 });
    bs.push({ x: 430, y: 710, w: 420, h: 90, label: 'Annoncer ' + sel.q + ' × ' + (sel.f === 1 ? 'Paco' : sel.f), act: 'bid', col: '#7CFFB2', on: this.ok(st, sel.q, sel.f), fs: 32 });
    if (st.bid) bs.push({ x: 880, y: 710, w: 300, h: 90, label: 'Dudo !', act: 'dudo', col: '#ff6b6b', tc: '#fff', fs: 36 });
    return bs;
  },
  update(st, dt, pr, held, taps) {
    if (!st.order && !st.players[0].d) return; if (st.phase !== 'play') return;
    if (st.res) { st.res.t -= dt; if (st.res.t <= 0) { const al = st.players.filter((p) => p.nd > 0); if (al.length <= 1) { st.over = true; win(st, al.map((p) => p.seat), pname(st, al[0].seat) + ' gagne le Perudo !', 4, false); return; } win(st, [], 'Nouvelle manche', 1.2, false); } return; }
    const cur = st.players[st.turn];
    if (cur.bot) { st._bt -= dt; if (st._bt > 0) return; const a = this.bot(st, st.turn); if (a.dudo) this.dudo(st, st.turn); else this.bidAct(st, st.turn, a.q, a.f); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
      const b = cBtnHit(this.btns(st), t); if (!b) continue; fx('tap');
      if (b.act === 'inc') st.sel.q = Math.min(this.total(st), st.sel.q + 1); else if (b.act === 'dec') st.sel.q = Math.max(1, st.sel.q - 1);
      else if (b.act[0] === 'f') { st.sel.f = +b.act[1]; st.sel.q = Math.max(st.sel.q, this.minBid(st, st.sel.f)); if (!this.ok(st, st.sel.q, st.sel.f)) st.sel.q = this.minBid(st, st.sel.f); }
      else if (b.act === 'bid') this.bidAct(st, st.turn, st.sel.q, st.sel.f); else if (b.act === 'dudo') this.dudo(st, st.turn);
      return;
    }
  },
  draw(c, st) {
    cTable(c, '#7a3a10'); if (!st.players[0].d) return;
    cChips(c, st, { line: (s) => '🎲 ' + st.players[s].nd + ' dé' + (st.players[s].nd > 1 ? 's' : '') + (st.bid && st.bid.by === s ? ' · ' + st.bid.q + '×' + (st.bid.f === 1 ? 'P' : st.bid.f) : '') });
    c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 380, 130, 840, 200, 26); c.fill(); c.fillStyle = '#fff'; c.font = `800 25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    st.hist.slice(-4).forEach((h, i) => c.fillText(h, 800, 165 + i * 40)); if (!st.hist.length) c.fillText('Nouvelle manche : ' + st.players[st.turn].name + ' annonce en premier', 800, 230);
    c.fillStyle = '#ffe08a'; c.font = `900 40px ${FONT}`; c.fillText(st.bid ? 'Enchère : ' + st.bid.q + ' × ' + (st.bid.f === 1 ? 'Paco' : st.bid.f) : 'Total en jeu : ' + this.total(st) + ' dés', 800, 380);
    if (st.res) { // tout le monde montre ses dés
      const o = cOrder(st); o.forEach((s, i) => { const p = st.players[s], y = 450 + i * 120; emoji(c, p.bot ? '🤖' : p.emo, 420, y, 44, 0); p.d.forEach((v, j) => drawDie5(c, 520 + j * 105, y, 90, v, { sel: v === st.bid.f || (st.bid.f !== 1 && v === 1) })); });
      return;
    }
    const vs = cViewSeat(st);
    if (vs >= 0 && st.players[vs].d.length) { const p = st.players[vs]; c.fillStyle = '#fff'; c.font = `800 26px ${FONT}`; c.fillText('Tes dés (cachés aux autres)', 800, 455); p.d.forEach((v, j) => drawDie5(c, 800 - (p.d.length - 1) * 60 + j * 120, 520, 100, v)); if (vs === st.turn && st.phase === 'play') this.btns(st).forEach((b) => cBtn(c, b)); }
    else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
    if (st.players[st.turn].bot && st.phase === 'play') say(c, '🤖 ' + st.players[st.turn].name + ' réfléchit…', 300, 28, '#fff', { single: true });
  },
});

/* ---------- DOMINOS ---------- */
function dmTile(c, x, y, s, a, b, o) { // tuile horizontale 2s × s
  o = o || {}; c.save(); c.globalAlpha = o.dim ? 0.45 : 1; c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 3, y + 5, 2 * s, s, s * 0.18); c.fill();
  c.fillStyle = o.back ? '#2b2b3a' : '#fbf7ea'; rr(c, x, y, 2 * s, s, s * 0.18); c.fill(); if (o.sel) { c.strokeStyle = '#ffcf3d'; c.lineWidth = 6; c.stroke(); }
  if (!o.back) {
    c.strokeStyle = '#999'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s, y + s * 0.15); c.lineTo(x + s, y + s * 0.85); c.stroke();
    const P = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    c.fillStyle = '#222'; [[a, x + s / 2], [b, x + 1.5 * s]].forEach(([v, cx]) => P[v].forEach(([i, j]) => { c.beginPath(); c.arc(cx + i * s * 0.25, y + s / 2 + j * s * 0.25, s * 0.08, 0, TAU); c.fill(); }));
  }
  c.restore();
}
defGame({
  id: 'dominos', name: 'Dominos', icon: '🁫', cat: 'plateau', min: 2, max: 4, target: 1e9, input: 'tap', fixedView: true, music: 'calm', ...CARDS_LAND,
  grad: ['#3e2723', '#0d0806'],
  tag: 'Le double-six classique',
  how: 'Chacun reçoit des dominos (7 à deux, 5 à trois ou quatre). À ton tour, pose un domino dont un côté correspond à l’un des deux bouts de la chaîne. Touche ton domino ; s’il peut aller des deux côtés, touche ensuite le bout voulu. Pas de domino possible ? Pioche (ou passe si la pioche est vide). Le premier qui pose tous ses dominos marque les points restant dans la main des autres. Si plus personne ne peut jouer, celui qui a le moins de points gagne la manche. Le premier à 100 gagne.',
  init(st) { st.players.forEach((p) => (p.score = 0)); st.lead = cOrder(st)[0]; },
  round(st) {
    const all = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) all.push({ a, b }); shuffle(all);
    const o = cOrder(st), n = o.length === 2 ? 7 : 5; st.hands = [[], [], [], []]; for (const s of o) st.hands[s] = all.splice(0, n);
    st.pioche = all; st.chain = []; st.turn = st.lead; st.rv = false; st._bt = 1; st.sel = -1; st.passes = 0; st.msg = '';
  },
  ends(st) { return st.chain.length ? [st.chain[0].a, st.chain[st.chain.length - 1].b] : null; },
  fits(st, t) { const e = this.ends(st); if (!e) return ['L']; const o = []; if (t.a === e[0] || t.b === e[0]) o.push('L'); if (t.a === e[1] || t.b === e[1]) o.push('R'); return o; },
  put(st, s, i, side) {
    const t = st.hands[s].splice(i, 1)[0], e = this.ends(st);
    if (!e) st.chain.push({ a: t.a, b: t.b }); else if (side === 'L') st.chain.unshift(t.b === e[0] ? { a: t.a, b: t.b } : { a: t.b, b: t.a }); else st.chain.push(t.a === e[1] ? { a: t.a, b: t.b } : { a: t.b, b: t.a });
    st.passes = 0; st.sel = -1; fx('pop');
    if (!st.hands[s].length) { this.endRound(st, s); return; }
    this.next(st);
  },
  pips(h) { return h.reduce((a, t) => a + t.a + t.b, 0); },
  next(st) { st.turn = cNext(st, st.turn); st.rv = false; st._bt = rnd(0.8, 1.2); },
  endRound(st, w) {
    const o = cOrder(st); if (w < 0) { let best = 1e9; for (const s of o) { const v = this.pips(st.hands[s]); if (v < best) { best = v; w = s; } } }
    const gain = o.filter((s) => s !== w).reduce((a, s) => a + this.pips(st.hands[s]), 0); st.players[w].score += gain; st.lead = w;
    if (st.players[w].score >= 100) { st.over = true; win(st, [w], pname(st, w) + ' atteint ' + st.players[w].score + ' points !', 4, false); return; }
    win(st, [w], pname(st, w) + ' gagne la manche : +' + gain, 3, false);
  },
  noMove(st, s) {
    if (st.pioche.length) { st.hands[s].push(st.pioche.pop()); st.msg = st.players[s].name + ' pioche'; fx('tap'); return; }
    st.passes++; st.msg = st.players[s].name + ' passe'; if (st.passes >= cOrder(st).length) { this.endRound(st, -1); return; } this.next(st);
  },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    const s = st.turn, cur = st.players[s], h = st.hands[s], can = h.map((t, i) => i).filter((i) => this.fits(st, h[i]).length);
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return; st._bt = 0.6;
      if (!can.length) { this.noMove(st, s); return; }
      const i = can.sort((x, y) => (h[y].a + h[y].b + (h[y].a === h[y].b ? 4 : 0) + rnd(0, [0, 8, 3, 0][cur.bot])) - (h[x].a + h[x].b + (h[x].a === h[x].b ? 4 : 0) + rnd(0, [0, 8, 3, 0][cur.bot])))[0];
      this.put(st, s, i, this.fits(st, h[i])[0]); return;
    }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue; if (cNeedReveal(st) && !st.rv) { st.rv = true; return; }
      if (st.sel >= 0) { const L = this.chainPos(st); for (const [side, x, y] of [['L', L.lx, L.ly], ['R', L.rx, L.ry]]) if (dist(t.x, t.y, x, y) < 70) { this.put(st, s, st.sel, side); return; } }
      if (!can.length && t.x > 1300 && t.y > 580 && t.y < 680) { this.noMove(st, s); return; }
      const R = this.handRects(h.length), i = hitRect(R, t); if (i < 0) continue;
      const f = this.fits(st, h[i]); if (!f.length) { fx('bad'); continue; }
      const e = this.ends(st); if (f.length === 1 || (e && e[0] === e[1])) this.put(st, s, i, f[0]); else { st.sel = i; fx('tap'); } return;
    }
  },
  handRects(n) { const s = 62, gap = Math.min(2 * s + 16, 1500 / n), tot = (n - 1) * gap + 2 * s; return [...Array(n)].map((_, i) => [800 - tot / 2 + i * gap, 820, 2 * s, s]); },
  chainPos(st) { // disposition en serpentin
    const n = st.chain.length, W = 1360; let s = 56; while (s > 18 && Math.ceil(n * (2 * s + 6) / W) * (s + 30) > 520) s -= 2;
    const per = Math.max(1, Math.floor(W / (2 * s + 6))), rows = Math.ceil(n / per), y0 = 400 - (rows * (s + 30)) / 2, pos = [];
    for (let i = 0; i < n; i++) { const r = Math.floor(i / per), k = i % per, inRow = Math.min(per, n - r * per), rowW = inRow * (2 * s + 6), x0 = 800 - rowW / 2, rev = r % 2 === 1; pos.push([rev ? x0 + (inRow - 1 - k) * (2 * s + 6) : x0 + k * (2 * s + 6), y0 + r * (s + 30), rev]); }
    const f = pos[0] || [800 - s, 400], l = pos[n - 1] || [800 - s, 400];
    return { s, pos, lx: f[0] - 40, ly: f[1] + s / 2, rx: l[2] ? l[0] - 40 : l[0] + 2 * s + 40, ry: l[1] + s / 2 };
  },
  draw(c, st) {
    cTable(c, '#3a5a3a'); if (!st.hands) return;
    cChips(c, st, { line: (s) => '🁫 ' + st.hands[s].length + ' · ' + st.players[s].score + ' pts' });
    const L = this.chainPos(st);
    st.chain.forEach((t, i) => { const [x, y, rev] = L.pos[i]; dmTile(c, x, y, L.s, rev ? t.b : t.a, rev ? t.a : t.b); });
    c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.fillText('Pioche : ' + st.pioche.length, 1450, 140);
    if (st.msg) say(c, st.msg, 210, 26, '#ffe08a', { single: true });
    const vs = cViewSeat(st);
    if (vs >= 0 && st.hands[vs]) {
      const h = st.hands[vs], R = this.handRects(h.length), my = vs === st.turn && st.phase === 'play';
      R.forEach(([x, y, w, hh], i) => dmTile(c, x, st.sel === i && my ? y - 20 : y, hh, h[i].a, h[i].b, { dim: my && !this.fits(st, h[i]).length, sel: st.sel === i && my }));
      if (my && st.sel >= 0) for (const [x, y] of [[L.lx, L.ly], [L.rx, L.ry]]) { c.fillStyle = '#ffcf3d'; c.beginPath(); c.arc(x, y, 40, 0, TAU); c.fill(); emoji(c, '⬇️', x, y, 40, 0); }
      if (my && !h.some((t) => this.fits(st, t).length)) cBtn(c, { x: 1300, y: 580, w: 260, h: 100, label: st.pioche.length ? 'Piocher' : 'Passer', fs: 34 });
    } else if (st.phase === 'play' && !st.players[st.turn].bot) cPassScreen(c, st);
  },
});

/* ---------- UNO FLIP ---------- */
const UF_COL = { L: ['#e8413c', '#f5c518', '#2fa84f', '#1e7be0', '#222'], D: ['#ff4fa3', '#14b8a6', '#ff8c1a', '#8b3fd9', '#222'] }, UF_CN = { L: ['Rouge', 'Jaune', 'Vert', 'Bleu'], D: ['Rose', 'Turquoise', 'Orange', 'Violet'] };
const UF_LAB = { d1: '+1', d5: '+5', rev: '⇄', skip: '⊘', skipall: '⊘⊘', flip: '🔄', w: '★', w2: '★+2', wc: '★🎨' };
function ufDeck() {
  const L = [], D = [];
  for (let c = 0; c < 4; c++) { for (let v = 1; v <= 9; v++) { L.push([c, v], [c, v]); D.push([c, v], [c, v]); } for (const v of ['d1', 'rev', 'skip', 'flip']) L.push([c, v], [c, v]); for (const v of ['d5', 'rev', 'skipall', 'flip']) D.push([c, v], [c, v]); }
  for (let i = 0; i < 4; i++) { L.push([4, 'w'], [4, 'w2']); D.push([4, 'w'], [4, 'wc']); }
  shuffle(L); shuffle(D); return L.map((l, i) => ({ L: l, D: D[i] }));
}
function ufCard(c, x, y, w, h, k, side, o) {
  o = o || {}; const [col, v] = k[side], other = side === 'L' ? 'D' : 'L';
  c.save(); c.globalAlpha = o.dim ? 0.5 : 1; c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + 3, y + 6, w, h, 16); c.fill();
  c.fillStyle = side === 'D' ? '#1a1030' : '#fff'; rr(c, x, y, w, h, 16); c.fill(); c.fillStyle = UF_COL[side][col]; rr(c, x + 7, y + 7, w - 14, h - 14, 12); c.fill();
  if (o.hi) { c.strokeStyle = '#fff'; c.lineWidth = 6; rr(c, x - 3, y - 3, w + 6, h + 6, 18); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * 0.36, h * 0.26, -0.5, 0, TAU); c.fill();
  const lab = typeof v === 'number' ? String(v) : UF_LAB[v]; c.fillStyle = col === 4 ? '#222' : UF_COL[side][col]; c.font = `900 ${w * (lab.length > 2 ? 0.24 : 0.36)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, x + w / 2, y + h / 2 + 2);
  if (o.peek) { c.fillStyle = UF_COL[other][k[other][0]]; rr(c, x + w - 30, y + 10, 20, 20, 5); c.fill(); }
  c.restore();
}
defGame({
  id: 'unoflip', name: 'Uno Flip', icon: '🌗', cat: 'cartes', min: 2, max: 4, target: 2, input: 'tap', fixedView: true, orient: 'landscape', board: [1600, 1000], layout: 'full',
  grad: ['#ff4fa3', '#1a1030'],
  tag: 'Le Uno qui se retourne',
  how: 'Comme le Uno : pose une carte de même couleur ou même symbole. Mais chaque carte a deux faces ! Face claire : +1, ⇄, ⊘, joker, joker +2. La carte 🔄 RETOURNE tout : la pioche, la défausse et les mains passent sur la face sombre, bien plus méchante : +5, ⊘⊘ (tout le monde passe, tu rejoues), joker 🎨 (le suivant pioche jusqu’à trouver la couleur choisie). Un autre 🔄 ramène la face claire. Le premier sans carte gagne la manche.',
  round(st) {
    const deck = ufDeck(), n = st.players.length; st.hands = st.players.map(() => deck.splice(0, 7));
    let top; do { top = deck.shift(); if (top.L[0] === 4 || typeof top.L[1] !== 'number') deck.push(top); else break; } while (true);
    st.top = top; st.side = 'L'; st.col = top.L[0]; st.deck = deck; st.disc = []; st.dir = 1; st.turn = st.round % n; st.choose = false; st._bt = 1; st.msg = ''; st.mt = 0; st.rv = false;
  },
  f(st, k) { return k[st.side]; },
  ok(st, k) { const [c, v] = this.f(st, k), [, tv] = this.f(st, st.top); return c === 4 || c === st.col || v === tv; },
  give(st, s, n) { for (let i = 0; i < n; i++) { if (!st.deck.length) { st.deck = shuffle(st.disc); st.disc = []; } if (st.deck.length) st.hands[s].push(st.deck.shift()); } },
  nx(st, s) { const n = st.players.length; return (s + st.dir + n) % n; },
  next(st, skip) { st.turn = this.nx(st, skip ? this.nx(st, st.turn) : st.turn); st.rv = false; st._bt = rnd(0.7, 1.1); },
  say(st, m) { st.msg = m; st.mt = 1.7; },
  play(st, i) {
    const s = st.turn, k = st.hands[s].splice(i, 1)[0]; st.disc.push(st.top); st.top = k; fx('flip');
    const [c, v] = this.f(st, k); if (c < 4) st.col = c;
    if (!st.hands[s].length) { win(st, [st.players[s].seat], pname(st, s) + ' n’a plus de cartes !', 2.6); return; }
    if (st.hands[s].length === 1) { this.say(st, 'UNO ! (' + st.players[s].name + ')'); fx('say:Uno !'); }
    const n = st.players.length, t = this.nx(st, s);
    if (c === 4) { st.choose = true; st.pend = v; if (st.players[s].bot) this.pickCol(st, this.botCol(st, s)); return; }
    if (v === 'flip') { st.side = st.side === 'L' ? 'D' : 'L'; const [nc] = this.f(st, st.top); st.col = nc < 4 ? nc : st.col; this.say(st, '🔄 Tout se retourne : face ' + (st.side === 'D' ? 'sombre !' : 'claire')); fx('big'); this.next(st); return; }
    if (v === 'skip') { this.say(st, st.players[t].name + ' passe son tour'); this.next(st, true); return; }
    if (v === 'skipall') { this.say(st, 'Tout le monde passe : ' + st.players[s].name + ' rejoue !'); st.rv = true; st._bt = 1; return; }
    if (v === 'rev') { if (n === 2) { this.say(st, 'Inversion : on rejoue'); this.next(st, true); return; } st.dir = -st.dir; this.say(st, 'Changement de sens !'); this.next(st); return; }
    if (v === 'd1' || v === 'd5') { const m = v === 'd1' ? 1 : 5; this.give(st, t, m); this.say(st, st.players[t].name + ' pioche ' + m); this.next(st, true); return; }
    this.next(st);
  },
  pickCol(st, col) {
    st.col = col; st.choose = false; const s = st.turn, t = this.nx(st, s); this.say(st, 'Couleur : ' + UF_CN[st.side][col]); fx('pop');
    if (st.pend === 'w2') { this.give(st, t, 2); st.msg += ' · ' + st.players[t].name + ' pioche 2'; this.next(st, true); return; }
    if (st.pend === 'wc') { let n = 0; do { this.give(st, t, 1); n++; } while (n < 25 && st.hands[t].length && st.hands[t][st.hands[t].length - 1].D[0] !== col && (st.deck.length || st.disc.length)); st.msg += ' · ' + st.players[t].name + ' pioche ' + n + ' carte' + (n > 1 ? 's' : ''); this.next(st, true); return; }
    this.next(st);
  },
  botCol(st, s) { const cnt = [0, 0, 0, 0]; st.hands[s].forEach((k) => { const [c] = this.f(st, k); if (c < 4) cnt[c]++; }); return cnt.indexOf(Math.max(...cnt)); },
  viewSeat(st) { if (E.mode !== 'local') return E.mySeat; const hum = st.players.filter((p) => !p.bot); if (hum.length === 1) return hum[0].seat; return !st.players[st.turn].bot && st.rv ? st.turn : -1; },
  update(st, dt, pr, held, taps) {
    if (!st.hands || st.phase !== 'play') return;
    st.mt = Math.max(0, st.mt - dt);
    const cur = st.players[st.turn], s = st.turn;
    if (cur.bot) {
      st._bt -= dt; if (st._bt > 0) return;
      const h = st.hands[s], opts = h.map((k, i) => i).filter((i) => this.ok(st, h[i]));
      if (!opts.length) { this.give(st, s, 1); this.say(st, cur.name + ' pioche'); fx('tap'); this.next(st); return; }
      const nxt = st.hands[this.nx(st, s)].length, sc = (i) => { const [c, v] = this.f(st, h[i]); return (c === 4 ? (cur.bot >= 2 ? -5 : 0) : 0) + (typeof v !== 'number' && nxt <= 2 ? 8 : 0) + (v === 'flip' && st.side === 'L' && nxt <= 3 ? 6 : 0) + rnd(0, cur.bot === 1 ? 10 : 2); };
      this.play(st, opts.sort((a, b) => sc(b) - sc(a))[0]); return;
    }
    if (E.mode !== 'local' || humansLocal(st) === 1) st.rv = true;
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== cur.seat) continue;
      if (!st.rv) { st.rv = true; fx('flip'); return; }
      if (st.choose) { for (let q = 0; q < 4; q++) { const x = 480 + q * 170; if (t.x > x && t.x < x + 150 && t.y > 400 && t.y < 550) { this.pickCol(st, q); return; } } continue; }
      const R = cHandRects(st.hands[s].length, 12), i = hitRect(R, t);
      if (i >= 0) { if (this.ok(st, st.hands[s][i])) this.play(st, i); else fx('bad'); return; }
      if (t.x > 860 && t.x < 1020 && t.y > 230 && t.y < 460) { this.give(st, s, 1); this.say(st, cur.name + ' pioche'); fx('tap'); this.next(st); return; }
    }
  },
  draw(c, st) {
    cTable(c, st.side === 'D' ? '#3a1a5a' : '#7a1f2a'); if (!st.hands) return;
    const n = st.players.length, other = st.side === 'L' ? 'D' : 'L';
    st.players.forEach((p, i) => { const x = 800 - (n * 260) / 2 + i * 260 + 20, act = i === st.turn; c.fillStyle = act ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, 16, 220, 92, 24); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 40, 62, 46, 0); c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(p.name.slice(0, 8), x + 72, 46); c.font = `800 24px ${FONT}`; c.fillText('🂠 ' + st.hands[i].length + (st.hands[i].length === 1 ? '  UNO !' : ''), x + 72, 80); });
    ufCard(c, 610, 230, 160, 230, st.top, st.side);
    // la pioche montre la face cachée de sa première carte (comme dans le vrai jeu)
    if (st.deck.length) ufCard(c, 860, 230, 160, 230, st.deck[0], other); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('Pioche', 940, 490);
    c.fillStyle = UF_COL[st.side][st.col]; c.beginPath(); c.arc(500, 345, 46, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.font = `900 50px ${FONT}`; c.fillStyle = '#fff'; c.fillText(st.dir > 0 ? '↻' : '↺', 1150, 345); c.font = `800 26px ${FONT}`; c.fillText(st.side === 'D' ? '🌑 Face sombre' : '☀️ Face claire', 1150, 420);
    const vs = this.viewSeat(st), cur = st.players[st.turn];
    if (st.choose && !cur.bot && vs === st.turn) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 300, 1600, 290); for (let q = 0; q < 4; q++) { const x = 480 + q * 170; c.fillStyle = UF_COL[st.side][q]; rr(c, x, 400, 150, 150, 26); c.fill(); } c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('Choisis la couleur', 800, 350); }
    if (vs >= 0) { const h = st.hands[vs], R = cHandRects(h.length, 12), my = vs === st.turn && st.phase === 'play'; R.forEach(([x, y, w, hh], i) => ufCard(c, x, y, w, hh, h[i], st.side, { hi: my && !st.choose && this.ok(st, h[i]), peek: 1 })); }
    else if (st.phase === 'play' && !cur.bot) { say(c, 'Passe la tablette à ' + cur.emo + ' ' + cur.name, 120, 40, SEATS[cur.seat].c, { single: true }); say(c, 'puis touche l’écran pour voir ton jeu', 175, 30, '#fff', { single: true, noStroke: true }); for (let i = 0; i < Math.min(8, st.hands[st.turn].length); i++) ufCard(c, 480 + i * 80, 720, 128, 178, st.hands[st.turn][i], other); }
    if (st.mt > 0 && st.msg) say(c, st.msg, 40, 36, '#ffd84a', { single: true, box: 'rgba(0,0,0,.6)' });
  },
});

'use strict';
/* ===== Démineur, 2048 duel, Puyo duel, Jungle Speed, Sudoku, Mots croisés, Super Run, Tirs au but ===== */

// disposition commune des jeux « un puits par joueur » (Tetris-like) : grand pour ceux qui regardent cet écran
function wellViews(st, cols, rows, opt) {
  const H = st.H || 1000, big = E.mode === 'local' ? st.players.filter((p) => !p.bot).map((p) => p.seat) : [E.mySeat], small = st.players.map((p) => p.seat).filter((s) => !big.includes(s)), V = [], sc = opt.smallCell;
  if (big.length <= 1) {
    const top = small.length ? opt.smallTop : 40, cs = Math.min(opt.maxCell, 900 / cols, (H - top - 170) / rows), w = cs * cols;
    if (big.length) V.push({ s: big[0], x: 500 - w / 2, y: top + 20, cs, rot: 0, area: [0, 0, 1000, H] });
    small.forEach((s, i) => { const ww = sc * cols; V.push({ s, x: 500 + (i - (small.length - 1) / 2) * 300 - ww / 2, y: 40, cs: sc, small: 1 }); });
  } else {
    const half = H / 2, cs = Math.min(opt.maxCell * 0.75, (half - 140) / rows, 620 / cols), w = cs * cols;
    big.slice(0, 2).forEach((s, i) => V.push({ s, x: 450 - w / 2, y: i ? half + 60 : 60, cs, rot: i || E.mode !== 'local' ? 0 : Math.PI, area: i ? [0, half, 1000, half] : [0, 0, 1000, half] }));
    small.forEach((s, i) => { const ww = sc * 0.8 * cols; V.push({ s, x: 850 - ww / 2, y: i ? half + 60 : 60, cs: sc * 0.8, small: 1 }); });
  }
  return V;
}
function wellBigCs(st, cols, rows, opt) { const H = st.H || 1000; return Math.min(opt.maxCell, 900 / cols, (H - (st.players.length > 1 ? opt.smallTop : 40) - 170) / rows); }
function swipeDir(dx, dy, min) { if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return null; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'); }

/* ---------- DÉMINEUR ---------- */
defGame({
  id: 'demineur', name: 'Démineur', icon: '⛏️', cat: 'strategie', min: 1, max: 4, target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#7f8c8d', '#2c3e50'],
  tag: 'Seul ou chacun son tour',
  how: 'Touche une case pour la découvrir. Un chiffre indique combien de mines la touchent (même en diagonale). Seul : découvre toutes les cases sans mine ; le bouton 🚩 sert à poser des drapeaux. À plusieurs : chacun son tour découvre UNE case et marque autant de points que de cases ouvertes ; tomber sur une mine coûte une vie (3 vies). Quand tout est découvert, le meilleur score gagne.',
  init(st) { st.H = stretchH(40, 2); st.C = 9; st.R = clamp(Math.floor(((st.H || 1000) - 330) / 106), 9, 16); },
  round(st) {
    const n = st.C * st.R; st.m = new Array(n).fill(0); st.o = new Array(n).fill(0); st.n = new Array(n).fill(0); st.mines = Math.round(n * 0.16); st.ready = false;
    st.order = plOrder(st); st.turn = st.order[0]; st.t = 0; st.flag = false; st.msg = ''; st._bt = 1;
    st.players.forEach((p) => { p.pts = 0; p.lives = st.players.length === 1 ? 1 : 3; p.alive = 1; p.score = 0; });
  },
  nb(st, i) { const x = i % st.C, y = (i / st.C) | 0, o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < st.C && Y < st.R) o.push(Y * st.C + X); } return o; },
  gen(st, safe) { const ban = new Set([safe, ...this.nb(st, safe)]); let k = 0; while (k < st.mines) { const i = ri(0, st.C * st.R - 1); if (st.m[i] || ban.has(i)) continue; st.m[i] = 1; k++; } for (let i = 0; i < st.m.length; i++) st.n[i] = this.nb(st, i).filter((j) => st.m[j]).length; st.ready = true; },
  open(st, i) { let c = 0; const q = [i]; while (q.length) { const j = q.pop(); if (st.o[j] === 1) continue; st.o[j] = 1; c++; if (!st.n[j]) for (const k of this.nb(st, j)) if (st.o[k] !== 1 && !st.m[k]) q.push(k); } return c; },
  left(st) { return st.o.filter((v, i) => v !== 1 && !st.m[i]).length; },
  reveal(st, i) {
    if (!st.ready) this.gen(st, i);
    const p = st.players[st.turn];
    if (st.m[i]) { st.o[i] = 3; p.lives--; fx('boom'); st.msg = pname(st, p.seat) + ' tombe sur une mine !'; if (p.lives <= 0) p.alive = 0; }
    else { const c = this.open(st, i); p.pts += c; p.score = p.pts; fx(c > 5 ? 'good' : 'pop'); st.msg = st.players.length > 1 ? pname(st, p.seat) + ' +' + c : ''; }
    const al = st.players.filter((q) => q.alive);
    if (st.players.length === 1) { if (!p.alive) { st.over = true; win(st, [], '💥 Boum ! ' + Math.floor(st.t) + ' s', 3); return; } if (!this.left(st)) { st.over = true; win(st, [p.seat], '🏆 Déminé en ' + Math.floor(st.t) + ' s !', 4); return; } return; }
    if (!this.left(st) || al.length <= 1) { const pool = al.length ? al : st.players, best = Math.max(...pool.map((q) => q.pts)), ws = pool.filter((q) => q.pts === best).map((q) => q.seat); st.over = true; win(st, ws, pname(st, ws[0]) + ' gagne avec ' + best + ' cases !', 4, false); return; }
    let k = st.order.indexOf(st.turn); do { k = (k + 1) % st.order.length; } while (!st.players[st.order[k]].alive); st.turn = st.order[k]; st._bt = rnd(0.8, 1.3);
  },
  botMove(st, lv) {
    const C = st.C * st.R, mine = new Set(st.o.map((v, i) => (v === 3 || v === 2 ? i : -1)).filter((i) => i >= 0)), safe = new Set();
    for (let it = 0; it < 4; it++) for (let i = 0; i < C; i++) { if (st.o[i] !== 1 || !st.n[i]) continue; const nb = this.nb(st, i), U = nb.filter((j) => st.o[j] !== 1 && !mine.has(j)), K = nb.filter((j) => mine.has(j)).length; if (!U.length) continue; if (st.n[i] - K === 0) U.forEach((j) => safe.add(j)); else if (st.n[i] - K === U.length) U.forEach((j) => mine.add(j)); }
    const s = [...safe].filter((j) => st.o[j] !== 1); if (s.length && Math.random() < [0, 0.55, 0.85, 1][lv]) return pick(s);
    const cand = []; for (let i = 0; i < C; i++) if (st.o[i] !== 1 && st.o[i] !== 3 && !mine.has(i)) cand.push(i);
    return pick(cand.length ? cand : [...Array(C).keys()].filter((i) => st.o[i] === 0));
  },
  geo(st) { const H = st.H || 1000, cs = Math.min(106, (H - 330) / st.R); return { cs, x0: 500 - (cs * st.C) / 2, y0: 190 }; },
  update(st, dt, pr, held, taps) {
    if (!st.order || st.phase !== 'play') return;
    st.t += dt; const p = st.players[st.turn], G = this.geo(st);
    if (p.bot) { st._bt -= dt; if (st._bt <= 0) this.reveal(st, !st.ready ? ri(0, st.C * st.R - 1) : this.botMove(st, p.bot)); return; }
    for (const t of taps) {
      if (t.seat >= 0 && t.seat !== p.seat) continue;
      if (st.players.length === 1 && t.y > (st.H || 1000) - 130) { st.flag = !st.flag; fx('tap'); return; }
      const x = Math.floor((t.x - G.x0) / G.cs), y = Math.floor((t.y - G.y0) / G.cs); if (x < 0 || y < 0 || x >= st.C || y >= st.R) continue;
      const i = y * st.C + x; if (st.o[i] === 1 || st.o[i] === 3) continue;
      if (st.flag) { st.o[i] = st.o[i] === 2 ? 0 : 2; fx('tap'); return; } if (st.o[i] === 2) continue;
      this.reveal(st, i); return;
    }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#2c3e50'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.order) return;
    const G = this.geo(st), cs = G.cs, NC = ['', '#3a7bd5', '#2e9e5b', '#d64545', '#6a3fb5', '#b5651d', '#1aa3a3', '#222', '#777'];
    for (let i = 0; i < st.C * st.R; i++) {
      const x = G.x0 + (i % st.C) * cs, y = G.y0 + ((i / st.C) | 0) * cs, o = st.o[i];
      if (o === 1) { c.fillStyle = '#dfe6e9'; c.fillRect(x + 1, y + 1, cs - 2, cs - 2); if (st.n[i]) { c.fillStyle = NC[st.n[i]]; c.font = `900 ${cs * 0.55}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(st.n[i], x + cs / 2, y + cs / 2 + 2); } }
      else { const g = c.createLinearGradient(x, y, x + cs, y + cs); g.addColorStop(0, '#95a5a6'); g.addColorStop(1, '#6c7a7d'); c.fillStyle = g; rr(c, x + 2, y + 2, cs - 4, cs - 4, 8); c.fill(); if (o === 2) emoji(c, '🚩', x + cs / 2, y + cs / 2, cs * 0.6, 0); if (o === 3) { c.fillStyle = '#e74c3c'; c.fillRect(x + 1, y + 1, cs - 2, cs - 2); emoji(c, '💣', x + cs / 2, y + cs / 2, cs * 0.65, 0); } }
      if (st.phase === 'end' && st.m[i] && o !== 3) emoji(c, '💣', x + cs / 2, y + cs / 2, cs * 0.55, 0);
    }
    const n = st.order.length;
    if (n > 1) st.order.forEach((s, i) => { const p = st.players[s], w = 940 / n, x = 30 + i * w; c.fillStyle = s === st.turn ? SEATS[s].c : 'rgba(0,0,0,.35)'; rr(c, x + 4, 50, w - 8, 110, 22); c.fill(); emoji(c, p.alive ? (p.bot ? '🤖' : p.emo) : '💀', x + 40, 105, 40, 0); c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.pts + ' · ' + '❤️'.repeat(Math.max(0, p.lives)), x + 70, 105); });
    else { c.fillStyle = '#fff'; c.font = `900 36px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⏱ ' + Math.floor(st.t) + ' s   ·   💣 ' + st.mines + '   ·   reste ' + this.left(st), 500, 110); cBtn(c, { x: 250, y: H - 120, w: 500, h: 90, label: st.flag ? '🚩 Mode drapeau : ON' : '👆 Mode découvrir', col: st.flag ? '#ff6b6b' : '#ffd84a', fs: 32 }); }
    if (st.msg) { c.fillStyle = '#ffe08a'; c.font = `800 26px ${FONT}`; c.textAlign = 'center'; c.fillText(st.msg, 500, G.y0 + st.R * cs + 40); }
  },
});

/* ---------- 2048 DUEL ---------- */
const T48_COL = { 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
function t48Move(g, dir) { // renvoie [nouvelle grille, gains, plus grande fusion] ou null
  const L = (r) => { const t = r.filter((v) => v !== 0); const out = []; let gain = 0, big = 0; for (let i = 0; i < t.length; i++) { if (t[i] > 0 && t[i] === t[i + 1]) { out.push(t[i] * 2); gain += t[i] * 2; big = Math.max(big, t[i] * 2); i++; } else out.push(t[i]); } while (out.length < 4) out.push(0); return [out, gain, big]; };
  const n = g.slice(); let gain = 0, big = 0, moved = false;
  for (let k = 0; k < 4; k++) {
    const idx = [0, 1, 2, 3].map((i) => dir === 'L' ? k * 4 + i : dir === 'R' ? k * 4 + 3 - i : dir === 'U' ? i * 4 + k : (3 - i) * 4 + k);
    // les rochers (-1) coupent la ligne en segments
    const row = idx.map((i) => g[i]), res = []; let seg = [];
    const flush = () => { if (!seg.length) return; const [o, ga, b] = L(seg); res.push(...o.slice(0, seg.length)); gain += ga; big = Math.max(big, b); seg = []; };
    for (const v of row) { if (v === -1) { flush(); res.push(-1); } else seg.push(v); } flush();
    idx.forEach((i, j) => { if (n[i] !== res[j]) moved = true; n[i] = res[j]; });
  }
  return moved ? [n, gain, big] : null;
}
function t48Add(g) { const e = g.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0); if (e.length) g[pick(e)] = Math.random() < 0.9 ? 2 : 4; }
const T48_OPT = { maxCell: 210, smallTop: 300, smallCell: 55 };
defGame({
  id: 'duel2048', name: '2048 duel', icon: '🟧', cat: 'modernes', min: 1, max: 4, humans: [1, 2], target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#edc22e', '#7a5a12'],
  tag: 'Fusionne, et envoie des rochers',
  how: 'Glisse le doigt dans une direction : toutes les tuiles glissent, et deux tuiles identiques fusionnent. À chaque fusion de 64 ou plus, tu envoies un rocher 🪨 chez un adversaire : il bloque une case (et coupe les lignes) pendant 12 coups. Celui qui ne peut plus bouger est éliminé ; le premier à 2048 gagne aussi ! Seul : fais le meilleur score. Clavier : flèches.',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.drag = {}; for (const p of st.players) { p.g = new Array(16).fill(0); p.age = new Array(16).fill(0); t48Add(p.g); t48Add(p.g); p.pts = 0; p.alive = 1; p.flash = 0; p._t = rnd(0.6, 1); } },
  views(st) { return wellViews(st, 4, 4, T48_OPT); },
  move(st, p, dir) {
    const r = t48Move(p.g, dir); if (!r) return false; const [g, gain, big] = r;
    for (let i = 0; i < 16; i++) if (g[i] === -1) { p.age[i]--; if (p.age[i] <= 0) g[i] = 0; }
    p.g = g; p.pts += gain; t48Add(p.g); fx(gain ? 'pop' : 'tick');
    if (big >= 64 && st.players.length > 1) { const foes = st.players.filter((q) => q !== p && q.alive), q = foes.length && pick(foes); if (q) { const e = q.g.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0); if (e.length) { const i = pick(e); q.g[i] = -1; q.age[i] = 12; q.flash = 0.6; fx('bad'); } } }
    if (big >= 2048) { if (st.players.length === 1) { st.over = true; win(st, [p.seat], '2048 atteint ! ' + p.pts + ' points', 4); } else win(st, [p.seat], pname(st, p.seat) + ' atteint 2048 !', 3); return true; }
    if (!['L', 'R', 'U', 'D'].some((d) => t48Move(p.g, d))) { p.alive = 0; fx('boom'); this.check(st); }
    return true;
  },
  check(st) { const al = st.players.filter((q) => q.alive); if (st.players.length === 1) { if (!al.length) { st.over = true; win(st, [], st.players[0].pts + ' points', 3.5); } return; } if (al.length <= 1) win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' tient le plus longtemps !' : 'Égalité', 2.6); },
  bot(p) { let best = null, bv = -1e9; for (const d of ['L', 'R', 'U', 'D']) { const r = t48Move(p.g, d); if (!r) continue; const g = r[0]; let v = g.filter((x) => x === 0).length * 12 + r[1] * 0.1; const mx = Math.max(...g); if (g[0] === mx || g[3] === mx || g[12] === mx || g[15] === mx) v += 20; if (d === 'U' && p.bot >= 2) v -= 6; v += rnd(0, [0, 30, 8, 1][p.bot]); if (v > bv) { bv = v; best = d; } } return best; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.drag || st.phase !== 'play') return;
    const V = this.views(st);
    for (const ev of raw) {
      if (ev.ty === 'kd') { const p = st.players[ev.seat >= 0 ? ev.seat : (V.find((v) => !v.small) || {}).s ?? 0]; if (!p || !p.alive || p.bot) continue; const a = String(ev.id).split(':')[1]; this.move(st, p, { left: 'L', right: 'R', jump: 'U', act: 'D' }[a]); continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const v = ev.seat >= 0 ? { s: ev.seat, rot: 0 } : V.find((w) => !w.small && ev.y >= w.area[1] && ev.y <= w.area[1] + w.area[3]); if (v) st.drag[key] = { s: v.s, x: ev.x, y: ev.y, rot: v.rot }; }
      else if (ev.ty === 'u') { const d = st.drag[key]; delete st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || p.bot) continue; let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; } const dir = swipeDir(dx, dy, 40); if (dir) this.move(st, p, dir); }
    }
    for (const p of st.players) { p.flash = Math.max(0, p.flash - dt); if (p.bot && p.alive) { p._t -= dt; if (p._t <= 0) { p._t = [0, 0.9, 0.6, 0.4][p.bot]; const d = this.bot(p); if (d) this.move(st, p, d); if (st.phase !== 'play') return; } } }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#faf8ef'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.drag) return;
    for (const v of this.views(st)) {
      const p = st.players[v.s], cs = v.cs, w = cs * 4; c.save(); if (v.rot) { c.translate(500, v.area[1] + v.area[3] / 2); c.rotate(v.rot); c.translate(-500, -(v.area[1] + v.area[3] / 2)); }
      c.fillStyle = p.flash > 0 ? '#e08070' : '#bbada0'; rr(c, v.x - cs * 0.08, v.y - cs * 0.08, w + cs * 0.16, w + cs * 0.16, cs * 0.12); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = v.small ? 4 : 8; c.stroke();
      for (let i = 0; i < 16; i++) { const x = v.x + (i % 4) * cs, y = v.y + ((i / 4) | 0) * cs, val = p.g[i]; c.fillStyle = val === -1 ? '#6d5d4b' : val ? T48_COL[val] || '#3c3a32' : '#cdc1b4'; rr(c, x + cs * 0.06, y + cs * 0.06, cs * 0.88, cs * 0.88, cs * 0.1); c.fill(); if (val === -1) emoji(c, '🪨', x + cs / 2, y + cs / 2, cs * 0.55, 0); else if (val) { c.fillStyle = val <= 4 ? '#776e65' : '#fff'; c.font = `900 ${cs * (val >= 1000 ? 0.3 : val >= 100 ? 0.38 : 0.48)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(val, x + cs / 2, y + cs / 2 + 2); } }
      emoji(c, p.bot ? '🤖' : p.emo, v.x + w / 2 - (v.small ? 30 : 80), v.y + w + (v.small ? 30 : 60), v.small ? 30 : 50, 0); c.fillStyle = '#776e65'; c.font = `900 ${v.small ? 24 : 40}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.pts, v.x + w / 2 - (v.small ? 10 : 40), v.y + w + (v.small ? 30 : 60));
      if (!p.alive) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(v.x, v.y, w, w); emoji(c, '💀', v.x + w / 2, v.y + w / 2, w * 0.4, 0); }
      c.restore();
    }
  },
});

/* ---------- PUYO DUEL ---------- */
const PY_W = 6, PY_H = 12, PY_COL = ['', '#ff4d4d', '#33c25a', '#3d7bff', '#ffd23d', '#b06bff'], PY_OPT = { maxCell: 120, smallTop: 330, smallCell: 22 };
const PY_ROT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function pyCells(p) { const [dx, dy] = PY_ROT[p.r]; return [[p.x, p.y, p.a], [p.x + dx, p.y + dy, p.b]]; }
function pyFits(b, cells) { return cells.every(([x, y]) => x >= 0 && x < PY_W && y < PY_H && (y < 0 || !b[y * PY_W + x])); }
function pyFall(b) { let moved = false; for (let x = 0; x < PY_W; x++) { let w = PY_H - 1; for (let y = PY_H - 1; y >= 0; y--) { const v = b[y * PY_W + x]; if (v) { if (y !== w) { b[w * PY_W + x] = v; b[y * PY_W + x] = 0; moved = true; } w--; } } } return moved; }
function pyGroups(b) { // groupes de 4+ ; renvoie les cases à éclater
  const seen = new Array(b.length).fill(0), pop = new Set();
  for (let i = 0; i < b.length; i++) { const v = b[i]; if (!v || v === 9 || seen[i]) continue; const g = [i], st = [i]; seen[i] = 1; while (st.length) { const j = st.pop(), x = j % PY_W, y = (j / PY_W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = Y * PY_W + X; if (X >= 0 && X < PY_W && Y >= 0 && Y < PY_H && !seen[k] && b[k] === v) { seen[k] = 1; g.push(k); st.push(k); } } } if (g.length >= 4) for (const k of g) { pop.add(k); const x = k % PY_W, y = (k / PY_W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, q = Y * PY_W + X; if (X >= 0 && X < PY_W && Y >= 0 && Y < PY_H && b[q] === 9) pop.add(q); } } }
  return pop;
}
function pySim(b0) { const b = b0.slice(); let chain = 0, n = 0; pyFall(b); for (;;) { const P = pyGroups(b); if (!P.size) break; chain++; n += P.size; for (const k of P) b[k] = 0; pyFall(b); } return [b, chain, n]; }
defGame({
  id: 'puyo', name: 'Puyo duel', icon: '🫧', cat: 'modernes', min: 1, max: 4, humans: [1, 2], target: 2, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#ff6bd6', '#3a1a6b'],
  tag: 'Combos de couleurs et déchets',
  how: 'Des paires de bulles tombent. Glisse le doigt pour les déplacer, touche pour les tourner, glisse vite vers le bas pour les lâcher. 4 bulles de même couleur qui se touchent éclatent ; si leur chute en fait éclater d’autres, c’est une CHAÎNE ! Chaque chaîne envoie des bulles grises chez un adversaire (elles disparaissent quand des bulles éclatent à côté). Celui qui remplit sa colonne de départ est éliminé. Seul : tiens le plus longtemps possible. Clavier : flèches, ↑ pour tourner.',
  init(st) { st.H = stretchH(40, 2.1); },
  round(st) { st.drag = {}; st.t = 0; for (const p of st.players) { Object.assign(p, { b: new Array(PY_W * PY_H).fill(0), alive: 1, inc: 0, pts: 0, res: 0, chain: 0, fl: 0 }); p.nx = [ri(1, 4), ri(1, 4)]; this.spawn(st, p); } },
  spawn(st, p) { p.pc = { x: 2, y: 0, r: 0, a: p.nx[0], b: p.nx[1] }; p.nx = [ri(1, 4), ri(1, 4)]; p.fall = 0; p.lock = 0; p._plan = null; if (!pyFits(p.b, pyCells(p.pc))) { p.alive = 0; fx('boom'); this.check(st); } },
  check(st) { const al = st.players.filter((q) => q.alive); if (st.players.length === 1) { if (!al.length) { st.over = true; win(st, [], st.players[0].pts + ' points', 3.5); } return; } if (al.length <= 1) win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' gagne le duel !' : 'Égalité', 2.6); },
  views(st) { return wellViews(st, PY_W, PY_H, PY_OPT); },
  try(p, dx, dr) { const q = Object.assign({}, p.pc, { x: p.pc.x + dx, r: (p.pc.r + dr) % 4 }); for (const k of dr ? [0, -1, 1] : [0]) { const q2 = Object.assign({}, q, { x: q.x + k }); if (pyFits(p.b, pyCells(q2))) { p.pc = q2; return true; } } return false; },
  place(st, p) { for (const [x, y, v] of pyCells(p.pc)) if (y >= 0) p.b[y * PY_W + x] = v; p.pc = null; p.res = 0.15; p.chain = 0; fx('tick'); },
  step(st, p) { // une étape de résolution (chute puis éclatement)
    if (pyFall(p.b)) { p.res = 0.12; return; }
    const P = pyGroups(p.b);
    if (P.size) { p.chain++; const n = [...P].filter((k) => p.b[k] !== 9).length; for (const k of P) p.b[k] = 0; const gain = n * 10 * [1, 1, 8, 16, 32, 64, 96, 128][Math.min(7, p.chain)]; p.pts += gain; p.fl = 0.25; fx(p.chain > 1 ? 'good' : 'pop');
      if (st.players.length > 1) { let send = Math.floor(gain / 70 * (1 + st.t / 45)); const cancel = Math.min(send, p.inc); p.inc -= cancel; send -= cancel; if (send) { const foes = st.players.filter((q) => q !== p && q.alive); if (foes.length) pick(foes).inc += send; } }
      p.res = 0.35; return; }
    // fin : déchets
    if (p.inc) { const k = Math.min(p.inc, 18); p.inc -= k; const cols = shuffle([0, 1, 2, 3, 4, 5]); for (let i = 0; i < k; i++) { const x = cols[i % 6], y = [...Array(PY_H).keys()].reverse().find((yy) => !p.b[yy * PY_W + x]); if (y !== undefined && y >= 0) p.b[y * PY_W + x] = 9; } fx('bad'); }
    p.res = 0; this.spawn(st, p);
  },
  botPlan(p) {
    let best = null;
    for (let r = 0; r < 4; r++) for (let x = 0; x < PY_W; x++) {
      const q = { x, y: 0, r, a: p.pc.a, b: p.pc.b }; if (!pyFits(p.b, pyCells(q))) continue; while (pyFits(p.b, pyCells(Object.assign({}, q, { y: q.y + 1 })))) q.y++;
      const b = p.b.slice(); for (const [cx, cy, v] of pyCells(q)) if (cy >= 0) b[cy * PY_W + cx] = v; const [b2, ch, n] = pySim(b);
      let v = ch * ch * 30 + n * 2, h = 0; for (let i = 0; i < b2.length; i++) if (b2[i]) { h += PY_H - ((i / PY_W) | 0); const xx = i % PY_W, yy = (i / PY_W) | 0; if (xx < PY_W - 1 && b2[i] === b2[i + 1] && b2[i] !== 9) v += 3; if (yy < PY_H - 1 && b2[i] === b2[i + PY_W] && b2[i] !== 9) v += 3; }
      v -= h * 0.35; if (b2[2] || b2[PY_W + 2]) v -= 500; v += rnd(0, [0, 25, 8, 1][p.bot]); if (!best || v > best.v) best = { x, r, v };
    }
    return best || { x: 2, r: 0 };
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.drag || st.phase !== 'play') return;
    st.t += dt; const grav = Math.max(0.07, 0.6 - st.t * 0.006), V = this.views(st);
    for (const ev of raw) {
      if (ev.ty === 'kd') { const p = st.players[ev.seat >= 0 ? ev.seat : (V.find((v) => !v.small) || {}).s ?? 0]; if (!p || !p.alive || p.bot || !p.pc) continue; const a = String(ev.id).split(':')[1]; if (a === 'left') this.try(p, -1, 0); else if (a === 'right') this.try(p, 1, 0); else if (a === 'jump') this.try(p, 0, 1); else if (a === 'act') { while (pyFits(p.b, pyCells(Object.assign({}, p.pc, { y: p.pc.y + 1 })))) p.pc.y++; this.place(st, p); } continue; }
      if (ev.ty === 'ku') continue; const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { const v = ev.seat >= 0 ? { s: ev.seat, rot: 0, cs: wellBigCs(st, PY_W, PY_H, PY_OPT) } : V.find((w) => !w.small && ev.y >= w.area[1] && ev.y <= w.area[1] + w.area[3]); if (v) st.drag[key] = { s: v.s, x: ev.x, y: ev.y, t: st.t, mx: 0, my: 0, rot: v.rot, cs: v.cs * 1.1 }; }
      else if (ev.ty === 'm') { const d = st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.pc) continue; let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; } while (dx - d.mx > d.cs) { d.mx += d.cs; this.try(p, 1, 0); } while (dx - d.mx < -d.cs) { d.mx -= d.cs; this.try(p, -1, 0); } while (dy - d.my > d.cs) { d.my += d.cs; const q = Object.assign({}, p.pc, { y: p.pc.y + 1 }); if (pyFits(p.b, pyCells(q))) p.pc = q; } }
      else if (ev.ty === 'u') { const d = st.drag[key]; delete st.drag[key]; if (!d) continue; const p = st.players[d.s]; if (!p.alive || !p.pc) continue; let dx = ev.x - d.x, dy = ev.y - d.y; if (d.rot) { dx = -dx; dy = -dy; } const T = st.t - d.t; if (Math.abs(dx) < d.cs * 0.6 && Math.abs(dy) < d.cs * 0.6 && T < 0.35) { this.try(p, 0, 1); fx('flip'); } else if (dy > d.cs * 2.2 && T < 0.3 && dy > Math.abs(dx) * 1.5) { while (pyFits(p.b, pyCells(Object.assign({}, p.pc, { y: p.pc.y + 1 })))) p.pc.y++; this.place(st, p); } }
    }
    for (const p of st.players) {
      if (!p.alive) continue; p.fl = Math.max(0, p.fl - dt);
      if (st.players.length > 1 && st.t > 60) { p._mg = (p._mg || 0) + dt; if (p._mg > 15) { p._mg = 0; p.inc += 2; } } // temps limite : des bulles grises arrivent d'elles-mêmes
      if (!p.pc) { p.res -= dt; if (p.res <= 0) this.step(st, p); if (st.phase !== 'play') return; continue; }
      if (p.bot) { if (!p._plan) { p._plan = this.botPlan(p); p._mt = 0.3; } p._mt -= dt; if (p._mt <= 0) { p._mt = [0, 0.2, 0.12, 0.07][p.bot]; if (p.pc.r !== p._plan.r) { if (!this.try(p, 0, 1)) p._plan.r = p.pc.r; } else if (p.pc.x !== p._plan.x) { if (!this.try(p, Math.sign(p._plan.x - p.pc.x), 0)) p._plan.x = p.pc.x; } else { while (pyFits(p.b, pyCells(Object.assign({}, p.pc, { y: p.pc.y + 1 })))) p.pc.y++; this.place(st, p); continue; } } }
      const q = Object.assign({}, p.pc, { y: p.pc.y + 1 });
      if (pyFits(p.b, pyCells(q))) { p.lock = 0; p.fall += dt; if (p.fall >= grav) { p.fall = 0; p.pc = q; } } else { p.lock += dt; if (p.lock > 0.45) this.place(st, p); }
    }
  },
  blob(c, x, y, cs, v, a) { c.globalAlpha = a || 1; if (v === 9) { c.fillStyle = '#c9c9d6'; c.beginPath(); c.arc(x + cs / 2, y + cs / 2, cs * 0.44, 0, TAU); c.fill(); c.globalAlpha = 1; return; } const g = c.createRadialGradient(x + cs * 0.35, y + cs * 0.32, cs * 0.05, x + cs / 2, y + cs / 2, cs * 0.5); g.addColorStop(0, '#fff'); g.addColorStop(0.3, PY_COL[v]); g.addColorStop(1, PY_COL[v]); c.fillStyle = g; c.beginPath(); c.arc(x + cs / 2, y + cs / 2, cs * 0.46, 0, TAU); c.fill(); if (cs > 30) { c.fillStyle = '#222'; c.beginPath(); c.arc(x + cs * 0.36, y + cs * 0.45, cs * 0.06, 0, TAU); c.arc(x + cs * 0.64, y + cs * 0.45, cs * 0.06, 0, TAU); c.fill(); } c.globalAlpha = 1; },
  draw(c, st) {
    const H = st.H || 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1a6b'); g.addColorStop(1, '#14082a'); c.fillStyle = g; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.drag) return;
    for (const v of this.views(st)) {
      const p = st.players[v.s], cs = v.cs, w = cs * PY_W, h = cs * PY_H; c.save(); if (v.rot) { c.translate(500, v.area[1] + v.area[3] / 2); c.rotate(v.rot); c.translate(-500, -(v.area[1] + v.area[3] / 2)); }
      c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, v.x - 6, v.y - 6, w + 12, h + 12, 12); c.fill(); c.strokeStyle = SEATS[p.seat].c; c.lineWidth = v.small ? 3 : 6; c.stroke();
      c.fillStyle = 'rgba(255,80,80,.18)'; c.fillRect(v.x + 2 * cs, v.y, cs, cs);
      for (let i = 0; i < PY_W * PY_H; i++) if (p.b[i]) this.blob(c, v.x + (i % PY_W) * cs, v.y + ((i / PY_W) | 0) * cs, cs, p.b[i]);
      if (p.pc) for (const [x, y, val] of pyCells(p.pc)) if (y >= 0) this.blob(c, v.x + x * cs, v.y + y * cs, cs, val);
      if (p.fl > 0) { c.fillStyle = `rgba(255,255,255,${p.fl * 1.5})`; c.fillRect(v.x, v.y, w, h); }
      if (p.inc) { c.fillStyle = '#c9c9d6'; c.font = `900 ${v.small ? 18 : 28}px ${FONT}`; c.textAlign = 'center'; c.fillText('⚪×' + p.inc, v.x + w / 2, v.y - (v.small ? 12 : 22)); }
      if (!v.small) { const q = cs * 0.6; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, v.x + w + 20, v.y, q + 20, q * 2 + 20, 10); c.fill(); this.blob(c, v.x + w + 30, v.y + 10, q, p.nx[1]); this.blob(c, v.x + w + 30, v.y + 10 + q, q, p.nx[0]); }
      emoji(c, p.bot ? '🤖' : p.emo, v.x + w / 2, v.y + h + (v.small ? 22 : 40), v.small ? 26 : 44, 0); c.fillStyle = '#fff'; c.font = `900 ${v.small ? 18 : 30}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.pts, v.x + w / 2, v.y + h + (v.small ? 46 : 84));
      if (p.chain > 1 && p.res > 0) { c.fillStyle = '#ffe08a'; c.font = `900 ${v.small ? 20 : 48}px ${FONT}`; c.fillText(p.chain + ' chaînes !', v.x + w / 2, v.y + h / 2); }
      if (!p.alive) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(v.x, v.y, w, h); emoji(c, '💀', v.x + w / 2, v.y + h / 2, v.small ? 50 : 120, 0); }
      c.restore();
    }
  },
});

/* ---------- JUNGLE SPEED ---------- */
const JS_SH = ['●', '■', '▲', '◆', '✚', '★', '⬟', '⬢'], JS_CL = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db'];
function jsCard(c, x, y, s, cd, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(4, 6, s, 0, TAU); c.fill(); c.fillStyle = '#fdf6e3'; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (cd.sp === 'in') { c.font = `${s}px ${FONT}`; c.fillText('➡️', -s * 0.45, 0); c.fillText('⬅️', s * 0.45, 0); }
  else if (cd.sp === 'col') { JS_CL.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * 0.8, i * Math.PI / 2, (i + 1) * Math.PI / 2); c.fill(); }); }
  else { c.fillStyle = JS_CL[cd.c]; c.font = `900 ${s * 1.2}px ${FONT}`; c.fillText(JS_SH[cd.h], 0, s * 0.05); }
  c.restore();
}
defGame({
  id: 'jungle', name: 'Jungle Speed', icon: '🌴', cat: 'reflexes', min: 2, max: 4, target: 2,
  grad: ['#27ae60', '#0b3d20'],
  tag: 'Attrape le totem le premier !',
  how: 'Chacun retourne à son tour la carte du dessus de son paquet. Dès que TA carte visible a le même symbole que celle d’un autre joueur (la couleur ne compte pas !), c’est un duel : appuie sur ton bouton pour attraper le totem. Le gagnant donne sa pile visible au perdant, qui reprend aussi la sienne. Attraper pour rien = tu ramasses toutes les piles visibles ! Carte ➡️⬅️ : tout le monde attrape, le plus rapide pose sa pile au centre. Carte 4 couleurs : jusqu’à la prochaine, on compare les COULEURS. Le premier sans carte gagne.',
  init(st) { st.H = stretchH(); },
  round(st) {
    const deck = []; for (let h = 0; h < 8; h++) for (let c = 0; c < 4; c++) deck.push({ h, c }, { h, c }); for (let i = 0; i < 3; i++) deck.push({ sp: 'in' }, { sp: 'col' }); shuffle(deck);
    st.order = plOrder(st); st.players.forEach((p) => { p.h = []; p.rv = []; p.fb = null; }); deck.forEach((cd, i) => st.players[st.order[i % st.order.length]].h.push(cd));
    st.pot = []; st.turn = st.order[0]; st.tick = 1.2; st.mode = 'shape'; st.allin = false; st.t = 0; st.lock = 0;
  },
  top(p) { return p.rv[p.rv.length - 1]; },
  match(st, a, b) { if (!a || !b || a.sp || b.sp) return false; return st.mode === 'col' ? a.c === b.c : a.h === b.h; },
  duels(st) { const o = st.order, out = []; for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) if (this.match(st, this.top(st.players[o[i]]), this.top(st.players[o[j]]))) out.push([o[i], o[j]]); return out; },
  grab(st, s) {
    const p = st.players[s];
    if (st.allin) { st.pot.push(...p.rv); p.rv = []; st.allin = false; p.fb = { txt: 'Pile au centre !', t: 1.3 }; fx('good'); st.lock = 0.8; return this.checkWin(st); }
    const ds = this.duels(st).filter((d) => d.includes(s));
    if (ds.length) { for (const d of ds) { const L = st.players[d[0] === s ? d[1] : d[0]]; L.h.push(...shuffle(p.rv.concat(L.rv, st.pot))); p.rv = []; L.rv = []; st.pot = []; L.fb = { txt: 'Perdu le duel', t: 1.3 }; } p.fb = { txt: 'Totem ! 🗿', t: 1.3 }; fx('big'); st.turn = s; st.lock = 0.9; return this.checkWin(st); }
    // erreur : il ramasse toutes les piles visibles
    for (const q of st.players) { if (q !== p) { p.h.push(...q.rv); q.rv = []; } } p.h.push(...p.rv, ...st.pot); p.rv = []; st.pot = []; shuffle(p.h); p.fb = { txt: 'Raté ! Il ramasse tout', t: 1.5 }; fx('bad'); st.lock = 0.9; return false;
  },
  checkWin(st) { const w = st.players.find((q) => !q.h.length && !q.rv.length); if (w) { win(st, [w.seat], pname(st, w.seat) + ' n’a plus de cartes !', 2.8); return true; } return false; },
  update(st, dt, pr) {
    if (!st.order || st.phase !== 'play') return;
    st.t += dt; st.lock = Math.max(0, st.lock - dt);
    for (const p of st.players) if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
    const ds = this.duels(st), hot = new Set(ds.flat());
    for (const p of st.players) if (p.bot && st.lock <= 0) {
      if ((hot.has(p.seat) || st.allin) && p._rt === undefined) p._rt = rnd(...[[0, 0], [0.8, 1.4], [0.55, 0.9], [0.35, 0.6]][p.bot]);
      if (p._rt !== undefined) { p._rt -= dt; if (p._rt <= 0) { p._rt = undefined; if (hot.has(p.seat) || st.allin) pr.push(p.seat); } }
    }
    if (st.lock <= 0) for (const s of pr) { if (!st.players[s]) continue; if (this.grab(st, s)) return; for (const q of st.players) q._rt = undefined; break; }
    if (st.lock > 0) return;
    st.tick -= dt; if (st.tick > 0) return; st.tick = Math.max(0.75, 1.3 - st.t * 0.004);
    if ((ds.length || st.allin) && (st.wait = (st.wait || 0) + 0.4) < 4) { st.tick = 0.4; return; } // on laisse le temps de régler le duel
    st.wait = 0; st.allin = false;
    let cur = st.players[st.turn], k = 0; while (!cur.h.length && k++ < 5) { st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length]; cur = st.players[st.turn]; }
    if (!cur.h.length) { if (this.checkWin(st)) return; return; }
    const cd = cur.h.shift(); cur.rv.push(cd); fx('flip');
    if (cd.sp === 'in') { st.allin = true; } else if (cd.sp === 'col') st.mode = 'col'; else if (st.mode === 'col' && this.top(cur) && Math.random() < 0) st.mode = 'shape';
    if (cd.sp === 'col') st.colT = 3; else if (st.mode === 'col') { st.colT = (st.colT || 0) - 1; if (st.colT <= 0) st.mode = 'shape'; }
    for (const q of st.players) { q._rt = undefined; if (q.bot && !cd.sp && Math.random() < [0, 0.025, 0.01, 0][q.bot]) q._rt = rnd(0.5, 0.9); }
    st.turn = st.order[(st.order.indexOf(st.turn) + 1) % st.order.length];
  },
  draw(c, st) {
    bgGrad(c, '#2e7d32', '#0b2a10'); const H = st.H || 1000; if (!st.order) return;
    c.fillStyle = '#8d6e63'; c.beginPath(); c.ellipse(500, H / 2 + 40, 70, 22, 0, 0, TAU); c.fill(); emoji(c, '🗿', 500, H / 2, 110, 0);
    if (st.pot.length) { c.fillStyle = '#fff'; c.font = `800 24px ${FONT}`; c.textAlign = 'center'; c.fillText('Centre : ' + st.pot.length, 500, H / 2 + 90); }
    if (st.mode === 'col') say(c, '🎨 On compare les COULEURS', -180, 30, '#ffe08a', { single: true });
    if (st.allin) say(c, '➡️⬅️ TOUT LE MONDE ATTRAPE !', 180, 34, '#fff', { single: true, box: 'rgba(200,0,0,.6)' });
    for (const p of st.players) {
      const [x, y] = anchorH(st, p.seat, 0.32), [tx, ty] = anchorH(st, p.seat, 0.13), cd = this.top(p);
      if (cd) jsCard(c, x, y, 95, cd, viewRot(p.seat)); else { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.arc(x, y, 95, 0, TAU); c.stroke(); c.setLineDash([]); }
      c.fillStyle = p.seat === st.turn ? SEATS[p.seat].c : 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(tx, ty, 52, 0, TAU); c.fill();
      c.save(); c.translate(tx, ty); c.rotate(viewRot(p.seat)); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🂠' + p.h.length, 0, -8); c.font = `800 20px ${FONT}`; c.fillText('vis. ' + p.rv.length, 0, 20); c.restore();
      if (p.fb) seatText(c, p, 0.52, p.fb.txt, 30, '#ffe08a');
    }
  },
});

'use strict';
/* ===== Sudoku, Mots croisés express, Super Run, Tirs au but ===== */

/* ---------- course de casse-têtes : outils communs ---------- */
function pzViewSeat(st) { if (E.mode !== 'local') return E.mySeat; const h = st.players.find((p) => !p.bot); return h ? h.seat : -1; }
function pzBots(st, dt, total, done) { // les robots « avancent » dans leur grille
  for (const p of st.players) { if (!p.bot || p.fin) continue; p._t = (p._t ?? rnd(2, 4)) - dt; if (p._t <= 0) { p._t = rnd(...[[0, 0], [7, 13], [4.5, 8], [2.8, 5]][p.bot]); p.prog = Math.min(total, (p.prog || 0) + 1); if (p.prog >= total) done(p); } }
}
function pzBar(c, st, total, prog) {
  const n = st.players.length; if (n < 2) return;
  st.players.forEach((p, i) => { const w = 940 / n, x = 30 + i * w, k = clamp(prog(p) / total, 0, 1); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 4, 30, w - 8, 70, 20); c.fill(); c.fillStyle = SEATS[p.seat].c; rr(c, x + 4, 30, (w - 8) * k, 70, 20); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, x + 34, 65, 34, 0); c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(Math.round(k * 100) + ' %', x + 62, 66); });
}

/* ---------- SUDOKU ---------- */
function sdCands(g, i) { const r = (i / 9) | 0, c = i % 9, br = r - (r % 3), bc = c - (c % 3), used = new Set(); for (let k = 0; k < 9; k++) { used.add(g[r * 9 + k]); used.add(g[k * 9 + c]); used.add(g[(br + ((k / 3) | 0)) * 9 + bc + (k % 3)]); } const o = []; for (let v = 1; v <= 9; v++) if (!used.has(v)) o.push(v); return o; }
function sdSolve(g, limit, rand) { // nombre de solutions (jusqu'à limit) ; remplit g avec la première
  let best = -1, bc = null; for (let i = 0; i < 81; i++) if (!g[i]) { const cs = sdCands(g, i); if (!cs.length) return 0; if (!bc || cs.length < bc.length) { best = i; bc = cs; if (cs.length === 1) break; } }
  if (best < 0) return 1; let n = 0; if (rand) shuffle(bc);
  for (const v of bc) { g[best] = v; n += sdSolve(g, limit - n, rand); if (n >= limit) { if (limit === 1) return n; break; } } if (n === 0 || limit > 1) g[best] = 0; return n;
}
function sdMake(clues) {
  const sol = new Array(81).fill(0); sdSolve(sol, 1, true);
  const g = sol.slice(); let filled = 81;
  for (const i of shuffle([...Array(81).keys()])) { if (filled <= clues) break; const v = g[i]; g[i] = 0; const t = g.slice(); if (sdSolve(t, 2, false) !== 1) g[i] = v; else filled--; }
  return { g, sol };
}
defGame({
  id: 'sudoku', name: 'Sudoku', icon: '✍️', cat: 'strategie', min: 1, max: 4, humans: [1, 1], target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#5c6bc0', '#1a237e'],
  tag: 'Seul, ou en course en ligne',
  how: 'Remplis la grille : chaque ligne, chaque colonne et chaque carré de 3×3 doit contenir les chiffres de 1 à 9, une seule fois. Touche une case, puis un chiffre en bas. Les erreurs s’affichent en rouge. À plusieurs (en ligne ou contre des robots), c’est une course : le premier qui complète sa grille gagne !',
  init(st) { st.H = stretchH(40, 2); st.lv = 0; },
  round(st) { const P = sdMake([34, 30, 27][st.lv % 3]); st.g0 = P.g; st.sol = P.sol; st.ps = {}; for (const p of st.players) { st.ps[p.seat] = { u: P.g.slice(), err: 0, sel: -1 }; p.prog = 0; p.fin = 0; } st.t = 0; st.total = P.g.filter((v) => !v).length; },
  geo(st) { const cs = 106, y0 = 150; return { cs, x0: 500 - cs * 4.5, y0, py: y0 + cs * 9 + 40 }; },
  finish(st, p) { p.fin = 1; if (st.players.length === 1) { st.over = true; win(st, [p.seat], '🏆 Grille finie en ' + Math.floor(st.t / 60) + ' min ' + Math.floor(st.t % 60) + ' s', 4); } else { st.over = true; win(st, [p.seat], pname(st, p.seat) + ' finit sa grille en premier !', 4); } },
  update(st, dt, pr, held, taps) {
    if (!st.ps || st.phase !== 'play') return;
    st.t += dt; pzBots(st, dt, st.total, (p) => this.finish(st, p)); if (st.phase !== 'play') return;
    const G = this.geo(st);
    for (const t of taps) {
      const s = t.seat >= 0 ? t.seat : pzViewSeat(st), P = st.ps[s], p = st.players[s]; if (!P || p.bot) continue;
      const cx = Math.floor((t.x - G.x0) / G.cs), cy = Math.floor((t.y - G.y0) / G.cs);
      if (cx >= 0 && cy >= 0 && cx < 9 && cy < 9) { P.sel = cy * 9 + cx; fx('tap'); continue; }
      for (let k = 0; k < 10; k++) { const bx = 30 + (k % 5) * 190, by = G.py + ((k / 5) | 0) * 140; if (t.x > bx && t.x < bx + 175 && t.y > by && t.y < by + 125 && P.sel >= 0 && !st.g0[P.sel]) {
        const v = k === 9 ? 0 : k + 1; P.u[P.sel] = v; if (v && v !== st.sol[P.sel]) { P.err++; fx('bad'); } else fx('pop');
        p.prog = P.u.filter((x, i) => !st.g0[i] && x === st.sol[i]).length; if (p.prog >= st.total) this.finish(st, p); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#f5f3ec'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.ps) return;
    const vs = pzViewSeat(st), P = st.ps[vs], G = this.geo(st), cs = G.cs;
    pzBar(c, st, st.total, (p) => p.prog || 0);
    if (!P) return;
    const sv = P.sel >= 0 ? P.u[P.sel] : 0;
    for (let i = 0; i < 81; i++) {
      const r = (i / 9) | 0, k = i % 9, x = G.x0 + k * cs, y = G.y0 + r * cs, sr = (P.sel / 9) | 0, sc = P.sel % 9, rel = P.sel >= 0 && (r === sr || k === sc || ((r / 3) | 0) === ((sr / 3) | 0) && ((k / 3) | 0) === ((sc / 3) | 0));
      c.fillStyle = i === P.sel ? '#ffe08a' : sv && P.u[i] === sv ? '#ffd0a8' : rel ? '#e6ecf7' : '#fff'; c.fillRect(x, y, cs, cs);
      const v = P.u[i]; if (v) { c.fillStyle = st.g0[i] ? '#1a237e' : v !== st.sol[i] ? '#e53935' : '#3f7fd8'; c.font = `${st.g0[i] ? 900 : 700} ${cs * 0.55}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v, x + cs / 2, y + cs / 2 + 3); }
    }
    for (let k = 0; k <= 9; k++) { c.strokeStyle = '#1a237e'; c.lineWidth = k % 3 ? 1.5 : 5; c.beginPath(); c.moveTo(G.x0 + k * cs, G.y0); c.lineTo(G.x0 + k * cs, G.y0 + 9 * cs); c.moveTo(G.x0, G.y0 + k * cs); c.lineTo(G.x0 + 9 * cs, G.y0 + k * cs); c.stroke(); }
    for (let k = 0; k < 10; k++) { const left = 9 - P.u.filter((x, i) => x === k + 1 && x === st.sol[i]).length; cBtn(c, { x: 30 + (k % 5) * 190, y: G.py + ((k / 5) | 0) * 140, w: 175, h: 125, label: k === 9 ? '⌫' : String(k + 1), fs: 54, col: k === 9 ? '#cfd6e0' : left <= 0 ? '#e0e0e0' : '#ffd84a' }); }
    c.fillStyle = '#555'; c.font = `800 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⏱ ' + Math.floor(st.t / 60) + ':' + String(Math.floor(st.t % 60)).padStart(2, '0') + '   ·   erreurs : ' + P.err, 500, G.py + 310);
  },
});

/* ---------- MOTS CROISÉS EXPRESS ---------- */
const MC_DICO = 'CHAT:Animal qui miaule|CHIEN:Meilleur ami de l’homme|SOLEIL:Il brille le jour|LUNE:Elle éclaire la nuit|POMME:Fruit croqué par Blanche-Neige|BANANE:Fruit jaune des singes|ECOLE:On y apprend à lire|LIVRE:On le lit page après page|MAISON:On y habite|VOITURE:Elle roule sur la route|VELO:Deux roues et des pédales|AVION:Il vole avec des passagers|BATEAU:Il flotte sur l’eau|TRAIN:Il roule sur des rails|PIANO:Touches noires et blanches|GUITARE:Instrument à six cordes|TAMBOUR:On tape dessus en rythme|NEIGE:Flocons blancs de l’hiver|PLUIE:Elle tombe des nuages|NUAGE:Il cache le soleil|OCEAN:Immense étendue d’eau salée|RIVIERE:Cours d’eau|MONTAGNE:Les Alpes en sont pleines|FORET:Beaucoup d’arbres ensemble|ARBRE:Il a des racines et des branches|FLEUR:La rose en est une|ABEILLE:Elle fait le miel|PAPILLON:Ancienne chenille|LAPIN:Il adore les carottes|CHEVAL:On le monte au galop|VACHE:Elle donne du lait|COCHON:Il fait groin groin|MOUTON:Il donne de la laine|POULE:Elle pond des œufs|CANARD:Il fait coin coin|LION:Roi de la savane|TIGRE:Grand félin rayé|ELEPHANT:Il a une trompe|GIRAFE:Animal au très long cou|SINGE:Il grimpe aux arbres|SERPENT:Il rampe et siffle|TORTUE:Elle porte sa maison|REQUIN:Poisson aux dents redoutables|BALEINE:Le plus grand animal marin|DAUPHIN:Mammifère marin joueur|PIZZA:Spécialité italienne ronde|GATEAU:On souffle les bougies dessus|FROMAGE:Le camembert en est un|PAIN:La baguette en est un|BEURRE:On l’étale sur la tartine|CAFE:Boisson noire du matin|LAIT:Boisson blanche|SUCRE:Il adoucit le café|CHOCOLAT:Friandise au cacao|FRAISE:Fruit rouge du printemps|CERISE:Petit fruit rouge à noyau|ORANGE:Fruit et couleur|CITRON:Fruit jaune et acide|TOMATE:Rouge, dans la ratatouille|CAROTTE:Légume orange|SALADE:Feuilles vertes en vinaigrette|SOUPE:On la mange chaude à la cuillère|HIVER:Saison froide|NOEL:Fête du 25 décembre|ROI:Il porte une couronne|REINE:Épouse du roi|CHATEAU:Demeure du roi|PIRATE:Il cherche des trésors|TRESOR:Coffre plein d’or|ROBOT:Machine qui imite l’humain|FUSEE:Elle part dans l’espace|ETOILE:Elle brille dans le ciel nocturne|PLANETE:La Terre en est une|MER:La Méditerranée en est une|PLAGE:Sable au bord de l’eau|SABLE:Grains de la plage|VAGUE:La mer en fait|ILE:Terre entourée d’eau|PONT:Il enjambe la rivière|ROUTE:Les voitures y roulent|VILLE:Paris en est une|PARIS:Capitale de la France|ROME:Capitale de l’Italie|FRANCE:Pays de la tour Eiffel|JOUET:Cadeau d’enfant|BALLON:On joue au foot avec|DOMINO:Pièce à points|HORLOGE:Elle donne l’heure|LAMPE:Elle éclaire la pièce|CHAISE:On s’assoit dessus|TABLE:On mange dessus|LIT:On dort dedans|PORTE:On l’ouvre pour entrer|FENETRE:On regarde dehors à travers|CLE:Elle ouvre la serrure|STYLO:On écrit avec|CRAYON:Il se taille|GOMME:Elle efface|CAHIER:On écrit dedans à l’école|MUSIQUE:Art des sons|DANSE:On la fait en rythme|CHANSON:Elle a des couplets|FILM:On le regarde au cinéma|JARDIN:On y plante des légumes|NID:Maison de l’oiseau|OEUF:La poule le pond|LOUP:Il hurle à la lune|OURS:Il raffole du miel|RENARD:Animal rusé au pelage roux|HIBOU:Oiseau de nuit|ZEBRE:Cheval rayé|KOALA:Il mange de l’eucalyptus|PINGOUIN:Oiseau en smoking|FOOT:Sport du ballon rond|TENNIS:Sport de raquette|SKI:Sport de glisse sur neige|PISCINE:On y nage|VACANCES:Pas d’école !|CADEAU:On le déballe|BOUGIE:Elle brûle sur le gâteau|SORCIERE:Elle vole sur un balai|FANTOME:Il fait bouh|DRAGON:Il crache du feu|FEE:Elle a une baguette magique|NUIT:Le contraire du jour|MATIN:Début de la journée|SOIR:Fin de la journée|ARGENT:On paie avec|TELEPHONE:On appelle avec|ORDINATEUR:On y tape au clavier|RADIO:On l’écoute|CIRQUE:Clowns et acrobates|CLOWN:Il a un nez rouge|MAGIE:Tours de passe-passe'.split('|').map((x) => x.split(':'));
function mcMake() {
  const W = 11, H = 13, G = new Array(W * H).fill(''), words = [], pool = shuffle(MC_DICO.filter(([w]) => w.length >= 3 && w.length <= 9));
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : G[y * W + x]);
  const fit = (w, x, y, d) => { // d : 0 horizontal, 1 vertical
    const dx = d ? 0 : 1, dy = d ? 1 : 0; let cross = 0;
    if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
    for (let i = 0; i < w.length; i++) { const X = x + dx * i, Y = y + dy * i, v = at(X, Y); if (v === null) return -1; if (v) { if (v !== w[i]) return -1; cross++; } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1; }
    return cross;
  };
  const put = (w, x, y, d, clue) => { for (let i = 0; i < w.length; i++) G[(y + (d ? i : 0)) * W + x + (d ? 0 : i)] = w[i]; words.push({ w, x, y, d, clue }); };
  const first = pool.find(([w]) => w.length >= 6 && w.length <= 9); put(first[0], Math.floor((W - first[0].length) / 2), 5, 0, first[1]);
  for (const [w, clue] of pool) {
    if (words.length >= 10) break; if (words.some((o) => o.w === w)) continue;
    let best = null; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const d of [0, 1]) { const f = fit(w, x, y, d); if (f > 0 && (!best || f > best.f || (f === best.f && Math.random() < 0.3))) best = { x, y, d, f }; }
    if (best) put(w, best.x, best.y, best.d, clue);
  }
  // numérotation
  const starts = [...new Set(words.map((o) => o.y * W + o.x))].sort((a, b) => a - b); words.forEach((o) => (o.n = starts.indexOf(o.y * W + o.x) + 1)); words.sort((a, b) => a.n - b.n || a.d - b.d);
  return { W, H, G, words, total: G.filter((v) => v).length };
}
const MC_KEYS = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN⌫'];
defGame({
  id: 'motscroises', name: 'Mots croisés express', icon: '✏️', cat: 'strategie', min: 1, max: 4, humans: [1, 1], target: 1e9, input: 'tap', fixedView: true, noCorners: true,
  grad: ['#26a69a', '#004d40'],
  tag: 'Une grille neuve à chaque partie',
  how: 'Une petite grille de mots croisés est fabriquée à chaque partie. Touche une case : la définition du mot s’affiche ; touche-la encore pour passer du mot horizontal au mot vertical. Tape les lettres avec le clavier en bas (pas d’accents). Les mauvaises lettres s’affichent en rouge. À plusieurs, en ligne ou contre des robots : le premier qui remplit sa grille gagne !',
  init(st) { st.H = stretchH(40, 2); },
  round(st) { st.P = mcMake(); st.ps = {}; for (const p of st.players) { st.ps[p.seat] = { u: st.P.G.map(() => ''), sel: -1, d: 0 }; p.prog = 0; p.fin = 0; } st.t = 0; },
  geo(st) { const P = st.P, cs = Math.min(84, 940 / P.W, ((st.H || 1000) - 760) / P.H); return { cs, x0: 500 - (cs * P.W) / 2, y0: 130 }; },
  wordAt(st, i, d) { const P = st.P, x = i % P.W, y = (i / P.W) | 0; return P.words.find((o) => o.d === d && (d ? o.x === x && y >= o.y && y < o.y + o.w.length : o.y === y && x >= o.x && x < o.x + o.w.length)); },
  finish(st, p) { p.fin = 1; st.over = true; win(st, [p.seat], st.players.length === 1 ? '🏆 Grille finie en ' + Math.floor(st.t) + ' s !' : pname(st, p.seat) + ' remplit sa grille en premier !', 4); },
  type(st, s, ch) {
    const S = st.ps[s], P = st.P, p = st.players[s]; if (S.sel < 0) return; const w = this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d); if (!w) return; S.d = w.d;
    const step = (k) => { const x = S.sel % P.W + (w.d ? 0 : k), y = ((S.sel / P.W) | 0) + (w.d ? k : 0), j = y * P.W + x; if (x >= w.x && y >= w.y && (w.d ? y < w.y + w.w.length : x < w.x + w.w.length)) S.sel = j; };
    if (ch === '⌫') { if (!S.u[S.sel]) step(-1); S.u[S.sel] = ''; fx('tap'); }
    else { S.u[S.sel] = ch; fx(ch === P.G[S.sel] ? 'pop' : 'bad'); step(1); }
    p.prog = S.u.filter((v, i) => v && v === P.G[i]).length; if (p.prog >= P.total) this.finish(st, p);
  },
  kbRect(st, r, k) { const H = st.H || 1000, row = MC_KEYS[r], kw = r === 2 ? 118 : 94, x0 = 500 - (row.length * kw) / 2; return [x0 + k * kw + 3, H - 330 + r * 105, kw - 6, 95]; },
  update(st, dt, pr, held, taps) {
    if (!st.P || st.phase !== 'play') return;
    st.t += dt; pzBots(st, dt, st.P.total, (p) => this.finish(st, p)); if (st.phase !== 'play') return;
    const G = this.geo(st), P = st.P;
    for (const t of taps) {
      const s = t.seat >= 0 ? t.seat : pzViewSeat(st), S = st.ps[s]; if (!S || st.players[s].bot) continue;
      const cx = Math.floor((t.x - G.x0) / G.cs), cy = Math.floor((t.y - G.y0) / G.cs);
      if (cx >= 0 && cy >= 0 && cx < P.W && cy < P.H && P.G[cy * P.W + cx]) { const i = cy * P.W + cx; if (S.sel === i) S.d = 1 - S.d; else { S.sel = i; if (!this.wordAt(st, i, S.d)) S.d = 1 - S.d; } fx('tap'); return; }
      for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); if (t.x > x && t.x < x + w && t.y > y && t.y < y + h) { this.type(st, s, MC_KEYS[r][k]); return; } }
    }
  },
  draw(c, st) {
    const H = st.H || 1000; c.fillStyle = '#eef6f4'; c.fillRect(0, 0, 1000, Math.max(1000, H)); if (!st.P) return;
    const P = st.P, G = this.geo(st), cs = G.cs, vs = pzViewSeat(st), S = st.ps[vs];
    pzBar(c, st, P.total, (p) => p.prog || 0); if (!S) return;
    const cur = S.sel >= 0 ? this.wordAt(st, S.sel, S.d) || this.wordAt(st, S.sel, 1 - S.d) : null;
    for (let i = 0; i < P.W * P.H; i++) {
      const x = G.x0 + (i % P.W) * cs, y = G.y0 + ((i / P.W) | 0) * cs; if (!P.G[i]) continue;
      const inCur = cur && (cur.d ? i % P.W === cur.x && ((i / P.W) | 0) >= cur.y && ((i / P.W) | 0) < cur.y + cur.w.length : ((i / P.W) | 0) === cur.y && i % P.W >= cur.x && i % P.W < cur.x + cur.w.length);
      c.fillStyle = i === S.sel ? '#ffe08a' : inCur ? '#c8ece6' : '#fff'; c.fillRect(x, y, cs, cs); c.strokeStyle = '#00695c'; c.lineWidth = 2; c.strokeRect(x, y, cs, cs);
      const w = P.words.find((o) => o.y * P.W + o.x === i); if (w) { c.fillStyle = '#00695c'; c.font = `800 ${cs * 0.26}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(w.n, x + 3, y + 2); }
      if (S.u[i]) { c.fillStyle = S.u[i] === P.G[i] ? '#1a3d38' : '#e53935'; c.font = `900 ${cs * 0.6}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.u[i], x + cs / 2, y + cs / 2 + 3); }
    }
    const cy = G.y0 + P.H * cs + 20; c.fillStyle = '#00695c'; rr(c, 30, cy, 940, 110, 24); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (cur) { c.font = `900 30px ${FONT}`; c.fillText(cur.n + (cur.d ? ' ↓ ' : ' → ') + cur.clue, 500, cy + 42, 900); c.font = `800 24px ${FONT}`; c.fillText('(' + cur.w.length + ' lettres)', 500, cy + 82); } else { c.font = `800 28px ${FONT}`; c.fillText('Touche une case pour voir sa définition', 500, cy + 55); }
    for (let r = 0; r < 3; r++) for (let k = 0; k < MC_KEYS[r].length; k++) { const [x, y, w, h] = this.kbRect(st, r, k); cBtn(c, { x, y, w, h, label: MC_KEYS[r][k], fs: 40, col: MC_KEYS[r][k] === '⌫' ? '#cfd6e0' : '#fff' }); }
  },
});

/* ---------- SUPER RUN (plateformes à plusieurs) ---------- */
function srEm(c, e, x, y, z, r) { c.fillStyle = '#000'; emoji(c, e, x, y, z, r); }
const SR_T = 60, SR_ROWS = 15, SR_G = 2900, SR_AN = ['🦊', '🐼', '🐸', '🐷', '🐰', '🐯', '🐶', '🐱', '🐵', '🐨', '🦁', '🐧'];
defGame({
  id: 'superrun', name: 'Super Run', icon: '🐾', cat: 'modernes', min: 1, max: 4, target: 3, orient: 'landscape', board: [1600, 900], layout: 'full', fixedView: true, input: 'raw', noCorners: true,
  grad: ['#5ec8ff', '#e84a3a'],
  tag: 'La course de plateformes à plusieurs',
  how: 'Tout le monde court sur le même parcours, l’écran suit le premier. Chacun choisit d’abord son animal. Un seul bouton : touche pour sauter, plus tu gardes le doigt appuyé, plus le saut est haut et long : petite pression = petit saut, appui long = grand saut. Retouche en l’air pour un double saut ! Saute par-dessus les trous et les tuyaux, écrase les hérissons en leur sautant dessus (les toucher de face te sonne), ramasse les pièces. Si tu tombes dans un trou ou si tu sors de l’écran par la gauche, tu perds une vie. Le dernier coureur encore en jeu gagne la manche. Seul : va le plus loin possible !',
  init(st) { st.anim = {}; st.pickI = 0; st.pk = st.players.length ? 'pick' : 'run'; st._pt = 0.8; },
  round(st) {
    st.col = {}; st.gen = 0; st.cam = 0; st.en = []; st.t = 0; st.seed = ri(1, 1e6); st._rs = st.seed;
    for (let i = 0; i < 40; i++) this.genCol(st);
    st.players.forEach((p, i) => Object.assign(p, { x: 200 + i * 60, y: 600, vx: 0, vy: 0, on: 0, jt: 0, stun: 0, inv: 0, lives: st.players.length === 1 ? 3 : 2, alive: 1, coins: 0, dist: 0, dead: 0 }));
  },
  rnd(st) { st._rs = (st._rs * 16807) % 2147483647; return st._rs / 2147483647; },
  genCol(st) { // génère la colonne suivante par petits segments
    const k = st.gen++, R = () => this.rnd(st);
    if (!st.seg || st.seg.left <= 0) { const t = k < 12 ? 'flat' : ['flat', 'flat', 'gap', 'pipe', 'plat', 'stairs', 'coins', 'gap2'][Math.floor(R() * 8)]; st.seg = { t, left: { flat: 5, gap: 2 + Math.floor(R() * 2), gap2: 3, pipe: 4, plat: 6, stairs: 7, coins: 6 }[t], i: 0, h: 12 }; if (t === 'flat' && k >= 12 && R() < 0.5) st.en.push({ x: (k + 3) * SR_T, y: 12 * SR_T - 40, vx: -90, dead: 0 }); }
    const S = st.seg, c = new Array(SR_ROWS).fill('.'), ground = (top) => { for (let y = top; y < SR_ROWS; y++) c[y] = 'G'; };
    if (S.t === 'gap' || (S.t === 'gap2' && S.i === 1)) {} // trou
    else if (S.t === 'gap2') { ground(12); }
    else ground(12);
    if (S.t === 'pipe' && (S.i === 1 || S.i === 2)) { c[10] = 'P'; c[11] = 'P'; }
    if (S.t === 'plat' && S.i >= 1 && S.i <= 4) { c[8] = S.i === 2 ? 'Q' : 'B'; c[6] = S.i === 3 ? 'C' : '.'; if (S.i === 2) { for (let y = 12; y < SR_ROWS; y++) c[y] = '.'; } }
    if (S.t === 'stairs') { const h = S.i < 4 ? S.i : 7 - S.i; for (let y = 12 - h; y < 12; y++) c[y] = 'G'; }
    if (S.t === 'coins' && S.i >= 1 && S.i <= 4) c[9] = 'C';
    if (S.t === 'gap' && S.i === 0) c[8] = 'C';
    S.i++; S.left--; st.col[k] = c.join('');
  },
  tile(st, x, y) { const c = st.col[Math.floor(x / SR_T)]; if (!c) return '.'; const r = Math.floor(y / SR_T); return r < 0 || r >= SR_ROWS ? '.' : c[r]; },
  solid(t) { return t === 'G' || t === 'B' || t === 'P' || t === 'Q'; },
  kill(st, p, why) {
    p.lives--; p.dead = 1; fx('fall'); p.fb = { txt: why, t: 1.2 };
    if (p.lives <= 0) { p.alive = 0; const al = st.players.filter((q) => q.alive); if (st.players.length === 1) { st.over = true; win(st, [], Math.floor(p.dist / SR_T) + ' m · ' + p.coins + ' pièces', 3.5); return; } if (al.length <= 1) { win(st, al.map((q) => q.seat), al.length ? pname(st, al[0].seat) + ' est le dernier coureur !' : 'Égalité', 2.8); } return; }
    // réapparition au milieu de l'écran, au-dessus du sol
    let x = st.cam + 700; for (let k = 0; k < 20; k++) { const c = st.col[Math.floor(x / SR_T)]; if (c && c[12] === 'G') break; x += SR_T; }
    Object.assign(p, { x, y: 200, vx: 0, vy: 0, inv: 1.6, dead: 0, stun: 0 });
  },
  pickOrder(st) { return st.players.map((p) => p.seat); },
  pickRect(i) { return [160 + (i % 6) * 220, 260 + Math.floor(i / 6) * 230, 190, 190]; },
  pick(st, s, a) { if (Object.values(st.anim).includes(a)) return; st.anim[s] = a; fx('pop'); st.pickI++; if (st.pickI >= st.players.length) { st.pk = 'run'; st.t = 0; } st._pt = rnd(0.5, 0.9); },
  corner(s) { return [[110, 790], [1490, 110], [110, 110], [1490, 790]][s]; },
  whoAt(st, ev) { if (ev.seat >= 0) return ev.seat; let best = -1, bd = 1e9; for (const p of st.players) { if (p.bot) continue; const [cx, cy] = this.corner(p.seat), d = dist(ev.x, ev.y, cx, cy); if (d < bd) { bd = d; best = p.seat; } } return best; },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.col || st.phase !== 'play') return;
    st._hp = st._hp || {}; const hd = {}; pr = [];
    for (const ev of raw || []) {
      if (ev.ty === 'kd' || ev.ty === 'ku') { const s = ev.seat >= 0 ? ev.seat : (st.players.find((q) => !q.bot) || {}).seat; if (s === undefined) continue; if (ev.ty === 'kd') { pr.push(s); st._hp['k' + s] = s; } else delete st._hp['k' + s]; taps = (taps || []); continue; }
      const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { if (st.pk === 'pick') { (taps = taps || []).push({ x: ev.x, y: ev.y, seat: ev.seat }); continue; } const s = this.whoAt(st, ev); if (s >= 0) { pr.push(s); st._hp[key] = s; } }
      else if (ev.ty === 'u') delete st._hp[key];
    }
    for (const k in st._hp) hd[st._hp[k]] = 1; held = hd;
    if (st.pk === 'pick') {
      const s = this.pickOrder(st)[st.pickI], p = st.players[s], free = SR_AN.filter((a) => !Object.values(st.anim).includes(a));
      if (p.bot) { st._pt -= dt; if (st._pt <= 0) this.pick(st, s, free.includes(p.emo) ? p.emo : pick(free)); return; }
      for (const tp of taps || []) { if (tp.seat !== undefined && tp.seat >= 0 && tp.seat !== s) continue; SR_AN.forEach((a, i) => { const [x, y, w, h] = this.pickRect(i); if (tp.x > x && tp.x < x + w && tp.y > y && tp.y < y + h) this.pick(st, s, a); }); }
      return;
    }
    st.t += dt;
    const al = st.players.filter((q) => q.alive), lead = Math.max(...al.map((q) => q.x));
    st.cam = Math.max(st.cam, lead - 650, st.cam + dt * Math.min(220, 60 + st.t * 4));
    while (st.gen * SR_T < st.cam + 2200) this.genCol(st);
    for (const k in st.col) if (+k * SR_T < st.cam - 400) delete st.col[k];
    st.en = st.en.filter((e) => e.x > st.cam - 200 && !(e.dead > 1));
    for (const e of st.en) { if (e.dead) { e.dead += dt * 2; continue; } const nx = e.x + e.vx * dt; if (this.solid(this.tile(st, nx + Math.sign(e.vx) * 26, e.y)) || !this.solid(this.tile(st, nx + Math.sign(e.vx) * 26, e.y + 40))) e.vx = -e.vx; else e.x = nx; }
    for (const p of st.players) {
      if (!p.alive) continue;
      if (p.fb) { p.fb.t -= dt; if (p.fb.t <= 0) p.fb = null; }
      p.inv = Math.max(0, p.inv - dt); p.stun = Math.max(0, p.stun - dt);
      let jump = pr.includes(p.seat), hold = held[p.seat];
      if (p.bot) { // regarde devant : trou, mur, champignon
        const ahead = (d) => this.solid(this.tile(st, p.x + d, p.y + 10)), groundAt = (d) => this.solid(this.tile(st, p.x + d, p.y + 40));
        const err = [0, 0.25, 0.1, 0.02][p.bot]; p._hold = Math.max(0, (p._hold || 0) - dt);
        if (p.on) { const gap = !groundAt(55) || !groundAt(80), wall = ahead(70) || this.solid(this.tile(st, p.x + 70, p.y - 30)), foe = st.en.some((e) => !e.dead && e.x - p.x > 20 && e.x - p.x < 150 && Math.abs(e.y - p.y) < 50); if ((gap || wall || foe) && Math.random() > err) { jump = true; p._hold = (gap || wall ? 0.22 : 0.08) * (1 - Math.random() * err * 2.5); } /* les robots dosent leur appui plus ou moins bien */ }
        if (!p.on && p.dj && p.vy > 150 && (p.coy || 0) <= 0 && Math.random() > err * 3) { let fl = false; for (let r = 1; r < 5; r++) if (this.solid(this.tile(st, p.x + 40, p.y + r * SR_T - 20))) fl = true; if (!fl) { jump = true; p._hold = 0.18 * (1 - Math.random() * err * 2.5); } } /* robots : double saut au-dessus du vide */
        hold = p._hold > 0;
      }
      if (p.stun <= 0) p.vx = 400 + Math.min(220, st.t * 1.5); else p.vx = 0;
      // saut tolérant : appui mémorisé 0,2 s (pris à l'atterrissage) et saut encore possible 0,15 s après avoir quitté le sol
      if (jump) p.buf = 0.2; else p.buf = Math.max(0, (p.buf || 0) - dt);
      p.coy = p.on ? 0.15 : Math.max(0, (p.coy || 0) - dt);
      if (p.buf > 0 && (p.on || p.coy > 0) && !(p.vy < 0 && !p.on)) { p.vy = -560; p.on = 0; p.coy = 0; p.buf = 0; p.jt = 0; p.dj = 1; fx('bounce'); }
      else if (jump && !p.on && p.coy <= 0 && p.dj) { p.vy = -560; p.buf = 0; p.jt = 0; p.dj = 0; p.spin = 0.35; fx('pop'); } /* double saut : un 2e appui en l'air relance (lui aussi dosable) */
      p.spin = Math.max(0, (p.spin || 0) - dt);
      p.jt += dt; const g = hold && p.vy < 0 && p.jt < 0.22 ? 0 : SR_G; /* durée de l'appui : petit saut (1 case) → grand saut (3 cases) */ p.vy = Math.min(1500, p.vy + g * dt);
      // déplacement horizontal
      const hw = 18, hh = 50; let nx = p.x + p.vx * dt;
      if (this.solid(this.tile(st, nx + hw, p.y - 4)) || this.solid(this.tile(st, nx + hw, p.y - hh + 4))) nx = Math.floor((nx + hw) / SR_T) * SR_T - hw - 0.1;
      p.x = nx;
      let ny = p.y + p.vy * dt; p.on = 0;
      if (p.vy > 0) { if (this.solid(this.tile(st, p.x - hw + 2, ny)) || this.solid(this.tile(st, p.x + hw - 2, ny))) { ny = Math.floor(ny / SR_T) * SR_T; p.vy = 0; p.on = 1; p.dj = 1; } }
      else if (this.solid(this.tile(st, p.x, ny - hh))) { const r = Math.floor((ny - hh) / SR_T), cx = Math.floor(p.x / SR_T); if (st.col[cx] && st.col[cx][r] === 'Q') { st.col[cx] = st.col[cx].slice(0, r) + 'B' + st.col[cx].slice(r + 1); p.coins += 3; fx('good'); } ny = (r + 1) * SR_T + hh; p.vy = 60; }
      p.y = ny;
      // pièces
      for (const [ox, oy] of [[0, -10], [0, -40]]) { const cx = Math.floor((p.x + ox) / SR_T), r = Math.floor((p.y + oy) / SR_T), c = st.col[cx]; if (c && c[r] === 'C') { st.col[cx] = c.slice(0, r) + '.' + c.slice(r + 1); p.coins++; fx('pop'); } }
      // champignons
      for (const e of st.en) { if (e.dead || Math.abs(e.x - p.x) > 42 || Math.abs(e.y - (p.y - 25)) > 45) continue; if (p.vy > 100 && p.y - 25 < e.y - 10) { e.dead = 0.01; p.vy = -700; fx('hit'); p.coins++; } else if (!p.inv && !p.stun) { p.stun = 0.7; p.inv = 1; fx('bad'); } }
      p.dist = Math.max(p.dist, p.x);
      if (p.y > SR_ROWS * SR_T + 80) { this.kill(st, p, 'Tombé !'); if (st.phase !== 'play') return; }
      else if (p.x < st.cam - 20) { this.kill(st, p, 'Distancé !'); if (st.phase !== 'play') return; }
    }
  },
  draw(c, st) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#4fb3f6'); g.addColorStop(0.7, '#bfe8ff'); g.addColorStop(1, '#e8f7ff'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    const cam = st.cam || 0;
    c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 6; i++) { const x = ((i * 420 - cam * 0.2) % 2400 + 2400) % 2400 - 300, y = 90 + (i % 3) * 60; c.beginPath(); c.ellipse(x, y, 70, 30, 0, 0, TAU); c.ellipse(x + 50, y - 18, 56, 34, 0, 0, TAU); c.ellipse(x + 100, y, 64, 28, 0, 0, TAU); c.fill(); }
    for (const [k, col, h, w] of [[0.25, '#9fd8a8', 330, 380], [0.45, '#6cc27a', 250, 300]]) { c.fillStyle = col; for (let i = 0; i < 7; i++) { const x = ((i * w * 1.3 - cam * k) % (w * 9) + w * 9) % (w * 9) - w; c.beginPath(); c.ellipse(x, 760, w, h, 0, Math.PI, TAU); c.fill(); } }
    if (!st.col) return;
    if (st.pk === 'pick') {
      const s = this.pickOrder(st)[st.pickI], p = st.players[s]; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, 1600, 900);
      c.fillStyle = '#fff'; c.font = `900 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐾 Choisissez vos animaux', 800, 110);
      c.font = `900 36px ${FONT}`; c.fillStyle = SEATS[s].c; c.fillText((p.bot ? '🤖 ' : '') + p.name + (p.bot ? ' choisit…' : ', touche ton animal !'), 800, 190);
      SR_AN.forEach((a, i) => { const [x, y, w, h] = this.pickRect(i), own = Object.keys(st.anim).find((k) => st.anim[k] === a); c.fillStyle = own !== undefined ? SEATS[+own].c : 'rgba(255,255,255,.9)'; rr(c, x, y, w, h, 34); c.fill(); srEm(c, a, x + w / 2, y + h / 2, 120, 0); if (own !== undefined) { c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.fillText(st.players[+own].name.slice(0, 8), x + w / 2, y + h - 18); } });
      return;
    }
    c.save(); c.translate(-cam, 0);
    const c0 = Math.floor(cam / SR_T) - 1;
    for (let k = c0; k < c0 + 30; k++) { const col = st.col[k]; if (!col) continue; for (let r = 0; r < SR_ROWS; r++) { const tl = col[r], x = k * SR_T, y = r * SR_T; if (tl === '.') continue;
      if (tl === 'G') { const top = col[r - 1] !== 'G'; const dg = c.createLinearGradient(0, y, 0, y + SR_T); dg.addColorStop(0, '#a8693a'); dg.addColorStop(1, '#8a5228'); c.fillStyle = dg; c.fillRect(x, y, SR_T + 1, SR_T + 1); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(x + 18 + (k * 7) % 20, y + 36, 5, 0, TAU); c.arc(x + 44, y + 18 + (k * 5) % 20, 4, 0, TAU); c.fill(); if (top) { c.fillStyle = '#5fc04a'; c.fillRect(x, y, SR_T + 1, 20); c.fillStyle = '#7ad65e'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(x + 8 + q * 15, y + 18, 9, 0, Math.PI); c.fill(); } c.fillStyle = '#4aa638'; c.fillRect(x, y, SR_T + 1, 5); } }
      else if (tl === 'B') { c.fillStyle = '#d08a4a'; rr(c, x + 2, y + 2, SR_T - 4, SR_T - 4, 10); c.fill(); c.strokeStyle = '#8a5228'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 8, y + 22); c.lineTo(x + 52, y + 22); c.moveTo(x + 8, y + 40); c.lineTo(x + 52, y + 40); c.stroke(); }
      else if (tl === 'Q') { srEm(c, '🎁', x + 30, y + 30, 58, 0); }
      else if (tl === 'P') { const cap = col[r - 1] !== 'P'; c.fillStyle = '#7a4a24'; c.fillRect(x + 6, y, SR_T - 12, SR_T + 1); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 6, y, 10, SR_T); if (cap) { c.fillStyle = '#c8955a'; c.beginPath(); c.ellipse(x + 30, y + 4, 28, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#7a4a24'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + 30, y + 4, 16, 5, 0, 0, TAU); c.stroke(); } }
      else if (tl === 'C') { const sc = Math.abs(Math.sin(st.time * 4 + k)); c.fillStyle = '#ffd23d'; c.beginPath(); c.ellipse(x + 30, y + 30, 18 * sc + 4, 22, 0, 0, TAU); c.fill(); c.strokeStyle = '#c98f00'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x + 26, y + 24, 4 * sc + 1, 7, 0, 0, TAU); c.fill(); } } }
    for (const e of st.en) { const sq = e.dead ? 0.4 : 1; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(e.x, e.y + 40, 24, 6, 0, 0, TAU); c.fill(); c.save(); c.translate(e.x, e.y + 40); c.scale(e.vx > 0 ? -1 : 1, sq); srEm(c, '🦔', 0, -24 + Math.abs(Math.sin(st.time * 10 + e.x)) * -3, 60, 0); c.restore(); }
    for (const p of st.players) {
      if (!p.alive) continue; if (p.inv > 0 && Math.floor(p.inv * 12) % 2) continue;
      const a = (st.anim && st.anim[p.seat]) || p.emo, bob = p.on ? Math.abs(Math.sin(st.time * 18 + p.seat)) * 8 : 0, tilt = p.on ? Math.sin(st.time * 18 + p.seat) * 0.12 : clamp(p.vy / 2000, -0.3, 0.4);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(p.x, p.y - 2, 26, 7, 0, 0, TAU); c.fill();
      c.save(); c.translate(p.x, p.y - 34 - bob); c.rotate(tilt + (p.spin > 0 ? (1 - p.spin / 0.35) * TAU : 0)); if (p.spin > 0.2) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(-20 + q * 20, 40, 10 * (p.spin / 0.35), 0, TAU); c.fill(); } }
      c.strokeStyle = SEATS[p.seat].c; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 14); c.quadraticCurveTo(-30, 10 + Math.sin(st.time * 20) * 6, -44, 20 + Math.sin(st.time * 20) * 8); c.stroke();
      srEm(c, a, 0, 0, 72, 0); c.restore();
      if (p.stun > 0) srEm(c, '💫', p.x, p.y - 96, 30, 0);
      c.fillStyle = SEATS[p.seat].c; rr(c, p.x - 34, p.y - 112, 68, 22, 11); c.fill(); c.fillStyle = '#fff'; c.font = `900 16px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.bot ? '🤖' : p.name.slice(0, 6), p.x, p.y - 101);
      if (p.fb) { c.fillStyle = '#fff'; c.font = `900 26px ${FONT}`; c.fillText(p.fb.txt, p.x, p.y - 140); }
    }
    c.restore();
    st.players.forEach((p, i) => { const x = 330 + i * 240; c.fillStyle = p.alive ? SEATS[p.seat].c : 'rgba(0,0,0,.35)'; rr(c, x, 14, 225, 58, 18); c.fill(); srEm(c, p.alive ? (st.anim && st.anim[p.seat]) || p.emo : '💀', x + 30, 43, 34, 0); c.fillStyle = '#fff'; c.font = `900 24px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('❤️'.repeat(Math.max(0, p.lives)) + ' 🪙' + p.coins, x + 56, 44); });
    if (st.players.length === 1) { const p = st.players[0]; c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'right'; c.fillText(Math.floor(p.dist / SR_T) + ' m', 1560, 44); }
    for (const p of st.players) { if (p.bot || !p.alive || (E.mode !== 'local' && E.mySeat !== p.seat)) continue; const [x, y] = this.corner(p.seat); c.fillStyle = SEATS[p.seat].c + 'cc'; c.beginPath(); c.arc(x, y, 80, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); srEm(c, (st.anim && st.anim[p.seat]) || p.emo, x, y - 12, 54, 0); c.fillStyle = '#fff'; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillText('SAUTE', x, y + 50); }
  },
});

/* ---------- TIRS AU BUT ---------- */
defGame({
  id: 'tirsaubut', name: 'Penalties', icon: '🥅', cat: 'sports', min: 2, max: 2, target: 1, input: 'raw', fixedView: true, noCorners: true,
  grad: ['#2ecc71', '#145a32'],
  tag: 'Le tireur et le gardien, au doigt',
  how: 'Chacun tire à son tour et garde les buts à son tour, 5 tirs chacun puis mort subite. TIREUR : pose le doigt sur le ballon et lance-le vers le but d’un geste. La direction du geste vise ; plus il est rapide, plus la frappe est forte (mais moins précise) ; plus il est long, plus le ballon monte ; un geste courbé donne de l’EFFET au ballon. GARDIEN : fais un geste dans la zone du but pour plonger : la direction et la longueur décident jusqu’où et à quelle hauteur tu plonges. Tu peux anticiper… ou attendre le tir !',
  init(st) { st.H = stretchH(40, 2); st.sc = [[], []]; st.k = 0; },
  round(st) { st.shooter = st.k % 2; st.keeper = 1 - st.shooter; st.ball = null; st.kp = { u: 0, v: 0, tu: 0, tv: 0, t: -1 }; st.res = null; st.drag = {}; st._bt = rnd(1.2, 2); st._kb = null; },
  geo(st) { const H = st.H || 1000, gl = Math.min(620, H * 0.36); return { gl, gw: 360, gh: 250, bx: 500, by: H - 300, H }; },
  P(G, u, v) { return [G.bx + u * G.gw, G.gl - v * G.gh]; },
  shoot(st, dx, dy, len, spd, dev) {
    const pw = clamp(spd / 2600, 0.25, 1.2), err = 0.04 + Math.max(0, pw - 0.8) * 0.45, spin = clamp(dev * 2.6, -1, 1);
    let u = clamp(dx / Math.max(60, -dy) * 1.25, -1.8, 1.8) + (Math.random() - 0.5) * 2 * err, v = clamp((len - 140) / 380, 0, 1.6) + pw * 0.12 + (Math.random() - 0.5) * 2 * err;
    u += spin * 0.32; st.ball = { u, v, spin, T: 0.95 - pw * 0.42, t: 0, pw }; fx('hit');
  },
  dive(st, dx, dy) { if (st.kp.t >= 0) return; st.kp.tu = clamp(dx / 230, -1.15, 1.15); st.kp.tv = clamp(-dy / 260, 0, 1); st.kp.t = 0; fx('swish'); },
  resolve(st) {
    const b = st.ball, k = st.kp, kd = k.t >= 0 ? clamp(k.t / 0.38, 0, 1) : 0, ku = k.tu * kd, kv = k.tv * kd, d = Math.hypot((b.u - ku) * 1.1, b.v - (kv * 0.8 + 0.25));
    let r; if (Math.abs(b.u) > 1.03 || b.v > 1.04) r = b.v > 1.04 ? 'Au-dessus !' : 'À côté !'; else if (Math.abs(b.u) > 0.96 || b.v > 0.97) r = 'Sur le poteau !'; else if (d < 0.36 + (k.t < 0 ? 0.05 : 0)) r = 'Arrêté !'; else r = 'BUT !';
    const goal = r === 'BUT !'; st.sc[st.shooter].push(goal ? 1 : 0); st.res = { txt: r, t: 2.2, goal }; fx(goal ? 'goal' : r === 'Arrêté !' ? 'big' : 'bad');
  },
  over(st) {
    const [a, b] = st.sc, na = a.length, nb = b.length, sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0);
    if (na <= 5 && nb <= 5) { if (sa > sb + (5 - nb)) return 0; if (sb > sa + (5 - na)) return 1; if (na === 5 && nb === 5 && sa !== sb) return sa > sb ? 0 : 1; return -1; }
    if (na === nb && sa !== sb) return sa > sb ? 0 : 1; return -1;
  },
  update(st, dt, pr, held, taps, sticks, flicks, touch, raw) {
    if (!st.kp || st.phase !== 'play') return;
    const G = this.geo(st), sh = st.players[st.shooter], kp = st.players[st.keeper];
    if (st.res) { st.res.t -= dt; if (st.res.t <= 0) { const w = this.over(st); st.k++; if (w >= 0) { st.players[w].score = 1; st.over = true; win(st, [w], pname(st, w) + ' gagne la séance de tirs au but !', 4, false); return; } this.round(st); } return; }
    if (st.kp.t >= 0) st.kp.t += dt;
    for (const ev of raw) {
      if (ev.ty[0] === 'k') continue; const key = ev.seat + ':' + ev.id;
      if (ev.ty === 'd') { let role = ev.seat >= 0 ? (ev.seat === st.shooter ? 'S' : 'K') : (dist(ev.x, ev.y, G.bx, G.by) < 170 ? 'S' : ev.y < G.gl + 260 ? 'K' : null); if (role === 'S' && (sh.bot || st.ball || dist(ev.x, ev.y, G.bx, G.by) > 200)) role = null; if (role === 'K' && kp.bot) role = null; if (role) st.drag[key] = { role, pts: [[ev.x, ev.y]], t: st.time || 0, t0: performance.now() }; }
      else if (ev.ty === 'm') { const d = st.drag[key]; if (d) d.pts.push([ev.x, ev.y]); }
      else if (ev.ty === 'u') {
        const d = st.drag[key]; delete st.drag[key]; if (!d) continue; d.pts.push([ev.x, ev.y]); const [x0, y0] = d.pts[0], dx = ev.x - x0, dy = ev.y - y0, len = Math.hypot(dx, dy);
        if (d.role === 'S' && !st.ball && dy < -60) { const T = Math.max(0.05, (performance.now() - d.t0) / 1000); let dev = 0; for (const [x, y] of d.pts) { const c = ((x - x0) * dy - (y - y0) * dx) / Math.max(1, len); if (Math.abs(c) > Math.abs(dev)) dev = c; } this.shoot(st, dx, dy, len, len / T * 1.6, -dev / Math.max(1, len)); }
        else if (d.role === 'K' && len > 25) this.dive(st, dx, dy);
      }
    }
    // robots
    if (sh.bot && !st.ball) { st._bt -= dt; if (st._bt <= 0) { const side = pick([-1, 1]), lv = sh.bot; const u = side * rnd(0.45, 0.85), v = rnd(0.1, 0.8), err = [0, 0.22, 0.13, 0.07][lv]; st.ball = { u: u + rnd(-err, err), v: v + rnd(-err, err), spin: rnd(-0.5, 0.5), T: rnd(0.5, 0.75), t: 0, pw: 0.8 }; fx('hit'); } }
    if (kp.bot && st.ball && st.kp.t < 0) { if (st._kb === null) st._kb = rnd(...[[0, 0], [0.22, 0.38], [0.14, 0.26], [0.08, 0.16]][kp.bot]); st._kb -= dt; if (st._kb <= 0) { const read = Math.random() < [0, 0.4, 0.6, 0.75][kp.bot], b = st.ball, tu = read ? b.u : pick([-1, 1]) * rnd(0.3, 0.9), tv = read ? b.v : rnd(0, 0.6); st.kp.tu = clamp(tu + rnd(-0.15, 0.15), -1.15, 1.15); st.kp.tv = clamp(tv, 0, 1); st.kp.t = 0; } }
    if (st.ball) { st.ball.t += dt; if (st.ball.t >= st.ball.T) this.resolve(st); }
  },
  draw(c, st) {
    const G = this.geo(st), H = G.H; for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#2e9e4e' : '#36ad57'; c.fillRect(0, i * H / 14, 1000, H / 14 + 1); }
    if (!st.kp) return;
    // but et filet
    const [l, t] = this.P(G, -1, 1), [r, b0] = this.P(G, 1, 0); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(l, t, r - l, b0 - t);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let x = l; x <= r; x += 30) { c.beginPath(); c.moveTo(x, t); c.lineTo(x, b0); c.stroke(); } for (let y = t; y <= b0; y += 30) { c.beginPath(); c.moveTo(l, y); c.lineTo(r, y); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(l, b0); c.lineTo(l, t); c.lineTo(r, t); c.lineTo(r, b0); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, b0 + 4); c.lineTo(940, b0 + 4); c.stroke(); c.strokeRect(220, b0 + 4, 560, 170);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(G.bx, G.by + 40, 8, 0, TAU); c.fill();
    // gardien
    const k = st.kp, kd = k.t >= 0 ? clamp(k.t / 0.38, 0, 1) : 0, [kx, ky] = this.P(G, k.tu * kd, k.tv * kd * 0.8), ang = Math.atan2(-k.tv, k.tu || 0.0001) * kd * (Math.abs(k.tu) > 0.2 ? 1 : 0.3), col = SEATS[st.players[st.keeper].seat];
    c.save(); c.translate(kx, ky - 20); c.rotate(k.tu > 0 ? -ang * 0 + kd * Math.sign(k.tu) * Math.min(1.2, Math.abs(k.tu)) : kd * Math.sign(k.tu) * Math.min(1.2, Math.abs(k.tu)));
    c.strokeStyle = col.d; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 30); c.lineTo(-16, 75); c.moveTo(10, 30); c.lineTo(16, 75); c.moveTo(-22, -20); c.lineTo(-60, -60); c.moveTo(22, -20); c.lineTo(60, -60); c.stroke();
    c.fillStyle = col.c; rr(c, -26, -32, 52, 66, 14); c.fill(); c.fillStyle = '#f6d3b3'; c.beginPath(); c.arc(0, -52, 20, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-62, -62, 13, 0, TAU); c.arc(62, -62, 13, 0, TAU); c.fill(); c.restore();
    // ballon
    const bl = st.ball; let bx = G.bx, by = G.by, bs = 44;
    if (bl) { const q = clamp(bl.t / bl.T, 0, 1), [tx, ty] = this.P(G, bl.u, bl.v), cu = bl.spin * Math.sin(q * Math.PI) * 120; bx = lerp(G.bx, tx, q) - cu * (1 - q); by = lerp(G.by, ty, q) - Math.sin(q * Math.PI) * 60 * bl.v; bs = lerp(44, 24, q); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(lerp(G.bx, tx, q), lerp(G.by + 40, b0, q), bs, bs * 0.35, 0, 0, TAU); c.fill(); }
    if (st.res && st.res.goal) { const [tx, ty] = this.P(G, bl.u, bl.v); bx = tx; by = ty; bs = 24; }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, bs, 0, TAU); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(bx, by, bs * 0.35, 0, TAU); c.fill();
    // trace du doigt du tireur
    for (const k2 in st.drag) { const d = st.drag[k2]; if (d.pts.length < 2) continue; c.strokeStyle = d.role === 'S' ? 'rgba(255,255,255,.7)' : 'rgba(255,220,80,.7)'; c.lineWidth = 8; c.beginPath(); d.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    // tableau
    st.players.forEach((p, i) => { const y = 40 + i * 90; c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 30, y, 940, 76, 24); c.fill(); emoji(c, p.bot ? '🤖' : p.emo, 72, y + 38, 40, 0); c.fillStyle = '#fff'; c.font = `900 28px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(p.name.slice(0, 8), 104, y + 38); const s = st.sc[i]; for (let j = 0; j < Math.max(5, s.length); j++) emoji(c, j < s.length ? (s[j] ? '⚽' : '❌') : '⚪', 330 + j * 58, y + 38, 36, 0); });
    const sh = st.players[st.shooter], kp = st.players[st.keeper];
    if (st.res) say(c, st.res.txt, G.gl + 150 - H / 2, 70, st.res.goal ? '#ffe08a' : '#fff', { single: true, box: 'rgba(0,0,0,.45)' });
    else if (!st.ball) { c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.textAlign = 'center'; c.fillText((sh.bot ? '🤖 ' : sh.emo + ' ') + sh.name + ' tire · ' + (kp.bot ? '🤖 ' : kp.emo + ' ') + kp.name + ' garde', 500, H - 120); if (!sh.bot) { c.font = `800 24px ${FONT}`; c.fillText('Lance le ballon d’un geste vers le but', 500, H - 80); } }
  },
});

// Penalties en tête de la rubrique Sports
{ const g = GMAP.tirsaubut; GAMES.splice(GAMES.indexOf(g), 1); GAMES.splice(GAMES.findIndex((x) => x.cat === 'sports'), 0, g); }

'use strict';
/* ===== Moteur audio : musiques générées et bruitages synthétisés ===== */
const AU = { ctx: null, out: null, sfx: null, mus: null, rev: null, noise: null, cache: {}, style: null, timer: null, next: 0, step: 0, bar: 0, gen: null, duck: 1 };
function auInit() {
  const a = au(); if (!a) return null;
  if (AU.ctx === a) return a;
  AU.ctx = a;
  const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(a.destination);
  AU.out = a.createGain(); AU.out.connect(comp);
  AU.sfx = a.createGain(); AU.mus = a.createGain(); AU.sfx.connect(AU.out); AU.mus.connect(AU.out);
  AU.rev = a.createConvolver(); AU.rev.buffer = impulse(a, 2.4, 2.8); const rg = a.createGain(); rg.gain.value = 0.32; AU.rev.connect(rg); rg.connect(AU.out);
  const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; AU.noise = b;
  auVolumes();
  return a;
}
function impulse(a, sec, decay) {
  const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(2, n, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
function auVolumes() {
  if (!AU.ctx) return;
  const on = SOUND ? 1 : 0, mv = (typeof DB !== 'undefined' && DB.mvol !== undefined ? DB.mvol : 0.55), sv = (typeof DB !== 'undefined' && DB.svol !== undefined ? DB.svol : 0.9);
  AU.mus.gain.setTargetAtTime(on * mv * 0.55 * AU.duck, AU.ctx.currentTime, 0.15);
  AU.sfx.gain.setTargetAtTime(on * sv, AU.ctx.currentTime, 0.05);
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function vca(a, t, peak, atk, dec, bus, rev) {
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + atk + dec);
  g.connect(bus || AU.sfx); if (rev) { const s = a.createGain(); s.gain.value = rev; g.connect(s); s.connect(AU.rev); }
  return g;
}
function osc(a, type, f, t, dur, dest, f2, glide) {
  const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + (glide || dur));
  o.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o;
}
function nz(a, t, dur, dest, type, freq, q, f2) {
  const s = a.createBufferSource(); s.buffer = AU.noise; const f = a.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 2000, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q || 0.7;
  s.connect(f); f.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return s;
}
function ks(a, f, dur, bright) { // corde pincée (Karplus-Strong) précalculée
  const key = Math.round(f) + ':' + dur + ':' + (bright || 0); if (AU.cache[key]) return AU.cache[key];
  const sr = a.sampleRate, n = Math.floor(sr * dur), b = a.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.max(2, Math.round(sr / f)), buf = new Float32Array(p);
  for (let i = 0; i < p; i++) buf[i] = Math.random() * 2 - 1;
  const damp = 0.5 - (bright || 0) * 0.002, fb = 0.996;
  for (let i = 0; i < n; i++) { const j = i % p, nx = (j + 1) % p; const v = buf[j]; d[i] = v; buf[j] = fb * (damp * v + (1 - damp) * buf[nx]); }
  return (AU.cache[key] = b);
}
function playBuf(a, b, t, vol, bus, rev, rate) {
  const s = a.createBufferSource(); s.buffer = b; if (rate) s.playbackRate.value = rate; const g = a.createGain(); g.gain.value = vol; s.connect(g); g.connect(bus || AU.sfx);
  if (rev) { const r = a.createGain(); r.gain.value = rev; g.connect(r); r.connect(AU.rev); } s.start(t);
}

/* ---------- Instruments ---------- */
const INS = {
  epiano(a, f, t, d, v, bus) { const g = vca(a, t, v, 0.008, d, bus, 0.35); const m = a.createGain(); m.gain.setValueAtTime(f * 1.6, t); m.gain.exponentialRampToValueAtTime(f * 0.05, t + d * 0.6); const mo = osc(a, 'sine', f * 1.003, t, d, m); const c = osc(a, 'sine', f, t, d, g); m.connect(c.frequency); osc(a, 'triangle', f * 2, t, d * 0.4, vca(a, t, v * 0.12, 0.005, d * 0.3, bus)); },
  pad(a, f, t, d, v, bus) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d); lp.connect(g); g.connect(bus); const s = a.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(AU.rev); for (const det of [-7, 0, 7]) { const o = osc(a, 'sawtooth', f, t, d, lp); o.detune.value = det; } },
  bass(a, f, t, d, v, bus) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(220, t + d); const g = vca(a, t, v, 0.01, d, bus); lp.connect(g); osc(a, 'sawtooth', f, t, d, lp); osc(a, 'sine', f, t, d, vca(a, t, v * 0.8, 0.01, d, bus)); },
  pluck(a, f, t, d, v, bus) { playBuf(a, ks(a, f, Math.max(0.6, d), 1), t, v * 1.4, bus, 0.3); },
  bell(a, f, t, d, v, bus) { [[1, 1], [2.76, 0.45], [5.4, 0.25], [8.9, 0.12]].forEach(([k, g]) => osc(a, 'sine', f * k, t, d / k ** 0.3, vca(a, t, v * g, 0.004, d / k ** 0.5, bus, 0.5))); },
  marimba(a, f, t, d, v, bus) { osc(a, 'sine', f, t, 0.5, vca(a, t, v, 0.003, 0.45, bus, 0.2)); osc(a, 'sine', f * 4, t, 0.1, vca(a, t, v * 0.25, 0.002, 0.08, bus)); },
  chip(a, f, t, d, v, bus) { const g = vca(a, t, v * 0.5, 0.004, d, bus, 0.1); const lp = a.createBiquadFilter(); lp.frequency.value = 4000; lp.connect(g); osc(a, 'square', f, t, d, lp); },
  tri(a, f, t, d, v, bus) { osc(a, 'triangle', f, t, d, vca(a, t, v, 0.005, d, bus)); },
  brass(a, f, t, d, v, bus) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(400, t); lp.frequency.exponentialRampToValueAtTime(2600, t + 0.06); lp.frequency.exponentialRampToValueAtTime(900, t + d); const g = vca(a, t, v * 0.6, 0.03, d, bus, 0.3); lp.connect(g); for (const det of [-5, 5]) { const o = osc(a, 'sawtooth', f, t, d, lp); o.detune.value = det; } },
  whistle(a, f, t, d, v, bus) { const g = vca(a, t, v * 0.5, 0.04, d, bus, 0.5); const o = osc(a, 'sine', f, t, d, g); const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 5.5; lg.gain.value = f * 0.012; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.1); },
  kick(a, t, v, bus) { osc(a, 'sine', 150, t, 0.25, vca(a, t, v, 0.002, 0.22, bus), 42, 0.12); nz(a, t, 0.01, vca(a, t, v * 0.3, 0.001, 0.01, bus), 'lowpass', 3000); },
  snare(a, t, v, bus) { nz(a, t, 0.18, vca(a, t, v * 0.7, 0.001, 0.17, bus, 0.25), 'bandpass', 1900, 0.8); osc(a, 'triangle', 190, t, 0.08, vca(a, t, v * 0.5, 0.001, 0.07, bus)); },
  brush(a, t, v, bus) { nz(a, t, 0.22, vca(a, t, v * 0.35, 0.02, 0.2, bus, 0.3), 'bandpass', 3000, 0.5); },
  hat(a, t, v, bus, open) { nz(a, t, open ? 0.25 : 0.05, vca(a, t, v * 0.35, 0.001, open ? 0.22 : 0.04, bus), 'highpass', 7500); },
  clap(a, t, v, bus) { for (let i = 0; i < 3; i++) nz(a, t + i * 0.012, 0.03, vca(a, t + i * 0.012, v * 0.5, 0.001, i === 2 ? 0.15 : 0.02, bus, 0.3), 'bandpass', 1500, 1); },
  shaker(a, t, v, bus) { nz(a, t, 0.06, vca(a, t, v * 0.25, 0.015, 0.05, bus), 'bandpass', 6500, 1.5); },
  block(a, t, v, bus, f) { osc(a, 'sine', f || 880, t, 0.06, vca(a, t, v * 0.6, 0.001, 0.05, bus)); nz(a, t, 0.02, vca(a, t, v * 0.3, 0.001, 0.02, bus), 'bandpass', 2500, 4); },
};

/* ---------- Styles de musique ---------- */
// accords en demi-tons depuis la tonique ; d = degré racine
const PROG = {
  menu: { key: 53, bpm: 86, ch: [[0, 4, 7, 11], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], swing: 0.16 },
  western: { key: 52, bpm: 100, ch: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], swing: 0.1 },
  arcade: { key: 57, bpm: 132, ch: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], swing: 0 },
  sport: { key: 55, bpm: 122, ch: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], swing: 0 },
  calm: { key: 50, bpm: 72, ch: [[0, 4, 7, 11, 14], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]], swing: 0.12 },
  tension: { key: 50, bpm: 104, ch: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [7, 10, 14]], swing: 0 },
  quirky: { key: 55, bpm: 116, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], swing: 0.2 },
  dreamy: { key: 52, bpm: 78, ch: [[0, 4, 7, 11], [4, 7, 11, 14], [9, 12, 16, 19], [5, 9, 12, 16]], swing: 0.1 },
};
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
function seeded(n) { let x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }
const STYLES = {
  menu(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s === 0 || s === 8) ch.forEach((n, i) => INS.epiano(a, mtof(k + n + 12), t + i * 0.012, 1.6, 0.09, bus));
    if (s === 0) INS.bass(a, mtof(k + ch[0] - 12), t, 0.9, 0.22, bus); if (s === 10) INS.bass(a, mtof(k + ch[0] - 12 + 7), t, 0.4, 0.16, bus);
    if (s === 0 || s === 10) INS.kick(a, t, 0.45, bus); if (s === 4 || s === 12) INS.brush(a, t, 0.8, bus);
    if (s % 2 === 0) INS.hat(a, t, 0.35, bus);
    if (s % 4 === 2 && seeded(bar * 16 + s) > 0.45) INS.bell(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar * 7 + s) * 8)]), t, 1.4, 0.05, bus);
  },
  western(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.pluck(a, mtof(k + ch[0] - 12), t, 1, 0.5, bus);
    if (s % 4 === 2) ch.forEach((n, i) => INS.pluck(a, mtof(k + n), t + i * 0.018, 0.8, 0.22, bus));
    if (s % 4 === 0 || s === 14) INS.block(a, t, 0.35, bus, s % 8 ? 700 : 520);
    if (bar % 2 === 1 && s % 4 === 0) INS.whistle(a, mtof(k + 24 + [0, 4, 7, 9][Math.floor(seeded(bar * 4 + s) * 4)]), t, 0.5, 0.18, bus);
  },
  arcade(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    INS.chip(a, mtof(k + 12 + ch[s % ch.length] + (s % 8 >= 4 ? 12 : 0)), t, B * 0.8, 0.12, bus);
    if (s % 2 === 0) INS.tri(a, mtof(k - 12 + ch[0] + (s % 4 === 2 ? 12 : 0)), t, B * 1.6, 0.28, bus);
    if (s % 4 === 0) INS.kick(a, t, 0.55, bus); if (s % 8 === 4) INS.snare(a, t, 0.5, bus); INS.hat(a, t, s % 2 ? 0.25 : 0.4, bus);
    if (bar % 4 >= 2 && s % 2 === 0 && seeded(bar * 32 + s) > 0.5) INS.chip(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar + s) * 8)]), t, B * 1.8, 0.08, bus);
  },
  sport(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.kick(a, t, 0.6, bus); if (s % 8 === 4) { INS.snare(a, t, 0.55, bus); INS.clap(a, t, 0.4, bus); } INS.hat(a, t, s % 4 === 2 ? 0.45 : 0.22, bus, s % 8 === 6);
    if (s % 2 === 0) INS.bass(a, mtof(k - 12 + ch[0] + (s % 8 === 6 ? 7 : 0)), t, B * 1.5, 0.22, bus);
    if (s === 0 || s === 6 || s === 12) ch.forEach((n) => INS.brass(a, mtof(k + n + 12), t, B * 2.5, 0.07, bus));
  },
  calm(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n), t, B * 16, 0.035, bus));
    if (s === 0) INS.bass(a, mtof(k + ch[0] - 12), t, B * 14, 0.12, bus);
    if (s % 3 === 0) INS.marimba(a, mtof(k + 12 + ch[(s / 3 + bar) % ch.length]), t, 0.5, 0.12, bus);
    if (s % 8 === 6 && seeded(bar * 9 + s) > 0.4) INS.bell(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar * 3 + s) * 8)]), t, 2, 0.04, bus);
  },
  tension(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    INS.bass(a, mtof(k - 12 + ch[0]), t, B * 0.9, s % 4 === 0 ? 0.25 : 0.14, bus);
    if (s % 4 === 0) INS.kick(a, t, 0.4, bus); INS.hat(a, t, 0.18, bus); if (s === 12) INS.snare(a, t, 0.3, bus);
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n + 12), t, B * 16, 0.025, bus));
  },
  quirky(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s % 4 === 0) INS.pluck(a, mtof(k - 12 + ch[0] + (s % 8 ? 7 : 0)), t, 0.6, 0.45, bus);
    if (s % 4 === 2) ch.forEach((n) => INS.marimba(a, mtof(k + 12 + n), t, 0.3, 0.06, bus));
    if (s % 8 === 4) INS.clap(a, t, 0.35, bus); if (s % 2 === 0) INS.shaker(a, t, 0.8, bus);
    if (s % 2 === 1 && seeded(bar * 16 + s) > 0.6) INS.marimba(a, mtof(k + 24 + PENTA[Math.floor(seeded(bar * 5 + s) * 8)]), t, 0.3, 0.1, bus);
  },
  dreamy(a, s, t, P, B, ch, bar) {
    const k = P.key, bus = AU.mus;
    if (s === 0) ch.forEach((n) => INS.pad(a, mtof(k + n), t, B * 16, 0.03, bus));
    if (s % 2 === 0) INS.bell(a, mtof(k + 24 + ch[(s / 2 + bar) % ch.length]), t, 1.6, 0.035, bus);
    if (s === 0 || s === 8) INS.bass(a, mtof(k - 12 + ch[0]), t, B * 7, 0.12, bus);
  },
};
function musicPlay(style) {
  if (style === 'none') { musicStop(); AU.style = 'none'; return; } // le jeu joue sa propre musique
  if (!auInit()) { AU.want = style; return; }
  if (AU.style === style && AU.timer) return;
  musicStop(); AU.style = style; AU.step = 0; AU.bar = 0; AU.next = AU.ctx.currentTime + 0.15;
  const P = PROG[style] || PROG.menu, gen = STYLES[style] || STYLES.menu;
  AU.timer = setInterval(() => {
    const a = AU.ctx; if (!a || !SOUND) return;
    const B = 60 / P.bpm / 4;
    while (AU.next < a.currentTime + 0.25) {
      const sw = AU.step % 2 ? B * P.swing : 0;
      try { gen(a, AU.step, AU.next + sw, P, B, P.ch[AU.bar % P.ch.length], AU.bar); } catch (e) {}
      AU.next += B; AU.step++; if (AU.step >= 16) { AU.step = 0; AU.bar++; }
    }
  }, 60);
}
function musicStop() { if (AU.timer) clearInterval(AU.timer); AU.timer = null; AU.style = null; }
const CAT_MUSIC = { plateau: 'calm', adresse: 'western', physique: 'arcade', reflexes: 'tension', agilite: 'arcade', sports: 'sport', strategie: 'calm', cartes: 'calm', modernes: 'arcade', duel: 'quirky', billes: 'dreamy' };
function musicFor(g) { return g.music || CAT_MUSIC[g.cat] || 'arcade'; }

/* ---------- Bruitages ---------- */
function S(fn) { return () => { const a = auInit(); if (!a || !SOUND) return; try { fn(a, a.currentTime + 0.005); } catch (e) {} }; }
Object.assign(SFX, {
  tick: S((a, t) => INS.block(a, t, 0.5, AU.sfx, 1200)),
  tap: S((a, t) => INS.block(a, t, 0.18, AU.sfx, 1800)),
  click: S((a, t) => { osc(a, 'sine', 3200, t, 0.03, vca(a, t, 0.12, 0.001, 0.025)); }),
  go: S((a, t) => { [72, 76, 79, 84].forEach((m) => INS.bell(a, mtof(m), t, 0.9, 0.09, AU.sfx)); nz(a, t, 0.35, vca(a, t, 0.12, 0.05, 0.3), 'bandpass', 900, 1, 4000); }),
  win: S((a, t) => { [67, 71, 74, 79, 83].forEach((m, i) => INS.epiano(a, mtof(m), t + i * 0.08, 0.9, 0.12, AU.sfx)); INS.bell(a, mtof(91), t + 0.42, 1.5, 0.06, AU.sfx); }),
  big: S((a, t) => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]].forEach((c, i) => c.forEach((m) => INS.brass(a, mtof(m), t + i * 0.18, i === 3 ? 1.2 : 0.2, 0.12, AU.sfx))); nz(a, t + 0.54, 1.4, vca(a, t + 0.54, 0.18, 0.01, 1.3, AU.sfx, 0.4), 'highpass', 6000); crowd(a, t + 0.3, 2.2, 0.25); }),
  bad: S((a, t) => { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 8; lp.frequency.setValueAtTime(1600, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.45); lp.connect(vca(a, t, 0.18, 0.01, 0.45)); osc(a, 'sawtooth', 220, t, 0.5, lp, 150, 0.45); }),
  hit: S((a, t) => { osc(a, 'sine', 160, t, 0.12, vca(a, t, 0.35, 0.001, 0.1), 60, 0.1); nz(a, t, 0.04, vca(a, t, 0.25, 0.001, 0.035), 'bandpass', 2200, 1); }),
  bounce: S((a, t) => { nz(a, t, 0.03, vca(a, t, 0.35, 0.001, 0.025), 'bandpass', 2600, 6); osc(a, 'sine', 1250, t, 0.05, vca(a, t, 0.12, 0.001, 0.04)); }),
  pp: S((a, t) => { nz(a, t, 0.025, vca(a, t, 0.45, 0.001, 0.02), 'bandpass', 3100, 9); osc(a, 'sine', 1900, t, 0.03, vca(a, t, 0.1, 0.001, 0.025)); }),
  pop: S((a, t) => { osc(a, 'sine', 500, t, 0.09, vca(a, t, 0.25, 0.002, 0.08, AU.sfx, 0.1), 1400, 0.06); }),
  flip: S((a, t) => { nz(a, t, 0.05, vca(a, t, 0.3, 0.002, 0.045), 'bandpass', 3500, 1.2); nz(a, t + 0.03, 0.04, vca(a, t + 0.03, 0.2, 0.001, 0.03), 'lowpass', 900); }),
  shot: S((a, t) => { nz(a, t, 0.6, vca(a, t, 0.9, 0.001, 0.5, AU.sfx, 0.6), 'lowpass', 5000, 0.7, 300); osc(a, 'sine', 90, t, 0.3, vca(a, t, 0.5, 0.001, 0.25), 40, 0.25); }),
  boom: S((a, t) => { nz(a, t, 1.4, vca(a, t, 0.9, 0.005, 1.3, AU.sfx, 0.5), 'lowpass', 900, 0.7, 120); osc(a, 'sine', 70, t, 0.9, vca(a, t, 0.6, 0.003, 0.8), 30, 0.8); }),
  fall: S((a, t) => { osc(a, 'sine', 1400, t, 0.7, vca(a, t, 0.12, 0.02, 0.65, AU.sfx, 0.3), 260, 0.65); osc(a, 'sine', 90, t + 0.7, 0.2, vca(a, t + 0.7, 0.3, 0.002, 0.18), 50, 0.15); }),
  goal: S((a, t) => { crowd(a, t, 1.8, 0.35); INS.whistle(a, 2900, t, 0.35, 0.25, AU.sfx); [72, 76, 79].forEach((m, i) => INS.chip(a, mtof(m), t + i * 0.07, 0.12, 0.12, AU.sfx)); }),
  swish: S((a, t) => nz(a, t, 0.25, vca(a, t, 0.35, 0.04, 0.2), 'bandpass', 500, 2, 4500)),
  clang: S((a, t) => [[1180, 0.25, 1.2], [2950, 0.15, 0.8], [4370, 0.1, 0.5], [6100, 0.06, 0.3]].forEach(([f, v, d]) => osc(a, 'sine', f, t, d, vca(a, t, v, 0.001, d, AU.sfx, 0.5)))),
  chomp: S((a, t) => { for (let i = 0; i < 3; i++) nz(a, t + i * 0.045, 0.04, vca(a, t + i * 0.045, 0.3, 0.001, 0.035), 'bandpass', 1200 + i * 400, 2); }),
  squirt: S((a, t) => { osc(a, 'sine', 900, t, 0.2, vca(a, t, 0.18, 0.005, 0.18), 380, 0.18); nz(a, t, 0.15, vca(a, t, 0.12, 0.005, 0.14), 'bandpass', 4000, 2); }),
  moo: S((a, t) => { const f1 = a.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 650; f1.Q.value = 5; const f2 = a.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1100; f2.Q.value = 6; const g = vca(a, t, 0.5, 0.15, 1.0, AU.sfx, 0.2); f1.connect(g); f2.connect(g); const o = osc(a, 'sawtooth', 130, t, 1.1, f1, 105, 1.1); o.connect(f2); }),
  ring: S((a, t) => { for (let i = 0; i < 16; i++) { const tt = t + i * 0.05; [1100, 1310, 2400].forEach((f, j) => osc(a, 'sine', f, tt, 0.05, vca(a, tt, [0.12, 0.08, 0.04][j], 0.001, 0.045))); } }),
  alarm: S((a, t) => { for (let i = 0; i < 6; i++) osc(a, 'square', 2050, t + i * 0.11, 0.06, vca(a, t + i * 0.11, 0.06, 0.001, 0.05)); }),
  bell: S((a, t) => { INS.bell(a, mtof(76), t, 1.4, 0.18, AU.sfx); INS.bell(a, mtof(72), t + 0.35, 1.8, 0.18, AU.sfx); }),
  fizz: S((a, t) => { for (let i = 0; i < 10; i++) nz(a, t + Math.random() * 0.15, 0.012, vca(a, t, 0.08, 0.001, 0.15), 'highpass', 6000 + Math.random() * 3000); nz(a, t, 0.2, vca(a, t, 0.08, 0.02, 0.18), 'highpass', 5000); }),
  knock: S((a, t) => { osc(a, 'sine', 110, t, 0.15, vca(a, t, 0.5, 0.001, 0.13), 55, 0.12); nz(a, t, 0.05, vca(a, t, 0.35, 0.001, 0.04), 'lowpass', 1800); }),
  marble: S((a, t) => { const k = rnd(0.9, 1.15); osc(a, 'sine', 3300 * k, t, 0.05, vca(a, t, 0.18, 0.001, 0.045)); osc(a, 'sine', 4900 * k, t, 0.03, vca(a, t, 0.1, 0.001, 0.025)); }),
  roll: S((a, t) => nz(a, t, 0.12, vca(a, t, 0.05, 0.02, 0.1), 'bandpass', 900, 3)),
  whistle: S((a, t) => INS.whistle(a, 2900, t, 0.5, 0.3, AU.sfx)),
  cheer: S((a, t) => crowd(a, t, 2, 0.35)),
  deal: S((a, t) => { nz(a, t, 0.06, vca(a, t, 0.25, 0.003, 0.05), 'bandpass', 2800, 1.5); }),
  tile: S((a, t) => { osc(a, 'sine', 1900, t, 0.04, vca(a, t, 0.2, 0.001, 0.035)); nz(a, t, 0.02, vca(a, t, 0.2, 0.001, 0.02), 'bandpass', 2500, 3); }),
});
['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].forEach((k, i) => { SFX[k] = S((a, t) => INS.epiano(a, mtof([67, 69, 72, 74, 76, 79, 81, 84][i]), t, 0.35, 0.14, AU.sfx)); });
function crowd(a, t, d, v) { const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + d); g.connect(AU.sfx); const s = a.createGain(); s.gain.value = 0.4; g.connect(s); s.connect(AU.rev); for (const f of [700, 1200, 2100]) { const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = rnd(3, 7); lg.gain.value = 0.5; lfo.connect(lg); const m = a.createGain(); m.gain.value = 0.6; lg.connect(m.gain); lfo.start(t); lfo.stop(t + d); nz(a, t, d, m, 'bandpass', f, 1.2); m.connect(g); } }
// redirige les anciens petits sons vers le nouveau bus
function tone(f, d, type, v, slide) { const a = auInit(); if (!a || !SOUND) return; const t = a.currentTime; osc(a, type || 'sine', f, t, d, vca(a, t, v || 0.12, 0.004, d), slide ? f + slide : 0); }

'use strict';
/* ===== Jeu en ligne (PeerJS : mise en relation, puis connexion directe) ===== */
const NET = { peer: null, host: false, code: '', conns: [], lobby: [], hostConn: null, me: null, gid: null, inGame: false, tmode: false, tlist: [], tour: null };
const TOUR_PTS = [3, 2, 1, 0];
function netCompat(g, n) { return (n >= g.min || g.min >= 4) && n <= (g.onlineMax || g.max); }
const PREFIX = 'larecre-v1-';
function loadPeer() {
  return new Promise((res, rej) => {
    if (window.Peer) return res();
    const tryS = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = () => (window.Peer ? res() : next()); s.onerror = next; document.head.appendChild(s); };
    tryS('peerjs.min.js', () => tryS('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', () => rej(new Error('peer'))));
  });
}
function netSend(d) { if (NET.hostConn && NET.hostConn.open) NET.hostConn.send(d); }
function netBroadcast(d) { for (const c of NET.conns) if (c.open) try { c.send(d); } catch (e) {} }
function netBroadcastState(st, ev) {
  const s = JSON.stringify(st, (k, v) => (k[0] === '_' ? undefined : v));
  netBroadcast({ t: 's', s, ev: ev.slice() });
}
function myIdentity() {
  const p = DB.me && prof(DB.me);
  return p ? { name: p.name, emo: p.emo, pid: p.id } : { name: 'Invité', emo: '🙂' };
}
function netLeave() {
  stopEngine();
  try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
  Object.assign(NET, { peer: null, host: false, code: '', conns: [], lobby: [], hostConn: null, inGame: false, tour: null });
  closeSheet(); renderHub();
}
function netErr(msg) {
  const s = sheet(`<h3 class="ttl">Connexion impossible</h3><p class="how">${msg}</p><div class="btns"><button class="go" id="ok">OK</button></div>`, 'center');
  $('#ok', s).onclick = () => netLeave();
}

function openOnline(preCode) {
  const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>En ligne</h3><p>Jusqu’à 4, chacun sur son appareil</p></div><button class="x" data-close>✕</button></div>
    <h4>Qui joue sur cet appareil ?</h4><div class="chips" id="who"></div>
    <button class="go" id="host">Créer une partie</button>
    <h4>Rejoindre une partie</h4>
    <div class="join"><input id="code" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off"><button class="go" id="join">Rejoindre</button></div>
    <p class="hint">Pas besoin de compte. Si la connexion échoue en 4G/5G, passez tous en Wi-Fi.</p>`);
  const drawWho = () => {
    $('#who', s).innerHTML = DB.profiles.map((p) => `<button class="chip ${DB.me === p.id ? 'sel' : ''}" data-me="${p.id}">${p.emo} ${esc(p.name)}</button>`).join('')
      + `<button class="chip ${!DB.me ? 'sel' : ''}" data-me="">🙂 Invité</button><button class="chip new" id="nw">＋ Nouveau</button>`;
    s.querySelectorAll('[data-me]').forEach((b) => (b.onclick = () => { DB.me = b.dataset.me || null; saveDB(); drawWho(); }));
    $('#nw', s).onclick = () => editProfile(null, (p) => { if (p) { DB.me = p.id; saveDB(); } drawWho(); }, true);
  };
  drawWho();
  if (preCode) { $('#code', s).value = preCode; setTimeout(() => $('#join', s).scrollIntoView({ block: 'center' }), 50); }
  $('#host', s).onclick = () => netHost();
  $('#join', s).onclick = () => { const c = $('#code', s).value.trim().toUpperCase(); if (c.length === 4) netJoin(c); };
  $('#code', s).addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); });
}
function waitSheet(msg) { sheet(`<h3 class="ttl">${msg}</h3><div class="spin"></div><div class="btns"><button class="ghost" id="cn">Annuler</button></div>`, 'center'); $('#cn').onclick = netLeave; }

/* ---------- Hôte ---------- */
async function netHost() {
  waitSheet('Création de la partie…');
  try { await loadPeer(); } catch (e) { return netErr('Le module en ligne n’a pas pu être chargé. Le jeu en ligne fonctionne dans la version installée (voir le fichier LISEZMOI).'); }
  const L = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const tryOpen = (n) => {
    NET.code = Array.from({ length: 4 }, () => L[ri(0, L.length - 1)]).join('');
    const peer = new Peer(PREFIX + NET.code.toLowerCase(), Object.assign({ debug: 0 }, window.PEER_OPTS || {}));
    NET.peer = peer; NET.host = true;
    peer.on('open', () => { NET.lobby = [Object.assign({ kind: 'host' }, myIdentity())]; hostLobby(); });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id' && n < 4) { peer.destroy(); tryOpen(n + 1); }
      else if (!NET.inGame) netErr('Impossible de joindre le service de mise en relation (' + e.type + '). Vérifie la connexion Internet.');
    });
    peer.on('connection', (c) => {
      c.on('data', (d) => hostData(c, d));
      c.on('close', () => hostDrop(c));
      c.on('error', () => hostDrop(c));
    });
  };
  tryOpen(0);
}
function hostData(c, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'hello') {
    if (NET.inGame || NET.lobby.length >= 4) { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); return; }
    NET.conns.push(c);
    NET.lobby.push({ kind: 'guest', name: String(d.name || 'Invité').slice(0, 12), emo: String(d.emo || '🙂').slice(0, 4), pid: d.pid, conn: c });
    playSfx('pop'); hostLobby();
  } else if (d.t === 'in') {
    const seat = NET.lobby.findIndex((x) => x.conn === c);
    if (seat >= 0) hostInput(seat, d);
  }
}
function hostDrop(c) {
  const i = NET.lobby.findIndex((x) => x.conn === c);
  NET.conns = NET.conns.filter((x) => x !== c);
  if (i < 0) return;
  if (NET.inGame && E.st && E.st.players[i]) { E.st.players[i].bot = 2; E.st.players[i].name += ' (robot)'; NET.lobby[i] = { kind: 'bot', name: E.st.players[i].name, emo: '🤖', bot: 2 }; }
  else if (NET.tour) { NET.lobby[i] = { kind: 'bot', name: NET.lobby[i].name + ' (robot)', emo: '🤖', bot: 2 }; } // tournoi en cours : un robot prend sa place
  else { NET.lobby.splice(i, 1); hostLobby(); }
}
function lobbyPublic() { return NET.lobby.map((x) => ({ name: x.name, emo: x.kind === 'bot' ? '🤖' : x.emo, kind: x.kind })); }
function hostLobby() {
  if (NET.inGame) return;
  netBroadcast({ t: 'lobby', players: lobbyPublic(), code: NET.code });
  const n = NET.lobby.length;
  const sel = NET.gid || GAMES[0].id;
  const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>Partie ${NET.code}</h3><p>Donne ce code aux autres joueurs</p></div><button class="x" id="qx">✕</button></div>
    <div class="code">${NET.code.split('').map((ch) => `<span>${ch}</span>`).join('')}</div>
    ${shareUrl() ? '<button class="ghost wide" id="inv">📤 Inviter (WhatsApp, SMS, QR code…)</button>' : ''}
    <h4>Joueurs (${n}/4)</h4>
    <div class="slots">${[0, 1, 2, 3].map((i) => { const p = NET.lobby[i]; return p ? `<div class="slot" style="--c:${SEATS[i].c};--d:${SEATS[i].d}"><span>${p.kind === 'bot' ? '🤖' : p.emo}</span><b>${esc(p.name)}</b><small>${p.kind === 'host' ? 'toi' : p.kind === 'bot' ? BOTLV[p.bot] : 'connecté'}</small></div>` : `<div class="slot empty" style="--c:${SEATS[i].c}"><span>⏳</span></div>`; }).join('')}</div>
    <div class="btns"><button class="ghost" id="addb" ${n >= 4 ? 'disabled' : ''}>＋ Robot</button><button class="ghost" id="remb" ${NET.lobby.some((x) => x.kind === 'bot') ? '' : 'disabled'}>− Robot</button></div>
    <div class="seg" id="tm"><button data-t="0" class="${NET.tmode ? '' : 'on'}">Une partie</button><button data-t="1" class="${NET.tmode ? 'on' : ''}">🏆 Mini-tournoi</button></div>
    <h4 id="gh">${NET.tmode ? 'Choisis les jeux, dans l’ordre' : 'Choisis le jeu'}</h4>
    ${NET.tmode ? '<div class="btns" style="margin:0 0 8px"><button class="ghost" id="rnd">🎲 5 jeux au hasard</button><button class="ghost" id="clr">Effacer</button></div>' : ''}
    <div class="gpick">${GAMES.map((g) => `<button data-g="${g.id}" class="${(NET.tmode ? NET.tlist.includes(g.id) : g.id === sel) ? 'on' : ''} ${NET.tmode && !netCompat(g, n) ? 'off' : ''}" style="--a:${g.grad[0]};--b:${g.grad[1]}"><span>${g.icon}</span>${g.name}<i class="ord">${NET.tmode && NET.tlist.includes(g.id) ? NET.tlist.indexOf(g.id) + 1 : ''}</i></button>`).join('')}</div>
    <p class="need" id="need"></p>
    <button class="go" id="go">Lancer</button>`);
  NET.gid = sel;
  // en tournoi, on ne garde que les jeux jouables à ce nombre de joueurs
  NET.tlist = NET.tlist.filter((id) => netCompat(GMAP[id], n));
  const check = () => {
    if (NET.tmode) {
      const k = NET.tlist.length; $('#go', s).disabled = k < 2; $('#go', s).textContent = k >= 2 ? 'Lancer le tournoi (' + k + ' jeux)' : 'Lancer le tournoi';
      $('#need', s).textContent = k < 2 ? 'Choisis au moins 2 jeux (les jeux grisés ne se jouent pas à ' + n + ').' : NET.tlist.map((id) => GMAP[id].icon).join(' → ');
      s.querySelectorAll('[data-g]').forEach((b) => { const i = NET.tlist.indexOf(b.dataset.g); b.classList.toggle('on', i >= 0); b.querySelector('.ord').textContent = i >= 0 ? i + 1 : ''; });
      return;
    }
    const g = GMAP[NET.gid]; const ok = (n >= g.min || g.min >= 4) && (!g.onlineMax || n <= g.onlineMax); $('#go', s).disabled = !ok; $('#go', s).textContent = 'Lancer'; $('#need', s).textContent = ok ? '' : 'En attente d’au moins un autre joueur (ou ajoute un robot).';
  };
  s.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { NET.tmode = b.dataset.t === '1'; hostLobby(); }));
  s.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
    if (NET.tmode) { const id = b.dataset.g; if (!netCompat(GMAP[id], n)) return; const i = NET.tlist.indexOf(id); if (i >= 0) NET.tlist.splice(i, 1); else NET.tlist.push(id); check(); return; }
    NET.gid = b.dataset.g; s.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('on', x === b)); check();
  }));
  if ($('#rnd', s)) $('#rnd', s).onclick = () => { NET.tlist = shuffle(GAMES.filter((g) => netCompat(g, n) && !g.board).map((g) => g.id)).slice(0, 5); check(); };
  if ($('#clr', s)) $('#clr', s).onclick = () => { NET.tlist = []; check(); };
  $('#addb', s).onclick = () => { if (NET.lobby.length < 4) { NET.lobby.push({ kind: 'bot', name: BOT_NAMES[NET.lobby.length % 4], emo: '🤖', bot: DB.diff || 2 }); hostLobby(); } };
  $('#remb', s).onclick = () => { for (let i = NET.lobby.length - 1; i >= 0; i--) if (NET.lobby[i].kind === 'bot') { NET.lobby.splice(i, 1); break; } hostLobby(); };
  $('#qx', s).onclick = netLeave;
  const inv = $('#inv', s);
  if (inv) inv.onclick = () => {
    const w = document.createElement('div'); w.className = 'sheet-wrap on top2';
    w.innerHTML = `<div class="sheet center"><h3 class="ttl">Inviter à la partie ${NET.code}</h3>${shareBlock(shareUrl(), NET.code)}<div class="btns"><button class="go" id="ok">Fermer</button></div></div>`;
    document.body.appendChild(w); bindShare(w, shareUrl(), NET.code); $('#ok', w).onclick = () => w.remove(); w.addEventListener('click', (e) => { if (e.target === w) w.remove(); });
  };
  $('#go', s).onclick = () => { NET.tour = NET.tmode ? { list: NET.tlist.slice(), idx: 0, pts: NET.lobby.map(() => 0), names: NET.lobby.map((x) => ({ name: x.name, emo: x.kind === 'bot' ? '🤖' : x.emo })) } : null; hostStart(); };
  s.onclick = null; // pas de fermeture en touchant le fond
  check();
}
function hostStart() {
  const g = GMAP[NET.tour ? NET.tour.list[NET.tour.idx] : NET.gid];
  const players = NET.lobby.slice(0, g.onlineMax || g.max).map((x) => ({ name: x.name, emo: x.kind === 'bot' ? '🤖' : x.emo, bot: x.kind === 'bot' ? x.bot : 0, pid: x.pid }));
  while (players.length < g.min) players.push({ name: BOT_NAMES[players.length % 4], emo: '🤖', bot: DB.diff || 2 });
  closeSheet();
  if (g.tilt && DB.tilt !== false) tiltStart(); else tiltStop();
  NET.inGame = true;
  CUR = { gid: g.id, players, mode: 'host' };
  NET.lobby.forEach((x, i) => { if (x.conn) x.conn.send({ t: 'start', gid: g.id, seat: i, players }); });
  const st = newState(g, players);
  startEngine(g, st, 'host', { mySeat: 0, onOver: (rk) => onlineOver(rk, true) });
}
function onlineOver(rk, isHost, tour) {
  stopEngine();
  const g = GMAP[CUR.gid];
  const mine = rk.find((r) => r.seat === E.mySeat);
  const me = myIdentity();
  if (mine && me.pid) { const pl = CUR.players.map((p, i) => (i === E.mySeat ? Object.assign({}, p, { pid: me.pid }) : Object.assign({}, p, { pid: null }))); award(rk, pl, CUR.gid); }
  if (isHost && NET.tour) { const T = NET.tour; for (const r of rk) if (r.seat < T.pts.length) T.pts[r.seat] += TOUR_PTS[r.place] || 0; tour = T; }
  if (isHost) { netBroadcast({ t: 'over', rk, tour: NET.tour }); NET.inGame = false; }
  const w = rk.filter((r) => r.place === 0);
  const title = w.length > 1 ? 'Égalité !' : `${CUR.players[w[0].seat].emo} ${esc(CUR.players[w[0].seat].name)} gagne !`;
  playSfx('big');
  const s = sheet(`<div class="res"><div class="trophy">🏆</div><h2>${title}</h2><p class="sub">${g.icon} ${g.name}</p>${rankList(rk, CUR.players)}
    ${tour ? tourTable(tour) : ''}
    <div class="btns">${isHost ? (tour ? (tour.idx + 1 < tour.list.length ? `<button class="go" id="next">Jeu suivant : ${GMAP[tour.list[tour.idx + 1]].icon} ${GMAP[tour.list[tour.idx + 1]].name}</button>` : '<button class="go" id="other">Nouveau tournoi</button>') : '<button class="go" id="again">Rejouer</button><button class="ghost" id="other">Changer de jeu</button>') : '<p class="hint">L’hôte choisit la suite…</p>'}<button class="ghost" id="quit">Quitter</button></div></div>`, 'center');
  confetti(s);
  if (isHost) {
    if ($('#again', s)) $('#again', s).onclick = () => hostStart();
    if ($('#next', s)) $('#next', s).onclick = () => { NET.tour.idx++; hostStart(); };
    if ($('#other', s)) $('#other', s).onclick = () => { NET.tour = null; hostLobby(); };
  }
  $('#quit', s).onclick = netLeave;
}

/* ---------- Invité ---------- */
async function netJoin(code) {
  waitSheet('Connexion à la partie ' + code + '…');
  try { await loadPeer(); } catch (e) { return netErr('Le module en ligne n’a pas pu être chargé. Le jeu en ligne fonctionne dans la version installée (voir le fichier LISEZMOI).'); }
  const peer = new Peer(Object.assign({ debug: 0 }, window.PEER_OPTS || {})); NET.peer = peer; NET.host = false; NET.code = code;
  let opened = false;
  peer.on('open', () => {
    const c = peer.connect(PREFIX + code.toLowerCase(), { reliable: true, serialization: 'json' });
    NET.hostConn = c;
    c.on('open', () => { opened = true; c.send(Object.assign({ t: 'hello' }, myIdentity())); });
    c.on('data', guestData);
    c.on('close', () => { if (NET.peer) netErr('La partie est terminée ou l’hôte s’est déconnecté.'); });
    setTimeout(() => { if (!opened && NET.peer) netErr('Aucune partie trouvée avec le code ' + code + '. Vérifie le code, ou passez tous en Wi-Fi.'); }, 12000);
  });
  peer.on('error', (e) => { if (e.type === 'peer-unavailable') netErr('Aucune partie trouvée avec le code ' + code + '.'); else if (!E.running) netErr('Connexion impossible (' + e.type + ').'); });
}
function guestData(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'full') return netErr('Cette partie est complète ou déjà commencée.');
  if (d.t === 'lobby') {
    if (E.running) stopEngine();
    const s = sheet(`<div class="sh-head" style="--a:#37c8ff;--b:#1b6fd1"><span class="he">🌐</span><div><h3>Partie ${esc(d.code)}</h3><p>Connecté ! L’hôte choisit le jeu…</p></div><button class="x" id="qx">✕</button></div>
      <div class="slots">${[0, 1, 2, 3].map((i) => { const p = d.players[i]; return p ? `<div class="slot" style="--c:${SEATS[i].c};--d:${SEATS[i].d}"><span>${p.emo}</span><b>${esc(p.name)}</b><small>${p.kind === 'host' ? 'hôte' : p.kind === 'bot' ? 'robot' : ''}</small></div>` : `<div class="slot empty" style="--c:${SEATS[i].c}"><span>⏳</span></div>`; }).join('')}</div>
      <div class="spin"></div>`);
    $('#qx', s).onclick = netLeave;
  } else if (d.t === 'start') {
    closeSheet();
    if (GMAP[d.gid] && GMAP[d.gid].tilt && DB.tilt !== false) tiltStart(); else tiltStop();
    CUR = { gid: d.gid, players: d.players, mode: 'guest' };
    E.st = null;
    startEngine(GMAP[d.gid], null, 'guest', { mySeat: d.seat });
  } else if (d.t === 's') {
    if (!E.running || E.mode !== 'guest') return;
    try { E.st = JSON.parse(d.s); } catch (e) { return; }
    if (d.ev) d.ev.forEach(playSfx);
  } else if (d.t === 'over') {
    if (E.mode === 'guest') onlineOver(d.rk, false, d.tour);
  }
}

/* Classement du mini-tournoi (3 / 2 / 1 / 0 point selon la place à chaque jeu) */
function tourTable(T) {
  const last = T.idx + 1 >= T.list.length;
  const order = T.pts.map((v, i) => ({ i, v })).sort((a, b) => b.v - a.v);
  const top = order[0].v, champs = order.filter((o) => o.v === top);
  return `<div class="tour"><h4>${last ? '🏆 Fin du tournoi' : '🏆 Tournoi · jeu ' + (T.idx + 1) + ' sur ' + T.list.length}</h4>
    ${last ? `<p class="champ">${champs.map((o) => T.names[o.i].emo + ' ' + esc(T.names[o.i].name)).join(' & ')} ${champs.length > 1 ? 'remportent' : 'remporte'} le tournoi !</p>` : ''}
    <ol class="rank">${order.map((o, k) => `<li style="--c:${SEATS[o.i].c}"><span class="m">${MEDALS[order.findIndex((q) => q.v === o.v)] || ''}</span><span class="e">${T.names[o.i].emo}</span><b>${esc(T.names[o.i].name)}</b><span class="s">${o.v} pt${o.v > 1 ? 's' : ''}</span></li>`).join('')}</ol>
    <p class="hint">${T.list.map((id, k) => `<span style="opacity:${k <= T.idx ? 1 : 0.45}">${GMAP[id].icon}</span>`).join(' → ')}</p></div>`;
}

'use strict';
/* ===== Interface ===== */
const STORE_KEY = 'larecre-v1';
const AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐵', '🦁', '🐨', '🐷', '🐙', '🦄', '🐲', '🐧', '🦖', '🐰', '🐻', '🐶', '🐱', '🦉', '👑', '🚀', '⚡', '🌈', '🍕', '🎸'];
const BOT_NAMES = ['Robo', 'Bip', 'Zorg', 'Pixel'];
const CATS = [
  { id: 'reflexes', n: 'Réflexes & rapidité', e: '⚡', soon: [] },
  { id: 'agilite', n: 'Agilité', e: '🎯', soon: [] },
  { id: 'sports', n: 'Sports', e: '🏅', soon: [] },
  { id: 'strategie', n: 'Stratégie & mémoire', e: '🧩', soon: [] },
  { id: 'plateau', n: 'Jeux de plateau', e: '🎲', soon: [] },
  { id: 'cartes', n: 'Cartes', e: '🃏', soon: [] },
  { id: 'adresse', n: 'Adresse & tir', e: '🏹', soon: [] },
  { id: 'physique', n: 'Physique', e: '🧱', soon: [] },
  { id: 'modernes', n: 'Modernes', e: '🚀', soon: [] },
  { id: 'duel', n: 'Face à face', e: '⚔️', soon: [] },
  { id: 'billes', n: 'Billes', e: '🔮', soon: [] },
];
const CORNER_TXT = ['en bas à gauche', 'en haut à droite', 'en haut à gauche', 'en bas à droite'];
const CORNER_ARW = ['↙', '↗', '↖', '↘'];

let DB = { profiles: [], lineup: [], diff: 2, sound: true, me: null };
function loadDB() { try { const s = localStorage.getItem(STORE_KEY); if (s) DB = Object.assign(DB, JSON.parse(s)); } catch (e) {} SOUND = DB.sound !== false; }
function saveDB() { try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); } catch (e) {} }
const $ = (s, r) => (r || document).querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prof = (id) => DB.profiles.find((p) => p.id === id);
function uid() { return Math.random().toString(36).slice(2, 9); }

const UI = {};
let CUR = null; // match courant {gid, players, party}
let PARTY = null;

/* ---------- Accueil ---------- */
function renderHub() {
  const hub = $('#hub');
  const nb = DB.nb || 1;
  const card = (g) => {
    const [a, b] = humanRange(g), ok = nb >= a && nb <= b;
    const badge = ok ? (b === 1 ? (g.onlineMax ? 'Solo · en ligne ' + g.onlineMax : 'Solo') : a === b ? a + ' 👤' : a + '–' + b + ' 👤') : '🔒 ' + needText(g);
    return `<button class="card ${ok ? '' : 'off'}" data-g="${g.id}" ${g.link ? 'data-link="' + g.link + '"' : ''} style="--a:${g.grad[0]};--b:${g.grad[1]}">
      <span class="ce">${g.icon}</span><b>${g.name}</b><small>${g.tag}</small><em>${badge}</em></button>`;
  };
  const soon = ([n, e]) => `<div class="card soon"><span class="ce">${e}</span><b>${n}</b><small>Bientôt</small><em>🔒</em></div>`;
  let rows = '';
  for (const cat of CATS) {
    const gs = LINKS.filter((g) => g.cat === cat.id).concat(GAMES.filter((g) => g.cat === cat.id));
    rows += `<section><h2>${cat.e} ${cat.n}</h2><div class="rowwrap"><button class="rarr l" aria-label="Défiler à gauche">‹</button><div class="row">${gs.map(card).join('')}${cat.soon.map(soon).join('')}</div><button class="rarr r" aria-label="Défiler à droite">›</button></div></section>`;
  }
  hub.innerHTML = `
    <header class="top">
      <div class="logo"><span class="dots"><i></i><i></i><i></i><i></i></span><div><h1>La Récré</h1><p>${GAMES.length} mini-jeux · seul ou jusqu’à 4</p></div></div>
      <div class="tbtns"><button class="icon" id="snd" aria-label="Son">${SOUND ? '🔊' : '🔇'}</button><button class="icon" id="cfg" aria-label="Paramètres">⚙️</button></div>
    </header>
    <div class="quick">
      <button class="qb" data-q="rand" style="--a:#7b5cff;--b:#4b2bb8"><span>🎲</span><b>Au hasard</b><small>Un jeu surprise</small></button>
      <button class="qb" data-q="party" style="--a:#ff6b8a;--b:#b4235a"><span>🎉</span><b>Soirée</b><small>Tournoi de plusieurs jeux</small></button>
      <button class="qb" data-q="online" style="--a:#37c8ff;--b:#1b6fd1"><span>🌐</span><b>En ligne</b><small>Chacun son téléphone</small></button>
      <button class="qb" data-q="players" style="--a:#ffc53d;--b:#d07a12"><span>👤</span><b>Joueurs</b><small>Profils & étoiles</small></button>
    </div>
    <div class="nbrow"><span>Ici, nous sommes</span>${[1, 2, 3, 4].map((n) => `<button data-nb="${n}" class="${nb === n ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${podiumStrip()}
    ${rows}
    <footer>Astuce : posez la tablette à plat, chacun prend un coin 🙂</footer>`;
  hub.querySelectorAll('.card[data-g]').forEach((b) => (b.onclick = () => {
    const g = GMAP[b.dataset.g];
    if (b.classList.contains('off')) {
      const s = sheet(`<div class="res"><div class="trophy">${g.icon}</div><h2>${g.name}</h2><p class="how">${needText(g, true)}</p><div class="btns"><button class="go" id="ok">Compris</button>${g.onlineMax ? '<button class="ghost" id="ol">🌐 Jouer en ligne</button>' : ''}</div></div>`, 'center');
      $('#ok', s).onclick = closeSheet; const ol = $('#ol', s); if (ol) ol.onclick = () => { closeSheet(); openOnline(); };
      return;
    }
    if (g.link) { location.href = g.link; return; }
    openGame(g.id);
  }));
  hub.querySelectorAll('.rowwrap').forEach((w) => { const r = w.querySelector('.row'); w.querySelector('.l').onclick = () => r.scrollBy({ left: -r.clientWidth * 0.8, behavior: 'smooth' }); w.querySelector('.r').onclick = () => r.scrollBy({ left: r.clientWidth * 0.8, behavior: 'smooth' }); });
  hub.querySelectorAll('[data-nb]').forEach((b) => (b.onclick = () => { DB.nb = +b.dataset.nb; saveDB(); playSfx('pop'); const y = window.scrollY; renderHub(); window.scrollTo(0, y); }));
  hub.querySelectorAll('.qb').forEach((b) => (b.onclick = () => {
    const q = b.dataset.q;
    if (q === 'rand') { const ok = GAMES.filter((g) => { const [a, b] = humanRange(g); return !g.link && (DB.nb || 1) >= a && (DB.nb || 1) <= b; }); openGame(pick(ok.length ? ok : GAMES).id); }
    else if (q === 'party') openParty();
    else if (q === 'online') openOnline();
    else openPlayers();
  }));
  $('#cfg').onclick = openSettings;
  $('#snd').onclick = () => { SOUND = !SOUND; DB.sound = SOUND; saveDB(); $('#snd').textContent = SOUND ? '🔊' : '🔇'; auVolumes(); if (SOUND) { musicPlay('menu'); playSfx('pop'); } };
}
function podiumStrip() {
  if (!DB.profiles.length) return '';
  const ps = DB.profiles.slice().sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 6);
  return `<div class="stars-strip">${ps.map((p, i) => `<div class="sp"><span>${p.emo}</span><b>${esc(p.name)}</b><small>⭐ ${p.stars || 0}</small>${i === 0 && p.stars ? '<i>👑</i>' : ''}</div>`).join('')}</div>`;
}

const CTRL_HINT = { tap: '👆 On touche directement le plateau, chacun son tour.', stick: '🕹️ Chaque joueur a un stick dans son coin : pose le doigt et fais-le glisser.', flick: '👉 On lance d’un geste du doigt, depuis sa zone.', button: '🔘 Chaque joueur a un gros bouton dans son coin de l’écran.', touch: '✋ Pose le doigt sur ta moitié ou ton coin de l’écran : ton personnage suit ton doigt.', raw: '👆 On touche et on fait glisser directement sur le plateau.' };
function rulesHtml(g) { return `<p class="how">${g.how}</p>${CTRL_HINT[g.input] ? `<p class="hint">${CTRL_HINT[g.input]}</p>` : ''}${isPC() && KB_HINT[g.input] ? `<p class="hint kb">⌨️ ${KB_HINT[g.input]}</p>` : ''}`; }
function showRules(back) {
  const g = E.g; if (!g) return;
  const s = sheet(`<div class="sh-head" style="--a:${g.grad[0]};--b:${g.grad[1]}"><span class="he">${g.icon}</span><div><h3>${g.name}</h3><p>${g.tag}</p></div></div>${rulesHtml(g)}<div class="btns"><button class="go" id="bk">Retour</button></div>`);
  $('#bk', s).onclick = () => { closeSheet(); back(); };
  const t0 = performance.now(); s.addEventListener('click', (e) => { if (e.target === s && performance.now() - t0 > 450) back(); });
}
const isPC = () => { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { return false; } };
const KB_HINT = {
  button: 'Au clavier : joueur 1 Espace, joueur 2 Entrée, joueur 3 H, joueur 4 0 du pavé numérique. Seul : clic n’importe où.',
  stick: 'Au clavier : joueur 1 Z Q S D (W A S D en QWERTY), joueur 2 les flèches, joueur 3 I J K L, joueur 4 pavé 8 4 5 6. Ou cliquer-glisser à la souris.',
  touch: 'À la souris : ta raquette suit le pointeur. Au clavier : joueur 1 Z Q S D, joueur 2 les flèches.',
  tap: 'À la souris : clique directement sur le plateau.',
  flick: 'À la souris : clique sur ta bille et lance-la d’un geste rapide.',
  raw: 'Au clavier : joueur 1 Q/D pour bouger, Z sauter, Espace frapper ; joueur 2 ← → bouger, ↑ sauter, Entrée frapper.',
};
function humanRange(g) { return g.humans || [1, g.max]; }
function needText(g, long) {
  const [a, b] = humanRange(g);
  if (b === 1) return long ? 'Sur un même appareil, ce jeu se joue seul. À plusieurs, chacun prend son téléphone : menu En ligne' + (g.onlineMax ? ' (jusqu’à ' + g.onlineMax + ')' : '') + '.' : 'Solo' + (g.onlineMax ? ' · en ligne' : '');
  if (a > 1) return long ? 'Ce jeu demande au moins ' + a + ' joueurs sur l’appareil.' : a + ' joueurs min.';
  return long ? 'Ce jeu se joue de ' + a + ' à ' + b + ' joueurs sur un même appareil.' : b + ' joueurs max';
}

const LINKS = [{ id: 'bdbfull', name: 'Bris de Briques', icon: '🧱', cat: 'modernes', grad: ['#3a0d1f', '#c9a24a'], tag: 'Le jeu complet : 42 niveaux et 3 modes', max: 2, humans: [1, 2], onlineMax: 2, link: 'briques/' }];
LINKS.forEach((l) => (GMAP[l.id] = l));

/* ---------- Feuilles (modales) ---------- */
function sheet(html, cls) {
  closeSheet();
  const w = document.createElement('div'); w.className = 'sheet-wrap'; w.id = 'sheet';
  w.innerHTML = `<div class="sheet ${cls || ''}">${html}</div>`;
  const t0 = performance.now();
  w.addEventListener('click', (e) => { if (e.target === w && performance.now() - t0 > 450) closeSheet(); });
  document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
  w.querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeSheet));
  return w;
}
function closeSheet() { const s = $('#sheet'); if (s) s.remove(); }

/* ---------- Composition des équipes ---------- */
function resolveLineup(lu) {
  let bi = 0, gi = 0;
  return lu.map((x) => {
    if (x.k === 'p') { const p = prof(x.id); if (p) return { name: p.name, emo: p.emo, pid: p.id }; }
    if (x.k === 'bot') return { name: BOT_NAMES[bi++ % 4], emo: '🤖', bot: DB.diff || 2 };
    gi++; return { name: 'Invité ' + gi, emo: ['🙂', '😎', '🤓', '😺'][gi - 1] || '🙂' };
  });
}
function cleanLineup() { DB.lineup = (DB.lineup || []).filter((x) => x.k !== 'p' || prof(x.id)).slice(0, 4); }
function lineupBlock(root, min, max, onChange) {
  const draw = () => {
    cleanLineup();
    const lu = DB.lineup, pl = resolveLineup(lu);
    let slots = '';
    for (let i = 0; i < 4; i++) {
      const p = pl[i];
      if (i >= max) { slots += `<div class="slot off"></div>`; continue; }
      slots += p ? `<button class="slot" data-i="${i}" style="--c:${SEATS[i].c};--d:${SEATS[i].d}"><span>${p.emo}</span><b>${esc(p.name)}</b><small>${CORNER_ARW[i]} ${p.bot ? BOTLV[p.bot] : 'retirer'}</small></button>`
        : `<div class="slot empty" style="--c:${SEATS[i].c}"><span>＋</span><small>${CORNER_ARW[i]}</small></div>`;
    }
    const used = new Set(lu.filter((x) => x.k === 'p').map((x) => x.id));
    const full = lu.length >= max;
    const chips = DB.profiles.filter((p) => !used.has(p.id)).map((p) => `<button class="chip" data-add="p:${p.id}" ${full ? 'disabled' : ''}>${p.emo} ${esc(p.name)}</button>`).join('')
      + `<button class="chip bot" data-add="bot" ${full ? 'disabled' : ''}>🤖 Robot</button><button class="chip" data-add="g" ${full ? 'disabled' : ''}>🙂 Invité</button><button class="chip new" data-add="new">＋ Nouveau joueur</button>`;
    const hasBot = lu.some((x) => x.k === 'bot');
    root.innerHTML = `<div class="slots">${slots}</div><div class="chips">${chips}</div>
      ${hasBot ? `<div class="seg"><span>Robots</span>${[1, 2, 3].map((l) => `<button data-lv="${l}" class="${DB.diff === l ? 'on' : ''}">${BOTLV[l]}</button>`).join('')}</div>` : ''}`;
    root.querySelectorAll('.slot[data-i]').forEach((b) => (b.onclick = () => { DB.lineup.splice(+b.dataset.i, 1); saveDB(); draw(); }));
    root.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.add;
      if (a === 'new') { editProfile(null, (p) => { if (DB.lineup.length < max) DB.lineup.push({ k: 'p', id: p.id }); saveDB(); draw(); }, true); return; }
      if (DB.lineup.length >= max) return;
      if (a === 'bot') DB.lineup.push({ k: 'bot' }); else if (a === 'g') DB.lineup.push({ k: 'g' }); else DB.lineup.push({ k: 'p', id: a.slice(2) });
      saveDB(); draw(); playSfx('pop');
    }));
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { DB.diff = +b.dataset.lv; saveDB(); draw(); }));
    onChange && onChange(DB.lineup.length);
  };
  draw();
  return draw;
}

/* ---------- Fiche d'un jeu ---------- */
function openGame(gid) {
  const g = GMAP[gid];
  const w = sheet(`
    <div class="sh-head" style="--a:${g.grad[0]};--b:${g.grad[1]}"><span class="he">${g.icon}</span><div><h3>${g.name}</h3><p>${g.tag}</p></div><button class="x" data-close>✕</button></div>
    ${rulesHtml(g)}
    ${g.tilt ? `<div class="seg" id="tl"><span>Contrôle</span><button data-t="1" class="${DB.tilt !== false ? 'on' : ''}">📱 Gyroscope</button><button data-t="0" class="${DB.tilt !== false ? '' : 'on'}">🕹️ Stick</button></div>` : ''}
    ${g.onlineOnly ? `<p class="hint">👥 ${g.onlineOnly}</p>` : ''}
    <h4>Joueurs</h4><div id="lu"></div>
    <p class="need" id="need"></p>
    <button class="go" id="go">Jouer !</button>`);
  const upd = (n) => {
    const ok = n >= 1;
    $('#go', w).disabled = !ok;
    $('#need', w).textContent = !ok ? 'Ajoute au moins un joueur.' : n < g.min ? '🤖 Des robots compléteront la partie (' + g.min + ' joueurs).' : '';
    $('#need', w).style.color = ok ? 'var(--mut)' : '';
  };
  lineupBlock($('#lu', w), g.min, g.max, upd);
  w.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { DB.tilt = b.dataset.t === '1'; saveDB(); w.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#go', w).onclick = async () => {
    closeSheet();
    if (g.tilt && DB.tilt !== false) { const ok = await tiltStart(); if (!ok) tiltStop(); } else tiltStop();
    playLocal(gid, resolveLineup(DB.lineup.slice(0, g.max)));
  };
}

function playLocal(gid, players, party) {
  const g = GMAP[gid];
  players = players.slice(0, g.max);
  if (g.tilt && E.tilt && E.tilt.on) tiltRecal();
  while (players.length < g.min) players.push({ name: BOT_NAMES[players.length % 4], emo: '🤖', bot: DB.diff || 2, temp: 1 });
  CUR = { gid, players, party: !!party, mode: 'local' };
  const st = newState(g, players);
  startEngine(g, st, 'local', { onOver: (rk) => matchOver(rk) });
}

/* ---------- Récompenses ---------- */
function award(rk, players, gid) {
  const multi = players.length > 1;
  for (const r of rk) {
    const pl = players[r.seat]; if (!pl || !pl.pid) continue;
    const p = prof(pl.pid); if (!p) continue;
    p.played = (p.played || 0) + 1;
    const gain = multi ? [3, 2, 1, 0][r.place] || 0 : 1;
    p.stars = (p.stars || 0) + gain; r.gain = gain;
    if (r.place === 0 && multi) { p.wins = p.wins || {}; p.wins[gid] = (p.wins[gid] || 0) + 1; }
  }
  saveDB();
}
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];
function rankList(rk, players, extra) {
  return `<ol class="rank">${rk.map((r) => {
    const p = players[r.seat] || r;
    return `<li style="--c:${SEATS[r.seat].c}"><span class="m">${MEDALS[r.place]}</span><span class="e">${p.emo}</span><b>${esc(p.name)}</b><span class="s">${extra ? extra(r) : r.score}</span>${r.gain ? `<i>+${r.gain}⭐</i>` : ''}</li>`;
  }).join('')}</ol>`;
}
function matchOver(rk) {
  const g = GMAP[CUR.gid];
  stopEngine();
  if (CUR.mode === 'local') award(rk, CUR.players, CUR.gid);
  if (CUR.party) return partyNext(rk);
  const w = rk.filter((r) => r.place === 0);
  const title = CUR.players.length === 1 ? 'Partie terminée !' : w.length > 1 ? 'Égalité !' : `${CUR.players[w[0].seat].emo} ${esc(CUR.players[w[0].seat].name)} gagne !`;
  playSfx('big');
  const s = sheet(`<div class="res"><div class="trophy">🏆</div><h2>${title}</h2><p class="sub">${g.icon} ${g.name}</p>
    ${rankList(rk, CUR.players)}
    <div class="btns"><button class="go" id="again">Rejouer</button><button class="ghost" id="menu">Autres jeux</button></div></div>`, 'center');
  confetti(s);
  $('#again', s).onclick = () => { closeSheet(); playLocal(CUR.gid, CUR.players.filter((p) => !p.temp)); };
  $('#menu', s).onclick = () => { closeSheet(); renderHub(); };
}
UI.pause = function () {
  if (!E.running) return;
  if (E.mode !== 'local') {
    const s = sheet(`<h3 class="ttl">Partie en ligne</h3><div class="btns col"><button class="go" id="stay">Continuer</button><button class="ghost" id="rul">📖 Règles et contrôles</button><button class="ghost" id="quit">Quitter la partie</button></div>`, 'center');
    $('#stay', s).onclick = closeSheet;
    $('#rul', s).onclick = () => { closeSheet(); showRules(() => {}); };
    $('#quit', s).onclick = () => { closeSheet(); netLeave(); };
    return;
  }
  E.paused = true;
  const s = sheet(`<h3 class="ttl">Pause</h3><div class="btns col">
    <button class="go" id="res">Reprendre</button><button class="ghost" id="rul">📖 Règles et contrôles</button><button class="ghost" id="rst">Recommencer</button><button class="ghost" id="quit">Quitter</button></div>`, 'center');
  const resume = () => { closeSheet(); E.paused = false; E.lastT = performance.now(); };
  const t1 = performance.now();
  s.addEventListener('click', (e) => { if (e.target === s && performance.now() - t1 > 450) resume(); });
  $('#res', s).onclick = resume;
  $('#rul', s).onclick = () => { closeSheet(); showRules(() => { E.paused = false; UI.pause(); }); };
  $('#rst', s).onclick = () => { closeSheet(); stopEngine(); playLocal(CUR.gid, CUR.players.filter((p) => !p.temp), CUR.party); };
  $('#quit', s).onclick = () => { closeSheet(); stopEngine(); PARTY = null; renderHub(); };
};

/* ---------- Soirée ---------- */
function openParty() {
  const w = sheet(`
    <div class="sh-head" style="--a:#ff6b8a;--b:#b4235a"><span class="he">🎉</span><div><h3>Soirée</h3><p>Un tournoi de jeux tirés au sort</p></div><button class="x" data-close>✕</button></div>
    <p class="how">Chaque jeu rapporte des points : 3 au premier, 2 au deuxième, 1 au troisième. À la fin, podium !</p>
    <h4>Joueurs</h4><div id="lu"></div>
    <h4>Nombre de jeux</h4><div class="seg big" id="nb">${[3, 5, 8, 10].map((n) => `<button data-n="${n}" class="${n === 5 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="need" id="need"></p>
    <button class="go" id="go">Lancer la soirée</button>`);
  let nb = 5;
  w.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { nb = +b.dataset.n; w.querySelectorAll('[data-n]').forEach((x) => x.classList.toggle('on', x === b)); }));
  lineupBlock($('#lu', w), 1, 4, (n) => { $('#go', w).disabled = n < 2; $('#need', w).textContent = n < 2 ? 'Il faut au moins 2 joueurs (les robots comptent).' : ''; });
  $('#go', w).onclick = () => {
    const players = resolveLineup(DB.lineup);
    let pool = [];
    while (pool.length < nb) pool = pool.concat(shuffle(GAMES.map((g) => g.id)));
    PARTY = { players, games: pool.slice(0, nb), i: 0, pts: players.map(() => 0) };
    closeSheet(); partyInter();
  };
}
function partyStand() {
  const rk = PARTY.players.map((p, i) => ({ seat: i, score: PARTY.pts[i] })).sort((a, b) => b.score - a.score);
  let pl = 0; rk.forEach((r, i) => { if (i && r.score < rk[i - 1].score) pl = i; r.place = pl; });
  return rk;
}
function partyInter() {
  const g = GMAP[PARTY.games[PARTY.i]];
  const s = sheet(`<div class="res"><p class="sub">Jeu ${PARTY.i + 1} / ${PARTY.games.length}</p>
    <div class="trophy">${g.icon}</div><h2>${g.name}</h2><p class="how">${g.how}</p>
    ${PARTY.i ? rankList(partyStand(), PARTY.players, (r) => r.score + ' pts') : ''}
    <div class="btns"><button class="go" id="go">C’est parti !</button><button class="ghost" id="skip">Passer ce jeu</button><button class="ghost" id="stop">Arrêter</button></div></div>`, 'center');
  $('#go', s).onclick = () => { closeSheet(); playLocal(g.id, PARTY.players, true); };
  $('#skip', s).onclick = () => { PARTY.games[PARTY.i] = pick(GAMES.filter((x) => x.id !== g.id)).id; partyInter(); };
  $('#stop', s).onclick = () => { closeSheet(); PARTY = null; renderHub(); };
}
function partyNext(rk) {
  const n = PARTY.players.length;
  for (const r of rk) if (r.seat < n) PARTY.pts[r.seat] += [3, 2, 1, 0][r.place] || 0;
  PARTY.i++;
  if (PARTY.i < PARTY.games.length) { playSfx('win'); return partyInter(); }
  const fin = partyStand();
  for (const r of fin) { const p = PARTY.players[r.seat]; if (p.pid && r.place === 0) { const q = prof(p.pid); if (q) { q.stars = (q.stars || 0) + 5; q.parties = (q.parties || 0) + 1; r.gain = 5; } } }
  saveDB(); playSfx('big');
  const top = fin.filter((r) => r.place === 0).map((r) => PARTY.players[r.seat]);
  const pod = [1, 0, 2].map((k) => fin[k] ? `<div class="pod p${k}" style="--c:${SEATS[fin[k].seat].c}"><span>${PARTY.players[fin[k].seat].emo}</span><b>${esc(PARTY.players[fin[k].seat].name)}</b><div>${MEDALS[fin[k].place]}<small>${fin[k].score} pts</small></div></div>` : '<div class="pod"></div>').join('');
  const s = sheet(`<div class="res"><h2>${top.length > 1 ? 'Égalité au sommet !' : '👑 ' + esc(top[0].name) + ' remporte la soirée !'}</h2>
    <div class="podium">${pod}</div>${rankList(fin, PARTY.players, (r) => r.score + ' pts')}
    <div class="btns"><button class="go" id="menu">Retour à l’accueil</button></div></div>`, 'center');
  confetti(s, 160);
  $('#menu', s).onclick = () => { closeSheet(); PARTY = null; renderHub(); };
}

/* ---------- Profils ---------- */
function openPlayers() {
  const list = DB.profiles.map((p) => {
    const w = Object.values(p.wins || {}).reduce((a, b) => a + b, 0);
    const best = Object.entries(p.wins || {}).sort((a, b) => b[1] - a[1])[0];
    return `<div class="prow"><span class="pe">${p.emo}</span><div><b>${esc(p.name)}</b><small>⭐ ${p.stars || 0} · 🏆 ${w} victoire${w > 1 ? 's' : ''}${best ? ' · jeu fétiche : ' + GMAP[best[0]].icon : ''}${p.parties ? ' · 👑 ' + p.parties + ' soirée' + (p.parties > 1 ? 's' : '') : ''}</small></div><button class="icon" data-ed="${p.id}">✏️</button></div>`;
  }).join('') || '<p class="how">Aucun joueur pour l’instant. Crée un profil pour chaque membre de la famille : il gagne des étoiles à chaque partie.</p>';
  const s = sheet(`<div class="sh-head" style="--a:#ffc53d;--b:#d07a12"><span class="he">👤</span><div><h3>Joueurs</h3><p>Profils, étoiles et trophées</p></div><button class="x" data-close>✕</button></div>
    <div class="plist">${list}</div>
    <button class="go" id="add">＋ Nouveau joueur</button>
    <div class="btns"><button class="ghost" id="exp">Exporter</button><button class="ghost" id="imp">Importer</button></div>`);
  s.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => editProfile(prof(b.dataset.ed), openPlayers)));
  $('#add', s).onclick = () => editProfile(null, openPlayers);
  $('#exp', s).onclick = () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, profiles: DB.profiles }))));
    const x = sheet(`<h3 class="ttl">Exporter les joueurs</h3><p class="how">Copie ce code et colle-le dans « Importer » sur un autre appareil ou dans la version installée.</p><textarea readonly id="cd">${code}</textarea><div class="btns"><button class="go" id="cp">Copier le code</button><button class="ghost" id="bk">Retour</button></div>`, 'center');
    $('#cp', x).onclick = () => { const t = $('#cd', x); t.select(); try { navigator.clipboard.writeText(code); } catch (e) { document.execCommand('copy'); } $('#cp', x).textContent = 'Copié ✓'; };
    $('#bk', x).onclick = openPlayers;
  };
  $('#imp', s).onclick = () => {
    const x = sheet(`<h3 class="ttl">Importer des joueurs</h3><p class="how">Colle ici le code exporté. Les joueurs du code remplaceront ceux de même nom.</p><textarea id="cd" placeholder="Colle le code ici"></textarea><p class="need" id="err"></p><div class="btns"><button class="go" id="ok">Importer</button><button class="ghost" id="bk">Retour</button></div>`, 'center');
    $('#bk', x).onclick = openPlayers;
    $('#ok', x).onclick = () => {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob($('#cd', x).value.trim()))));
        for (const p of d.profiles || []) { const i = DB.profiles.findIndex((q) => q.id === p.id || q.name === p.name); if (i >= 0) DB.profiles[i] = p; else DB.profiles.push(p); }
        saveDB(); renderHub(); openPlayers();
      } catch (e) { $('#err', x).textContent = 'Ce code n’est pas valide.'; }
    };
  };
}
function editProfile(p, back, fromLineup) {
  const isNew = !p;
  let emo = p ? p.emo : pick(AVATARS.filter((a) => !DB.profiles.some((q) => q.emo === a)).concat(AVATARS));
  const prevSheet = fromLineup ? $('#sheet') : null;
  if (prevSheet) prevSheet.style.display = 'none';
  const w = document.createElement('div'); w.className = 'sheet-wrap on top2';
  w.innerHTML = `<div class="sheet center"><h3 class="ttl">${isNew ? 'Nouveau joueur' : 'Modifier le joueur'}</h3>
    <div class="bigav" id="av">${emo}</div>
    <input id="nm" maxlength="12" placeholder="Prénom" value="${p ? esc(p.name) : ''}">
    <div class="avs">${AVATARS.map((a) => `<button data-a="${a}" class="${a === emo ? 'on' : ''}">${a}</button>`).join('')}</div>
    <div class="btns"><button class="go" id="ok">${isNew ? 'Créer' : 'Enregistrer'}</button>${isNew ? '' : '<button class="ghost danger" id="del">Supprimer</button>'}<button class="ghost" id="cn">Annuler</button></div></div>`;
  document.body.appendChild(w);
  const close = () => { w.remove(); if (prevSheet) prevSheet.style.display = ''; };
  w.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { emo = b.dataset.a; $('#av', w).textContent = emo; w.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#cn', w).onclick = () => { close(); if (!fromLineup && back) back(); };
  $('#ok', w).onclick = () => {
    const name = $('#nm', w).value.trim() || 'Joueur';
    if (isNew) { p = { id: uid(), name, emo, stars: 0, wins: {}, played: 0 }; DB.profiles.push(p); } else { p.name = name; p.emo = emo; }
    saveDB(); renderHub(); close(); back && back(p);
  };
  if (!isNew) $('#del', w).onclick = () => {
    if (!confirmBox(w, `Supprimer ${p.name} et ses étoiles ?`, () => { DB.profiles = DB.profiles.filter((q) => q.id !== p.id); cleanLineup(); saveDB(); renderHub(); close(); back && back(); })) return;
  };
  setTimeout(() => $('#nm', w).focus(), 50);
}
function confirmBox(w, msg, yes) {
  const b = $('.btns', w);
  b.innerHTML = `<p class="need">${esc(msg)}</p><button class="go danger" id="y">Oui, supprimer</button><button class="ghost" id="n">Non</button>`;
  $('#y', w).onclick = yes; $('#n', w).onclick = () => { w.remove(); openPlayers(); };
  return false;
}

/* ---------- Paramètres & partage ---------- */
let INSTALL_EVT = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); INSTALL_EVT = e; });
function isHosted() { return location.protocol === 'https:' && !/claude|anthropic|usercontent|localhost/.test(location.hostname); }
function shareUrl() { return (DB.shareUrl || (isHosted() ? location.origin + location.pathname.replace(/index\.html$/, '') : '')).trim(); }
function shareText(url, code) {
  return code ? `Rejoins ma partie de La Récré ! 🎉 Code : ${code}\n${url}#${code}`
    : `Viens jouer à La Récré ! 🎉 ${GAMES.length} mini-jeux à faire seul ou jusqu’à 4.\nOuvre le lien, puis « Ajouter à l’écran d’accueil » pour l’installer :\n${url}`;
}
function qrSvg(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { return ''; } }
function shareBlock(url, code) {
  const txt = shareText(url, code), enc = encodeURIComponent(txt), link = code ? url + '#' + code : url;
  return `<div class="qr">${qrSvg(link)}</div>
    <p class="hint center">${code ? 'Les autres scannent ce code avec l’appareil photo de leur téléphone : la partie s’ouvre directement.' : 'Scanne ce code avec l’appareil photo d’un autre téléphone ou d’une tablette.'}</p>
    <div class="shares">
      ${navigator.share ? '<button class="sh native" data-sh="native"><span>📤</span>Partager…</button>' : ''}
      <a class="sh wa" href="https://wa.me/?text=${enc}" target="_blank" rel="noopener"><span>💬</span>WhatsApp</a>
      <a class="sh sms" href="sms:?&body=${enc}"><span>✉️</span>SMS</a>
      <a class="sh mail" href="mailto:?subject=${encodeURIComponent('La Récré')}&body=${enc}"><span>📧</span>E-mail</a>
      <button class="sh copy" data-sh="copy"><span>🔗</span>Copier le lien</button>
    </div>
    <div class="share-url">${esc(link)}</div>`;
}
function bindShare(root, url, code) {
  const txt = shareText(url, code), link = code ? url + '#' + code : url;
  root.querySelectorAll('[data-sh]').forEach((b) => (b.onclick = async () => {
    if (b.dataset.sh === 'native') { try { await navigator.share({ title: 'La Récré', text: txt, url: link }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(link); } catch (e) { const t = document.createElement('textarea'); t.value = link; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e2) {} t.remove(); }
    b.innerHTML = '<span>✅</span>Lien copié';
  }));
}
function openSettings() {
  const url = shareUrl(), ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia && matchMedia('(display-mode: standalone)').matches;
  const s = sheet(`<div class="sh-head" style="--a:#6b7bff;--b:#2b2f7a"><span class="he">⚙️</span><div><h3>Paramètres</h3><p>Son, partage et installation</p></div><button class="x" data-close>✕</button></div>
    <h4>Son et voix</h4>
    <div class="seg" id="sd"><button data-v="1" class="${SOUND ? 'on' : ''}">🔊 Activés</button><button data-v="0" class="${SOUND ? '' : 'on'}">🔇 Coupés</button></div>
    <label class="vol"><span>🎵 Musique</span><input type="range" id="mv" min="0" max="100" value="${Math.round((DB.mvol ?? 0.55) * 100)}"></label>
    <label class="vol"><span>💥 Bruitages</span><input type="range" id="sv" min="0" max="100" value="${Math.round((DB.svol ?? 0.9) * 100)}"></label>
    <h4>Partager La Récré</h4>
    ${url ? shareBlock(url) : `<p class="how">Le partage fonctionne depuis la version installée de La Récré (sur GitHub Pages). Si tu l’as déjà mise en ligne, colle son adresse ci-dessous.</p>`}
    <h4>Adresse du jeu</h4>
    <div class="join"><input id="su" placeholder="https://ton-pseudo.github.io/la-recre/" value="${esc(url)}" autocomplete="off" style="letter-spacing:0;font-size:15px;text-align:left"><button class="go" id="sok">OK</button></div>
    <p class="hint">${isHosted() ? 'Remplie automatiquement. Change-la seulement si tu héberges le jeu ailleurs.' : 'Sert à créer le lien et le QR code à partager.'}</p>
    <h4>Installer sur cet appareil</h4>
    ${standalone ? '<p class="how">✅ La Récré est déjà installée sur cet appareil.</p>'
      : INSTALL_EVT ? '<button class="go" id="inst">📲 Installer La Récré</button>'
      : ios ? '<p class="how">Sur iPhone et iPad : ouvre le lien dans <b>Safari</b>, touche le bouton Partager <b>⬆️</b>, puis <b>« Sur l’écran d’accueil »</b>.</p>'
      : '<p class="how">Sur Android : ouvre le lien dans <b>Chrome</b>, menu <b>⋮</b>, puis <b>« Ajouter à l’écran d’accueil »</b> ou <b>« Installer l’application »</b>.</p>'}
    <p class="hint center">La Récré · ${GAMES.length} jeux</p>`);
  if (url) bindShare(s, url);
  s.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { SOUND = b.dataset.v === '1'; DB.sound = SOUND; saveDB(); auVolumes(); if (SOUND) musicPlay('menu'); s.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b)); const ic = $('#snd'); if (ic) ic.textContent = SOUND ? '🔊' : '🔇'; if (SOUND) speak('Le son est activé'); }));
  $('#mv', s).oninput = (e) => { DB.mvol = e.target.value / 100; saveDB(); auVolumes(); };
  $('#sv', s).oninput = (e) => { DB.svol = e.target.value / 100; saveDB(); auVolumes(); };
  $('#sv', s).onchange = () => playSfx('win');
  $('#sok', s).onclick = () => { let v = $('#su', s).value.trim(); if (v && !/^https?:\/\//.test(v)) v = 'https://' + v; DB.shareUrl = v && v !== (isHosted() ? location.origin + location.pathname.replace(/index\.html$/, '') : '') ? v : ''; if (!v) DB.shareUrl = ''; saveDB(); openSettings(); };
  const ib = $('#inst', s); if (ib) ib.onclick = async () => { try { INSTALL_EVT.prompt(); await INSTALL_EVT.userChoice; } catch (e) {} INSTALL_EVT = null; openSettings(); };
}

/* ---------- Confettis ---------- */
function confetti(host, n) {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = SEATS.map((s) => s.c).concat(['#fff', '#b06bff']);
  for (let i = 0; i < (n || 90); i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%'; s.style.background = pick(cols);
    s.style.animationDelay = Math.random() * 0.8 + 's'; s.style.animationDuration = rnd(1.8, 3.2) + 's';
    s.style.transform = `rotate(${ri(0, 360)}deg)`; box.appendChild(s);
  }
  host.appendChild(box); setTimeout(() => box.remove(), 4200);
}

/* ---------- Démarrage ---------- */
function boot() {
  loadDB();
  E.cv = $('#cv'); E.ctx = E.cv.getContext('2d');
  initInput(); resize(); renderHub();
  const startMusic = () => { if (!E.running) musicPlay('menu'); else musicPlay(musicFor(E.g)); auVolumes(); };
  document.addEventListener('pointerdown', startMusic, { once: true });
  document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend(); else AU.ctx.resume(); });
  const m = /^#([A-Za-z]{4})$/.exec(location.hash || '');
  if (m) { try { history.replaceState(null, '', location.pathname); } catch (e) {} openOnline(m[1].toUpperCase()); }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  }
}
document.addEventListener('DOMContentLoaded', boot);
