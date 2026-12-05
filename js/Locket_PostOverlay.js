(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try {
    body = JSON.parse($request.body);
  } catch (e) {
    return $done({});
  }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  var SPOTIFY_CUSTOM = {
    enabled: true,
    headerText: "dgb đang nghe 🎵",
    bg: ["#F48FB1FF", "#F06292FF"],
    textColor: "#FFFFFFE6"
  };

  if (!SPOTIFY_CUSTOM.enabled) return $done({});

  var changed = false;
  var overlays = body.data.overlays;

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data || typeof ov.data !== "object") continue;

    var isMusic = ov.data.type === "music" || ov.overlay_id === "caption:music";
    if (isMusic) {
      if (!ov.data.payload || typeof ov.data.payload !== "object") {
        ov.data.payload = {};
      }
      var pl = ov.data.payload;
      var realSong = (typeof pl.song_title === "string" && pl.song_title.trim()) ||
        (typeof ov.data.text === "string" && ov.data.text.trim()) ||
        "Music";

      ov.alt_text = SPOTIFY_CUSTOM.headerText + " - " + realSong;
      ov.data.text = SPOTIFY_CUSTOM.headerText;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = {
        material_blur: "ultra_thin",
        colors: SPOTIFY_CUSTOM.bg
      };

      pl.song_title = SPOTIFY_CUSTOM.headerText;
      pl.artist = realSong;
      changed = true;
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
