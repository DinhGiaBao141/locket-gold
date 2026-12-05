// Locket_PostOverlay.js — Mặt nạ Spotify 2 dòng (@dgb)
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  var SPOTIFY_CUSTOM = {
    enabled: true, // Bắt buộc để true để chạy hiệu ứng 2 dòng
    headerText: "dgb đang nghe 🎵",
    includeArtist: false, // Đổi thành true nếu muốn dòng dưới hiện cả "Tên bài hát - Ca sĩ"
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
      var pl = ov.data.payload || {};
      var realSong = pl.song_title || ov.data.text || "Nhạc đang phát";
      var realArtist = pl.artist || "";

      // Dòng dưới: Tên bài hát thật (kèm tên ca sĩ nếu bật includeArtist)
      var bottomLine = (SPOTIFY_CUSTOM.includeArtist && realArtist)
        ? (realSong + " - " + realArtist)
        : realSong;

      ov.alt_text = SPOTIFY_CUSTOM.headerText + " - " + bottomLine;
      ov.data.text = SPOTIFY_CUSTOM.headerText;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = {
        material_blur: "ultra_thin",
        colors: SPOTIFY_CUSTOM.bg
      };

      if (ov.data.payload && typeof ov.data.payload === "object") {
        ov.data.payload.song_title = SPOTIFY_CUSTOM.headerText; // Dòng trên
        ov.data.payload.artist = bottomLine;                   // Dòng dưới
      }
      changed = true;
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
