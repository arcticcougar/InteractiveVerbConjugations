"use strict";

(function exposeApiClient(root) {
  async function request(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) {
      const error = new Error(data.message || "The online service could not complete the request.");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function post(url, payload) {
    return await request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  }

  async function get(url) {
    return await request(url);
  }

  root.IVC_API = { request, post, get };
})(window);
