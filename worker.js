export default {
  async fetch(request, env) {
    if (!env?.ASSETS?.fetch) {
      return new Response('Static assets are unavailable.', { status: 503 });
    }

    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '') url.pathname = '/index.html';

    let response = await env.ASSETS.fetch(new Request(url.toString(), request));
    if (response.status === 404 && !url.pathname.split('/').pop().includes('.')) {
      url.pathname = '/index.html';
      response = await env.ASSETS.fetch(new Request(url.toString(), request));
    }
    return response;
  }
};
