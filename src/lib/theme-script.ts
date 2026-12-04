export const THEME_KEY = 'm46-theme'

/** Runs in <head> before first paint, so a saved light theme never flashes dark. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;if(t==='light'){var m=document.querySelector('meta[name="theme-color"]');m&&m.setAttribute('content','#f5f2ec')}}}catch(e){}`
