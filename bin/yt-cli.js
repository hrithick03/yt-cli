#!/usr/bin/env node

const { spawn } = require("child_process");
const inquirer = require("inquirer");
const chalk = require("chalk");
const { searchYouTube } = require("../src/search");
const { getLibrary, saveToLibrary, removeFromLibrary } = require("../src/storage");

function printBanner() {
  console.clear();
  console.log(chalk.bold.greenBright(`
██╗   ██╗████████╗      ██████╗ ██╗     ██╗
╚██╗ ██╔╝╚══██╔══╝     ██╔════╝ ██║     ██║
 ╚████╔╝    ██║  █████╗██║      ██║     ██║
  ╚██╔╝     ██║  ╚════╝██║      ██║     ██║
   ██║      ██║        ╚██████╗ ███████╗██║
   ╚═╝      ╚═╝         ╚═════╝ ╚══════╝╚═╝
`));
  console.log(chalk.gray(`Launch infinite media streams from your terminal.  v1.0.0\n`));
}

async function startHub() {
  printBanner();

  let query = process.argv.slice(2).join(" ");
  
  if (query) {
    await handleSearch(query);
    return;
  }

  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "Main Menu:",
      choices: [
        { name: "🔍 Search YouTube", value: "search" },
        { name: "📚 My Library (Favorites)", value: "library" },
        { name: "❌ Exit", value: "exit" }
      ]
    }
  ]);

  if (action === "search") {
    const answer = await inquirer.prompt([{
      type: 'input',
      name: 'query',
      message: 'Enter a YouTube search query:',
      validate: (input) => input.trim() ? true : 'Please enter a search term'
    }]);
    await handleSearch(answer.query);
  } else if (action === "library") {
    await showLibrary();
  } else {
    console.log(chalk.gray("Goodbye."));
    process.exit(0);
  }
}

async function showLibrary() {
  const lib = getLibrary();
  if (lib.favorites.length === 0) {
    console.log(chalk.cyan(`\n[INFO] `) + chalk.white(`Your library is empty. Go search and save some videos!`));
    setTimeout(startHub, 2000);
    return;
  }

  const choices = lib.favorites.map((song) => ({
    name: `${chalk.bold.cyan(song.title)} ${chalk.dim(`[${song.duration}] by ${song.uploader}`)}`,
    value: song,
  }));

  choices.push(new inquirer.Separator());
  choices.push({ name: "🔙 Back to Main Menu", value: "back" });

  const { selectedVideo } = await inquirer.prompt([{
    type: "list",
    name: "selectedVideo",
    message: "Your Favorites:",
    choices: choices,
    pageSize: 15,
  }]);

  if (selectedVideo === "back") {
    return startHub();
  }

  await handleVideoSelection(selectedVideo, true);
}

async function handleSearch(query) {
  printBanner();
  console.log(chalk.bold.greenBright(`[1/3] YouTube Resolution`));
  console.log(chalk.gray(`-----------------------------------------------------------------------------------------`));
  console.log(chalk.cyan(`[INFO] `) + chalk.white(`Resolving query: ${query}...`));

  let results = [];
  try {
    results = await searchYouTube(query, 15);
  } catch (error) {
    console.log(chalk.redBright(`[ERROR] `) + chalk.white(`Failed to search. Verify your yt-dlp installation.`));
    process.exit(1);
  }

  if (results.length === 0) {
    console.log(chalk.yellowBright(`[WARN] `) + chalk.white(`No results found for your query.`));
    process.exit(1);
  }

  console.log(chalk.greenBright(`  ✔ Search completed. Found ${results.length} valid results.\n`));

  const choices = results.map((song) => ({
    name: `${chalk.bold.green(song.title)} ${chalk.dim(`[${song.duration}] by ${song.uploader}`)}`,
    value: song,
  }));

  choices.push(new inquirer.Separator());
  choices.push({ name: "🔙 Back to Main Menu", value: "back" });

  const { selectedVideo } = await inquirer.prompt([{
    type: "list",
    name: "selectedVideo",
    message: "Select a video:",
    choices: choices,
    pageSize: 15,
  }]);

  if (selectedVideo === "back") {
    return startHub();
  }

  await handleVideoSelection(selectedVideo, false);
}

async function handleVideoSelection(video, fromLibrary = false) {
  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "What would you like to do?",
      choices: [
        { name: "▶️  Play Video / Audio", value: "play" },
        { name: "📻 Start Infinite Radio", value: "radio" },
        { name: "⬇️  Download to PC", value: "download" },
        fromLibrary 
          ? { name: "🗑️  Remove from Library", value: "remove" }
          : { name: "❤️ Save to Library", value: "save" },
        { name: "🔙 Back", value: "back" }
      ]
    }
  ]);

  if (action === "save") {
    const saved = saveToLibrary(video);
    if (saved) console.log(chalk.bold.greenBright(`\n  ✔ Saved to your library!`));
    else console.log(chalk.cyan(`\n[INFO] `) + chalk.white(`Already in your library.`));
    setTimeout(startHub, 1500);
    return;
  }

  if (action === "remove") {
    removeFromLibrary(video.id);
    console.log(chalk.bold.greenBright(`\n  ✔ Removed from library.`));
    setTimeout(() => showLibrary(), 1500);
    return;
  }

  if (action === "back") {
    if (fromLibrary) return showLibrary();
    return startHub();
  }

  if (action === "download") {
    downloadVideo(video, fromLibrary);
    return;
  }

  const { playbackOptions } = await inquirer.prompt([
    {
      type: "list",
      name: "playbackOptions",
      message: "Select quality / format:",
      choices: [
        { name: "🎬 Auto (Best Quality)", value: "bestvideo+bestaudio/best" },
        { name: "🎬 1080p", value: "bestvideo[height<=1080]+bestaudio/best" },
        { name: "🎬 720p", value: "bestvideo[height<=720]+bestaudio/best" },
        { name: "🎵 Audio Only (Background)", value: "bestaudio/best" },
      ]
    }
  ]);

  playVideo(video, playbackOptions, true, action === "radio", fromLibrary);
}

function downloadVideo(video, fromLibrary) {
  printBanner();
  console.log(chalk.bold.greenBright(`[2/3] Downloading Media`));
  console.log(chalk.gray(`-----------------------------------------------------------------------------------------`));
  console.log(chalk.cyan(`[INFO] `) + chalk.white(`Target: ${video.title}`));
  console.log(chalk.cyan(`[INFO] `) + chalk.white(`Starting yt-dlp fetch...\n`));
  
  const ydlpArgs = [video.url, "-o", "%(title)s.%(ext)s"];
  const dl = spawn("yt-dlp", ydlpArgs, { stdio: "inherit" });

  dl.on("close", (code) => {
    if (code === 0) console.log(chalk.bold.greenBright(`\n  ✔ Download completed successfully!`));
    else console.log(chalk.bold.redBright(`\n[ERROR] `) + chalk.white(`Download failed or interrupted.`));
    showPostMenu(fromLibrary);
  });
}

function playVideo(video, formatStr, skipSponsors, isRadio, fromLibrary) {
  printBanner();
  console.log(chalk.bold.greenBright(`[2/3] Launching Media Sandbox`));
  console.log(chalk.gray(`-----------------------------------------------------------------------------------------`));
  console.log(chalk.cyan(`[INFO] `) + chalk.white(`Target Title: ${video.title}`));
  if (isRadio) console.log(chalk.cyan(`[INFO] `) + chalk.greenBright(`Mode: Infinite Radio Stream ACTIVE`));
  if (skipSponsors) console.log(chalk.cyan(`[INFO] `) + chalk.white(`SponsorBlock Engine: ENABLED`));
  console.log(chalk.cyan(`[INFO] `) + chalk.white(`Handing off control to MPV...\n`));
  
  // For infinite radio, use the YouTube Auto-generated Mix RD[id]
  const targetUrl = isRadio ? `https://www.youtube.com/watch?v=${video.id}&list=RD${video.id}` : video.url;

  const mpvArgs = [
    targetUrl,
    `--ytdl-format=${formatStr}`,
    "--really-quiet",
    "--title=" + video.title,
  ];

  if (formatStr.includes("bestaudio") && !formatStr.includes("bestvideo")) {
    mpvArgs.push("--no-video");
  }

  if (skipSponsors) {
    mpvArgs.push("--ytdl-raw-options=sponsorblock-remove=sponsor");
  }

  const mpv = spawn("mpv", mpvArgs, { stdio: "inherit" });

  mpv.on("close", (code) => {
    console.log(chalk.cyan(`\n[INFO] `) + chalk.white(`Sandbox session closed. (Exit Code: ${code})`));
    showPostMenu(fromLibrary);
  });
}

function showPostMenu(fromLibrary) {
  inquirer.prompt([{
    type: "list",
    name: "action",
    message: "What next?",
    choices: [
      { name: "🏠 Back to Main Menu", value: "hub" },
      { name: "❌ Quit", value: "quit" }
    ]
  }]).then((answers) => {
    if (answers.action === "hub") {
      process.argv = process.argv.slice(0, 2); // reset args for clean hub
      startHub();
    } else {
      process.exit(0);
    }
  });
}

// Ignore initial arguments on unhandled rejections
process.on("unhandledRejection", (r) => { 
  console.log(chalk.red("Terminated."));
  process.exit();
});

// Start app
startHub().catch((err) => {
  console.error(chalk.red("\nAn error occurred: " + err.message));
});
