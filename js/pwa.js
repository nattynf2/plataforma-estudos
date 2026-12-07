// Recursos de app instalável: service worker (offline), botão "Instalar app" e aviso de nova versão.
{
  const $ = id => document.getElementById(id);
  const btn = $('instalar'), aviso = $('aviso-ios'), toast = $('toast');
  const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pedido = null, timer;

  function mostrarToast(msg, comBotao) {
    $('toast-msg').textContent = msg;
    $('toast-btn').hidden = !comBotao;
    toast.hidden = false;
    clearTimeout(timer);
    if (!comBotao) timer = setTimeout(() => { toast.hidden = true; }, 4000);
  }

  // Android / Chrome / Edge: o navegador avisa quando o app pode ser instalado.
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    pedido = e;
    btn.hidden = false;
  });
  addEventListener('appinstalled', () => {
    btn.hidden = true; pedido = null;
    mostrarToast('App instalado! Abra o Mundo da Nat pela tela inicial.');
  });

  // iPhone/iPad (Safari) não tem esse aviso: mostramos o passo a passo.
  let podeSW = false;
  try { podeSW = 'serviceWorker' in navigator && window.isSecureContext && window.top === window.self; } catch (e) {}
  if (ios && !instalado() && podeSW) btn.hidden = false;

  btn.addEventListener('click', async () => {
    if (pedido) {
      pedido.prompt();
      try { await pedido.userChoice; } catch (e) {}
      pedido = null; btn.hidden = true;
    } else {
      aviso.hidden = false;
      $('aviso-ios-ok').focus();
    }
  });
  $('aviso-ios-ok').addEventListener('click', () => { aviso.hidden = true; btn.focus(); });

  // Service worker: funciona offline e avisa quando há versão nova.
  if (podeSW) {
    addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('sw.js');
        const oferecer = w => {
          mostrarToast('Nova versão do Mundo da Nat disponível.', true);
          $('toast-btn').onclick = () => w.postMessage('atualizar');
        };
        if (reg.waiting && navigator.serviceWorker.controller) oferecer(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) oferecer(w);
          });
        });
        let recarregou = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (recarregou) return; recarregou = true; location.reload();
        });
      } catch (e) { /* sem service worker o site funciona normalmente, só não offline */ }
    });
  }

  addEventListener('offline', () => mostrarToast('Sem internet. Pode continuar estudando: o Mundo da Nat funciona offline.'));
}
