var CAPTION_WORKER = "https://locketai.dinhgiabao141.workers.dev/generateCaption";
var NATIVE_CAPTION_API = /^https:\/\/(?:api\.locketcamera\.com|us-central1-locket-4252a\.cloudfunctions\.net)\/(?:[^?#]*\/)?generateCaption(?:\?|$)/i;
var FALLBACK_ON_ERROR = true;
var DEFAULT_FALLBACK_CAPTION = "Khoảnh khắc đẹp ✨";
var finished = false;

function done(value) {
  if (finished) return;
  finished = true;
  $done(value);
}

function respondSuccess(resultObj) {
  done({
    response: {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({ result: resultObj })
    }
  });
}

function respondError(code, message, statusCode) {
  if (FALLBACK_ON_ERROR && (!statusCode || statusCode >= 500 || statusCode === 408 || statusCode === 429)) {
    return respondSuccess({
      caption: DEFAULT_FALLBACK_CAPTION,
      model: "client-fallback",
      source: "client_fallback"
    });
  }

  done({
    response: {
      status: code,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({
        error: {
          status: "CAPTION_BACKEND_ERROR",
          message: message
        }
      })
    }
  });
}

(function run() {
  if (!NATIVE_CAPTION_API.test($request.url || "")) return done({});
  if (($request.method || "POST").toUpperCase() !== "POST") return done({});

  var original;
  try {
    original = JSON.parse($request.body || "{}");
    var data = original && original.data;
    var rawImg = data && typeof data === "object" ? (data.image_base64 || data.imageBase64) : null;
    if (!data || typeof data !== "object") throw Error("INVALID_DATA");
    if (typeof rawImg !== "string" || !rawImg.trim()) throw Error("CAPTION_IMAGE_MISSING");
  } catch (e) {
    return respondError(400, "INVALID_NATIVE_REQUEST", 400);
  }

  if (typeof $httpClient === "undefined" || typeof $httpClient.post !== "function") {
    return respondError(503, "HTTPCLIENT_UNAVAILABLE", 503);
  }

  $httpClient.post({
    url: CAPTION_WORKER,
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(original),
    timeout: 30
  }, function (error, response, responseBody) {
    if (error || !response) {
      return respondError(502, "WORKER_CONNECTION_FAILED", 502);
    }

    var status = Number(response.status || response.statusCode || 0);
    var parsed;
    try {
      parsed = JSON.parse(String(responseBody || ""));
    } catch (e) {
      return respondError(502, "WORKER_INVALID_JSON", 502);
    }

    if (status !== 200) {
      var errMsg = String((parsed && parsed.error && parsed.error.message) || ("WORKER_HTTP_" + status));
      return respondError(
        status >= 400 && status < 600 ? status : 502,
        errMsg,
        status
      );
    }

    var resData = parsed && parsed.result;
    if (!resData || typeof resData.caption !== "string" || !resData.caption.trim()) {
      return respondError(502, "WORKER_CAPTION_MISSING", 502);
    }

    respondSuccess({
      caption: resData.caption.trim(),
      model: typeof resData.model === "string" ? resData.model : "gemini-worker",
      source: typeof resData.source === "string" ? resData.source : "worker"
    });
  });
})();
