/**
 * Runs before React hydration. Supabase recovery links often land on Site URL
 * (`/`) with tokens in the hash — jump straight to reset-password (no storefront flash).
 */
export default function AuthHashRedirectScript() {
  const code = `(function(){try{var h=location.hash||'';if(!h||h.length<2)return;var q=h.charAt(0)==='#'?h.slice(1):h;var p=new URLSearchParams(q);var t=p.get('type');var tok=p.get('access_token');if(t==='recovery'||t==='invite'||(tok&&t==='magiclink')){if(!location.pathname.startsWith('/myadmin/reset-password')){location.replace('/myadmin/reset-password'+h);}}}catch(e){}})();`

  return <script dangerouslySetInnerHTML={{ __html: code }} />
}
