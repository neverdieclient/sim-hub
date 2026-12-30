(function(){try{var e=typeof globalThis<`u`?globalThis:typeof window<`u`?window:typeof global<`u`?global:typeof self<`u`?self:{},t=`Error
    at `+import.meta.url+`:1:1`;t&&(e._sentryDebugIds=e._sentryDebugIds||{},e._sentryDebugIds[t]=`212111e2-738e-4bfa-9182-5050f29818e0`,e._sentryDebugIdIdentifier=`sentry-dbid-212111e2-738e-4bfa-9182-5050f29818e0`)}catch{}})();import{n as e}from"./c9f20275f3069.js";import{$g as t,Fb as n,Ib as r,Qg as i,ab as a,b_ as o,eb as s,nb as c,rb as l,tb as u,v_ as d,y_ as f}from"./startup-vendor-c5eefdcbbd55c.js";function p(e,t={},n=u()){let{message:r,name:i,email:a,url:o,source:c,associatedEventId:l,tags:d}=e,f={contexts:{feedback:{contact_email:a,name:i,message:r,url:o,source:c,associated_event_id:l}},type:`feedback`,level:`info`,tags:d},p=n?.getClient()||s();return p&&p.emit(`beforeSendFeedback`,f,t),n.captureEvent(f,t)}function m(){return(m=e((()=>{a()})))()}var h,g,_,v,y,b,x,S,C,w,T,E,D,O,ee,k,te,ne,re,ie,ae,oe,se,ce,le,ue,de,et;function A(){return(A=e((()=>{r(),h=n,g=h.document,_=h.navigator,v=`Report a Bug`,y=`Cancel`,b=`Send Bug Report`,x=`Confirm`,S=`Report a Bug`,C=`your.email@example.org`,w=`Email`,T=`What's the bug? What did you expect?`,E=`Description`,D=`Your Name`,O=`Name`,ee=`Thank you for your report!`,k=`(required)`,te=`Add a screenshot`,ne=`Remove screenshot`,re=`Highlight`,ie=`Hide`,ae=`Remove`,oe=`Unable to submit feedback with empty message`,se=`No client setup, cannot send feedback.`,ce=`Unable to determine if Feedback was correctly sent.`,le=`Unable to send feedback. This could be because this domain is not in your list of allowed domains.`,ue=`Unable to send feedback. This could be because of network issues, or because you are using an ad-blocker.`,de=`widget`,et=5e3})))()}function j(e,t){return Error(function(e,t){return t?.[e]??tt[e]}(e,t))}var tt;function nt(){return(nt=e((()=>{A(),tt={ERROR_EMPTY_MESSAGE:oe,ERROR_NO_CLIENT:se,ERROR_TIMEOUT:ce,ERROR_FORBIDDEN:le,ERROR_GENERIC:ue}})))()}var rt;function it(){return(it=e((()=>{m(),a(),A(),nt(),rt=(e,t={includeReplay:!0})=>{let n=t.errorMessages;if(!e.message)throw j(`ERROR_EMPTY_MESSAGE`,n);let r=s();if(!r)throw j(`ERROR_NO_CLIENT`,n);e.tags&&Object.keys(e.tags).length&&u().setTags(e.tags);let i=p({source:`api`,url:function(){try{return h.document.location.href}catch{return``}}(),...e},t);return new Promise((e,t)=>{let a=setTimeout(()=>{o(),t(j(`ERROR_TIMEOUT`,n))},3e4),o=r.on(`afterSendEvent`,(r,s)=>{if(r.event_id===i)return clearTimeout(a),o(),s?.statusCode&&s.statusCode>=200&&s.statusCode<300?e(i):s?.statusCode===403?t(j(`ERROR_FORBIDDEN`,n)):t(j(`ERROR_GENERIC`,n))})})}})))()}function at(){return!(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(_.userAgent)||/Macintosh/i.test(_.userAgent)&&_.maxTouchPoints&&_.maxTouchPoints>1||!isSecureContext)}function ot(){return(ot=e((()=>{A()})))()}function st(e,t){return{...e,...t,tags:{...e.tags,...t.tags},onFormOpen:()=>{t.onFormOpen?.(),e.onFormOpen?.()},onFormClose:()=>{t.onFormClose?.(),e.onFormClose?.()},onSubmitSuccess:(n,r)=>{t.onSubmitSuccess?.(n,r),e.onSubmitSuccess?.(n,r)},onSubmitError:n=>{t.onSubmitError?.(n),e.onSubmitError?.(n)},onFormSubmitted:()=>{t.onFormSubmitted?.(),e.onFormSubmitted?.()},themeDark:{...e.themeDark,...t.themeDark},themeLight:{...e.themeLight,...t.themeLight}}}function ct(){return(ct=e((()=>{A()})))()}function M(e,t){return Object.entries(t).forEach(([t,n])=>{e.setAttributeNS(null,t,n)}),e}function lt(){let e=e=>h.document.createElementNS(ut,e),t=M(e(`svg`),{width:`${N}`,height:`${N}`,viewBox:`0 0 ${N} ${N}`,fill:`var(--actor-color, var(--foreground))`}),n=M(e(`g`),{clipPath:`url(#clip0_57_80)`}),r=M(e(`path`),{"fill-rule":`evenodd`,"clip-rule":`evenodd`,d:`M15.6622 15H12.3997C12.2129 14.9959 12.031 14.9396 11.8747 14.8375L8.04965 12.2H7.49956V19.1C7.4875 19.3348 7.3888 19.5568 7.22256 19.723C7.05632 19.8892 6.83435 19.9879 6.59956 20H2.04956C1.80193 19.9968 1.56535 19.8969 1.39023 19.7218C1.21511 19.5467 1.1153 19.3101 1.11206 19.0625V12.2H0.949652C0.824431 12.2017 0.700142 12.1783 0.584123 12.1311C0.468104 12.084 0.362708 12.014 0.274155 11.9255C0.185602 11.8369 0.115689 11.7315 0.0685419 11.6155C0.0213952 11.4995 -0.00202913 11.3752 -0.00034808 11.25V3.75C-0.00900498 3.62067 0.0092504 3.49095 0.0532651 3.36904C0.0972798 3.24712 0.166097 3.13566 0.255372 3.04168C0.344646 2.94771 0.452437 2.87327 0.571937 2.82307C0.691437 2.77286 0.82005 2.74798 0.949652 2.75H8.04965L11.8747 0.1625C12.031 0.0603649 12.2129 0.00407221 12.3997 0H15.6622C15.9098 0.00323746 16.1464 0.103049 16.3215 0.278167C16.4966 0.453286 16.5964 0.689866 16.5997 0.9375V3.25269C17.3969 3.42959 18.1345 3.83026 18.7211 4.41679C19.5322 5.22788 19.9878 6.32796 19.9878 7.47502C19.9878 8.62209 19.5322 9.72217 18.7211 10.5333C18.1345 11.1198 17.3969 11.5205 16.5997 11.6974V14.0125C16.6047 14.1393 16.5842 14.2659 16.5395 14.3847C16.4948 14.5035 16.4268 14.6121 16.3394 14.7042C16.252 14.7962 16.147 14.8698 16.0307 14.9206C15.9144 14.9714 15.7891 14.9984 15.6622 15ZM1.89695 10.325H1.88715V4.625H8.33715C8.52423 4.62301 8.70666 4.56654 8.86215 4.4625L12.6872 1.875H14.7247V13.125H12.6872L8.86215 10.4875C8.70666 10.3835 8.52423 10.327 8.33715 10.325H2.20217C2.15205 10.3167 2.10102 10.3125 2.04956 10.3125C1.9981 10.3125 1.94708 10.3167 1.89695 10.325ZM2.98706 12.2V18.1625H5.66206V12.2H2.98706ZM16.5997 9.93612V5.01393C16.6536 5.02355 16.7072 5.03495 16.7605 5.04814C17.1202 5.13709 17.4556 5.30487 17.7425 5.53934C18.0293 5.77381 18.2605 6.06912 18.4192 6.40389C18.578 6.73866 18.6603 7.10452 18.6603 7.47502C18.6603 7.84552 18.578 8.21139 18.4192 8.54616C18.2605 8.88093 18.0293 9.17624 17.7425 9.41071C17.4556 9.64518 17.1202 9.81296 16.7605 9.90191C16.7072 9.91509 16.6536 9.9265 16.5997 9.93612Z`});t.appendChild(n).appendChild(r);let i=e(`defs`),a=M(e(`clipPath`),{id:`clip0_57_80`}),o=M(e(`rect`),{width:`${N}`,height:`${N}`,fill:`white`});return a.appendChild(o),i.appendChild(a),t.appendChild(i).appendChild(a).appendChild(o),t}var N,ut;function dt(){return(dt=e((()=>{A(),N=20,ut=`http://www.w3.org/2000/svg`})))()}function en({triggerLabel:e,triggerAriaLabel:t,shadow:n,styleNonce:r}){let i=g.createElement(`button`);if(i.type=`button`,i.className=`widget__actor`,i.ariaHidden=`false`,i.ariaLabel=t||e||`Report a Bug`,i.appendChild(lt()),e){let t=g.createElement(`span`);t.appendChild(g.createTextNode(e)),i.appendChild(t)}let a=function(e){let t=g.createElement(`style`);return t.textContent=`
.widget__actor {
  position: fixed;
  z-index: var(--z-index);
  margin: var(--page-margin);
  inset: var(--actor-inset);

  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;

  font-family: inherit;
  font-size: var(--font-size);
  font-weight: 600;
  line-height: 1.14em;
  text-decoration: none;

  background: var(--actor-background, var(--background));
  border-radius: var(--actor-border-radius, 1.7em/50%);
  border: var(--actor-border, var(--border));
  box-shadow: var(--actor-box-shadow, var(--box-shadow));
  color: var(--actor-color, var(--foreground));
  fill: var(--actor-color, var(--foreground));
  cursor: pointer;
  opacity: 1;
  transition: transform 0.2s ease-in-out;
  transform: translate(0, 0) scale(1);
}
.widget__actor[aria-hidden="true"] {
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
  transform: translate(0, 16px) scale(0.98);
}

.widget__actor:hover {
  background: var(--actor-hover-background, var(--background));
  filter: var(--interactive-filter);
}

.widget__actor svg {
  width: 1.14em;
  height: 1.14em;
}

@media (max-width: 600px) {
  .widget__actor span {
    display: none;
  }
}
`,e&&t.setAttribute(`nonce`,e),t}(r);return{el:i,appendToDom(){n.appendChild(a),n.appendChild(i)},removeFromDom(){i.remove(),a.remove()},show(){i.ariaHidden=`false`},hide(){i.ariaHidden=`true`}}}function tn(){return(tn=e((()=>{A(),ct(),dt()})))()}function nn(e){return`
  --foreground: ${e.foreground};
  --background: ${e.background};
  --accent-foreground: ${e.accentForeground};
  --accent-background: ${e.accentBackground};
  --success-color: ${e.successColor};
  --error-color: ${e.errorColor};
  --border: ${e.border};
  --input-border: ${e.inputBorder};
  --box-shadow: ${e.boxShadow};
  --outline: ${e.outline};
  --interactive-filter: ${e.interactiveFilter};
  `}function rn({colorScheme:e,themeDark:t,themeLight:n,styleNonce:r}){let i=g.createElement(`style`);return i.textContent=`
:host {
  --font-family: system-ui, 'Helvetica Neue', Arial, sans-serif;
  --font-size: 14px;
  --z-index: 100000;

  --page-margin: 16px;
  --inset: auto 0 0 auto;
  --actor-inset: var(--inset);

  font-family: var(--font-family);
  font-size: var(--font-size);

  ${e===`system`?``:`color-scheme: only ${e};`}

  ${nn(e===`dark`?{...sn,...t}:{...on,...n})}
}

${e===`system`?`
@media (prefers-color-scheme: dark) {
  :host {
    color-scheme: only dark;

    ${nn({...sn,...t})}
  }
}`:``}
`,r&&i.setAttribute(`nonce`,r),i}var an,on,sn;function cn(){return(cn=e((()=>{A(),an=`rgba(88, 74, 192, 1)`,on={foreground:`#2b2233`,background:`#ffffff`,accentForeground:`white`,accentBackground:an,successColor:`#268d75`,errorColor:`#df3338`,border:`1.5px solid rgba(41, 35, 47, 0.13)`,inputBorder:`1.5px solid rgba(41, 35, 47, 0.6)`,boxShadow:`0px 4px 24px 0px rgba(43, 34, 51, 0.12)`,outline:`1px auto var(--accent-background)`,interactiveFilter:`brightness(95%)`},sn={foreground:`#ebe6ef`,background:`#29232f`,accentForeground:`white`,accentBackground:an,successColor:`#2da98c`,errorColor:`#f55459`,border:`1.5px solid rgba(235, 230, 239, 0.15)`,inputBorder:`1.5px solid rgba(235, 230, 239, 0.6)`,boxShadow:`0px 4px 24px 0px rgba(43, 34, 51, 0.12)`,outline:`1px auto var(--accent-background)`,interactiveFilter:`brightness(150%)`}})))()}var ln;function un(){return(un=e((()=>{o(),i(),A(),ot(),tn(),cn(),it(),ln=({lazyLoadIntegration:e,getModalIntegration:n,getScreenshotIntegration:r})=>f((({id:i=`sentry-feedback`,autoInject:a=!0,showBranding:o=!0,isEmailRequired:s=!1,isNameRequired:c=!1,showEmail:l=!0,showName:u=!0,enableScreenshot:f=!0,useSentryUser:p={email:`email`,name:`username`},tags:m,styleNonce:h,scriptNonce:_,colorScheme:de=`system`,themeLight:et={},themeDark:A={},addScreenshotButtonLabel:j=te,cancelButtonLabel:tt=y,confirmButtonLabel:nt=x,emailLabel:it=w,emailPlaceholder:ot=C,formTitle:ct=S,isRequiredLabel:M=k,messageLabel:lt=E,messagePlaceholder:N=T,nameLabel:ut=O,namePlaceholder:dt=D,removeScreenshotButtonLabel:tn=ne,submitButtonLabel:nn=b,successMessageText:an=ee,triggerLabel:on=v,triggerAriaLabel:sn=``,highlightToolText:cn=re,hideToolText:ln=ie,removeHighlightText:un=ae,errorEmptyMessageText:dn=oe,errorNoClientText:er=se,errorTimeoutText:P=ce,errorForbiddenText:tr=le,errorGenericText:F=ue,onFormOpen:I,onFormClose:L,onSubmitSuccess:nr,onSubmitError:R,onFormSubmitted:rr}={})=>{let z={id:i,autoInject:a,showBranding:o,isEmailRequired:s,isNameRequired:c,showEmail:l,showName:u,enableScreenshot:f,useSentryUser:p,tags:m,styleNonce:h,scriptNonce:_,colorScheme:de,themeDark:A,themeLight:et,triggerLabel:on,triggerAriaLabel:sn,cancelButtonLabel:tt,submitButtonLabel:nn,confirmButtonLabel:nt,formTitle:ct,emailLabel:it,emailPlaceholder:ot,messageLabel:lt,messagePlaceholder:N,nameLabel:ut,namePlaceholder:dt,successMessageText:an,isRequiredLabel:M,addScreenshotButtonLabel:j,removeScreenshotButtonLabel:tn,highlightToolText:cn,hideToolText:ln,removeHighlightText:un,errorEmptyMessageText:dn,errorNoClientText:er,errorTimeoutText:P,errorForbiddenText:tr,errorGenericText:F,onFormClose:L,onFormOpen:I,onSubmitError:R,onSubmitSuccess:nr,onFormSubmitted:rr},B=null,V=null,H=[],ir=e=>{if(!B){let t=g.createElement(`div`);t.id=String(e.id),g.body.appendChild(t),B=t.attachShadow({mode:`open`}),V=rn(e),B.appendChild(V)}return B},ar=async t=>{let i=t.enableScreenshot&&at(),a,o;try{a=(n?n():await e(`feedbackModalIntegration`,_))(),d(a)}catch{throw Error(`[Feedback] Missing feedback modal integration!`)}try{let t=i?r?r():await e(`feedbackScreenshotIntegration`,_):void 0;t&&(o=t(),d(o))}catch{}let s={ERROR_EMPTY_MESSAGE:t.errorEmptyMessageText,ERROR_NO_CLIENT:t.errorNoClientText,ERROR_TIMEOUT:t.errorTimeoutText,ERROR_FORBIDDEN:t.errorForbiddenText,ERROR_GENERIC:t.errorGenericText},c=(e,t)=>rt(e,{includeReplay:!0,...t,errorMessages:s}),l=a.createDialog({options:{...t,onFormClose:()=>{l?.close(),t.onFormClose?.()},onFormSubmitted:()=>{l?.close(),t.onFormSubmitted?.()}},screenshotIntegration:o,sendFeedback:c,shadow:ir(t)});return l},or=(e,t={})=>{let n=st(z,t),r=typeof e==`string`?g.querySelector(e):typeof e.addEventListener==`function`?e:null;if(!r)throw Error(`Unable to attach to target element`);let i=null,a=async()=>{(i||=await ar({...n,onFormSubmitted:()=>{i?.removeFromDom(),n.onFormSubmitted?.()}})).appendToDom(),i.open()};r.addEventListener(`click`,a);let o=()=>{H=H.filter(e=>e!==o),i?.removeFromDom(),i=null,r.removeEventListener(`click`,a)};return H.push(o),o},sr=(e={})=>{let t=st(z,e),n=ir(t),r=en({triggerLabel:t.triggerLabel,triggerAriaLabel:t.triggerAriaLabel,shadow:n,styleNonce:h});return or(r.el,{...t,onFormOpen(){r.hide()},onFormClose(){r.show()},onFormSubmitted(){r.show()}}),r};return{name:`Feedback`,setupOnce(){t()&&z.autoInject&&(g.readyState===`loading`?g.addEventListener(`DOMContentLoaded`,()=>sr().appendToDom()):sr().appendToDom())},attachTo:or,createWidget(e={}){let t=sr(st(z,e));return t.appendToDom(),t},async createForm(e={}){return ar(st(z,e))},setTheme(e){if(z.colorScheme=e,B){let e=rn(z);V?B.replaceChild(e,V):B.prepend(e),V=e}},remove(){B&&(B.parentElement?.remove(),B=null,V=null),H.forEach(e=>e()),H=[]}}}))})))()}function dn(){return s()?.getIntegrationByName(`Feedback`)}function er(){return(er=e((()=>{a()})))()}function P(e,t){for(var n in t)e[n]=t[n];return e}function tr(e){e&&e.parentNode&&e.parentNode.removeChild(e)}function F(e,t,n){var r,i,a,o={};for(a in t)a==`key`?r=t[a]:a==`ref`?i=t[a]:o[a]=t[a];if(arguments.length>2&&(o.children=arguments.length>3?si.call(arguments,2):n),typeof e==`function`&&e.defaultProps!=null)for(a in e.defaultProps)o[a]===void 0&&(o[a]=e.defaultProps[a]);return I(e,o,r,i,null)}function I(e,t,n,r,i){var a={type:e,props:t,key:n,ref:r,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:i??++ci,__i:-1,__u:0};return i==null&&U.vnode!=null&&U.vnode(a),a}function L(e){return e.children}function nr(e,t){this.props=e,this.context=t}function R(e,t){if(t==null)return e.__?R(e.__,e.__i+1):null;for(var n;t<e.__k.length;t++)if((n=e.__k[t])!=null&&n.__e!=null)return n.__e;return typeof e.type==`function`?R(e):null}function rr(e){if(e.__P&&e.__d){var t=e.__v,n=t.__e,r=[],i=[],a=P({},t);a.__v=t.__v+1,U.vnode&&U.vnode(a),ur(e.__P,a,t,e.__n,e.__P.namespaceURI,32&t.__u?[n]:null,r,n??R(t),!!(32&t.__u),i),a.__v=t.__v,a.__.__k[a.__i]=a,ei(r,a,i),t.__e=t.__=null,a.__e!=n&&z(a)}}function z(e){if((e=e.__)!=null&&e.__c!=null)return e.__e=e.__c.base=null,e.__k.some(function(t){if(t!=null&&t.__e!=null)return e.__e=e.__c.base=t.__e}),z(e)}function B(e){(!e.__d&&(e.__d=!0)&&W.push(e)&&!V.__r++||li!=U.debounceRendering)&&((li=U.debounceRendering)||ui)(V)}function V(){try{for(var e,t=1;W.length;)W.length>t&&W.sort(di),e=W.shift(),t=W.length,rr(e)}finally{W.length=V.__r=0}}function H(e,t,n,r,i,a,o,s,c,l,u){var d,f,p,m,h,g,_=r&&r.__k||ca,v=t.length;for(c=ir(n,t,_,c,v),d=0;d<v;d++)(p=n.__k[d])!=null&&(f=p.__i!=-1&&_[p.__i]||sa,p.__i=d,g=ur(e,p,f,i,a,o,s,c,l,u),m=p.__e,p.ref&&f.ref!=p.ref&&(f.ref&&ri(f.ref,null,p),u.push(p.ref,p.__c||m,p)),h==null&&m!=null&&(h=m),4&p.__u?(c=ar(p,c,e),f.__e&&(f.__e=null)):typeof p.type==`function`&&g!==void 0?c=g:m&&(c=m.nextSibling),p.__u&=-7);return n.__e=h,c}function ir(e,t,n,r,i){var a,o,s,c,l,u=n.length,d=u,f=0;for(e.__k=Array(i),a=0;a<i;a++)(o=t[a])!=null&&typeof o!=`boolean`&&typeof o!=`function`?(typeof o==`string`||typeof o==`number`||typeof o==`bigint`||o.constructor==String?o=e.__k[a]=I(null,o,null,null,null):ua(o)?o=e.__k[a]=I(L,{children:o},null,null,null):o.constructor===void 0&&o.__b>0?o=e.__k[a]=I(o.type,o.props,o.key,o.ref?o.ref:null,o.__v):e.__k[a]=o,c=a+f,o.__=e,o.__b=e.__b+1,s=null,(l=o.__i=or(o,n,c,d))!=-1&&(d--,(s=n[l])&&(s.__u|=2)),s==null||s.__v==null?(l==-1&&(i>u?f--:i<u&&f++),typeof o.type!=`function`&&(o.__u|=4)):l!=c&&(l==c-1?f--:l==c+1?f++:(l>c?f--:f++,o.__u|=4))):e.__k[a]=null;if(d)for(a=0;a<u;a++)(s=n[a])!=null&&!(2&s.__u)&&(s.__e==r&&(r=R(s)),ii(s,s));return r}function ar(e,t,n){var r,i;if(typeof e.type==`function`){for(r=e.__k,i=0;r&&i<r.length;i++)r[i]&&(r[i].__=e,t=ar(r[i],t,n));return t}e.__e!=t&&(t&&e.type&&!t.parentNode&&(t=R(e)),t=n.insertBefore(e.__e,t||null));do t&&=t.nextSibling;while(t!=null&&t.nodeType==8);return t}function or(e,t,n,r){var i,a,o,s=e.key,c=e.type,l=t[n],u=l!=null&&!(2&l.__u);if(l===null&&s==null||u&&s==l.key&&c==l.type)return n;if(r>+!!u){for(i=n-1,a=n+1;i>=0||a<t.length;)if((l=t[o=i>=0?i--:a++])!=null&&!(2&l.__u)&&s==l.key&&c==l.type)return o}return-1}function sr(e,t,n){t[0]==`-`?e.setProperty(t,n??``):e[t]=n==null?``:typeof n!=`number`||la.test(t)?n:n+`px`}function cr(e,t,n,r,i){var a,o;e:if(t==`style`){if(typeof n==`string`)e.style.cssText=n;else{if(typeof r==`string`&&(e.style.cssText=r=``),r)for(t in r)n&&t in n||sr(e.style,t,``);if(n)for(t in n)r&&n[t]==r[t]||sr(e.style,t,n[t])}}else if(t[0]==`o`&&t[1]==`n`)a=t!=(t=t.replace(ra,`$1`)),o=t.toLowerCase(),t=o in e||t==`onFocusOut`||t==`onFocusIn`?o.slice(2):t.slice(2),e.l||={},e.l[t+a]=n,n?r?n[na]=r[na]:(n[na]=ia,e.addEventListener(t,a?oa:aa,a)):e.removeEventListener(t,a?oa:aa,a);else{if(i==`http://www.w3.org/2000/svg`)t=t.replace(/xlink(H|:h)/,`h`).replace(/sName$/,`s`);else if(t!=`width`&&t!=`height`&&t!=`href`&&t!=`list`&&t!=`form`&&t!=`tabIndex`&&t!=`download`&&t!=`rowSpan`&&t!=`colSpan`&&t!=`role`&&t!=`popover`&&t in e)try{e[t]=n??``;break e}catch{}typeof n==`function`||(n==null||!1===n&&t[4]!=`-`?e.removeAttribute(t):e.setAttribute(t,t==`popover`&&n==1?``:n))}}function lr(e){return function(t){if(this.l){var n=this.l[t.type+e];if(t[ta]==null)t[ta]=ia++;else if(t[ta]<n[na])return;return n(U.event?U.event(t):t)}}}function ur(e,t,n,r,i,a,o,s,c,l){var u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T,E=t.type;if(t.constructor!==void 0)return null;128&n.__u&&(c=!!(32&n.__u),a=[s=t.__e=n.__e]),(u=U.__b)&&u(t);e:if(typeof E==`function`){d=o.length;try{if(v=t.props,y=E.prototype&&E.prototype.render,b=(u=E.contextType)&&r[u.__c],x=u?b?b.props.value:u.__:r,n.__c?_=(f=t.__c=n.__c).__=f.__E:(y?t.__c=f=new E(v,x):(t.__c=f=new nr(v,x),f.constructor=E,f.render=ai),b&&b.sub(f),f.state||(f.state={}),f.__n=r,p=f.__d=!0,f.__h=[],f._sb=[]),y&&f.__s==null&&(f.__s=f.state),y&&E.getDerivedStateFromProps!=null&&(f.__s==f.state&&(f.__s=P({},f.__s)),P(f.__s,E.getDerivedStateFromProps(v,f.__s))),m=f.props,h=f.state,f.__v=t,p)y&&E.getDerivedStateFromProps==null&&f.componentWillMount!=null&&f.componentWillMount(),y&&f.componentDidMount!=null&&f.__h.push(f.componentDidMount);else{if(y&&E.getDerivedStateFromProps==null&&v!==m&&f.componentWillReceiveProps!=null&&f.componentWillReceiveProps(v,x),t.__v==n.__v||!f.__e&&f.shouldComponentUpdate!=null&&!1===f.shouldComponentUpdate(v,f.__s,x)){t.__v!=n.__v&&(f.props=v,f.state=f.__s,f.__d=!1),t.__e=n.__e,t.__k=n.__k,t.__k.some(function(e){e&&(e.__=t)}),ca.push.apply(f.__h,f._sb),f._sb=[],f.__h.length&&o.push(f),s=R(n);break e}f.componentWillUpdate!=null&&f.componentWillUpdate(v,f.__s,x),y&&f.componentDidUpdate!=null&&f.__h.push(function(){f.componentDidUpdate(m,h,g)})}if(f.context=x,f.props=v,f.__P=e,f.__e=!1,S=U.__r,C=0,y)f.state=f.__s,f.__d=!1,S&&S(t),u=f.render(f.props,f.state,f.context),ca.push.apply(f.__h,f._sb),f._sb=[];else do f.__d=!1,S&&S(t),u=f.render(f.props,f.state,f.context),f.state=f.__s;while(f.__d&&++C<25);f.state=f.__s,f.getChildContext!=null&&(r=P(P({},r),f.getChildContext())),y&&!p&&f.getSnapshotBeforeUpdate!=null&&(g=f.getSnapshotBeforeUpdate(m,h)),w=u!=null&&u.type===L&&u.key==null?ti(u.props.children):u,s=H(e,ua(w)?w:[w],t,n,r,i,a,o,s,c,l),f.base=t.__e,t.__u&=-161,f.__h.length&&o.push(f),_&&(f.__E=f.__=null)}catch(e){if(o.length=d,t.__v=null,c||a!=null){if(e.then){for(t.__u|=c?160:128;s&&s.nodeType==8&&s.nextSibling;)s=s.nextSibling;a!=null&&(a[a.indexOf(s)]=null),t.__e=s}else if(a!=null)for(T=a.length;T--;)tr(a[T])}else t.__e=n.__e;t.__k??=n.__k||[],e.then||dr(t),U.__e(e,t,n)}}else a==null&&t.__v==n.__v?(t.__k=n.__k,t.__e=n.__e):s=t.__e=ni(n.__e,t,n,r,i,a,o,c,l);return(u=U.diffed)&&u(t),128&t.__u?void 0:s}function dr(e){e&&(e.__c&&(e.__c.__e=!0),e.__k&&e.__k.some(dr))}function ei(e,t,n){for(var r=0;r<n.length;r++)ri(n[r],n[++r],n[++r]);U.__c&&U.__c(t,e),e.some(function(t){try{e=t.__h,t.__h=[],e.some(function(e){e.call(t)})}catch(e){U.__e(e,t.__v)}})}function ti(e){return typeof e!=`object`||!e||e.__b>0?e:ua(e)?e.map(ti):e.constructor===void 0?P({},e):null}function ni(e,t,n,r,i,a,o,s,c){var l,u,d,f,p,m,h,g=n.props||sa,_=t.props,v=t.type;if(v==`svg`?i=`http://www.w3.org/2000/svg`:v==`math`?i=`http://www.w3.org/1998/Math/MathML`:i||=`http://www.w3.org/1999/xhtml`,a!=null){for(l=0;l<a.length;l++)if((p=a[l])&&`setAttribute`in p==!!v&&(v?p.localName==v:p.nodeType==3)){e=p,a[l]=null;break}}if(e==null){if(v==null)return document.createTextNode(_);e=document.createElementNS(i,v,_.is&&_),s&&=(U.__m&&U.__m(t,a),!1),a=null}if(v==null)g===_||s&&e.data==_||(e.data=_);else{if(a=v==`textarea`&&_.defaultValue!=null?null:a&&si.call(e.childNodes),!s&&a!=null)for(g={},l=0;l<e.attributes.length;l++)g[(p=e.attributes[l]).name]=p.value;for(l in g)p=g[l],l==`dangerouslySetInnerHTML`?d=p:l==`children`||l in _||l==`value`&&`defaultValue`in _||l==`checked`&&`defaultChecked`in _||cr(e,l,null,p,i);for(l in _)p=_[l],l==`children`?f=p:l==`dangerouslySetInnerHTML`?u=p:l==`value`?m=p:l==`checked`?h=p:s&&typeof p!=`function`||g[l]===p||cr(e,l,p,g[l],i);if(u)s||d&&(u.__html==d.__html||u.__html==e.innerHTML)||(e.innerHTML=u.__html),t.__k=[];else if(d&&(e.innerHTML=``),H(t.type==`template`?e.content:e,ua(f)?f:[f],t,n,r,v==`foreignObject`?`http://www.w3.org/1999/xhtml`:i,a,o,a?a[0]:n.__k&&R(n,0),s,c),a!=null)for(l=a.length;l--;)tr(a[l]);s&&v!=`textarea`||(l=`value`,v==`progress`&&m==null?e.removeAttribute(`value`):m!=null&&(m!==e[l]||v==`progress`&&!m||v==`option`&&m!=g[l])&&cr(e,l,m,g[l],i),l=`checked`,h!=null&&h!=e[l]&&cr(e,l,h,g[l],i))}return e}function ri(e,t,n){try{if(typeof e==`function`){var r=typeof e.__u==`function`;r&&e.__u(),r&&t==null||(e.__u=e(t))}else e.current=t}catch(e){U.__e(e,n)}}function ii(e,t,n){var r,i;if(U.unmount&&U.unmount(e),(r=e.ref)&&(r.current&&r.current!=e.__e||ri(r,null,t)),(r=e.__c)!=null){if(r.componentWillUnmount)try{r.componentWillUnmount()}catch(e){U.__e(e,t)}r.base=r.__P=r.__n=null}if(r=e.__k)for(i=0;i<r.length;i++)r[i]&&ii(r[i],t,n||typeof e.type!=`function`);n||tr(e.__e),e.__c=e.__=e.__e=void 0}function ai(e,t,n){return this.constructor(e,n)}function oi(e,t,n){var r,i,a,o;t==document&&(t=document.documentElement),U.__&&U.__(e,t),i=(r=typeof n==`function`)?null:n&&n.__k||t.__k,a=[],o=[],ur(t,e=(!r&&n||t).__k=F(L,null,[e]),i||sa,sa,t.namespaceURI,!r&&n?[n]:i?null:t.firstChild?si.call(t.childNodes):null,a,!r&&n?n:i?i.__e:t.firstChild,r,o),ei(a,e,o),e.props.children=null}var si,U,ci,W,li,ui,di,ea,ta,na,ra,ia,aa,oa,sa,ca,la,ua;function G(){return(G=e((()=>{sa={},ca=[],la=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,ua=Array.isArray,si=ca.slice,U={__e:function(e,t,n,r){for(var i,a,o;t=t.__;)if((i=t.__c)&&!i.__)try{if((a=i.constructor)&&a.getDerivedStateFromError!=null&&(i.setState(a.getDerivedStateFromError(e)),o=i.__d),i.componentDidCatch!=null&&(i.componentDidCatch(e,r||{}),o=i.__d),o)return i.__E=i}catch(t){e=t}throw e}},ci=0,nr.prototype.setState=function(e,t){var n=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=P({},this.state);typeof e==`function`&&(e=e(P({},n),this.props)),e&&P(n,e),e!=null&&this.__v&&(t&&this._sb.push(t),B(this))},nr.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),B(this))},nr.prototype.render=L,W=[],ui=typeof Promise==`function`?Promise.prototype.then.bind(Promise.resolve()):setTimeout,di=function(e,t){return e.__v.__b-t.__v.__b},V.__r=0,ea=Math.random().toString(8),ta=`__d`+ea,na=`__a`+ea,ra=/(PointerCapture)$|Capture$/i,ia=0,aa=lr(!1),oa=lr(!0)})))()}var da,eo;function to(){return(to=e((()=>{da=Object.defineProperty,eo=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)da(n,r,{get:e[r],enumerable:!0});return t&1||da(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)}})))()}function K(e,t){Q.__h&&Q.__h(X,e,Z||t),Z=0;var n=X.__H||(X.__H={__:[],__h:[]});return e>=n.__.length&&n.__.push({}),n.__[e]}function q(e){return Z=1,no(os,e)}function no(e,t,n){var r=K(Y++,2);if(r.t=e,!r.__c&&(r.__=[n?n(t):os(void 0,t),function(e){var t=r.__N?r.__N[0]:r.__[0],n=r.t(t,e);t!==n&&(r.__N=[n,r.__[1]],r.__c.setState({}))}],r.__c=X,!X.__f)){var i=function(e,t,n){if(!r.__c.__H)return!0;var i=!1,o=r.__c.props!==e;if(r.__c.__H.__.some(function(e){if(e.__N){i=!0;var t=e.__[0];e.__=e.__N,e.__N=void 0,t!==e.__[0]&&(o=!0)}}),a){var s=a.call(this,e,t,n);return i?s||o:s}return!i||o};X.__f=!0;var a=X.shouldComponentUpdate,o=X.componentWillUpdate;X.componentWillUpdate=function(e,t,n){if(this.__e){var r=a;a=void 0,i(e,t,n),a=r}o&&o.call(this,e,t,n)},X.shouldComponentUpdate=i}return r.__N||r.__}function ro(e,t){var n=K(Y++,3);!Q.__s&&as(n.__H,t)&&(n.__=e,n.u=t,X.__H.__h.push(n))}function io(e,t){var n=K(Y++,4);!Q.__s&&as(n.__H,t)&&(n.__=e,n.u=t,X.__h.push(n))}function ao(e){return Z=5,so(function(){return{current:e}},[])}function oo(e,t,n){Z=6,io(function(){if(typeof e==`function`){var n=e(t());return function(){e(null),n&&typeof n==`function`&&n()}}if(e)return e.current=t(),function(){return e.current=null}},n==null?n:n.concat(e))}function so(e,t){var n=K(Y++,7);return as(n.__H,t)&&(n.__=e(),n.__H=t,n.__h=e),n.__}function J(e,t){return Z=8,so(function(){return e},t)}function co(e){var t=X.context[e.__c],n=K(Y++,9);return n.c=e,t?(n.__??(n.__=!0,t.sub(X)),t.props.value):e.__}function lo(e,t){Q.useDebugValue&&Q.useDebugValue(t?t(e):e)}function uo(e){var t=K(Y++,10),n=q();return t.__=e,X.componentDidCatch||(X.componentDidCatch=function(e,r){t.__&&t.__(e,r),n[1](e)}),[n[0],function(){n[1](void 0)}]}function es(){var e=K(Y++,11);if(!e.__){for(var t=X.__v;t!==null&&!t.__m&&t.__!==null;)t=t.__;var n=t.__m||(t.__m=[0,0]);e.__=`P`+n[0]+`-`+n[1]++}return e.__}function ts(){for(var e;e=us.shift();){var t=e.__H;if(e.__P&&t)try{t.__h.some(rs),t.__h.some(is),t.__h=[]}catch(n){t.__h=[],Q.__e(n,e.__v)}}}function ns(e){var t,n=function(){clearTimeout(r),ac&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(n,35);ac&&(t=requestAnimationFrame(n))}function rs(e){var t=X,n=e.__c;typeof n==`function`&&(e.__c=void 0,n()),X=t}function is(e){var t=X;e.__c=e.__(),X=t}function as(e,t){return!e||e.length!==t.length||t.some(function(t,n){return t!==e[n]})}function os(e,t){return typeof t==`function`?t(e):t}var ss,Y,X,cs,ls,Z,us,Q,ds,ec,tc,nc,rc,ic,ac;function oc(){return(oc=e((()=>{to(),G(),ss=eo({useCallback:()=>J,useContext:()=>co,useDebugValue:()=>lo,useEffect:()=>ro,useErrorBoundary:()=>uo,useId:()=>es,useImperativeHandle:()=>oo,useLayoutEffect:()=>io,useMemo:()=>so,useReducer:()=>no,useRef:()=>ao,useState:()=>q}),Z=0,us=[],Q=U,ds=Q.__b,ec=Q.__r,tc=Q.diffed,nc=Q.__c,rc=Q.unmount,ic=Q.__,Q.__b=function(e){X=null,ds&&ds(e)},Q.__=function(e,t){e&&t.__k&&t.__k.__m&&(e.__m=t.__k.__m),ic&&ic(e,t)},Q.__r=function(e){ec&&ec(e),Y=0;var t=(X=e.__c).__H;t&&(cs===X?(t.__h=[],X.__h=[],t.__.some(function(e){e.__N&&(e.__=e.__N),e.u=e.__N=void 0})):(t.__h.some(rs),t.__h.some(is),t.__h=[],Y=0)),cs=X},Q.diffed=function(e){tc&&tc(e);var t=e.__c;t&&t.__H&&(t.__H.__h.length&&(us.push(t)!==1&&ls===Q.requestAnimationFrame||((ls=Q.requestAnimationFrame)||ns)(ts)),t.__H.__.some(function(e){e.u&&=(e.__H=e.u,void 0)})),cs=X=null},Q.__c=function(e,t){t.some(function(e){try{e.__h.some(rs),e.__h=e.__h.filter(function(e){return!e.__||is(e)})}catch(n){t.some(function(e){e.__h&&=[]}),t=[],Q.__e(n,e.__v)}}),nc&&nc(e,t)},Q.unmount=function(e){rc&&rc(e);var t,n=e.__c;n&&n.__H&&(n.__H.__.some(function(e){try{rs(e)}catch(e){t=e}}),n.__H=void 0,t&&Q.__e(t,n.__v))},ac=typeof requestAnimationFrame==`function`})))()}function sc(){return F(`svg`,{width:`32`,height:`30`,viewBox:`0 0 72 66`,fill:`inherit`},F(`path`,{transform:`translate(11, 11)`,d:`M29,2.26a4.67,4.67,0,0,0-8,0L14.42,13.53A32.21,32.21,0,0,1,32.17,40.19H27.55A27.68,27.68,0,0,0,12.09,17.47L6,28a15.92,15.92,0,0,1,9.23,12.17H4.62A.76.76,0,0,1,4,39.06l2.94-5a10.74,10.74,0,0,0-3.36-1.9l-2.91,5a4.54,4.54,0,0,0,1.69,6.24A4.66,4.66,0,0,0,4.62,44H19.15a19.4,19.4,0,0,0-8-17.31l2.31-4A23.87,23.87,0,0,1,23.76,44H36.07a35.88,35.88,0,0,0-16.41-31.8l4.67-8a.77.77,0,0,1,1.05-.27c.53.29,20.29,34.77,20.66,35.17a.76.76,0,0,1-.68,1.13H40.6q.09,1.91,0,3.81h4.78A4.59,4.59,0,0,0,50,39.43a4.49,4.49,0,0,0-.62-2.28Z`}))}function cc(){return(cc=e((()=>{G()})))()}function lc({options:e}){return F(`h2`,{class:`dialog__header`},F(`span`,{class:`dialog__title`},e.formTitle),e.showBranding?F(`a`,{class:`brand-link`,target:`_blank`,href:`https://sentry.io/welcome/`,title:`Powered by Sentry`,rel:`noopener noreferrer`},F(sc,null)):null)}function uc(){return(uc=e((()=>{G(),cc()})))()}function dc(e,t){let n=[];return t.isNameRequired&&!e.name&&n.push(t.nameLabel),t.isEmailRequired&&!e.email&&n.push(t.emailLabel),e.message||n.push(t.messageLabel),n}function el(e,t){let n=e.get(t);return typeof n==`string`?n.trim():``}function tl({options:e,defaultEmail:t,defaultName:n,onFormClose:r,onSubmit:i,onSubmitSuccess:a,onSubmitError:o,showEmail:s,showName:c,screenshotInput:l}){let{tags:u,addScreenshotButtonLabel:d,removeScreenshotButtonLabel:f,cancelButtonLabel:p,emailLabel:m,emailPlaceholder:h,isEmailRequired:g,isNameRequired:_,messageLabel:v,messagePlaceholder:y,nameLabel:b,namePlaceholder:x,submitButtonLabel:S,isRequiredLabel:C}=e,[w,T]=q(!1),[E,D]=q(null),[O,ee]=q(!1),k=l?.input,[te,ne]=q(null),re=J(e=>{ne(e),ee(!1)},[]),ie=J(e=>{let t=dc(e,{emailLabel:m,isEmailRequired:g,isNameRequired:_,messageLabel:v,nameLabel:b});return t.length>0?D(`Please enter in the following required fields: ${t.join(`, `)}`):D(null),t.length===0},[m,g,_,v,b]);return F(`form`,{class:`form`,onSubmit:J(async e=>{T(!0);try{if(e.preventDefault(),!(e.target instanceof HTMLFormElement))return;let t=new FormData(e.target),n=await(l&&O?l.value():void 0),r={name:el(t,`name`),email:el(t,`email`),message:el(t,`message`),attachments:n?[n]:void 0};if(!ie(r))return;try{a(r,await i({name:r.name,email:r.email,message:r.message,source:de,tags:u},{attachments:r.attachments}))}catch(e){let t=e;D(t.message),o(t)}}finally{T(!1)}},[l&&O,a,o])},k&&O?F(k,{onError:re}):null,F(`fieldset`,{class:`form__right`,"data-sentry-feedback":!0,disabled:w},F(`div`,{class:`form__top`},E?F(`div`,{class:`form__error-container`},E):null,c?F(`label`,{for:`name`,class:`form__label`},F(nl,{label:b,isRequiredLabel:C,isRequired:_}),F(`input`,{class:`form__input`,defaultValue:n,id:`name`,name:`name`,placeholder:x,required:_,type:`text`})):F(`input`,{"aria-hidden":!0,value:n,name:`name`,type:`hidden`}),s?F(`label`,{for:`email`,class:`form__label`},F(nl,{label:m,isRequiredLabel:C,isRequired:g}),F(`input`,{class:`form__input`,defaultValue:t,id:`email`,name:`email`,placeholder:h,required:g,type:`email`})):F(`input`,{"aria-hidden":!0,value:t,name:`email`,type:`hidden`}),F(`label`,{for:`message`,class:`form__label`},F(nl,{label:v,isRequiredLabel:C,isRequired:!0}),F(`textarea`,{autoFocus:!0,class:`form__input form__input--textarea`,id:`message`,name:`message`,placeholder:y,required:!0,rows:5})),k?F(`label`,{for:`screenshot`,class:`form__label`},F(`button`,{class:`btn btn--default`,disabled:w,type:`button`,onClick:()=>{ne(null),ee(e=>!e)}},O?f:d),te?F(`div`,{class:`form__error-container`},te.message):null):null),F(`div`,{class:`btn-group`},F(`button`,{class:`btn btn--primary`,disabled:w,type:`submit`},S),F(`button`,{class:`btn btn--default`,disabled:w,type:`button`,onClick:r},p))))}function nl({label:e,isRequired:t,isRequiredLabel:n}){return F(`span`,{class:`form__label__text`},e,t&&F(`span`,{class:`form__label__text--required`},n))}function rl(){return(rl=e((()=>{G(),oc(),A()})))()}function il(){return F(`svg`,{width:`16`,height:`17`,viewBox:`0 0 16 17`,fill:`inherit`},F(`path`,{"fill-rule":`evenodd`,"clip-rule":`evenodd`,d:`M3.55544 15.1518C4.87103 16.0308 6.41775 16.5 8 16.5C10.1217 16.5 12.1566 15.6571 13.6569 14.1569C15.1571 12.6566 16 10.6217 16 8.5C16 6.91775 15.5308 5.37103 14.6518 4.05544C13.7727 2.73985 12.5233 1.71447 11.0615 1.10897C9.59966 0.503466 7.99113 0.34504 6.43928 0.653721C4.88743 0.962403 3.46197 1.72433 2.34315 2.84315C1.22433 3.96197 0.462403 5.38743 0.153721 6.93928C-0.15496 8.49113 0.00346625 10.0997 0.608967 11.5615C1.21447 13.0233 2.23985 14.2727 3.55544 15.1518ZM4.40546 3.1204C5.46945 2.40946 6.72036 2.03 8 2.03C9.71595 2.03 11.3616 2.71166 12.575 3.92502C13.7883 5.13838 14.47 6.78405 14.47 8.5C14.47 9.77965 14.0905 11.0306 13.3796 12.0945C12.6687 13.1585 11.6582 13.9878 10.476 14.4775C9.29373 14.9672 7.99283 15.0953 6.73777 14.8457C5.48271 14.596 4.32987 13.9798 3.42502 13.075C2.52018 12.1701 1.90397 11.0173 1.65432 9.76224C1.40468 8.50718 1.5328 7.20628 2.0225 6.02404C2.5122 4.8418 3.34148 3.83133 4.40546 3.1204Z`}),F(`path`,{d:`M6.68775 12.4297C6.78586 12.4745 6.89218 12.4984 7 12.5C7.11275 12.4955 7.22315 12.4664 7.32337 12.4145C7.4236 12.3627 7.51121 12.2894 7.58 12.2L12 5.63999C12.0848 5.47724 12.1071 5.28902 12.0625 5.11098C12.0178 4.93294 11.9095 4.77744 11.7579 4.67392C11.6064 4.57041 11.4221 4.52608 11.24 4.54931C11.0579 4.57254 10.8907 4.66173 10.77 4.79999L6.88 10.57L5.13 8.56999C5.06508 8.49566 4.98613 8.43488 4.89768 8.39111C4.80922 8.34735 4.713 8.32148 4.61453 8.31498C4.51605 8.30847 4.41727 8.32147 4.32382 8.35322C4.23038 8.38497 4.14413 8.43484 4.07 8.49999C3.92511 8.63217 3.83692 8.81523 3.82387 9.01092C3.81083 9.2066 3.87393 9.39976 4 9.54999L6.43 12.24C6.50187 12.3204 6.58964 12.385 6.68775 12.4297Z`}))}function al(){return(al=e((()=>{G()})))()}function ol({open:e,onFormSubmitted:t,...n}){let r=n.options,[i,a]=q(null),o=ao(null);io(()=>{let t=o.current;if(e&&t&&!t.open){try{t.showModal()}catch{t.setAttribute(`open`,``)}t.querySelector(`[autofocus]`)?.focus()}return()=>{typeof t?.close==`function`?t.close():t?.removeAttribute(`open`)}},[e,i]),io(()=>()=>{i&&clearTimeout(i)},[i]);let s=J(()=>{i&&(clearTimeout(i),a(null)),t()},[i]),c=J((e,r)=>{n.onSubmitSuccess(e,r),a(setTimeout(()=>{t(),a(null)},et))},[t]);return F(L,null,i?F(`div`,{class:`success__position`,onClick:s},F(`div`,{class:`success__content`},r.successMessageText,F(`span`,{class:`success__icon`},F(il,null)))):F(`dialog`,{class:`dialog`,ref:o,"aria-label":r.formTitle,onClick:r.onFormClose,onCancel:e=>{e.preventDefault(),r.onFormClose?.()},onKeyDown:e=>{e.key===`Escape`&&(e.preventDefault(),r.onFormClose?.())}},F(`div`,{class:`dialog__position`},F(`div`,{class:`dialog__content`,onClick:e=>{e.stopPropagation()}},F(lc,{options:r}),F(tl,{...n,onSubmitSuccess:c})))))}function sl(){return(sl=e((()=>{G(),oc(),A(),uc(),rl(),al()})))()}var cl,ll,ul,dl,eu;function tu(){return(tu=e((()=>{A(),cl=`
.dialog {
  position: fixed;
  z-index: var(--z-index);
  margin: 0;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  height: 100vh;
  width: 100vw;
  max-height: none;
  max-width: none;

  color: var(--dialog-color, var(--foreground));
  fill: var(--dialog-color, var(--foreground));
  line-height: 1.75em;

  background-color: rgba(0, 0, 0, 0.05);
  border: none;
  inset: 0;
  opacity: 1;
  transition: opacity 0.2s ease-in-out;
}

.dialog::backdrop {
  background: transparent;
}

.dialog__position {
  position: fixed;
  z-index: var(--z-index);
  inset: var(--dialog-inset);
  padding: var(--page-margin);
  display: flex;
  max-height: calc(100vh - (2 * var(--page-margin)));
}
@media (max-width: 600px) {
  .dialog__position {
    inset: var(--page-margin);
    padding: 0;
  }
}

.dialog__position:has(.editor) {
  inset: var(--page-margin);
  padding: 0;
}

.dialog:not([open]) {
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
}
.dialog:not([open]) .dialog__content {
  transform: translate(0, -16px) scale(0.98);
}

.dialog__content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: var(--dialog-padding, 24px);
  max-width: 100%;
  width: 100%;
  max-height: 100%;
  overflow: auto;

  background: var(--dialog-background, var(--background));
  border-radius: var(--dialog-border-radius, 20px);
  border: var(--dialog-border, var(--border));
  box-shadow: var(--dialog-box-shadow, var(--box-shadow));
  transform: translate(0, 0) scale(1);
  transition: transform 0.2s ease-in-out;
}

`,ll=`
.dialog__header {
  display: flex;
  gap: 4px;
  justify-content: space-between;
  font-weight: var(--dialog-header-weight, 600);
  margin: 0;
}
.dialog__title {
  align-self: center;
  width: var(--form-width, 272px);
}

@media (max-width: 600px) {
  .dialog__title {
    width: auto;
  }
}

.dialog__position:has(.editor) .dialog__title {
  width: auto;
}


.brand-link {
  display: inline-flex;
}
.brand-link:focus-visible {
  outline: var(--outline);
}
`,ul=`
.form {
  display: flex;
  overflow: auto;
  flex-direction: row;
  gap: 16px;
  flex: 1 0;
}

.form fieldset {
  border: none;
  margin: 0;
  padding: 0;
}

.form__right {
  flex: 0 0 auto;
  display: flex;
  overflow: auto;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  width: var(--form-width, 100%);
}

.dialog__position:has(.editor) .form__right {
  width: var(--form-width, 272px);
}

.form__top {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form__error-container {
  color: var(--error-color);
  fill: var(--error-color);
  width: 0;
  min-width: 100%;
  overflow-wrap: break-word;
}

.form__label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0px;
}

.form__label__text {
  display: flex;
  gap: 4px;
  align-items: center;
}

.form__label__text--required {
  font-size: 0.85em;
}

.form__input {
  font-family: inherit;
  line-height: inherit;
  background: transparent;
  box-sizing: border-box;
  border: var(--input-border, var(--border));
  border-radius: var(--input-border-radius, 6px);
  color: var(--input-color, inherit);
  fill: var(--input-color, inherit);
  font-size: var(--input-font-size, inherit);
  font-weight: var(--input-font-weight, 500);
  padding: 6px 12px;
}

.form__input::placeholder {
  opacity: 0.65;
  color: var(--input-placeholder-color, inherit);
  filter: var(--interactive-filter);
}

.form__input:focus-visible {
  outline: var(--input-focus-outline, var(--outline));
}

.form__input--textarea {
  font-family: inherit;
  resize: vertical;
}

.error {
  color: var(--error-color);
  fill: var(--error-color);
}
`,dl=`
.btn-group {
  display: grid;
  gap: 8px;
}

.btn {
  line-height: inherit;
  border: var(--button-border, var(--border));
  border-radius: var(--button-border-radius, 6px);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--button-font-size, inherit);
  font-weight: var(--button-font-weight, 600);
  padding: var(--button-padding, 6px 16px);
}
.btn[disabled] {
  opacity: 0.6;
  pointer-events: none;
}

.btn--primary {
  color: var(--button-primary-color, var(--accent-foreground));
  fill: var(--button-primary-color, var(--accent-foreground));
  background: var(--button-primary-background, var(--accent-background));
  border: var(--button-primary-border, var(--border));
  border-radius: var(--button-primary-border-radius, 6px);
  font-weight: var(--button-primary-font-weight, 500);
}
.btn--primary:hover {
  color: var(--button-primary-hover-color, var(--accent-foreground));
  fill: var(--button-primary-hover-color, var(--accent-foreground));
  background: var(--button-primary-hover-background, var(--accent-background));
  filter: var(--interactive-filter);
}
.btn--primary:focus-visible {
  background: var(--button-primary-hover-background, var(--accent-background));
  filter: var(--interactive-filter);
  outline: var(--button-primary-focus-outline, var(--outline));
}

.btn--default {
  color: var(--button-color, var(--foreground));
  fill: var(--button-color, var(--foreground));
  background: var(--button-background, var(--background));
  border: var(--button-border, var(--border));
  border-radius: var(--button-border-radius, 6px);
  font-weight: var(--button-font-weight, 500);
}
.btn--default:hover {
  color: var(--button-color, var(--foreground));
  fill: var(--button-color, var(--foreground));
  background: var(--button-hover-background, var(--background));
  filter: var(--interactive-filter);
}
.btn--default:focus-visible {
  background: var(--button-hover-background, var(--background));
  filter: var(--interactive-filter);
  outline: var(--button-focus-outline, var(--outline));
}
`,eu=`
.success__position {
  position: fixed;
  inset: var(--dialog-inset);
  padding: var(--page-margin);
  z-index: var(--z-index);
}
.success__content {
  background: var(--success-background, var(--background));
  border: var(--success-border, var(--border));
  border-radius: var(--success-border-radius, 1.7em/50%);
  box-shadow: var(--success-box-shadow, var(--box-shadow));
  font-weight: var(--success-font-weight, 600);
  color: var(--success-color);
  fill: var(--success-color);
  padding: 12px 24px;
  line-height: 1.75em;

  display: grid;
  align-items: center;
  grid-auto-flow: column;
  gap: 6px;
  cursor: default;
}

.success__icon {
  display: flex;
}
`})))()}var nu,ru;function iu(){return(iu=e((()=>{o(),a(),G(),oc(),A(),sl(),tu(),nu=(()=>({name:`FeedbackModal`,setupOnce(){},createDialog:({options:e,screenshotIntegration:t,sendFeedback:n,shadow:r})=>{let i=r,a=e.useSentryUser,o=function(){let e=u().getUser(),t=l().getUser(),n=c().getUser();return e&&Object.keys(e).length?e:t&&Object.keys(t).length?t:n}(),d=g.createElement(`div`),f=function(e){let t=g.createElement(`style`);return t.textContent=`
:host {
  --dialog-inset: var(--inset);
}

${cl}
${ll}
${ul}
${dl}
${eu}
`,e&&t.setAttribute(`nonce`,e),t}(e.styleNonce),p=``,m=!1,h=null,_=()=>{let e=h;h=null,Promise.resolve().then(()=>{let t=g.activeElement;!m&&(!t||t===g.body||t===i.host)&&e instanceof HTMLElement&&e.focus()})},v=()=>{m&&(m=!1,g.body.style.overflow=p),x(!1)},y={get el(){return d},appendToDom(){!i.contains(f)&&!i.contains(d)&&(i.appendChild(f),i.appendChild(d))},removeFromDom(){y.close(),oi(null,d),d.remove(),f.remove()},open(){if(!m){for(h=g.activeElement;h?.shadowRoot?.activeElement;)h=h.shadowRoot.activeElement;p=g.body.style.overflow,m=!0,x(!0),e.onFormOpen?.(),s()?.emit(`openFeedbackWidget`),g.body.style.overflow=`hidden`}},close(){v(),_()}},b=t?.createInput({h:F,hooks:ss,dialog:y,options:e}),x=t=>{oi(F(ol,{options:e,screenshotInput:b,showName:e.showName||e.isNameRequired,showEmail:e.showEmail||e.isEmailRequired,defaultName:String(a&&o?.[a.name]||``),defaultEmail:String(a&&o?.[a.email]||``),onFormClose:()=>{y.close(),e.onFormClose?.()},onSubmit:n,onSubmitSuccess:(t,n)=>{v(),e.onSubmitSuccess?.(t,n)},onSubmitError:t=>{e.onSubmitError?.(t)},onFormSubmitted:()=>{e.onFormSubmitted?.()},open:t}),d)};return y}})),ru=f(nu)})))()}function au({h:e}){return function(){return e(`svg`,{"data-test-id":`icon-close`,viewBox:`0 0 16 16`,fill:`#2B2233`,height:`25px`,width:`25px`},e(`circle`,{r:`7`,cx:`8`,cy:`8`,fill:`white`}),e(`path`,{strokeWidth:`1.5`,d:`M8,16a8,8,0,1,1,8-8A8,8,0,0,1,8,16ZM8,1.53A6.47,6.47,0,1,0,14.47,8,6.47,6.47,0,0,0,8,1.53Z`}),e(`path`,{strokeWidth:`1.5`,d:`M5.34,11.41a.71.71,0,0,1-.53-.22.74.74,0,0,1,0-1.06l5.32-5.32a.75.75,0,0,1,1.06,1.06L5.87,11.19A.74.74,0,0,1,5.34,11.41Z`}),e(`path`,{strokeWidth:`1.5`,d:`M10.66,11.41a.74.74,0,0,1-.53-.22L4.81,5.87A.75.75,0,0,1,5.87,4.81l5.32,5.32a.74.74,0,0,1,0,1.06A.71.71,0,0,1,10.66,11.41Z`}))}}function ou(){return(ou=e((()=>{A()})))()}function su({h:e}){return function({action:t,setAction:n,options:r}){return e(`div`,{class:`editor__tool-container`},e(`div`,{class:`editor__tool-bar`},e(`button`,{type:`button`,class:`editor__tool ${t===`highlight`?`editor__tool--active`:``}`,onClick:()=>{n(t===`highlight`?``:`highlight`)}},r.highlightToolText),e(`button`,{type:`button`,class:`editor__tool ${t===`hide`?`editor__tool--active`:``}`,onClick:()=>{n(t===`hide`?``:`hide`)}},r.hideToolText)))}}function cu(e,t){return new Promise(n=>{let r=setTimeout(n,t),i=e,a=()=>{--i>0?h.requestAnimationFrame(a):(clearTimeout(r),n())};h.requestAnimationFrame(a)})}function lu({hooks:e}){function t(){let[t,n]=e.useState(h.devicePixelRatio??1);return e.useEffect(()=>{let e=()=>{n(h.devicePixelRatio)},t=matchMedia(`(resolution: ${h.devicePixelRatio}dppx)`);return t.addEventListener(`change`,e),()=>{t.removeEventListener(`change`,e)}},[]),t}return function({onBeforeScreenshot:n,onScreenshot:r,onAfterScreenshot:i,onError:a}){let o=t();e.useEffect(()=>{(async()=>{n(),await cu(uu,du);let e=await _.mediaDevices.getDisplayMedia({video:{width:h.innerWidth*o,height:h.innerHeight*o},audio:!1,monitorTypeSurfaces:`exclude`,preferCurrentTab:!0,selfBrowserSurface:`include`,surfaceSwitching:`exclude`}),t=g.createElement(`video`);await new Promise((n,i)=>{t.srcObject=e,t.onloadedmetadata=()=>{r(t,o),e.getTracks().forEach(e=>e.stop()),n()},t.play().catch(i)}),i()})().catch(a)},[])}}var uu,du;function ed(){return(ed=e((()=>{A(),uu=2,du=300})))()}function td(e,t,n){switch(e.type){case`highlight`:t.save(),t.shadowColor=`rgba(0, 0, 0, 0.7)`,t.shadowBlur=50,t.fillStyle=n,t.fillRect(e.x-1,e.y-1,e.w+2,e.h+2),t.clearRect(e.x,e.y,e.w,e.h),t.restore();break;case`hide`:t.fillStyle=`rgb(0, 0, 0)`,t.fillRect(e.x,e.y,e.w,e.h)}}function $(e,t,n){if(!e)return;let r=e.getContext(`2d`,t);r&&n(e,r)}function nd(e,t){$(e,{alpha:!0},(e,n)=>{n.drawImage(t,0,0,t.width,t.height,0,0,e.width,e.height)})}function rd(e,t,n){$(e,{alpha:!0},(e,r)=>{n.length&&(r.fillStyle=`rgba(0, 0, 0, 0.25)`,r.fillRect(0,0,e.width,e.height)),n.forEach(e=>{td(e,r,t)})})}function id({h:e,hooks:t,outputBuffer:n,dialog:r,options:i}){let a=lu({hooks:t}),o=su({h:e}),s=au({h:e}),c=function(e){let t=g.createElement(`style`),n=`#1A141F`,r=`#302735`;return t.textContent=`
.editor {
  display: flex;
  flex-grow: 1;
  flex-direction: column;
}

.editor__image-container {
  justify-items: center;
  padding: 15px;
  position: relative;
  height: 100%;
  border-radius: var(--menu-border-radius, 6px);

  background-color: ${n};
  background-image: repeating-linear-gradient(
      -145deg,
      transparent,
      transparent 8px,
      ${n} 8px,
      ${n} 11px
    ),
    repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 15px,
      ${r} 15px,
      ${r} 16px
    );
}

.editor__canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editor__canvas-container > * {
  object-fit: contain;
  position: absolute;
}

.editor__tool-container {
  padding-top: 8px;
  display: flex;
  justify-content: center;
}

.editor__tool-bar {
  display: flex;
  gap: 8px;
}

.editor__tool {
  display: flex;
  padding: 8px 12px;
  justify-content: center;
  align-items: center;
  border: var(--button-border, var(--border));
  border-radius: var(--button-border-radius, 6px);
  background: var(--button-background, var(--background));
  color: var(--button-color, var(--foreground));
}

.editor__tool--active {
  background: var(--button-primary-background, var(--accent-background));
  color: var(--button-primary-color, var(--accent-foreground));
}

.editor__rect {
  position: absolute;
  z-index: 2;
}

.editor__rect button {
  opacity: 0;
  position: absolute;
  top: -12px;
  right: -12px;
  cursor: pointer;
  padding: 0;
  z-index: 3;
  border: none;
  background: none;
}

.editor__rect:hover button {
  opacity: 1;
}
`,e&&t.setAttribute(`nonce`,e),t}(i.styleNonce).textContent,l=r.el.style,u=({screenshot:r})=>{let[a,l]=t.useState(`highlight`),[u,d]=t.useState([]),f=t.useRef(null),p=t.useRef(null),m=t.useRef(null),_=t.useRef(null),[v,y]=t.useState(1),b=t.useMemo(()=>{let e=g.getElementById(i.id);if(!e)return`white`;let t=getComputedStyle(e);return t.getPropertyValue(`--button-primary-background`)||t.getPropertyValue(`--accent-background`)},[i.id]);t.useLayoutEffect(()=>{let e=()=>{let t=f.current;t&&($(r.canvas,{alpha:!1},e=>{let n=Math.min(t.clientWidth/e.width,t.clientHeight/e.height);y(n)}),t.clientHeight===0||t.clientWidth===0)&&setTimeout(e,0)};return e(),h.addEventListener(`resize`,e),()=>{h.removeEventListener(`resize`,e)}},[r]);let x=t.useCallback((e,t)=>{$(e,{alpha:!0},(e,n)=>{n.scale(t,t),e.width=r.canvas.width,e.height=r.canvas.height})},[r]);t.useEffect(()=>{x(p.current,r.dpi),nd(p.current,r.canvas)},[r]),t.useEffect(()=>{x(m.current,r.dpi),$(m.current,{alpha:!0},(e,t)=>{t.clearRect(0,0,e.width,e.height)}),rd(m.current,b,u)},[u,b]),t.useEffect(()=>{x(n,r.dpi),nd(n,r.canvas),$(g.createElement(`canvas`),{alpha:!0},(e,t)=>{t.scale(r.dpi,r.dpi),e.width=r.canvas.width,e.height=r.canvas.height,rd(e,b,u),nd(n,e)})},[u,r,b]);let S=e=>{if(!a||!_.current)return;let t=_.current.getBoundingClientRect(),n={type:a,x:(e.clientX-t.x)/v,y:(e.clientY-t.y)/v,w:0,h:0},r=(e,n)=>{let r=(n.clientX-t.x)/v,i=(n.clientY-t.y)/v;return{type:e.type,x:Math.min(e.x,r),y:Math.min(e.y,i),w:Math.abs(r-e.x),h:Math.abs(i-e.y)}},i=e=>{$(m.current,{alpha:!0},(e,t)=>{t.clearRect(0,0,e.width,e.height)}),rd(m.current,b,[...u,r(n,e)])},o=e=>{let t=r(n,e);t.w*v>=1&&t.h*v>=1&&d(e=>[...e,t]),g.removeEventListener(`mousemove`,i),g.removeEventListener(`mouseup`,o)};g.addEventListener(`mousemove`,i),g.addEventListener(`mouseup`,o)},C=t.useCallback(e=>t=>{t.preventDefault(),t.stopPropagation(),d(t=>{let n=[...t];return n.splice(e,1),n})},[]),w={width:`${r.canvas.width*v}px`,height:`${r.canvas.height*v}px`},T=e=>{e.stopPropagation()};return e(`div`,{class:`editor`},e(`style`,{nonce:i.styleNonce},c),e(`div`,{class:`editor__image-container`},e(`div`,{class:`editor__canvas-container`,ref:f},e(`canvas`,{ref:p,id:`background`,style:w}),e(`canvas`,{ref:m,id:`foreground`,style:w}),e(`div`,{ref:_,onMouseDown:S,style:w},u.map((t,n)=>e(`div`,{key:n,class:`editor__rect`,style:{top:`${t.y*v}px`,left:`${t.x*v}px`,width:`${t.w*v}px`,height:`${t.h*v}px`}},e(`button`,{"aria-label":i.removeHighlightText,onClick:C(n),onMouseDown:T,onMouseUp:T,type:`button`},e(s,null))))))),e(o,{options:i,action:a,setAction:l}))};return function({onError:r}){let[i,o]=t.useState();return a({onBeforeScreenshot:t.useCallback(()=>{l.display=`none`},[]),onScreenshot:t.useCallback((e,t)=>{$(g.createElement(`canvas`),{alpha:!1},(n,r)=>{r.scale(t,t),n.width=e.videoWidth,n.height=e.videoHeight,r.drawImage(e,0,0,n.width,n.height),o({canvas:n,dpi:t})}),n.width=e.videoWidth,n.height=e.videoHeight},[]),onAfterScreenshot:t.useCallback(()=>{l.display=`block`},[]),onError:t.useCallback(e=>{l.display=`block`,r(e)},[])}),i?e(u,{screenshot:i}):e(`div`,null)}}function ad(){return(ad=e((()=>{A(),ou(),ed()})))()}var od,sd;function cd(){return(cd=e((()=>{o(),A(),ad(),od=(()=>({name:`FeedbackScreenshot`,setupOnce(){},createInput:({h:e,hooks:t,dialog:n,options:r})=>{let i=g.createElement(`canvas`);return{input:id({h:e,hooks:t,outputBuffer:i,dialog:n,options:r}),value:async()=>{let e=await new Promise(e=>{i.toBlob(e,`image/png`)});if(e)return{data:new Uint8Array(await e.arrayBuffer()),filename:`screenshot.png`,contentType:`application/png`}}}}})),sd=f(od)})))()}var ld;function ud(){return(ud=e((()=>{un(),iu(),cd(),ld=ln({getModalIntegration:()=>ru,getScreenshotIntegration:()=>sd})})))()}function dd(){return dn()||d(ld({autoInject:!1,showBranding:!1})),dn()}function ef(){return(ef=e((()=>{ud(),er(),o()})))()}ef();export{dd as registerSentryFeedbackIntegration};