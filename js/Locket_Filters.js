var WORKER = "https://camtu-photobooth.nlctu9305.workers.dev/generateFilteredImage";
var NATIVE_API = /^https:\/\/(?:api\.locketcamera\.com|us-central1-locket-4252a\.cloudfunctions\.net)\/(?:[^?#]*\/)?generateFilteredImage(?:\?|$)/i;
var finished = false;

function done(val) {
  if (finished) return;
  finished = true;
  $done(val);
}

function respondError(code, msg) {
  done({
    response: {
      status: code,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({
        error: { status: "FILTER_BACKEND_ERROR", message: msg }
      })
    }
  });
}

function getHeader(headers, name) {
  var target = name.toLowerCase();
  for (var k in headers) {
    if (Object.prototype.hasOwnProperty.call(headers, k) && k.toLowerCase() === target) {
      return headers[k];
    }
  }
  return "";
}

(function run() {
  if (!NATIVE_API.test($request.url || "")) return done({});
  if (($request.method || "POST").toUpperCase() !== "POST") return done({});

  var bodyObj;
  try {
    bodyObj = JSON.parse($request.body || "{}");
    if (!bodyObj || !bodyObj.data || typeof bodyObj.data !== "object") throw Error("INVALID_DATA");
    if (typeof bodyObj.data.image_base64 !== "string" || !bodyObj.data.image_base64) throw Error("IMAGE_MISSING");
  } catch (e) {
    return respondError(400, "INVALID_NATIVE_REQUEST");
  }

  if (!bodyObj.data.requested_at) {
    bodyObj.data.requested_at = new Date().toISOString();
  }

  var reqHeaders = $request.headers || {};
  var outHeaders = {
    "Content-Type": "application/json",
    "Accept": "application/json"
  };

  var auth = getHeader(reqHeaders, "Authorization");
  var fid = getHeader(reqHeaders, "Firebase-Instance-ID-Token");
  if (auth) outHeaders["Authorization"] = auth;
  if (fid) outHeaders["Firebase-Instance-ID-Token"] = fid;

  if (typeof $httpClient === "undefined" || typeof $httpClient.post !== "function") {
    return respondError(503, "HTTPCLIENT_UNAVAILABLE");
  }

  $httpClient.post({
    url: WORKER,
    headers: outHeaders,
    body: JSON.stringify(bodyObj),
    timeout: 95
  }, function (err, resp, respBody) {
    if (err || !resp) return respondError(502, "WORKER_CONNECTION_FAILED");

    var status = Number(resp.status || resp.statusCode || 0);
    var parsed;
    try {
      parsed = JSON.parse(String(respBody || ""));
    } catch (e) {
      return respondError(502, "WORKER_INVALID_JSON");
    }

    if (status === 202 || parsed.status === "processing" || (parsed.result && parsed.result.status === "processing")) {
      return respondError(409, "FILTER_PROCESSING_TIMEOUT");
    }

    if (status !== 200) {
      return respondError(
        status >= 400 && status < 600 ? status : 502,
        String((parsed.error && parsed.error.message) || ("WORKER_HTTP_" + status))
      );
    }

    var imgUrl = parsed.result && parsed.result.filtered_image_url;
    if (typeof imgUrl !== "string") {
      return respondError(502, "WORKER_URL_MISSING");
    }

    try {
      var u = new URL(imgUrl);
      if (u.protocol !== "https:") throw Error("HTTPS_ONLY");
      var isFirebase = u.hostname === "firebasestorage.googleapis.com" && /^\/v0\/b\/[^/]+\/o\/locket-filters%2F/.test(u.pathname);
      var isGcs = u.hostname === "storage.googleapis.com" && /^\/locket-filters\/[0-9a-f-]{36}\.jpg$/.test(u.pathname);
      if (!isFirebase && !isGcs) throw Error("UNTRUSTED_HOST");
    } catch (e) {
      return respondError(502, "WORKER_INVALID_URL");
    }

    done({
      response: {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        },
        body: JSON.stringify({
          result: { filtered_image_url: imgUrl }
        })
      }
    });
  });
})();
