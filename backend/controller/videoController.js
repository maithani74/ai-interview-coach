// backend/controllers/videoController.js
import {
  extractAudio,
  transcribeAudio,
  analyzeSpeech,
  analyzePose,
} from "../utils/processUtils.js";

export const processVideo = async (req, res) => {
  try {
    const videoPath = req.file.path;
    console.log(videoPath);
    const audioPath = await extractAudio(videoPath);
    console.log(audioPath);
    const transcript = await transcribeAudio(audioPath);
    console.log(transcript);
    const durationSeconds = 120; // Placeholder for actual duration
    const speechAnalysis = analyzeSpeech(transcript, durationSeconds);
    console.log(speechAnalysis);
    const poseVariance = analyzePose(videoPath);

    const analysisResult = {
      speech_analysis: speechAnalysis,
      pose_analysis: { head_movement_variance: poseVariance },
    };

    res.json(analysisResult);
  } catch (error) {
    console.error("🔥 PROCESS VIDEO FAILED 🔥");
    console.error(error);
    console.error(error.stack);
    res.status(500).json({
      message: "Error processing video",
      error: error.message || error.toString(),
    });
  }
};
