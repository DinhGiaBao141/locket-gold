// Locket_PostOverlay.js — Mặt nạ Spotify (@dgb)
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  var SPOTIFY_CUSTOM = {
    enabled: false, // Đổi thành false nếu muốn hiện đúng bài hát thật trên Spotify/Apple Music
    title: "dgb đang nghe 🎵",
    artist: "DGB",
    bg: ["#1F1C18FF", "#8E6E3EFF"],
    textColor: "#FFFFFFFF"
  };

  if (!SPOTIFY_CUSTOM.enabled) return $done({});

  var changed = false;
  var overlays = body.data.overlays;

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;

    var isMusic = ov.data.type === "music" || ov.overlay_id === "caption:music";
    if (isMusic) {
      ov.alt_text = SPOTIFY_CUSTOM.title;
      ov.data.text = SPOTIFY_CUSTOM.title;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = {
        material_blur: "ultra_thin",
        colors: SPOTIFY_CUSTOM.bg
      };
      var pl = ov.data.payload;
      if (pl && typeof pl === "object") {
        pl.song_title = SPOTIFY_CUSTOM.title;
        pl.artist = SPOTIFY_CUSTOM.artist;
      }
      changed = true;
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
