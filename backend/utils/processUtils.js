// backend/utils/processUtils.js
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { fileURLToPath } from "url";
ffmpeg.setFfmpegPath(ffmpegPath);

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --------------------
// AUDIO EXTRACTION
// --------------------
export const extractAudio = (videoPath) => {
  return new Promise((resolve, reject) => {
    const audioPath = path.join(
      process.cwd(),
      "uploads",
      `audio_${Date.now()}.wav`
    );

    ffmpeg(videoPath)
      .output(audioPath)
      .audioChannels(1)
      .audioFrequency(16000)
      .on("end", () => resolve(audioPath))
      .on("error", (err) => reject(err))
      .run();
  });
};

// --------------------
// WHISPER TRANSCRIPTION
// --------------------
export const transcribeAudio = (audioPath) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, "..", "whisper", "transcript.py");
    console.log("SCRIPT PATH:", scriptPath);
    console.log("AUDIO PATH:", audioPath);
    const command = `python "${scriptPath}" "${audioPath}"`;

    exec(command, { maxBuffer: 1024 * 1000 }, (error, stdout, stderr) => {
      if (error) {
        console.error("Whisper stderr:", stderr);
        reject(error);
        return;
      }

      const parsed = JSON.parse(stdout);
      resolve(parsed.text);
    });
  });
};

// --------------------
// SPEECH ANALYSIS
// --------------------
export const analyzeSpeech = (transcript, durationSeconds) => {
  const fillerWords = ["um", "uh", "like"];
  const words = transcript.split(/\s+/).filter(Boolean);

  const fillerCount = fillerWords.reduce((acc, word) => {
    acc[word] = (
      transcript.match(new RegExp(`\\b${word}\\b`, "gi")) || []
    ).length;
    return acc;
  }, {});

  const wpm = Math.round(words.length / (durationSeconds / 60));

  return {
    filler_counts: fillerCount,
    wpm,
    total_words: words.length,
  };
};

// --------------------
// POSE (PLACEHOLDER)
// --------------------
export const analyzePose = () => {
  return 0.02;
};
