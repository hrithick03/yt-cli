const { spawn } = require("child_process");

function searchYouTube(query, limit = 10) {
  return new Promise((resolve, reject) => {
    // Run yt-dlp to output JSON metadata
    // --dump-json outputs a strict JSON object per line.
    const args = [
      `ytsearch${limit}:${query}`,
      "--dump-json",
      "--no-playlist",
      "--default-search", "ytsearch"
    ];

    const ytdlp = spawn("yt-dlp", args);

    let output = "";
    let errorOutput = "";

    ytdlp.stdout.on("data", (data) => {
      output += data.toString();
    });

    ytdlp.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    ytdlp.on("close", (code) => {
      if (code !== 0 && !output.trim()) {
        console.error("yt-dlp error:", errorOutput);
        return reject(new Error("Failed to fetch search results from yt-dlp."));
      }

      // Parse JSON lines
      const songs = [];
      const lines = output.trim().split("\n");
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const v = JSON.parse(line);
          songs.push({
            id: v.id,
            title: v.title,
            uploader: v.uploader || "Unknown",
            duration: v.duration_string || "Unknown",
            url: v.webpage_url || `https://www.youtube.com/watch?v=${v.id}`
          });
        } catch (e) {
          // skip invalid json line (could be a warning if pushed to stdout stream)
        }
      }
      resolve(songs);
    });

    ytdlp.on("error", (err) => {
      reject(err);
    });
  });
}

module.exports = { searchYouTube };
