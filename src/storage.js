const fs = require('fs');
const path = require('path');
const os = require('os');

const libraryPath = path.join(os.homedir(), '.yt-cli-library.json');

function initLibrary() {
  if (!fs.existsSync(libraryPath)) {
    fs.writeFileSync(libraryPath, JSON.stringify({ favorites: [] }, null, 2));
  }
}

function getLibrary() {
  initLibrary();
  try {
    const data = fs.readFileSync(libraryPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { favorites: [] };
  }
}

function saveToLibrary(video) {
  const lib = getLibrary();
  // check if already exists
  if (!lib.favorites.find(v => v.id === video.id)) {
    lib.favorites.push(video);
    fs.writeFileSync(libraryPath, JSON.stringify(lib, null, 2));
    return true;
  }
  return false;
}

function removeFromLibrary(videoId) {
  const lib = getLibrary();
  lib.favorites = lib.favorites.filter(v => v.id !== videoId);
  fs.writeFileSync(libraryPath, JSON.stringify(lib, null, 2));
}

module.exports = { getLibrary, saveToLibrary, removeFromLibrary };
