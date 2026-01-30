// backend/routes/video.js
import express from 'express';
import { processVideo } from '../controller/videoController.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('video'), processVideo);

export default router;